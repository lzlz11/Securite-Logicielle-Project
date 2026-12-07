const { db } = require('./db');

module.exports = {
  findByCode(code) {
    return db.prepare('SELECT * FROM coupons WHERE code = ?').get(code);
  },
  markUsed(id) {
    db.prepare('UPDATE coupons SET used = 1 WHERE id = ?').run(id);
  },
};
