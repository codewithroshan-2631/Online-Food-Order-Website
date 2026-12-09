const DeliveryPartner = require('../models/DeliveryPartner');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

exports.loadPartner = asyncHandler(async (req, res, next) => {
  const dp = await DeliveryPartner.findOne({ user: req.user._id });
  if (!dp) throw new AppError('Delivery profile not found', 404);
  req.partner = dp;
  next();
});

exports.me = (req, res) => res.json({ success: true, data: req.partner });

exports.setAvailability = asyncHandler(async (req, res) => {
  const busy = await Order.exists({ deliveryPartner: req.partner._id, status: { $in: ['assigned', 'picked_up', 'out_for_delivery'] } });
  if (busy) throw new AppError('Finish your active delivery first');
  req.partner.isAvailable = !!req.body.isAvailable;
  await req.partner.save();
  res.json({ success: true, data: req.partner });
});

exports.earnings = asyncHandler(async (req, res) => {
  const history = await Order.find({ deliveryPartner: req.partner._id, status: 'delivered' })
    .select('orderId updatedAt paidAt bill.total restaurant').populate('restaurant', 'name').sort('-updatedAt').limit(100);
  res.json({
    success: true,
    totalEarnings: req.partner.totalEarnings,
    totalDeliveries: req.partner.totalDeliveries,
    perDelivery: req.partner.perDeliveryEarning,
    cashCollected: history.reduce((s, o) => s + o.bill.total, 0),
    history,
  });
});
