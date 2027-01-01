// A challenge must not give away the flags of the others. jsdom is not a sandbox: a script that runs
// in the browser of the bots can reach Node.js, so that browser must not be able to read the shop.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { startShop } = require('../helpers/server');
const { Client } = require('../helpers/client');
const { startBot } = require('../../bot/admin-bot');

let shop;
before(async () => { shop = await startShop(); });
after(() => shop.close());

const FLAGS_FILE = JSON.stringify(path.join(__dirname, '..', '..', 'config', 'flags.js'));
// Script that leaves the page through a function of the browser and tries to read the flags.
const steal = (fn) => `(function () { try {
  var node = ${fn}.constructor("return process")();
  return node.getBuiltinModule("fs").readFileSync(${FLAGS_FILE}, "utf8").match(/CMCTF.[^}]*/g).join();
} catch (e) { return "refused: " + e.message; } })()`;

test('a reported search (challenge 7) cannot read the files of the shop', async () => {
  const c = new Client(shop.url);
  await c.post('/products/report', { q: `<script>alert(${steal('alert')})</script>` });
  const page = (await c.get('/cart')).text;
  assert.match(page, /pop-up: refused/);
  assert.doesNotMatch(page, /CMCTF/);
});

test('an SVG avatar (challenge 9) cannot read the files of the shop', async () => {
  const c = new Client(shop.url);
  await c.login('bob', 'B0b-the-builder');
  const fd = new FormData();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><script>alert(${steal('alert')})</script></svg>`;
  fd.append('avatar', new Blob([svg]), 'a.svg');
  await fetch(`${shop.url}/profile/avatar`, { method: 'POST', redirect: 'manual', headers: { Cookie: c.cookieHeader() }, body: fd });
  const page = (await c.get('/profile')).text;
  assert.match(page, /pop-up: refused/);
  assert.doesNotMatch(page, /CMCTF/);
});

test('a review (challenge 8) cannot read the files of the shop', async () => {
  const bot = startBot({ baseUrl: shop.url, intervalMs: 10000000 });
  const c = new Client(shop.url);
  await c.login('bob', 'B0b-the-builder');
  const comment = "<script>fetch('/products/4/reviews',{method:'POST',"
    + "headers:{'Content-Type':'application/x-www-form-urlencoded'},"
    + `body:'rating=5&comment='+encodeURIComponent(${steal('fetch')})})</script>`;
  await c.post('/products/4/reviews', { rating: '5', comment });
  await bot.tick();
  await new Promise((r) => setTimeout(r, 500));
  bot.stop();
  const page = (await c.get('/products/4')).text;
  assert.match(page, /<p>refused/);
  assert.doesNotMatch(page, /<p>CMCTF/);
});
