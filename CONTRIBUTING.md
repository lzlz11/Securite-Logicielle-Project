# Contributing to CampusMart

## Branches and pull requests

1. Work on your own branch, never directly on `main`:
   `git checkout -b challenge-<number>-<short-name>` (or `<your-name>/<topic>`).
2. Push your branch and open a pull request to `main`. Fill in the checklist of the template.
3. **Never merge a pull request yourself, not even your own one.** Tell Mouzheng (@petitlang)
   first; only Mouzheng reviews and merges. `CODEOWNERS` requests that review automatically.
4. A merge into `main` is deployed automatically to the shared server within about 5 minutes
   (see README, "Continuous deployment"). A broken `main` means a broken live CTF.

## Test-first development (RED / GREEN / BLUE)

Every challenge and every behaviour change is developed test-first, with one commit per phase:

| Phase | Commit message starts with | What the commit contains |
|---|---|---|
| RED | `RED:` | New tests only. They must fail, for the expected reason (run them and check). |
| GREEN | `GREEN:` | The smallest code change that makes them pass. All other tests stay green. |
| BLUE | `BLUE:` | Refactoring only: no behaviour change, tests unchanged and green. |

For a challenge, write both:

- **Unit tests** in `test/unit/` (Node's built-in `node:test`). `test/helpers/server.js` starts the
  shop on a random port with a fresh database; `test/helpers/client.js` keeps cookies like a browser.
- **A Gherkin feature** in `features/<number>_<name>.feature` with at least one attacker scenario
  (the exploit reveals the flag) and one normal user scenario (the feature still works and shows no
  flag). Step definitions go in `features/step_definitions/`; reuse the existing steps when possible.

Scenarios that need a POSIX shell are tagged `@posix` (skipped on Windows, run in CI).

## Commands

```bash
npm ci                 # install
npm run lint           # ESLint (recommended rules)
npm run check:text     # fails on non-English text in tracked files
npm test               # unit tests
npm run bdd            # Cucumber scenarios
bash test/smoke.sh     # against a running server (default http://localhost:3000)
bash test/isolation.sh # the shell of challenge 3 reaches no other flag (same stack)
bash test/recovery.sh  # health check, watchdog and reset (Linux, stack up with the local port)
```

The same checks run in GitHub Actions on every pull request (`.github/workflows/ci.yml`), plus a
Docker build with the hardened compose file, the smoke test, every solve script,
`test/isolation.sh` and `test/recovery.sh`.

## Rules for the content

- English only: code, comments, commit messages, write-ups.
- Flags only in `config/flags.js` (defaults) and `solutions/FLAGS.md`; their SHA-256 in
  `config/flag-hashes.json`. `test/unit/challenges.test.js` checks that the three agree.

## Repository settings (for the repository owner)

These protections cannot be stored in the repository; the owner enables them once in
GitHub > Settings > Branches > Add branch ruleset (or "Add rule") for `main`:

1. Require a pull request before merging, with **1 approval**.
2. **Require review from Code Owners** (uses `.github/CODEOWNERS`, i.e. @petitlang).
3. Dismiss stale approvals when new commits are pushed.
4. Require status checks to pass: `Lint and tests` and `Docker smoke test` (from `ci.yml`).
5. Block force pushes and deletions.
6. Optionally restrict who can merge (bypass list) to @petitlang.
