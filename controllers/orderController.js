const Order = require('../models/Order');

exports.list = (req, res) => {
  res.render('orders/list', { title: 'My orders', orders: Order.forUser(req.session.userId) });
};

exports.detail = (req, res, next) => {
  const order = Order.findById(Number(req.params.id));
  if (!order || order.user_id !== req.session.userId) return next();
  res.render('orders/detail', { title: `Order #${order.id}`, order, items: Order.items(order.id) });
};
