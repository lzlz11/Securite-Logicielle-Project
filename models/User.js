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
    // CHALLENGE 1: the username is concatenated into the SQL query instead of being bound as a
    // parameter, so a quote in it breaks out of the string (e.g. username `admin' --`).
    // The password is hashed first, so only the username is injectable.
    return db.prepare(`SELECT ${PUBLIC_FIELDS} FROM users WHERE username = '${username}' AND password = '${hash(password)}'`)
      .get();
  },
  ROLES: ['customer', 'admin'],
  create({ username, email, password, role = 'customer' }) {
    const info = db.prepare('INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)')
      .run(username, email, hash(password), role);
    return this.findById(info.lastInsertRowid);
  },
  updateBalance(id, balance) {
    db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(balance, id);
  },
  all() {
    return db.prepare(`SELECT ${PUBLIC_FIELDS} FROM users ORDER BY id`).all();
  },
};
