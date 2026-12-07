// The cart lives in the session: [{ productId, quantity }]
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const User = require('../models/User');

const round = (n) => Math.round(n * 100) / 100;

function cartLines(session) {
  return (session.cart || [])
    .map((l) => ({ product: Product.findById(l.productId), quantity: l.quantity }))
    .filter((l) => l.product);
}

function totals(session) {
  const lines = cartLines(session);
  const subtotal = round(lines.reduce((s, l) => s + l.product.price * l.quantity, 0));
  const coupon = session.coupon || null;
  const discount = coupon ? round(subtotal * coupon.discount / 100) : 0;
  return { lines, subtotal, coupon, discount, total: round(subtotal - discount) };
}

exports.show = (req, res) => res.render('cart', { title: 'Cart', ...totals(req.session) });

exports.add = (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = Math.max(1, parseInt(req.body.quantity, 10) || 1);
  if (Product.findById(productId)) {
    req.session.cart = req.session.cart || [];
    const line = req.session.cart.find((l) => l.productId === productId);
    if (line) line.quantity += quantity; else req.session.cart.push({ productId, quantity });
    req.session.flash = { type: 'success', text: 'Added to cart.' };
  }
  res.redirect(req.get('Referer') || '/cart');
};

exports.update = (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = parseInt(req.body.quantity, 10) || 0;
  req.session.cart = (req.session.cart || [])
    .map((l) => (l.productId === productId ? { ...l, quantity } : l))
    .filter((l) => l.quantity > 0);
  res.redirect('/cart');
};

exports.applyCoupon = (req, res) => {
  const coupon = Coupon.findByCode(String(req.body.code || '').trim().toUpperCase());
  if (!coupon || coupon.used) {
    req.session.flash = { type: 'error', text: 'Invalid or already used coupon.' };
  } else {
    req.session.coupon = { id: coupon.id, code: coupon.code, discount: coupon.discount };
    req.session.flash = { type: 'success', text: `Coupon ${coupon.code} applied (-${coupon.discount}%).` };
  }
  res.redirect('/cart');
};

exports.checkout = (req, res) => {
  const { lines, total, coupon } = totals(req.session);
  const user = res.locals.user;
  if (!lines.length) {
    req.session.flash = { type: 'error', text: 'Your cart is empty.' };
    return res.redirect('/cart');
  }
  if (total > user.balance) {
    req.session.flash = { type: 'error', text: 'Not enough credit on your account.' };
    return res.redirect('/cart');
  }
  const orderId = Order.create({ userId: user.id, total, note: String(req.body.note || '').slice(0, 200), lines });
  User.updateBalance(user.id, round(user.balance - total));
  if (coupon) Coupon.markUsed(coupon.id);
  req.session.cart = [];
  req.session.coupon = null;
  req.session.flash = { type: 'success', text: `Order #${orderId} confirmed. Thank you!` };
  res.redirect(`/orders/${orderId}`);
};
