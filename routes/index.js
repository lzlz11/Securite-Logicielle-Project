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
const avatar = require('../controllers/avatarController');

const router = express.Router();

router.get('/', home.index);

router.get('/login', auth.showLogin);
router.post('/login', auth.login);
router.get('/register', auth.showRegister);
router.post('/register', auth.register);
router.post('/logout', auth.logout);
router.get('/profile', requireLogin, auth.profile);
// CHALLENGE 9: upload an avatar, and the shop serves uploaded files back from the same origin.
router.post('/profile/avatar', requireLogin, avatar.upload, avatar.saveAvatar);
router.get('/uploads/:name', avatar.serve);

// Challenges 10-12: Broken Authentication routes mapped to controller handlers.
router.get('/challenges/10', auth.showChallenge10);
router.post('/challenges/10', auth.submitChallenge10);
router.get('/challenges/11', auth.showChallenge11);
router.post('/challenges/11', auth.submitChallenge11);
router.get('/challenges/12', auth.showChallenge12);
router.post('/challenges/12', auth.submitChallenge12);

router.get('/products', products.list);
// CHALLENGE 7: report a search to support, who opens it.
router.post('/products/report', products.report);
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
// CHALLENGE 5: requireAdmin is missing here, the page is only hidden from the menu.
router.get('/admin/users', requireLogin, admin.users);

// Hidden on purpose (challenge 0): not linked anywhere in the UI.
router.get('/score-board', scoreboard.show);
router.post('/score-board', scoreboard.submit);
router.post('/score-board/reset', scoreboard.reset);

module.exports = router;
