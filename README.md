# CampusMart CTF

CampusMart is an **intentionally vulnerable** online shop for students, built for the
*Software Security* course at ISEP (Project 2). Players explore the shop, find the hidden
score board, and exploit 15 vulnerabilities (easy / medium / hard) to capture flags
`CMCTF{...}`. The design is inspired by OWASP Juice Shop; the code and challenges are our own.

> **Warning**: never expose this application on the internet. Run it locally or in an isolated VM.

## Quick start

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up --build
# then open http://localhost:3000
```

`docker-compose.yml` alone is the hardened setup used on a server: it publishes no port (see
[Deployment](#deployment-and-isolation)). `docker-compose.local.yml` adds a port on
`127.0.0.1:3000` for development.

Without Docker (Node.js 22.13 or later):

```bash
npm install
npm start
```

The shop is reset to its initial state every time the server starts, and players can reset it
themselves (see [Playing again](#playing-again-reset)).
Challenge 3 runs shell commands, so it only works when the server runs on Linux (Docker).

## Playing again (reset)

All players share one shop, so solved challenges leave traces: stolen flags in public reviews, used
coupons, taken usernames, changed avatars. The button **Reset the shop** at the bottom of
the score board puts everything back to the initial state:

- It is for **the whole site and every player**: accounts, orders, reviews, coupons, avatars and
  all scores. Everyone is logged out.
- Anyone can use it, after a confirmation, at most once every 5 minutes for the whole site
  (`resetCooldownMs` in `config/index.js`).
- In the container it also empties `/tmp` (`SCRATCH_DIR`).

Challenge 3 needs no reset: its container gets a clean `/tmp` and a new flag file with every command.

Logging in or out does not change the score.

## Deployment and isolation

The shop is vulnerable on purpose and challenge 3 gives players a shell inside a container, so
`docker-compose.yml` locks both of its containers down:

- `campusmart`: the shop, its database and the flags.
- `admin-tools` (`tools/`): only runs the ping command of challenge 3. The shell that players get is
  in here, next to the flag of challenge 3 and nothing else, so one challenge does not give away
  the others. After a command its leftover processes are killed, and a frozen server is restarted
  by the health check.

| Setting | Why |
|---|---|
| `read_only: true` + `tmpfs: /tmp` | Code cannot be modified; the database (`DB_FILE`) lives on the tmpfs and vanishes on restart |
| `cap_drop: ALL`, `no-new-privileges` | No Linux capability, no privilege gain through setuid or file capabilities |
| `user shop` (Dockerfile) | The app does not run as root |
| `pids_limit`, `mem_limit`, `cpus` | A fork bomb or a heavy payload cannot take the host down |
| network `ctf_internal` (`internal: true`) | No route to the internet, the LAN or the host: a shell cannot connect anywhere |
| no `ports:` | Nothing is exposed on the host |

On a server, players reach the app through a reverse proxy container that sits on
`ctf_internal` and on an outside network, for example a `cloudflared` tunnel container
(`service: http://campusmart:3000`) protected by Cloudflare Access. Do not open ports on
the router. Restart the container regularly to reset the shop (stored XSS, files in `/tmp`).
For stronger isolation, run Docker inside a dedicated virtual machine or with gVisor (`runsc`).

Scripts of players also run in the headless browser of the bots (challenges 7, 8 and 9). jsdom is not
a sandbox, so `bot/browser.js` opens every page in a process of its own that may not read the files
of the shop (Node.js permission model).

`test/isolation.sh` and `test/unit/isolation.test.js` check that no challenge gives away the flags of
the others. **Challenge 15 must keep it that way**: its path traversal must not reach
`config/flags.js`, the database or `/proc`.

If a feature needs to write files, write them under `/tmp` (or add a `tmpfs` entry): the rest
of the filesystem is read-only.

### Shared host: dedicated LXD virtual machine

On a host that also runs other services, the shop runs inside its own LXD virtual machine, so
even a container escape stays inside the VM (separate kernel). `deploy/lxd-vm-setup.sh` does
it all as a user of the `lxd` group:

```bash
bash deploy/lxd-vm-setup.sh
```

- VM `campusmart-ctf`: Ubuntu 24.04, 2 vCPU, 3 GiB RAM, 15 GiB disk (`dir` storage pool).
- Network `lxdbr0` (10.200.0.1/24, NAT, no IPv6) with the ACL `campusmart-egress`: DNS to the
  bridge, TCP 80/443, TCP/UDP 7844 (cloudflared) and UDP 123 to public IPv4 addresses only.
  Everything else is rejected: the host, the LAN and private ranges are unreachable.
- Inside the VM: Docker from the Ubuntu packages, the repository in `/opt/campusmart`, and
  `docker compose up -d --build` with the hardened `docker-compose.yml` (no published port).

