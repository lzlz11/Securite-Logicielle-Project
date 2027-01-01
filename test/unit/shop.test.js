// Base shop behaviour that every challenge must keep working.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startShop } = require('../helpers/server');
const { Client } = require('../helpers/client');

let shop;
before(async () => { shop = await startShop(); });
after(() => shop.close());

const alice = async () => {
  const c = new Client(shop.url);
  await c.login('alice', 'alice2026!');
  return c;
};

test('public pages are served', async () => {
  const c = new Client(shop.url);
  for (const p of ['/', '/products', '/products?q=mug', '/products?category=Gifts', '/products/1', '/cart', '/login', '/register', '/robots.txt']) {
    assert.equal((await c.get(p)).status, 200, p);
  }
});

test('unknown pages return 404', async () => {
  assert.equal((await new Client(shop.url).get('/nope')).status, 404);
});

test('login succeeds with the right password and fails with a wrong one', async () => {
  const c = new Client(shop.url);
  assert.equal((await c.login('alice', 'wrong')).status, 401);
  const ok = await c.login('alice', 'alice2026!');
  assert.equal(ok.status, 302);
  assert.match((await c.get('/profile')).text, /alice@campusmart\.local/);
});

test('register rejects invalid input and accepts a valid account', async () => {
  const c = new Client(shop.url);
  const bad = [
    { username: 'a', email: 'a@b.io', password: 'secret1' },
    { username: 'valid_user', email: 'not-an-email', password: 'secret1' },
    { username: 'valid_user', email: 'v@b.io', password: '123' },
    { username: 'alice', email: 'other@b.io', password: 'secret1' },
    { username: "o'brien", email: 'o@b.io', password: 'secret1' },
  ];
  for (const form of bad) assert.equal((await c.post('/register', form)).status, 400, JSON.stringify(form));
  assert.equal((await c.post('/register', { username: 'newbie', email: 'newbie@b.io', password: 'secret1' })).status, 302);
});

test('pages that need an account redirect to the login page', async () => {
  const res = await new Client(shop.url).get('/orders');
  assert.equal(res.status, 302);
  assert.match(res.location, /^\/login\?next=/);
});

test('cart total applies a coupon and checkout creates an order', async () => {
  const c = await alice();
  await c.post('/cart/add', { productId: '5', quantity: '2' });
  await c.post('/cart/coupon', { code: 'welcome10' });
  assert.match((await c.get('/cart')).text, /11\.70 €/);
  const checkout = await c.post('/checkout', { note: 'hi' });
  assert.equal(checkout.status, 302);
  assert.equal((await c.get(checkout.location)).status, 200);
});

test('a customer sees their own order', async () => {
  const c = await alice();
  assert.equal((await c.get('/orders/1')).status, 200); // alice's seeded order
  // Other customers' orders are readable on purpose: challenge 4 (test/unit/access-control.test.js).
});

test('reviews are rendered as raw HTML (challenge 8: stored XSS)', async () => {
  const c = await alice();
  await c.post('/products/5/reviews', { rating: '4', comment: '<b>bold</b>' });
  const page = (await c.get('/products/5')).text;
  assert.match(page, /<b>bold<\/b>/);
  assert.doesNotMatch(page, /&lt;b&gt;bold/);
});

test('the scoreboard accepts the tutorial flag and rejects a wrong one', async () => {
  const c = new Client(shop.url);
  await c.post('/score-board', { challengeId: '0', flag: 'CMCTF{wrong}' });
  assert.match((await c.get('/score-board')).text, /0 of 16 solved/);
  await c.post('/score-board', { challengeId: '0', flag: 'CMCTF{r0b0ts_t0ld_m3_wh3r3_t0_l00k}' });
  assert.match((await c.get('/score-board')).text, /1 of 16 solved/);
});

test('the admin tools are refused to customers and anonymous visitors', async () => {
  assert.equal((await new Client(shop.url).get('/admin/tools')).status, 302);
  assert.equal((await (await alice()).get('/admin/tools')).status, 403);
});
