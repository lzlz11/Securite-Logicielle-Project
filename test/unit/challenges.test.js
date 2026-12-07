// Catalogue consistency: every implemented challenge must have a flag that matches its hash.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const challenges = require('../../config/challenges');
const flag = require('../../config/flags');

const flagsMd = fs.readFileSync(path.join(__dirname, '..', '..', 'solutions', 'FLAGS.md'), 'utf8');
const documented = Object.fromEntries([...flagsMd.matchAll(/^\| (\d+) \| (CMCTF\{[^}]+\}) \|$/gm)].map((m) => [m[1], m[2]]));

test('challenge ids are unique and numbered from 0', () => {
  assert.deepEqual(challenges.map((c) => c.id), challenges.map((_, i) => i));
});

for (const c of challenges.filter((x) => x.implemented)) {
  test(`challenge ${c.id} (${c.name}): runtime flag matches solutions/FLAGS.md and its hash`, () => {
    assert.ok(flag(c.id), 'missing default in config/flags.js');
    assert.equal(flag(c.id), documented[c.id]);
    assert.equal(challenges.sha(flag(c.id)), c.flagHash);
  });
}
