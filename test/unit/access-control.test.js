// Challenges 4-6: Broken Access Control.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startShop } = require('../helpers/server');
const { Client, flagIn } = require('../helpers/client');
const flag = require('../../config/flags');

let shop;
before(async () => { shop = await startShop(); });
after(() => shop.close());

const loggedIn = async (username, password) => {
  const c = new Client(shop.url);
  assert.equal((await c.login(username, password)).status, 302);
  return c;
};
const alice = () => loggedIn('alice', 'alice2026!');

// Challenge 4 - Someone Else's Order (IDOR)
test('challenge 4: a customer can read the order of another customer and gets the flag', async () => {
  const page = await (await alice()).get('/orders/2'); // bob's order
  assert.equal(page.status, 200);
  assert.match(page.text, /Order #2/);
  assert.equal(flagIn(page.text), flag(4));
});

test('challenge 4: a customer reads their own order without a flag', async () => {
  const page = await (await alice()).get('/orders/1');
  assert.equal(page.status, 200);
  assert.equal(flagIn(page.text), null);
});

test('challenge 4: orders still need a login and unknown ids are 404', async () => {
  assert.equal((await new Client(shop.url).get('/orders/2')).status, 302);
  assert.equal((await (await alice()).get('/orders/9999')).status, 404);
});

// Challenge 5 - Hidden Back Office
test('challenge 5: a customer reaches the user management page and gets the flag', async () => {
  const page = await (await alice()).get('/admin/users');
  assert.equal(page.status, 200);
  assert.match(page.text, /bob@campusmart\.local/);
  assert.equal(flagIn(page.text), flag(5));
});

test('challenge 5: the menu link is only hidden for customers', async () => {
  const home = (await (await alice()).get('/')).text;
  assert.match(home, /<a href="\/admin\/users" class="admin-only" hidden>/);
});

test('challenge 5: anonymous visitors are sent to the login page', async () => {
  assert.equal((await new Client(shop.url).get('/admin/users')).status, 302);
});

test('challenge 5: the administrator sees the page without a flag', async () => {
  const c = new Client(shop.url);
  await c.login("admin' --", 'x'); // challenge 1 gives an admin session
  await c.get('/profile'); // consume the challenge 1 flash message
  const page = await c.get('/admin/users');
  assert.equal(page.status, 200);
  assert.equal(flagIn(page.text), null);
});

// Challenge 6 - Self-Promotion (mass assignment)
test('challenge 6: registering with an extra role field creates an administrator', async () => {
  const c = new Client(shop.url);
  const res = await c.post('/register', { username: 'mallory', email: 'mallory@evil.io', password: 'secret1', role: 'admin' });
  assert.equal(res.status, 302);
  const home = await c.get('/');
  assert.ok(home.text.includes(flag(6)), 'flag 6 not in the welcome message');
  const profile = await c.get('/profile');
  assert.match(profile.text, /<td>admin<\/td>/);
  assert.ok(profile.text.includes(flag(6)), 'flag 6 not on /profile');
  assert.equal((await c.get('/admin/tools')).status, 200);
});

test('challenge 6: a normal registration creates a customer and shows no flag', async () => {
  const c = new Client(shop.url);
  await c.post('/register', { username: 'honest', email: 'honest@b.io', password: 'secret1' });
  assert.equal(flagIn((await c.get('/')).text), null);
  const profile = await c.get('/profile');
  assert.match(profile.text, /<td>customer<\/td>/);
  assert.equal(flagIn(profile.text), null);
  assert.equal((await c.get('/admin/tools')).status, 403);
});

test('challenge 6: an unknown role is refused', async () => {
  const c = new Client(shop.url);
  const res = await c.post('/register', { username: 'weird', email: 'weird@b.io', password: 'secret1', role: 'superuser' });
  assert.equal(res.status, 400);
});
