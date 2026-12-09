const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');
const Food = require('../models/Food');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { pick } = require('../utils/helpers');

exports.loadRestaurant = asyncHandler(async (req, res, next) => {
  const r = await Restaurant.findOne({ owner: req.user._id });
  if (!r) throw new AppError('No restaurant is linked to your account yet. Please contact the admin.', 404);
  req.restaurant = r;
  next();
});

exports.getRestaurant = (req, res) => res.json({ success: true, data: req.restaurant });

exports.updateRestaurant = asyncHandler(async (req, res) => {
  const body = pick(req.body, ['name', 'description', 'logo', 'coverImage', 'cuisine', 'deliveryTime', 'minOrder', 'packagingCharge', 'address', 'city', 'state', 'openTime', 'closeTime', 'isOpen']);
  if (typeof body.cuisine === 'string') body.cuisine = body.cuisine.split(',').map((s) => s.trim()).filter(Boolean);
  req.restaurant.set(body); // rating, owner, isActive, deliveryCharge (admin-managed) can't be changed here
  await req.restaurant.save();
  res.json({ success: true, data: req.restaurant });
});

exports.stats = asyncHandler(async (req, res) => {
  const rid = req.restaurant._id;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const twoWeeks = new Date(Date.now() - 13 * 86400000); twoWeeks.setHours(0, 0, 0, 0);
  const [sales, todayCount, pending, foods, daily, top] = await Promise.all([
    Order.aggregate([{ $match: { restaurant: rid, status: 'delivered' } }, { $group: { _id: null, revenue: { $sum: '$bill.subtotal' }, orders: { $sum: 1 } } }]),
    Order.countDocuments({ restaurant: rid, createdAt: { $gte: today } }),
    Order.countDocuments({ restaurant: rid, status: { $in: ['placed', 'confirmed', 'preparing', 'ready'] } }),
    Food.countDocuments({ restaurant: rid }),
    Order.aggregate([
      { $match: { restaurant: rid, status: 'delivered', createdAt: { $gte: twoWeeks } } },
      { $group: { _id: { $dateToString: { format: '%m-%d', date: '$createdAt' } }, revenue: { $sum: '$bill.subtotal' } } }, { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { restaurant: rid, status: 'delivered' } }, { $unwind: '$items' },
      { $group: { _id: '$items.name', quantity: { $sum: '$items.quantity' } } }, { $sort: { quantity: -1 } }, { $limit: 5 },
    ]),
  ]);
  res.json({ success: true, revenue: sales[0]?.revenue || 0, deliveredOrders: sales[0]?.orders || 0, todayOrders: todayCount, pendingOrders: pending, totalFoods: foods, daily: daily.map((d) => ({ day: d._id, revenue: d.revenue })), topItems: top });
});
