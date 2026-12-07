const Product = require('../models/Product');

exports.index = (req, res) => {
  const products = Product.all();
  res.render('home', { title: 'Home', featured: products.slice(0, 8), categories: Product.categories() });
};
