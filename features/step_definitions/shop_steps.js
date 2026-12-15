const assert = require('node:assert/strict');
const path = require('path');
const { Given, When, Then } = require('@cucumber/cucumber');
const { flagIn } = require('../../test/helpers/client');
const flag = require('../../config/flags');

// Gherkin strings cannot easily hold the temp folder of the flag file: {flag_dir} stands for it.
const expand = (s) => s.replace('{flag_dir}', path.dirname(process.env.SERVER_FLAG_FILE));

Given('I am a visitor', function () {});

Given('I am logged in as {string} with password {string}', async function (username, password) {
  assert.equal((await this.client.login(username, password)).status, 302);
});

Given('I am logged in as admin through the login injection', async function () {
  assert.equal((await this.client.login("admin' --", 'anything')).status, 302);
});

When('I log in with username {string} and password {string}', async function (username, password) {
  this.page = await this.client.login(username, password);
});

When('I search for {string}', async function (term) {
  this.page = await this.client.get(`/products?q=${encodeURIComponent(term)}`);
});

When('I open {string}', async function (url) {
  this.page = await this.client.get(url);
});

When('I ping {string}', async function (host) {
  this.page = await this.client.post('/admin/tools/ping', { host: expand(host) });
});

When('I register as {string} with the extra field {string} set to {string}', async function (username, field, value) {
  this.page = await this.client.post('/register', { username, email: `${username}@b.io`, password: 'secret1', [field]: value });
  assert.equal(this.page.status, 302);
});

When('I register as {string} with no extra field', async function (username) {
  this.page = await this.client.post('/register', { username, email: `${username}@b.io`, password: 'secret1' });
  assert.equal(this.page.status, 302);
});

When('I submit the flag {string} for challenge {int}', async function (value, id) {
  await this.client.post('/score-board', { challengeId: String(id), flag: value });
});

When('I submit the real flag of challenge {int}', async function (id) {
  await this.client.post('/score-board', { challengeId: String(id), flag: flag(id) });
});

Then('I am logged in as {string}', async function (username) {
  assert.equal(this.page.status, 302);
  this.page = await this.client.get('/profile');
  assert.match(this.page.text, new RegExp(`<td>${username}</td>`));
});

Then('the login is refused', function () {
  assert.equal(this.page.status, 401);
  assert.match(this.page.text, /Invalid username or password/);
});

Then('the page shows the flag of challenge {int}', function (id) {
  assert.ok(this.page.text.includes(flag(id)), `flag ${id} not found`);
});

Then('the page shows no flag', function () {
  assert.equal(flagIn(this.page.text), null);
});

Then('the page contains {string}', function (text) {
  assert.ok(this.page.text.includes(text), `"${text}" not found`);
});

Then('the page status is {int}', function (status) {
  assert.equal(this.page.status, status);
});

Then('the loyalty cookie holds the flag of challenge {int}', function (id) {
  assert.equal(decodeURIComponent(this.client.cookies.get('cm_loyalty') || ''), flag(id));
});

Then('the scoreboard shows {string}', async function (text) {
  this.page = await this.client.get('/score-board');
  assert.ok(this.page.text.includes(text), `"${text}" not found`);
});
