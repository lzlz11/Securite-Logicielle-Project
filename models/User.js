const crypto = require('crypto');
const { db } = require('./db');

const hash = (pwd) => crypto.createHash('sha256').update(pwd).digest('hex');
const PUBLIC_FIELDS = 'id, username, email, role, balance, avatar, created_at';

module.exports = {
  hash,
  findById(id) {
    return db.prepare(`SELECT ${PUBLIC_FIELDS} FROM users WHERE id = ?`).get(id);
  },
  findByUsername(username) {
    return db.prepare(`SELECT ${PUBLIC_FIELDS} FROM users WHERE username = ?`).get(username);
  },
  findByCredentials(username, password) {
    return db.prepare(`SELECT ${PUBLIC_FIELDS} FROM users WHERE username = ? AND password = ?`)
      .get(username, hash(password));
  },
  create({ username, email, password }) {
    const info = db.prepare('INSERT INTO users (username, email, password) VALUES (?, ?, ?)')
      .run(username, email, hash(password));
    return this.findById(info.lastInsertRowid);
  },
  updateBalance(id, balance) {
    db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(balance, id);
  },
  all() {
    return db.prepare(`SELECT ${PUBLIC_FIELDS} FROM users ORDER BY id`).all();
  },
};
