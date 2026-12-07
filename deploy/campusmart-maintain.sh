#!/usr/bin/env bash
# Keeps the shop alive inside the CampusMart VM. Output goes to journald.
#
#   campusmart-maintain watchdog   every 5 minutes (campusmart-watchdog.timer): if the shop container
#                                  is missing, stopped or unhealthy, recreate it from the image. Also
#                                  starts any other container of the stack that is down (the tunnel),
#                                  for example after a VM snapshot restore.
#   campusmart-maintain reset      every night at 02:00 Paris time (campusmart-reset.timer): recreate
#                                  the shop container (fresh database, empty /tmp, sessions dropped),
#                                  run the smoke test, then recreate it again to start clean.
#
# Both share the lock of auto-deploy.sh, so they never run during a deployment.
#
# Install (inside the VM, as root):
#   install -m 755 /opt/campusmart/deploy/campusmart-maintain.sh /usr/local/sbin/campusmart-maintain
#   cp /opt/campusmart/deploy/campusmart-{watchdog,reset}.{service,timer} /etc/systemd/system/
#   systemctl daemon-reload && systemctl enable --now campusmart-watchdog.timer campusmart-reset.timer
set -euo pipefail

REPO=${REPO:-/opt/campusmart}
COMPOSE_FILES=${COMPOSE_FILES:-docker-compose.yml docker-compose.tunnel.yml}
NETWORK=${NETWORK:-campusmart_ctf_internal}
LOCK=${LOCK:-/run/campusmart-deploy.lock}
# Empty: smoke test from a throwaway container on the internal network (the VM publishes no port).
SMOKE_URL=${SMOKE_URL:-}

COMPOSE=(docker compose)
for f in $COMPOSE_FILES; do COMPOSE+=(-f "$f"); done

cd "$REPO"
exec 9>"$LOCK"

state() {
  local id
  id=$("${COMPOSE[@]}" ps -aq campusmart)
  if [ -z "$id" ]; then echo missing; return; fi
  docker inspect -f '{{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$id"
}

recreate() {
  "${COMPOSE[@]}" up -d --force-recreate campusmart
  for _ in $(seq 1 60); do
    case "$(state)" in
      "running healthy" | "running none") echo "shop is up: $(state)"; return 0 ;;
    esac
    sleep 2
  done
  echo "shop did not become healthy: $(state)"
  return 1
}

smoke() {
  if [ -n "$SMOKE_URL" ]; then bash test/smoke.sh "$SMOKE_URL"; return; fi
  printf 'FROM campusmart:latest\nUSER root\nRUN apt-get update -qq && apt-get install -y -qq curl >/dev/null && rm -rf /var/lib/apt/lists/*\n' \
    | docker build -q -t campusmart-tester - >/dev/null
  docker run --rm --network "$NETWORK" -v "$REPO:/w:ro" -w /w campusmart-tester bash test/smoke.sh http://campusmart:3000
}

case "${1:-}" in
  watchdog)
    flock -n 9 || { echo "a deployment or reset is running"; exit 0; }
    s=$(state)
    case "$s" in
      # "none": an image from before the health check; only a stopped container is recreated.
      "running healthy" | "running starting" | "running none") ;;
      *) echo "shop state is '$s': recreating it"; recreate ;;
    esac
    "${COMPOSE[@]}" up -d --no-recreate --quiet-pull 2>&1 | grep -v ' Running *$' || true
    ;;
  reset)
    flock -w 1200 9
    echo "nightly reset"
    recreate
    if out=$(smoke 2>&1); then echo "smoke test passed"; else echo "$out"; echo "SMOKE TEST FAILED after the reset"; exit 1; fi
    recreate   # the smoke test leaves accounts and orders behind
    ;;
  *)
    echo "usage: $0 watchdog|reset" >&2
    exit 2
    ;;
esac
