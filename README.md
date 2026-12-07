# CampusMart CTF

CampusMart is an **intentionally vulnerable** online shop for students, built for the
*Software Security* course at ISEP (Project 2). Players explore the shop, find the hidden
score board, and exploit 15 vulnerabilities (easy / medium / hard) to capture flags
`CMCTF{...}`. The design is inspired by OWASP Juice Shop; the code and challenges are our own.

> **Warning**: never expose this application on the internet. Run it locally or in an isolated VM.

## Quick start

```bash
docker compose up --build
# then open http://localhost:3000
```

Without Docker (Node.js 22.13 or later):

```bash
npm install
npm start
```

The database is reset to its initial state every time the server starts.

## Architecture (MVC)

| Folder | Role |
|---|---|
| `app.js` | Entry point: middlewares and routes |
| `routes/` | Map URLs to controller functions only, no logic |
| `controllers/` | Handle requests: read input, call models, render views |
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
| 1 | Injection | ★ | Admin Login | todo |
| 2 | Injection | ★★ | Leaky Search | todo |
| 3 | Injection | ★★★ | Server Check | todo |
| 4 | Broken Access Control | ★ | Someone Else's Order | todo |
| 5 | Broken Access Control | ★★ | Hidden Back Office | todo |
| 6 | Broken Access Control | ★★★ | Self-Promotion | todo |
| 7 | XSS | ★ | Echo Echo | todo |
| 8 | XSS | ★★ | Poisoned Review | todo |
| 9 | XSS | ★★★ | Avatar Bomb | todo |
| 10 | Broken Authentication | ★ | Weak Password | todo |
| 11 | Broken Authentication | ★★ | Remember Me | todo |
| 12 | Broken Authentication | ★★★ | Forged Token | todo |
| 13 | Business Logic | ★ | Negative Shopping | todo |
| 14 | Business Logic | ★★ | Infinite Coupon | todo |
| 15 | Path Traversal | ★★★ | Invoice Escape | todo |

## Adding a challenge (team workflow)

1. Create a branch: `git checkout -b challenge-<number>-<short-name>`.
2. Put the vulnerable code in the right MVC layer and mark it with a comment
   `// CHALLENGE <number>: <what is vulnerable>`.
3. Make the exploit reveal the flag. Read it with `require('../config/flags')(<number>)` and add
   its default value to `config/flags.js`. The flag must match `solutions/FLAGS.md`.
4. Set `implemented: true` for the challenge in `config/challenges.js`.
5. Add `solutions/<number>-<short-name>.md` (English write-up) and a solve script.
6. Run `test/smoke.sh` on a fresh server, then open a pull request.

## Default accounts

| User | Password | Role |
|---|---|---|
| alice | `alice2026!` | customer |
| bob | `B0b-the-builder` | customer |

Other accounts exist; finding them is part of the game.
