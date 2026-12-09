const Review = require('../models/Review');
const Order = require('../models/Order');
const Food = require('../models/Food');
const Restaurant = require('../models/Restaurant');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const bump = async (Model, id, rating) => {
  const doc = await Model.findById(id);
  if (!doc) return;
  doc.rating = Math.round(((doc.rating * doc.ratingCount + rating) / (doc.ratingCount + 1)) * 10) / 10;
  doc.ratingCount += 1;
  await doc.save({ validateBeforeSave: false });
};

// Only a customer whose order was DELIVERED may review that restaurant / those foods
exports.create = asyncHandler(async (req, res) => {
  const { orderId, foodId, comment = '', images = [] } = req.body;
  const rating = Number(req.body.rating);
  const order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order) throw new AppError('Order not found', 404);
  if (order.status !== 'delivered') throw new AppError('You can review an order after it has been delivered');
  if (foodId && !order.items.some((i) => String(i.food) === String(foodId))) throw new AppError('This item was not part of your order');
  try {
    const review = await Review.create({ user: req.user._id, order: order._id, restaurant: order.restaurant, food: foodId || null, rating, comment, images });
    if (foodId) { await bump(Food, foodId, rating); order.reviewed.foods.push(foodId); }
    else { await bump(Restaurant, order.restaurant, rating); order.reviewed.restaurant = true; }
    await order.save();
    res.status(201).json({ success: true, review });
  } catch (e) {
    if (e.code === 11000) throw new AppError('You have already reviewed this');
    throw e;
  }
});

exports.list = asyncHandler(async (req, res) => {
  const q = {};
  if (req.query.restaurant) q.restaurant = req.query.restaurant;
  if (req.query.food) q.food = req.query.food;
  const data = await Review.find(q).populate('user', 'name avatar').populate('food', 'name').sort('-createdAt').limit(50);
  res.json({ success: true, data });
});
