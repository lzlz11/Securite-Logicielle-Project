// Scoreboard progress belongs to the player (the browser), not to a shop account.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startShop } = require('../helpers/server');
const { Client } = require('../helpers/client');
const flag = require('../../config/flags');

let shop;
before(async () => { shop = await startShop(); });
after(() => shop.close());

const solved = async (client) => Number((await client.get('/score-board')).text.match(/(\d+) of \d+ solved/)[1]);

test('logging in and out keeps the score', async () => {
  const c = new Client(shop.url);
  await c.post('/score-board', { challengeId: '0', flag: flag(0) });
  assert.equal(await solved(c), 1);

  await c.login('alice', 'alice2026!');
  assert.equal(await solved(c), 1, 'the login should keep the score');
  await c.post('/score-board', { challengeId: '1', flag: flag(1) });

  await c.post('/logout', {});
  assert.equal(await solved(c), 2, 'the logout should keep the score');
  assert.equal((await c.get('/profile')).status, 302, 'the player should be logged out');
});

test('a login still gets a new session id and logout empties the cart', async () => {
  const c = new Client(shop.url);
  await c.post('/cart/add', { productId: '1', quantity: '1' });
  const before = c.cookies.get('cm.sid');
  await c.login('alice', 'alice2026!');
  assert.notEqual(c.cookies.get('cm.sid'), before);

  await c.post('/cart/add', { productId: '1', quantity: '1' });
  await c.post('/logout', {});
  assert.match((await c.get('/cart')).text, /empty/i);
});
