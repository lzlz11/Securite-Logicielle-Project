## What this PR does

<!-- Challenge number and name, or the change, in one or two sentences. -->

## Checklist

- [ ] Developed test-first: separate `RED`, `GREEN` and `BLUE` commits (see CONTRIBUTING.md)
- [ ] `npm run lint`, `npm run check:text`, `npm test` and `npm run bdd` pass locally
- [ ] `test/smoke.sh` passes on a fresh server
- [ ] Vulnerable code marked with `// CHALLENGE <n>: ...`
- [ ] Flag read with `require('../config/flags')(<n>)`, default added, matches `solutions/FLAGS.md`
- [ ] `implemented: true` set in `config/challenges.js`
- [ ] Write-up `solutions/<n>-<name>.md` and solve script `solutions/<n>-<name>.js`
- [ ] Unit tests and a Gherkin feature (attacker and normal user scenarios)
- [ ] Everything in English, no generated-by notes or co-author trailers

**Do not merge this PR yourself.** Ask Mouzheng (@petitlang) for a review; only Mouzheng merges.
Merging into `main` deploys automatically to the shared server.
