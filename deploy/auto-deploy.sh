#!/usr/bin/env bash
# Continuous deployment inside the CampusMart VM, run every 5 minutes by campusmart-deploy.timer.
# If origin/$BRANCH has a new commit: check it out, rebuild and restart the stack, run the smoke
# test against it, then reset the shop. If anything fails, roll back to the previous commit.
# Output goes to journald: journalctl -u campusmart-deploy
#
# Install (inside the VM, as root):
#   install -m 755 /opt/campusmart/deploy/auto-deploy.sh /usr/local/sbin/campusmart-auto-deploy
#   cp /opt/campusmart/deploy/campusmart-deploy.{service,timer} /etc/systemd/system/
#   systemctl daemon-reload && systemctl enable --now campusmart-deploy.timer
# The script is installed as a copy so that a merged change cannot rewrite the deployer itself.
set -euo pipefail

REPO=${REPO:-/opt/campusmart}
BRANCH=${BRANCH:-main}
NETWORK=${NETWORK:-campusmart_ctf_internal}
COMPOSE=(docker compose -f docker-compose.yml -f docker-compose.tunnel.yml)

cd "$REPO"
exec 9>/run/campusmart-deploy.lock
flock -n 9 || { echo "another deployment is running"; exit 0; }

git fetch --quiet origin "$BRANCH"
OLD=$(git rev-parse HEAD)
NEW=$(git rev-parse "origin/$BRANCH")
[ "$OLD" = "$NEW" ] && exit 0

smoke() {
  # A throwaway container on the internal network, with curl added to the shop image.
  printf 'FROM campusmart:latest\nUSER root\nRUN apt-get update -qq && apt-get install -y -qq curl >/dev/null && rm -rf /var/lib/apt/lists/*\n' \
    | docker build -q -t campusmart-tester - >/dev/null
  for _ in $(seq 1 30); do
    docker run --rm --network "$NETWORK" campusmart-tester curl -fs -o /dev/null http://campusmart:3000/ && break
    sleep 2
  done
  docker run --rm --network "$NETWORK" -v "$REPO:/w:ro" -w /w campusmart-tester bash test/smoke.sh http://campusmart:3000
}

deploy() {
  git checkout --quiet --detach "$1"
  "${COMPOSE[@]}" up -d --build --remove-orphans
  smoke
  "${COMPOSE[@]}" restart campusmart   # the smoke test leaves orders and accounts: start clean
}

echo "deploying $BRANCH: ${OLD:0:7} -> ${NEW:0:7} ($(git log -1 --format=%s "$NEW"))"
if deploy "$NEW"; then
  echo "deployed ${NEW:0:7}"
else
  echo "deployment of ${NEW:0:7} FAILED, rolling back to ${OLD:0:7}"
  if deploy "$OLD"; then echo "rolled back to ${OLD:0:7}"; else echo "ROLLBACK FAILED, the site may be down"; fi
  exit 1
fi
