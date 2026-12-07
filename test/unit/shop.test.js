const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startShop } = require('../helpers/server');
const { Client } = require('../helpers/client');

let shop;
before(async () => { shop = await startShop(); });
after(() => shop.close());

test('home page is served', async () => {
  const res = await new Client(shop.url).get('/');
  assert.equal(res.status, 200);
  assert.match(res.text, /CampusMart/);
});
