const { db } = require('./db');

module.exports = {
  all() {
    return db.prepare('SELECT * FROM products WHERE hidden = 0 ORDER BY id').all();
  },
  findById(id) {
    return db.prepare('SELECT * FROM products WHERE id = ? AND hidden = 0').get(id);
  },
  search(term) {
    return db.prepare('SELECT * FROM products WHERE hidden = 0 AND (name LIKE ? OR description LIKE ?) ORDER BY id')
      .all(`%${term}%`, `%${term}%`);
  },
  categories() {
    return db.prepare('SELECT DISTINCT category FROM products WHERE hidden = 0 ORDER BY category').all().map((r) => r.category);
  },
};
