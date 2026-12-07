const { db } = require('./db');

module.exports = {
  all() {
    return db.prepare('SELECT * FROM products WHERE hidden = 0 ORDER BY id').all();
  },
  findById(id) {
    return db.prepare('SELECT * FROM products WHERE id = ? AND hidden = 0').get(id);
  },
  search(term) {
    // CHALLENGE 2: the search term is concatenated into the LIKE patterns, so a quote closes the
    // string and UNION SELECT (8 columns, like the products table) can read any other table.
    return db.prepare(`SELECT * FROM products WHERE hidden = 0 AND (name LIKE '%${term}%' OR description LIKE '%${term}%') ORDER BY id`)
      .all();
  },
  categories() {
    return db.prepare('SELECT DISTINCT category FROM products WHERE hidden = 0 ORDER BY category').all().map((r) => r.category);
  },
};
