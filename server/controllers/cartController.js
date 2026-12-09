const Cart = require('../models/Cart');
const Food = require('../models/Food');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { calculateBill } = require('../services/pricing');

async function loadCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId });
  return cart;
}

// Builds the response: populated lines + server-computed bill
async function buildResponse(cart, userId) {
  await cart.populate([{ path: 'items.food' }, { path: 'restaurant', select: 'name logo minOrder deliveryCharge packagingCharge deliveryTime openTime closeTime isOpen isActive' }]);
  // drop foods that were deleted from the menu
  const valid = cart.items.filter((i) => i.food);
  if (valid.length !== cart.items.length) { cart.items = valid.map((i) => ({ food: i.food._id, quantity: i.quantity })); await cart.save(); await cart.populate('items.food'); }
  if (!cart.items.length && cart.restaurant) { cart.restaurant = null; cart.couponCode = ''; await cart.save(); }

  const lines = cart.items.map((i) => ({ food: i.food, quantity: i.quantity, lineTotal: i.food.finalPrice * i.quantity }));
  let couponError = null;
  let coupon = null;
  if (cart.couponCode && lines.length) {
    coupon = await Coupon.findOne({ code: cart.couponCode });
    if (!coupon) { cart.couponCode = ''; await cart.save(); }
  }
  let bill = null;
  if (lines.length) {
    const orderCount = await Order.countDocuments({ user: userId, status: { $nin: ['cancelled', 'rejected'] } });
    try {
      bill = calculateBill({ lines, restaurant: cart.restaurant, coupon, orderCount });
    } catch (e) {
      couponError = e.message; // coupon no longer valid (e.g. subtotal dropped below minimum)
      cart.couponCode = '';
      await cart.save();
      bill = calculateBill({ lines, restaurant: cart.restaurant, coupon: null, orderCount });
    }
  }
  return { cart: { restaurant: cart.restaurant, items: lines, couponCode: cart.couponCode }, bill, couponError };
}

exports.getCart = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await buildResponse(await loadCart(req.user._id), req.user._id)) });
});

exports.addItem = asyncHandler(async (req, res) => {
  const { foodId, replace } = req.body;
  const quantity = Math.max(1, Math.min(20, parseInt(req.body.quantity, 10) || 1));
  const food = await Food.findById(foodId);
  if (!food || !food.isAvailable) throw new AppError('This item is not available right now', 400);
  const restaurant = await Restaurant.findById(food.restaurant);
  if (!restaurant || !restaurant.isActive) throw new AppError('Restaurant is not available', 400);

  const cart = await loadCart(req.user._id);
  if (cart.items.length && cart.restaurant && String(cart.restaurant) !== String(food.restaurant)) {
    if (!replace) {
      throw new AppError('Your cart has items from another restaurant. Each restaurant order is processed separately, so you can only order from one restaurant at a time.', 409, 'DIFFERENT_RESTAURANT');
    }
    cart.items = [];
    cart.couponCode = '';
  }
  cart.restaurant = food.restaurant;
  const existing = cart.items.find((i) => String(i.food) === String(food._id));
  if (existing) existing.quantity = Math.min(20, existing.quantity + quantity);
  else cart.items.push({ food: food._id, quantity });
  await cart.save();
  res.json({ success: true, ...(await buildResponse(cart, req.user._id)) });
});

exports.updateItem = asyncHandler(async (req, res) => {
  const cart = await loadCart(req.user._id);
  const qty = parseInt(req.body.quantity, 10);
  const idx = cart.items.findIndex((i) => String(i.food) === req.params.foodId);
  if (idx === -1) throw new AppError('Item not in cart', 404);
  if (!qty || qty < 1) cart.items.splice(idx, 1);
  else cart.items[idx].quantity = Math.min(20, qty);
  await cart.save();
  res.json({ success: true, ...(await buildResponse(cart, req.user._id)) });
});

exports.removeItem = asyncHandler(async (req, res) => {
  const cart = await loadCart(req.user._id);
  cart.items = cart.items.filter((i) => String(i.food) !== req.params.foodId);
  await cart.save();
  res.json({ success: true, ...(await buildResponse(cart, req.user._id)) });
});

exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await loadCart(req.user._id);
  cart.items = []; cart.restaurant = null; cart.couponCode = '';
  await cart.save();
  res.json({ success: true, ...(await buildResponse(cart, req.user._id)) });
});

exports.applyCoupon = asyncHandler(async (req, res) => {
  const cart = await loadCart(req.user._id);
  if (!cart.items.length) throw new AppError('Your cart is empty');
  const coupon = await Coupon.findOne({ code: String(req.body.code || '').toUpperCase().trim() });
  if (!coupon) throw new AppError('Invalid coupon code');
  cart.couponCode = coupon.code;
  await cart.save();
  const result = await buildResponse(cart, req.user._id);
  if (result.couponError) throw new AppError(result.couponError); // buildResponse already removed the bad code
  res.json({ success: true, ...result });
});

exports.removeCoupon = asyncHandler(async (req, res) => {
  const cart = await loadCart(req.user._id);
  cart.couponCode = '';
  await cart.save();
  res.json({ success: true, ...(await buildResponse(cart, req.user._id)) });
});

exports.loadCart = loadCart;
