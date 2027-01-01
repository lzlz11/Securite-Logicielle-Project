const Order = require('../models/Order');
const flag = require('../config/flags');

exports.list = (req, res) => {
  res.render('orders/list', { title: 'My orders', orders: Order.forUser(req.session.userId) });
};

exports.detail = (req, res, next) => {
  const order = Order.findById(Number(req.params.id));
  // CHALLENGE 4: the order is loaded by its id only. Nothing checks that it belongs to the
  // logged-in user, so changing the number in the URL shows any customer's order (IDOR).
  if (!order) return next();
  const idorFlag = order.user_id !== req.session.userId ? flag(4) : null;
  res.render('orders/detail', { title: `Order #${order.id}`, order, items: Order.items(order.id), idorFlag });
};
