// Single shared SQLite connection. Models are the ONLY place that talk to the database.
const fs = require('fs');
const path = require('path');
// Node's built-in SQLite (node:sqlite, Node >= 22.13): no native module to compile.
const { DatabaseSync } = require('node:sqlite');
const config = require('../config');
const flag = require('../config/flags');

const db = new DatabaseSync(config.dbFile);
db.exec('PRAGMA foreign_keys = ON');

// Small helper: run fn inside a transaction, roll back on error.
db.transaction = (fn) => (...args) => {
  db.exec('BEGIN');
  try { const r = fn(...args); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
};

// Starts again from a new file: players can get a shell (challenge 3), so the old one may be
// deleted or damaged, and then no SQL works on it any more.
function reset() {
  try { db.close(); } catch { /* already closed by a reset that failed */ }
  for (const suffix of ['', '-journal', '-wal', '-shm']) {
    fs.rmSync(config.dbFile + suffix, { recursive: true, force: true });
  }
  db.open();
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(fs.readFileSync(path.join(__dirname, '..', 'data', 'schema.sql'), 'utf8'));
  const seed = require('../data/seed');
  const insUser = db.prepare('INSERT INTO users (username, email, password, role, balance) VALUES (@username, @email, @password, @role, @balance)');
  const insProduct = db.prepare('INSERT INTO products (name, description, price, category, image, hidden) VALUES (@name, @description, @price, @category, @image, @hidden)');
  const insReview = db.prepare('INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)');
  const insCoupon = db.prepare('INSERT INTO coupons (code, discount) VALUES (?, ?)');
  const insSecret = db.prepare('INSERT INTO secrets (name, value) VALUES (?, ?)');
  const insOrder = db.prepare('INSERT INTO orders (user_id, total, note) VALUES (?, ?, ?)');
  const insItem = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)');
  const price = db.prepare('SELECT price FROM products WHERE id = ?');

  db.transaction(() => {
    seed.users.forEach((u) => insUser.run(u));
    seed.products.forEach((p) => insProduct.run(p));
    seed.reviews.forEach((r) => insReview.run(...r));
    seed.coupons.forEach((c) => insCoupon.run(...c));
    seed.secrets.forEach(([name, value]) => insSecret.run(name, value));
    insSecret.run('search_flag', flag(2)); // CHALLENGE 2: only reachable through the search injection
    seed.orders.forEach(([userId, note, items]) => {
      const total = items.reduce((s, [pid, q]) => s + price.get(pid).price * q, 0);
      const { lastInsertRowid } = insOrder.run(userId, Math.round(total * 100) / 100, note);
      items.forEach(([pid, q]) => insItem.run(lastInsertRowid, pid, q, price.get(pid).price));
    });
  })();
}

module.exports = { db, reset };
