const Product = require('../models/Product');
const Review = require('../models/Review');
const { visit } = require('../bot/visitor');
const flag = require('../config/flags');

exports.list = (req, res) => {
  const q = (req.query.q || '').trim();
  const category = req.query.category || '';
  // CHALLENGE 7: the "loyalty" cookie is left readable by JavaScript (httpOnly: false), so the
  // reflected XSS in the search heading can steal it. Players get a worthless one: the flag is in
  // the cookie of the support employee (see report below).
  res.cookie('cm_loyalty', 'guest', { httpOnly: false, sameSite: 'lax' });
  let products;
  let searchError = null;
  try {
    products = q ? Product.search(q) : Product.all();
  } catch (e) {
    // CHALLENGE 2: the raw database error is shown to the user, which helps building the injection.
    products = [];
    searchError = e.message;
  }
  if (category) products = products.filter((p) => p.category === category);
  res.render('products/list', { title: 'Products', products, q, category, categories: Product.categories(), searchError });
};

// CHALLENGE 7: the victim of the reflected XSS. A support employee opens the search a player reports.
exports.report = async (req, res, next) => {
  const page = `/products?q=${encodeURIComponent(String(req.body.q || ''))}`;
  try {
    const text = await visit('Support', req.socket.localPort, page, `cm_loyalty=${flag(7)}`);
    req.session.flash = { type: 'success', text: `Thanks for the report. ${text}` };
    res.redirect(page);
  } catch (e) {
    next(e);
  }
};

exports.detail = (req, res, next) => {
  const product = Product.findById(Number(req.params.id));
  if (!product) return next();
  res.render('products/detail', { title: product.name, product, reviews: Review.forProduct(product.id) });
};

exports.addReview = (req, res, next) => {
  const product = Product.findById(Number(req.params.id));
  if (!product) return next();
  const rating = Math.min(5, Math.max(1, parseInt(req.body.rating, 10) || 5));
  const comment = String(req.body.comment || '').trim().slice(0, 1000);
  if (comment) {
    Review.create({ productId: product.id, userId: req.session.userId, rating, comment });
    req.session.flash = { type: 'success', text: 'Thanks for your review!' };
  }
  res.redirect(`/products/${product.id}#reviews`);
};
