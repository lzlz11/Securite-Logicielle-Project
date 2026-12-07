module.exports = (req, res, next) => {
  if (!req.session.userId) {
    req.session.flash = { type: 'error', text: 'Please log in first.' };
    return res.redirect('/login?next=' + encodeURIComponent(req.originalUrl));
  }
  next();
};