If Docker also runs on the host, its `FORWARD DROP` policy blocks the bridge. Install
`deploy/lxdbr0-forward.service` once with sudo (instructions inside the file).

Useful commands on the host:

```bash
lxc exec campusmart-ctf -- bash                                     # shell in the VM
lxc exec campusmart-ctf -- docker compose -f /opt/campusmart/docker-compose.yml restart   # reset the shop
lxc exec campusmart-ctf -- bash -c 'cd /opt/campusmart && git pull && docker compose up -d --build'  # update
lxc stop campusmart-ctf / lxc start campusmart-ctf
```

Public access goes through a dedicated Cloudflare Tunnel (`docker-compose.tunnel.yml`,
ingress rules in `deploy/cloudflared.yml`). On the host, with an authorised `cloudflared`:

```bash
cloudflared tunnel create campusmart-ctf
# store the token in the VM only, never in git
cloudflared tunnel token campusmart-ctf | lxc exec campusmart-ctf -- sh -c   'umask 077; mkdir -p /opt/campusmart-secrets; { printf "TUNNEL_TOKEN="; cat; } > /opt/campusmart-secrets/tunnel.env'
lxc exec campusmart-ctf -- bash -c 'cd /opt/campusmart && docker compose -f docker-compose.yml -f docker-compose.tunnel.yml up -d'
# only after a Cloudflare Access application protects the hostname:
cloudflared tunnel route dns campusmart-ctf ctf2.petitlang.fyi
```

### Continuous deployment

Inside the VM, `campusmart-deploy.timer` runs `deploy/auto-deploy.sh` every 5 minutes. When `main`
has a new commit it checks it out, rebuilds and restarts the stack, runs `test/smoke.sh` against it
and resets the shop. If the build or the smoke test fails it rolls back to the previous commit.
Installation steps are at the top of the script. Logs:

```bash
lxc exec campusmart-ctf -- journalctl -u campusmart-deploy -n 50
lxc exec campusmart-ctf -- systemctl list-timers campusmart-deploy.timer
```

So only reviewed pull requests reach `main` (see CONTRIBUTING.md): nobody merges their own PR.

To test from inside the VM, run a container on the internal network, for example
`docker run --rm --network campusmart_ctf_internal campusmart:latest node -e "fetch('http://campusmart:3000').then(r=>console.log(r.status))"`.

### Health check and nightly reset

