// Challenges 10-12 (owner D): Broken Authentication.
// A player must be able to find each page and its target account from the scoreboard alone.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { startShop } = require('../helpers/server');
const { Client } = require('../helpers/client');
const flag = require('../../config/flags');

let shop;
before(async () => { shop = await startShop(); });
after(() => shop.close());

// The scoreboard row of a challenge.
const row = async (id) => (await new Client(shop.url).get('/score-board')).text
  .split(`<tr id="challenge-${id}"`)[1].split('</tr>')[0];

for (const id of [10, 11, 12]) {
  test(`${id}: the scoreboard links to the page of the challenge`, async () => {
    const link = (await row(id)).match(/href="([^"]+)"/);
    assert.ok(link, 'no link in the row');
    const page = await new Client(shop.url).get(link[1]);
    assert.equal(page.status, 200);
    assert.match(page.text, new RegExp(`Challenge ${id}`));
  });
}

test('the other challenges have no link: finding the page is part of the game', async () => {
  for (const id of [0, 1, 3, 5]) assert.doesNotMatch(await row(id), /href=/);
});

test('10: the target account is named, and only its weak password gives the flag', async () => {
  assert.match(await row(10), /intern10/);
  const c = new Client(shop.url);
  const login = (password) => c.post('/challenges/10', { username: 'intern10', password });
  const wrong = await login('letmein');
  assert.equal(wrong.status, 401);
  assert.doesNotMatch(wrong.text, /CMCTF/);
  assert.ok((await login('password123')).text.includes(flag(10)));
});

test('11: the administrator is named, and only an edited cookie gives the flag', async () => {
  assert.match(await row(11), /ops_lead/);
  const c = new Client(shop.url);
  await c.post('/challenges/11', { username: 'ops_lead', remember: '1' });
  const cookie = Buffer.from(decodeURIComponent(c.cookies.get('remember_11')), 'base64').toString();
  assert.equal(cookie, 'ops_lead:user');
  assert.doesNotMatch((await c.get('/challenges/11')).text, /CMCTF/);
  c.cookies.set('remember_11', encodeURIComponent(Buffer.from('ops_lead:admin').toString('base64')));
  assert.ok((await c.get('/challenges/11')).text.includes(flag(11)));
});

test('12: the hint is enough to guess the secret, and only a signed admin token gives the flag', async () => {
  const c = new Client(shop.url);
  const sample = (await c.get('/challenges/12')).text.match(/[\w-]+\.[\w-]{43}/)[0];
  const sign = (payload, secret) => crypto.createHmac('sha256', secret).update(payload).digest('base64url');

  const hint = (await row(12)).match(/<summary>Hint<\/summary>([^<]*)/)[1];
  const pattern = hint.match(/dev-\?+-secret/);
  assert.ok(pattern, 'the hint should give the shape of the secret');
  const words = ['test', 'demo', 'weak', 'shop', 'fake']; // a player would use a full word list
  const [payload, signature] = sample.split('.');
  const secret = words.map((w) => pattern[0].replace(/\?+/, w)).find((s) => sign(payload, s) === signature);
  assert.ok(secret, 'no candidate matches the sample token');

  const admin = Buffer.from(JSON.stringify({ sub: 'guest12', role: 'admin' })).toString('base64url');
  assert.doesNotMatch((await c.post('/challenges/12', { token: `${admin}.${signature}` })).text, /CMCTF/);
  assert.ok((await c.post('/challenges/12', { token: `${admin}.${sign(admin, secret)}` })).text.includes(flag(12)));
});
