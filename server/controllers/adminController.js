const Order = require('../models/Order');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Food = require('../models/Food');
const DeliveryPartner = require('../models/DeliveryPartner');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const PENDING = ['placed', 'confirmed', 'preparing', 'ready', 'assigned', 'picked_up', 'out_for_delivery'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

exports.stats = asyncHandler(async (req, res) => {
  const now = new Date();
  const yearAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const twoWeeks = new Date(Date.now() - 13 * 86400000); twoWeeks.setHours(0, 0, 0, 0);

  const [revenueAgg, totalOrders, totalUsers, totalRestaurants, totalFoods, pending, completed, cancelled, monthly, daily] = await Promise.all([
    Order.aggregate([{ $match: { status: 'delivered' } }, { $group: { _id: null, total: { $sum: '$bill.total' } } }]),
    Order.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Restaurant.countDocuments(),
    Food.countDocuments(),
    Order.countDocuments({ status: { $in: PENDING } }),
    Order.countDocuments({ status: 'delivered' }),
    Order.countDocuments({ status: { $in: ['cancelled', 'rejected'] } }),
    Order.aggregate([
      { $match: { status: 'delivered', createdAt: { $gte: yearAgo } } },
      { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, revenue: { $sum: '$bill.total' }, orders: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: twoWeeks } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, orders: { $sum: 1 } } },
    ]),
  ]);

  const monthlyRevenue = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    const hit = monthly.find((m) => m._id.y === d.getFullYear() && m._id.m === d.getMonth() + 1);
    return { month: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`, revenue: hit ? hit.revenue : 0, orders: hit ? hit.orders : 0 };
  });
  const dailyOrders = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(twoWeeks.getTime() + i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const hit = daily.find((x) => x._id === key);
    return { day: key.slice(5), orders: hit ? hit.orders : 0 };
  });
  res.json({ success: true, totals: { revenue: revenueAgg[0]?.total || 0, totalOrders, totalUsers, totalRestaurants, totalFoods, pending, completed, cancelled }, monthlyRevenue, dailyOrders });
});

exports.reports = asyncHandler(async (req, res) => {
  const [topRestaurants, topFoods, byStatus, payments] = await Promise.all([
    Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: '$restaurant', revenue: { $sum: '$bill.total' }, orders: { $sum: 1 } } },
      { $sort: { revenue: -1 } }, { $limit: 8 },
      { $lookup: { from: 'restaurants', localField: '_id', foreignField: '_id', as: 'r' } },
      { $project: { name: { $arrayElemAt: ['$r.name', 0] }, revenue: 1, orders: 1 } },
    ]),
    Order.aggregate([
      { $match: { status: 'delivered' } }, { $unwind: '$items' },
      { $group: { _id: '$items.name', quantity: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
      { $sort: { quantity: -1 } }, { $limit: 10 },
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { status: { $nin: ['cancelled', 'rejected'] } } }, { $group: { _id: '$paymentStatus', amount: { $sum: '$bill.total' }, count: { $sum: 1 } } }]),
  ]);
  res.json({ success: true, topRestaurants, topFoods, byStatus, payments });
});

exports.ordersCsv = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('restaurant', 'name').populate('user', 'name').sort('-createdAt').limit(5000);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['Order ID', 'Date', 'Customer', 'Restaurant', 'Items', 'Total', 'Payment', 'Status'].join(',')];
  orders.forEach((o) => rows.push([o.orderId, o.createdAt.toISOString(), o.user?.name, o.restaurant?.name, o.items.map((i) => `${i.quantity}x ${i.name}`).join('; '), o.bill.total, o.paymentStatus, o.status].map(esc).join(',')));
  res.header('Content-Type', 'text/csv').attachment('foodiehub-orders.csv').send(rows.join('\n'));
});

// ---- delivery partners (creates the login + partner profile together) ----
exports.listPartners = asyncHandler(async (req, res) => {
  const data = await DeliveryPartner.find().populate('user', 'name email phone isBlocked').sort('-createdAt');
  res.json({ success: true, data });
});

exports.createPartner = asyncHandler(async (req, res) => {
  const { name, email, phone, password, vehicle, vehicleNumber, perDeliveryEarning } = req.body;
  const user = await User.create({ name, email, phone, password, role: 'delivery', emailVerified: true });
  try {
    const dp = await DeliveryPartner.create({ user: user._id, vehicle, vehicleNumber, ...(perDeliveryEarning && { perDeliveryEarning }) });
    res.status(201).json({ success: true, data: await dp.populate('user', 'name email phone') });
  } catch (e) { await User.deleteOne({ _id: user._id }); throw e; }
});

exports.updatePartner = asyncHandler(async (req, res) => {
  const dp = await DeliveryPartner.findById(req.params.id);
  if (!dp) throw new AppError('Partner not found', 404);
  ['vehicle', 'vehicleNumber', 'perDeliveryEarning', 'isAvailable'].forEach((k) => { if (req.body[k] !== undefined) dp[k] = req.body[k]; });
  await dp.save();
  if (req.body.isBlocked !== undefined) await User.updateOne({ _id: dp.user }, { isBlocked: req.body.isBlocked });
  res.json({ success: true, data: await dp.populate('user', 'name email phone isBlocked') });
});

exports.deletePartner = asyncHandler(async (req, res) => {
  const dp = await DeliveryPartner.findById(req.params.id);
  if (!dp) throw new AppError('Partner not found', 404);
  if (await Order.exists({ deliveryPartner: dp._id, status: { $in: ['assigned', 'picked_up', 'out_for_delivery'] } })) throw new AppError('Partner has an active delivery');
  await User.deleteOne({ _id: dp.user });
  await dp.deleteOne();
  res.json({ success: true });
});
