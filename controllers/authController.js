const User = require('../models/User');
const flag = require('../config/flags');

const safeNext = (n) => (typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') ? n : '/');

exports.showLogin = (req, res) => res.render('auth/login', { title: 'Login', next: req.query.next || '/' });

exports.login = (req, res) => {
  const { username = '', password = '' } = req.body;
  let user;
  try {
    user = User.findByCredentials(username, password);
  } catch (e) {
    user = null; // a broken query is just a failed login
  }
  if (!user) {
    return res.status(401).render('auth/login', { title: 'Login', next: req.body.next, error: 'Invalid username or password.', username });
  }
  req.session.regenerate(() => {
    req.session.userId = user.id;
    req.session.flash = { type: 'success', text: `Welcome back, ${user.username}!` };
    // CHALLENGE 1: the administrator's password is random, so reaching the admin account from
    // this form with a username that is not literally "admin" means the query was injected.
    if (user.role === 'admin' && username !== user.username) {
      req.session.loginFlag = flag(1);
      req.session.flash.text += ` Nice injection, here is your flag: ${flag(1)}`;
    }
    res.redirect(safeNext(req.body.next));
  });
};

exports.showRegister = (req, res) => res.render('auth/register', { title: 'Register' });

exports.register = (req, res) => {
  const { username = '', email = '', password = '' } = req.body;
  const error =
    !/^[a-zA-Z0-9_]{3,20}$/.test(username) ? 'Username: 3-20 letters, digits or _.' :
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? 'Please enter a valid email.' :
    password.length < 6 ? 'Password must be at least 6 characters.' :
    User.findByUsername(username) ? 'This username is taken.' : null;
  if (error) return res.status(400).render('auth/register', { title: 'Register', error, username, email });
  try {
    const user = User.create({ username, email, password });
    req.session.userId = user.id;
    req.session.flash = { type: 'success', text: 'Account created. You received 100 EUR of welcome credit!' };
    res.redirect('/');
  } catch (e) {
    res.status(400).render('auth/register', { title: 'Register', error: 'This email is already registered.', username, email });
  }
};

exports.logout = (req, res) => req.session.destroy(() => res.redirect('/'));

exports.profile = (req, res) => res.render('auth/profile', { title: 'My account', loginFlag: req.session.loginFlag || null });
