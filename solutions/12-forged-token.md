# Challenge 12 — Forged Token

* **Category:** Broken Authentication
* **Difficulty:** 3 (`★★★`)
* **Route:** `/challenges/12`

## Vulnerability
Challenge 12 relies on an HMAC-SHA256 signed token with a weak or default secret (`CHALLENGE_12_SECRET` falling back to a predictable default) and authorizes based on the `role` claim when the signature is valid.

## How to Solve
1. Inspect the token structure (`payload.signature`) on `/challenges/12`, linked on the scoreboard. The signature is the HMAC-SHA256 of the payload.
2. The hint gives the shape of the secret, `dev-????-secret`. Sign the payload of the sample token with every four-letter word of an English word list until the signature matches: the secret is `dev-weak-secret`.
3. Construct a payload with administrative privileges (`role: "admin"`), sign it with HMAC-SHA256 using the challenge secret, and submit the token to `/challenges/12` to get the flag (`CMCTF{...}`).
4. Submit the flag on `/score-board`, or run `node solutions/12-forged-token.js [base_url]`.

## Remediation
* Use a strong, high-entropy secret stored securely in environment/secrets management (never a weak fallback literal).
* Perform constant-time signature verification and strictly validate claims (`role`, `sub`, expiration, and issuer/audience if applicable).
