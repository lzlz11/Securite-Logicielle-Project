// Central router: only maps URLs to controller functions. No logic here.
const express = require('express');
const requireLogin = require('../middlewares/requireLogin');
const requireAdmin = require('../middlewares/requireAdmin');
const home = require('../controllers/homeController');
const auth = require('../controllers/authController');
const products = require('../controllers/productController');
const cart = require('../controllers/cartController');
const orders = require('../controllers/orderController');
const scoreboard = require('../controllers/scoreboardController');
const admin = require('../controllers/adminController');

const router = express.Router();

router.get('/', home.index);

router.get('/login', auth.showLogin);
router.post('/login', auth.login);
router.get('/register', auth.showRegister);
router.post('/register', auth.register);
router.post('/logout', auth.logout);
router.get('/profile', requireLogin, auth.profile);

router.get('/products', products.list);
router.get('/products/:id', products.detail);
router.post('/products/:id/reviews', requireLogin, products.addReview);

router.get('/cart', cart.show);
router.post('/cart/add', cart.add);
router.post('/cart/update', cart.update);
router.post('/cart/coupon', cart.applyCoupon);
router.post('/checkout', requireLogin, cart.checkout);

router.get('/orders', requireLogin, orders.list);
router.get('/orders/:id', requireLogin, orders.detail);

router.get('/admin/tools', requireLogin, requireAdmin, admin.showTools);
router.post('/admin/tools/ping', requireLogin, requireAdmin, admin.ping);

// Hidden on purpose (challenge 0): not linked anywhere in the UI.
router.get('/score-board', scoreboard.show);
router.post('/score-board', scoreboard.submit);

module.exports = router;
