const User = require('../models/User');
const Challenge = require('../models/Challenge');
const flag = require('../config/flags');

const safeNext = (n) => (typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') ? n : '/');
const crypto = require('crypto')

// Login and logout start a fresh session (no session fixation). The scoreboard progress belongs to
// the player, not to the shop account, so it moves to the new session.
const renewSession = (req, done) => {
  const solved = Challenge.solvedIds(req.session);
  req.session.regenerate(() => {
    req.session.solved = solved;
    done();
  });
};

exports.showLogin = (req, res) => res.render('auth/login', { title: 'Login', next: req.query.next || '/' });

exports.login = (req, res) => {
  const { username = '', password = '' } = req.body;
  let user;
  try {
    user = User.findByCredentials(username, password);
  } catch {
    user = null; // a broken query is just a failed login
  }
  if (!user) {
    return res.status(401).render('auth/login', { title: 'Login', next: req.body.next, error: 'Invalid username or password.', username });
  }
  renewSession(req, () => {
    req.session.userId = user.id;
    req.session.flash = { type: 'success', text: `Welcome back, ${user.username}!` };
    // CHALLENGE 1: the administrator's password is random, so reaching the admin account from
    // this form with a username that is not literally "admin" means the query was injected.
    if (user.role === 'admin' && username !== user.username) {
      req.session.profileFlag = flag(1);
      req.session.flash.text += ` Nice injection, here is your flag: ${flag(1)}`;
    }
    res.redirect(safeNext(req.body.next));
  });
};

exports.showRegister = (req, res) => res.render('auth/register', { title: 'Register' });

exports.register = (req, res) => {
  const { username = '', email = '', password = '' } = req.body;
  // CHALLENGE 6: the whole request body is passed to the model (mass assignment). The form only
  // shows username, email and password, but an extra `role=admin` field is stored as well.
  const account = { ...req.body };
  const error =
    !/^[a-zA-Z0-9_]{3,20}$/.test(username) ? 'Username: 3-20 letters, digits or _.' :
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? 'Please enter a valid email.' :
    password.length < 6 ? 'Password must be at least 6 characters.' :
    account.role !== undefined && !User.ROLES.includes(account.role) ? 'Unknown role.' :
    User.findByUsername(username) ? 'This username is taken.' : null;
  if (error) return res.status(400).render('auth/register', { title: 'Register', error, username, email });
  try {
    const user = User.create(account);
    req.session.userId = user.id;
    req.session.flash = { type: 'success', text: 'Account created. You received 100 EUR of welcome credit!' };
    if (user.role === 'admin') {
      req.session.profileFlag = flag(6);
      req.session.flash.text += ` Welcome, administrator! Here is your flag: ${flag(6)}`;
    }
    res.redirect('/');
  } catch {
    res.status(400).render('auth/register', { title: 'Register', error: 'This email is already registered.', username, email });
  }
};

exports.logout = (req, res) => renewSession(req, () => res.redirect('/'));

exports.profile = (req, res) => res.render('auth/profile', { title: 'My account', profileFlag: req.session.profileFlag || null });

//Challenges 10,11 e 12
const TOKEN_SECRET = process.env.CHALLENGE_12_SECRET || 'dev-weak-secret';

// Challenge 10 - Weak Password
exports.showChallenge10 = (req, res) => {
  res.render('auth/challenge10', { title: 'Challenge 10 - Weak Password', error: null, flag10: null });
};

exports.submitChallenge10 = (req, res) => {
  const { username = '', password = '' } = req.body;
  if (username === 'intern10' && password === 'password123') {
    return res.render('auth/challenge10', {
      title: 'Challenge 10 - Weak Password',
      error: null,
      flag10: flag(10),
    });
  }
  return res.status(401).render('auth/challenge10', {
    title: 'Challenge 10 - Weak Password',
    error: 'Invalid credentials.',
    flag10: null,
  });
};

// Challenge 11 - Remember Me

const getCookie = (req, name) => {
  const rawHeader = req.headers && req.headers.cookie;
  if (!rawHeader) return null;
  for (const part of rawHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
};

exports.showChallenge11 = (req, res) => {
  const cookieVal = getCookie(req, 'remember_11');
  let unlocked = false;
  if (cookieVal) {
    try {
      const decoded = Buffer.from(cookieVal, 'base64').toString('utf8');
      if (decoded === 'ops_lead:admin') unlocked = true;
    } catch {
      unlocked = false;
    }
  }
  res.render('auth/challenge11', {
    title: 'Challenge 11 - Remember Me',
    error: null,
    flag11: unlocked ? flag(11) : null,
  });
};

exports.submitChallenge11 = (req, res) => {
  const { username = '', remember = '' } = req.body;
  if (!username) {
    return res.status(400).render('auth/challenge11', {
      title: 'Challenge 11 - Remember Me',
      error: 'Username is required.',
      flag11: null,
    });
  }
  if (remember) {
    const raw = `${username}:user`;
    res.cookie('remember_11', Buffer.from(raw).toString('base64'), { httpOnly: true, sameSite: 'lax' });
  }
  return res.redirect('/challenges/11');
};

// Challenge 12 - Forged Token
exports.showChallenge12 = (req, res) => {
  const sampleToken = signChallenge12Token({ sub: 'guest12', role: 'user' });
  res.render('auth/challenge12', {
    title: 'Challenge 12 - Forged Token',
    sampleToken,
    error: null,
    flag12: null,
  });
};

exports.submitChallenge12 = (req, res) => {
  const { token = '' } = req.body;
  const claims = verifyChallenge12Token(token.trim());
  const sampleToken = signChallenge12Token({ sub: 'guest12', role: 'user' });
  if (claims && claims.role === 'admin') {
    return res.render('auth/challenge12', {
      title: 'Challenge 12 - Forged Token',
      sampleToken,
      error: null,
      flag12: flag(12),
    });
  }
  return res.status(401).render('auth/challenge12', {
    title: 'Challenge 12 - Forged Token',
    sampleToken,
    error: 'Token missing, invalid, or lacks admin privileges.',
    flag12: null,
  });
};

const signChallenge12Token = (payloadObj) => {
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
};

const verifyChallenge12Token = (token) => {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig || '');
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
};