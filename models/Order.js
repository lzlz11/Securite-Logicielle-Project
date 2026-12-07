const { db } = require('./db');

module.exports = {
  forUser(userId) {
    return db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(userId);
  },
  findById(id) {
    return db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  },
  items(orderId) {
    return db.prepare(`SELECT oi.*, p.name, p.image FROM order_items oi JOIN products p ON p.id = oi.product_id
                       WHERE oi.order_id = ?`).all(orderId);
  },
  // Creates the order and its lines in one transaction; returns the new order id.
  create({ userId, total, note, lines }) {
    return db.transaction(() => {
      const { lastInsertRowid } = db.prepare('INSERT INTO orders (user_id, total, note) VALUES (?, ?, ?)')
        .run(userId, total, note || '');
      const ins = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)');
      lines.forEach((l) => ins.run(lastInsertRowid, l.product.id, l.quantity, l.product.price));
      return lastInsertRowid;
    })();
  },
};