The shop runs the scripts of players (challenges 7 to 9), so it can break now and then.
Three things bring it back without anyone logging in (players also have the
[reset button](#playing-again-reset)):

- **Docker health check** (`docker-compose.yml`): every 30 s Docker fetches `http://127.0.0.1:3000/`
  inside the container. Three failures in a row mark it `unhealthy`.
- **Watchdog** (`campusmart-watchdog.timer`, every 5 minutes): runs
  `deploy/campusmart-maintain.sh watchdog`. If the shop container is missing, stopped or unhealthy,
  it is recreated from the image. Any other container of the stack that is down (the tunnel) is
  started again, which also covers a VM restored from a snapshot.
- **Nightly reset** (`campusmart-reset.timer`, every day at **02:00 Paris time**, `Europe/Paris`
  so it follows summer time): recreates the shop container, runs the smoke test, then recreates it
  once more. **Everything players did is wiped at that time**: accounts they registered, orders,
  reviews, sessions and files in `/tmp`. The flags do not change. The tunnel stays up.

The watchdog and the reset share the lock of `auto-deploy.sh`, so none of them runs during a
deployment. Installation steps are at the top of `deploy/campusmart-maintain.sh`. Logs and timers:

```bash
lxc exec campusmart-ctf -- journalctl -u campusmart-watchdog -u campusmart-reset -n 50
lxc exec campusmart-ctf -- systemctl list-timers 'campusmart-*'
```

### If the site is broken

Run these on the N100 host. Start with the first layer: it fixes almost everything a player can do
(the container runs as an unprivileged user, read-only, without capabilities, with process, memory
and CPU limits, and cannot reach the network).

1. **Recreate the shop container** (a few seconds; fresh database and `/tmp`, the tunnel stays up):

   ```bash
   lxc exec campusmart-ctf -- campusmart-maintain reset
   # or by hand:
   lxc exec campusmart-ctf -- bash -c 'cd /opt/campusmart && docker compose -f docker-compose.yml -f docker-compose.tunnel.yml up -d --force-recreate campusmart'
   ```

2. **Rebuild the image** (players cannot change it, the file system is read-only, but if in doubt):

   ```bash
   lxc exec campusmart-ctf -- bash -c 'cd /opt/campusmart && docker compose -f docker-compose.yml -f docker-compose.tunnel.yml build --no-cache campusmart && docker compose -f docker-compose.yml -f docker-compose.tunnel.yml up -d --force-recreate campusmart'
   ```

3. **Restore the whole VM from a snapshot** (only if something escaped the container: unknown
   processes or files in the VM, Docker itself misbehaving):

   ```bash
   lxc info campusmart-ctf                          # lists the snapshots
   lxc stop campusmart-ctf
   lxc restore campusmart-ctf good-2026-12-07       # overwrites the current state of the VM
   lxc start campusmart-ctf                         # the watchdog starts the containers within 5 minutes
   ```

   To look at a snapshot without touching the live VM, copy it without a network card, so that its
   own tunnel cannot take traffic: `lxc copy campusmart-ctf/good-2026-12-07 test-vm`,
   `lxc config device add test-vm eth0 none`, `lxc start test-vm`, then `lxc delete --force test-vm`.
   Before taking a snapshot by hand, run `lxc exec campusmart-ctf -- sync` and avoid doing it
   during a deployment: a snapshot of a running VM is like a power cut.

## Architecture (MVC)

| Folder | Role |
|---|---|
| `app.js` | Entry point: middlewares and routes |
| `routes/` | Map URLs to controller functions only, no logic |
| `controllers/` | Handle requests: read input, call models, render views |
| `bot/` | The staff that players attack: admin bot, support, moderator, and their browser |
| `tools/` | The ping command of challenge 3 and the container it runs in |
| `models/` | The only code that talks to the SQLite database |
| `views/` | EJS templates (`partials/` for shared pieces) |
| `middlewares/` | Login / admin checks, shared view variables |
| `config/` | Settings and the challenge catalogue (`challenges.js`) |
| `data/` | Database schema and seed data |
| `public/` | CSS, JS, images, `robots.txt` |
| `solutions/` | Flags and solve scripts (excluded from the Docker image) |
| `test/` | Smoke tests |

Stack: Node.js 22, Express 4, EJS, SQLite (`node:sqlite`, built into Node), express-session.

## Challenges

| # | Category | Difficulty | Name | Status |
|---|---|---|---|---|
| 0 | Tutorial | ★ | Find the Scoreboard | done |
| 1 | Injection | ★ | Admin Login | done |
| 2 | Injection | ★★ | Leaky Search | done |
| 3 | Injection | ★★★ | Server Check | done |
| 4 | Broken Access Control | ★ | Someone Else's Order | done |
| 5 | Broken Access Control | ★★ | Hidden Back Office | done |
| 6 | Broken Access Control | ★★★ | Self-Promotion | done |
| 7 | XSS | ★ | Echo Echo | done |
| 8 | XSS | ★★ | Poisoned Review | done |
| 9 | XSS | ★★★ | Avatar Bomb | done |
| 10 | Broken Authentication | ★ | Weak Password | done |
| 11 | Broken Authentication | ★★ | Remember Me | done |
| 12 | Broken Authentication | ★★★ | Forged Token | done |
| 13 | Business Logic | ★ | Negative Shopping | todo |
| 14 | Business Logic | ★★ | Infinite Coupon | todo |
| 15 | Path Traversal | ★★★ | Invoice Escape | todo |

## Team rules (read first)

- Work on your own branch and open a pull request to `main`.
- **Never merge a pull request yourself, including your own: ask Mouzheng first. Only Mouzheng merges.**
- Develop test-first with separate `RED`, `GREEN` and `BLUE` commits.
- Merging into `main` deploys to the live server automatically.

Details, commands and the PR checklist: [CONTRIBUTING.md](CONTRIBUTING.md).

## Adding a challenge (team workflow)

1. Create a branch: `git checkout -b challenge-<number>-<short-name>`.
2. Write the failing tests first (see CONTRIBUTING.md), then put the vulnerable code in the right MVC layer and mark it with a comment
   `// CHALLENGE <number>: <what is vulnerable>`.
3. Make the exploit reveal the flag. Read it with `require('../config/flags')(<number>)` and add
   its default value to `config/flags.js`. The flag must match `solutions/FLAGS.md`.
4. Set `implemented: true` for the challenge in `config/challenges.js`.
5. Add `solutions/<number>-<short-name>.md` (English write-up) and a solve script
   (`solutions/<number>-<short-name>.js`, run with `node solutions/<file>.js [base_url]`,
   prints the flag).
6. Add unit tests in `test/unit/` and a Gherkin feature in `features/` (RED, GREEN, BLUE commits).
7. Run `npm run lint`, `npm run check:text`, `npm test`, `npm run bdd` and `test/smoke.sh`, then open
   a pull request to `main`. Do not merge it yourself.

## Default accounts

| User | Password | Role |
|---|---|---|
| alice | `alice2026!` | customer |
| bob | `B0b-the-builder` | customer |

Other accounts exist; finding them is part of the game.
