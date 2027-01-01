# Challenge 11 — Remember Me

* **Category:** Broken Authentication
* **Difficulty:** 2 (`★★☆`)
* **Route:** `/challenges/11`

## Vulnerability
The `remember_11` cookie encodes session/role data in Base64 (`username:role`) rather than signing or encrypting it on the server, allowing client-side manipulation to claim `ops_lead:admin`.

## How to Solve
1. Visit `/challenges/11` (linked on the scoreboard, which also names the administrator, `ops_lead`) and inspect how the `remember_11` cookie is set and decoded (`base64` of `username:role`).
2. Encode `ops_lead:admin` in Base64, send it in the `remember_11` cookie to `/challenges/11`, and retrieve the flag (`CMCTF{...}`).
3. Submit the flag on `/score-board`, or run `node solutions/11-remember-me.js [base_url]`.

## Remediation
* Never trust client-controlled or merely Base64-encoded cookies for privilege or role decisions.
* Store high-entropy, revocable session/remember tokens on the server and set `HttpOnly`, `Secure`, and appropriate `SameSite` cookie attributes.
