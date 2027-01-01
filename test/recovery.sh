#!/usr/bin/env bash
# Checks the self-healing of the stack: Docker health check, the watchdog, the nightly reset and the
# reset button of the scoreboard.
# Run from the repository root while the stack is up with the local port, as CI does:
#   docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build
#   bash test/recovery.sh
set -euo pipefail

export REPO=$PWD
export COMPOSE_FILES="docker-compose.yml docker-compose.local.yml"
export LOCK=${TMPDIR:-/tmp}/campusmart-test.lock
export SMOKE_URL=http://localhost:3000
MAINTAIN=deploy/campusmart-maintain.sh
COMPOSE=(docker compose -f docker-compose.yml -f docker-compose.local.yml)

pass=0
ok() { echo "PASS $1"; pass=$((pass + 1)); }
fail() { echo "FAIL $1"; exit 1; }

id() { "${COMPOSE[@]}" ps -aq campusmart; }
health() { docker inspect -f '{{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$(id)"; }
wait_for() {
  for _ in $(seq 1 60); do [ "$(health)" = "$1" ] && return 0; sleep 2; done
  return 1
}

[ "$(docker inspect -f '{{.HostConfig.Init}}' "$(id)")" = true ] && ok "init process" || fail "init process"
wait_for "running healthy" && ok "health check reports healthy" || fail "health check reports healthy: $(health)"

docker stop "$(id)" >/dev/null
bash "$MAINTAIN" watchdog
[ "$(health)" = "running healthy" ] && ok "watchdog brings a stopped shop back" || fail "watchdog: $(health)"

before=$(id)
bash "$MAINTAIN" watchdog
[ "$(id)" = "$before" ] && ok "watchdog leaves a healthy shop alone" || fail "watchdog recreated a healthy shop"

bash "$MAINTAIN" reset
[ "$(id)" != "$before" ] && [ "$(health)" = "running healthy" ] && ok "reset recreates the shop" || fail "reset: $(health)"

# What a player's shell (challenge 3) can do to /tmp, repaired by the button without a new container.
before=$(id)
docker exec "$before" sh -c 'rm -rf /tmp/* && echo junk > /tmp/junk && mkdir /tmp/campusmart.db'
curl -s -o /dev/null -X POST "$SMOKE_URL/score-board/reset"
[ "$(docker exec "$before" sh -c 'cd /tmp && echo *')" = "campusmart-uploads campusmart.db flag_s3rv3r.txt" ] && ok "reset button cleans /tmp" || fail "reset button: $(docker exec "$before" ls -la /tmp)"
code=$(curl -s -o /dev/null -w '%{http_code}' -d 'username=again&email=again@x.io&password=secret1' "$SMOKE_URL/register")
[ "$code" = 302 ] && [ "$(id)" = "$before" ] && ok "the shop works after the reset button" || fail "register after the reset button: $code"

echo "$pass checks passed"
