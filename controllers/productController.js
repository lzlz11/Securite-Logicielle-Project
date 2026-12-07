const Product = require('../models/Product');
const Review = require('../models/Review');

exports.list = (req, res) => {
  const q = (req.query.q || '').trim();
  const category = req.query.category || '';
  let products = q ? Product.search(q) : Product.all();
  if (category) products = products.filter((p) => p.category === category);
  res.render('products/list', { title: 'Products', products, q, category, categories: Product.categories() });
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
