#!/usr/bin/env bash
# Create the isolated LXD virtual machine that runs CampusMart on a shared host.
# Run as a user in the "lxd" group (no sudo). Idempotent steps are skipped if they exist.
#
# Result: VM "campusmart-ctf" (Ubuntu 24.04, 2 vCPU, 3 GiB RAM, 15 GiB disk) on the NAT bridge
# lxdbr0 (10.200.0.1/24). The ACL on lxdbr0 rejects everything except:
#   - DNS to the bridge (10.200.0.1:53)
#   - TCP 80/443 (packages, images) and TCP/UDP 7844 (cloudflared), UDP 123 (NTP) to public IPv4
# so the VM cannot reach the host, the LAN (192.168.0.0/16, 10.0.0.0/8, 172.16.0.0/12) or
# other services. If Docker runs on the host, also install deploy/lxdbr0-forward.service (sudo).
set -euo pipefail
exec </dev/null   # lxc "create" commands read YAML from stdin when it is not a terminal

VM=campusmart-ctf
ACL=campusmart-egress
# Every public IPv4 range: 0.0.0.0/0 minus 0/8, 10/8, 100.64/10, 127/8, 169.254/16, 172.16/12,
# 192.168/16 and 224/3. LXD applies reject rules before allow rules, so private ranges are
# excluded by listing only public ones.
PUBLIC=1.0.0.0/8,2.0.0.0/7,4.0.0.0/6,8.0.0.0/7,11.0.0.0/8,12.0.0.0/6,16.0.0.0/4,32.0.0.0/3,64.0.0.0/3,96.0.0.0/6,100.0.0.0/10,100.128.0.0/9,101.0.0.0/8,102.0.0.0/7,104.0.0.0/5,112.0.0.0/5,120.0.0.0/6,124.0.0.0/7,126.0.0.0/8,128.0.0.0/3,160.0.0.0/5,168.0.0.0/8,169.0.0.0/9,169.128.0.0/10,169.192.0.0/11,169.224.0.0/12,169.240.0.0/13,169.248.0.0/14,169.252.0.0/15,169.255.0.0/16,170.0.0.0/7,172.0.0.0/12,172.32.0.0/11,172.64.0.0/10,172.128.0.0/9,173.0.0.0/8,174.0.0.0/7,176.0.0.0/4,192.0.0.0/9,192.128.0.0/11,192.160.0.0/13,192.169.0.0/16,192.170.0.0/15,192.172.0.0/14,192.176.0.0/12,192.192.0.0/10,193.0.0.0/8,194.0.0.0/7,196.0.0.0/6,200.0.0.0/5,208.0.0.0/4

lxc storage show default >/dev/null 2>&1 || lxc storage create default dir
lxc network show lxdbr0 >/dev/null 2>&1 || lxc network create lxdbr0 ipv4.address=10.200.0.1/24 ipv4.nat=true ipv6.address=none
lxc profile device show default | grep -q '^root:' || lxc profile device add default root disk path=/ pool=default
lxc profile device show default | grep -q '^eth0:' || lxc profile device add default eth0 nic network=lxdbr0 name=eth0

if ! lxc network acl show "$ACL" >/dev/null 2>&1; then
  lxc network acl create "$ACL"
  add() { lxc network acl rule add "$ACL" egress action=allow "$@"; }
  add destination=10.200.0.1/32 protocol=udp destination_port=53 description='DNS (LXD bridge)'
  add destination=10.200.0.1/32 protocol=tcp destination_port=53 description='DNS (LXD bridge)'
  add destination="$PUBLIC" protocol=tcp destination_port=80,443 description='HTTP/HTTPS to public IPs'
  add destination="$PUBLIC" protocol=tcp destination_port=7844 description='cloudflared'
  add destination="$PUBLIC" protocol=udp destination_port=7844,123 description='cloudflared QUIC, NTP'
fi
# The ACL is set on the bridge (only this VM uses lxdbr0); anything not allowed is rejected.
lxc network set lxdbr0 security.acls="$ACL" \
  security.acls.default.egress.action=reject security.acls.default.ingress.action=reject

lxc info "$VM" >/dev/null 2>&1 || \
  lxc launch ubuntu:24.04 "$VM" --vm -c limits.cpu=2 -c limits.memory=3GiB -d root,size=15GiB
until lxc exec "$VM" -- cloud-init status --wait >/dev/null 2>&1; do sleep 3; done

# Docker and the application inside the VM.
lxc exec "$VM" -- bash -c '
  set -e
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq && apt-get install -y -qq docker.io docker-compose-v2 git curl
  [ -d /opt/campusmart ] || git clone -b mouzheng https://github.com/lzlz11/Securite-Logicielle-Project.git /opt/campusmart
  cd /opt/campusmart && git pull --ff-only && docker compose up -d --build'
lxc list "$VM"
