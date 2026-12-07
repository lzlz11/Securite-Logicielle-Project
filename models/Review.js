const { db } = require('./db');

module.exports = {
  forProduct(productId) {
    return db.prepare(`SELECT r.*, u.username FROM reviews r JOIN users u ON u.id = r.user_id
                       WHERE r.product_id = ? ORDER BY r.created_at DESC, r.id DESC`).all(productId);
  },
  create({ productId, userId, rating, comment }) {
    db.prepare('INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)')
      .run(productId, userId, rating, comment);
  },
};
