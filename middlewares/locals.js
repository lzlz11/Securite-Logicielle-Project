// Makes the logged-in user, cart size and flash message available to every view.
const User = require('../models/User');

module.exports = (req, res, next) => {
  res.locals.user = req.session.userId ? User.findById(req.session.userId) : null;
  res.locals.cartCount = (req.session.cart || []).reduce((s, l) => s + l.quantity, 0);
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  res.locals.path = req.path;
  next();
};
