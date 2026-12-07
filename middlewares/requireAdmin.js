module.exports = (req, res, next) => {
  if (!res.locals.user || res.locals.user.role !== 'admin') {
    return res.status(403).render('error', { title: 'Forbidden', message: 'Administrators only.' });
  }
  next();
};
