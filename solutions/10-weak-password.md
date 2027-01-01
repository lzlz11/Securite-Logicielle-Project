# Challenge 10 — Weak Password

* **Category:** Broken Authentication
* **Difficulty:** 1 (`★☆☆`)
* **Route:** `/challenges/10`

## Vulnerability
The login handler for Challenge 10 validates weak credentials without brute-force protection or rate limiting, allowing predictable credentials (`intern10` / `password123`) to succeed.

## How to Solve
1. The scoreboard names the account (`intern10`) and links to the page. Try the most common passwords.
2. Open `/challenges/10` in the browser or send a `POST` request with `username=intern10` and `password=password123`.
3. Read the revealed flag (`CMCTF{...}`) and submit it on `/score-board`.
4. You can also run `node solutions/10-weak-password.js [base_url]`.

## Remediation
* Enforce strong password policies and store passwords using slow, salted hashing algorithms (`Argon2id` or `bcrypt`).
* Add rate limiting and account lockout/throttling mechanisms on authentication endpoints.
