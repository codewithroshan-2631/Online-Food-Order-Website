const router = require('express').Router();
const { body, param } = require('express-validator');
const rateLimit = require('express-rate-limit');
const validate = require('../middleware/validate');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { handleImages } = require('../middleware/upload');
const auth = require('../controllers/authController');
const user = require('../controllers/userController');
const catalog = require('../controllers/catalogController');
const cart = require('../controllers/cartController');
const orders = require('../controllers/orderController');
const reviews = require('../controllers/reviewController');
const favs = require('../controllers/favouriteController');
const support = require('../controllers/supportController');
const admin = require('../controllers/adminController');
const owner = require('../controllers/ownerController');
const delivery = require('../controllers/deliveryController');
const res = require('../controllers/resources');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many attempts. Please try again in a few minutes.' } });

const pwd = (field = 'password') => body(field).isLength({ min: 8 }).withMessage('Password must be at least 8 characters').matches(/[A-Za-z]/).withMessage('Password needs a letter').matches(/\d/).withMessage('Password needs a number');

// ---------------- AUTH ----------------
router.post('/auth/register', authLimiter, [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Enter your full name'),
  body('email').isEmail().withMessage('Enter a valid email').normalizeEmail(),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
  pwd(),
  body('confirmPassword').custom((v, { req }) => v === req.body.password).withMessage('Passwords do not match'),
], validate, auth.register);
router.post('/auth/login', authLimiter, [body('identifier').trim().notEmpty().withMessage('Enter email or mobile number'), body('password').notEmpty().withMessage('Enter your password')], validate, auth.login);
router.get('/auth/me', protect, auth.me);
router.get('/auth/verify/:token', auth.verifyEmail);
router.post('/auth/resend-verification', protect, authLimiter, auth.resendVerification);
router.post('/auth/forgot-password', authLimiter, [body('email').isEmail().withMessage('Enter a valid email')], validate, auth.forgotPassword);
router.post('/auth/reset-password/:token', authLimiter, [pwd(), body('confirmPassword').custom((v, { req }) => v === req.body.password).withMessage('Passwords do not match')], validate, auth.resetPassword);
router.put('/auth/password', protect, [body('currentPassword').notEmpty().withMessage('Enter current password'), pwd('newPassword')], validate, auth.changePassword);

// ---------------- USER ----------------
router.put('/users/profile', protect, handleImages, [body('name').optional().trim().isLength({ min: 2 }).withMessage('Enter a valid name'), body('phone').optional().matches(/^[6-9]\d{9}$/).withMessage('Enter a valid mobile number')], validate, user.updateProfile);
router.route('/addresses').get(protect, user.listAddresses).post(protect, [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid mobile number'),
  body('house').trim().notEmpty().withMessage('House / flat number is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('state').trim().notEmpty().withMessage('State is required'),
  body('pincode').matches(/^\d{6}$/).withMessage('PIN code must be 6 digits'),
], validate, user.createAddress);
router.route('/addresses/:id').put(protect, user.updateAddress).delete(protect, user.deleteAddress);
router.get('/notifications', protect, user.notifications);
router.put('/notifications/read', protect, user.markNotificationsRead);

// ---------------- PUBLIC CATALOG ----------------
router.get('/home', optionalAuth, catalog.home);
router.get('/categories', catalog.categories);
router.get('/restaurants', catalog.listRestaurants);
router.get('/cities', catalog.cities);
router.get('/restaurants/:id', catalog.getRestaurant);
router.get('/foods', catalog.listFoods);
router.get('/foods/:id', catalog.getFood);
router.get('/coupons', catalog.coupons);
router.get('/reviews', reviews.list);
router.post('/support', optionalAuth, [
  body('name').trim().notEmpty().withMessage('Enter your name'), body('email').isEmail().withMessage('Enter a valid email'),
  body('message').trim().isLength({ min: 5 }).withMessage('Please write a message'),
], validate, support.create);
router.post('/newsletter', [body('email').isEmail().withMessage('Enter a valid email')], validate, support.subscribe);

// ---------------- CUSTOMER ----------------
router.use('/cart', protect, authorize('user'));
router.route('/cart').get(cart.getCart).delete(cart.clearCart);
router.post('/cart/items', cart.addItem);
router.route('/cart/items/:foodId').put(cart.updateItem).delete(cart.removeItem);
router.route('/cart/coupon').post(cart.applyCoupon).delete(cart.removeCoupon);

router.post('/orders', protect, authorize('user'), [body('addressId').isMongoId().withMessage('Please select a delivery address')], validate, orders.createOrder);
router.get('/orders/my', protect, orders.myOrders);
router.get('/orders/manage', protect, authorize('admin', 'restaurant', 'delivery'), orders.manageOrders);
router.get('/orders/:id', protect, param('id').isMongoId(), validate, orders.getOrder);
router.put('/orders/:id/status', protect, [body('status').notEmpty()], validate, orders.updateStatus);
router.put('/orders/:id/assign', protect, authorize('admin'), orders.assign);
router.put('/orders/:id/accept-delivery', protect, authorize('delivery'), orders.acceptDelivery);
router.post('/orders/:id/reorder', protect, authorize('user'), orders.reorder);

router.post('/reviews', protect, authorize('user'), handleImages, [body('orderId').isMongoId(), body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5')], validate, reviews.create);
router.get('/favourites', protect, authorize('user'), favs.list);
router.post('/favourites/toggle', protect, authorize('user'), favs.toggle);

// ---------------- ADMIN ----------------
const A = router;
A.use('/admin', protect, authorize('admin'));
A.get('/admin/stats', admin.stats);
A.get('/admin/reports', admin.reports);
A.get('/admin/reports/orders.csv', admin.ordersCsv);
A.route('/admin/partners').get(admin.listPartners).post([
  body('name').trim().notEmpty(), body('email').isEmail(), body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid mobile number'), pwd(),
], validate, admin.createPartner);
A.route('/admin/partners/:id').put(admin.updatePartner).delete(admin.deletePartner);
const mount = (name, c, { create = true, update = true, upload = true } = {}) => {
  const up = upload ? [handleImages] : [];
  A.get(`/admin/${name}`, c.list);
  if (create) A.post(`/admin/${name}`, ...up, c.create);
  if (update) A.put(`/admin/${name}/:id`, ...up, c.update);
  A.delete(`/admin/${name}/:id`, c.remove);
};
mount('users', res.users, { upload: false });
mount('restaurants', res.restaurants);
mount('categories', res.categories);
mount('foods', res.foods);
mount('coupons', res.coupons);
mount('reviews', res.reviews, { create: false, update: false });
mount('support', res.support, { create: false, upload: false });

// ---------------- RESTAURANT OWNER ----------------
router.use('/owner', protect, authorize('restaurant'), owner.loadRestaurant);
router.route('/owner/restaurant').get(owner.getRestaurant).put(handleImages, owner.updateRestaurant);
router.get('/owner/stats', owner.stats);
router.route('/owner/foods').get(res.ownerFoods.list).post(handleImages, res.ownerFoods.create);
router.route('/owner/foods/:id').put(handleImages, res.ownerFoods.update).delete(res.ownerFoods.remove);

// ---------------- DELIVERY PARTNER ----------------
router.use('/delivery', protect, authorize('delivery'), delivery.loadPartner);
router.get('/delivery/me', delivery.me);
router.put('/delivery/availability', delivery.setAvailability);
router.get('/delivery/earnings', delivery.earnings);

module.exports = router;
