const User = require('../models/User');
const Address = require('../models/Address');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { pick } = require('../utils/helpers');

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  Object.assign(user, pick(req.body, ['name', 'phone', 'avatar']));
  await user.save();
  res.json({ success: true, user: { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, avatar: user.avatar, emailVerified: user.emailVerified } });
});

const ADDRESS_FIELDS = ['label', 'name', 'phone', 'house', 'street', 'landmark', 'city', 'state', 'pincode', 'location', 'isDefault'];

exports.listAddresses = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await Address.find({ user: req.user._id }).sort('-isDefault -createdAt') });
});

exports.createAddress = asyncHandler(async (req, res) => {
  const count = await Address.countDocuments({ user: req.user._id });
  const data = { ...pick(req.body, ADDRESS_FIELDS), user: req.user._id };
  if (count === 0) data.isDefault = true;
  if (data.isDefault) await Address.updateMany({ user: req.user._id }, { isDefault: false });
  res.status(201).json({ success: true, data: await Address.create(data) });
});

exports.updateAddress = asyncHandler(async (req, res) => {
  const addr = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!addr) throw new AppError('Address not found', 404);
  const data = pick(req.body, ADDRESS_FIELDS);
  if (data.isDefault) await Address.updateMany({ user: req.user._id }, { isDefault: false });
  addr.set(data);
  await addr.save();
  res.json({ success: true, data: addr });
});

exports.deleteAddress = asyncHandler(async (req, res) => {
  const addr = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!addr) throw new AppError('Address not found', 404);
  if (addr.isDefault) {
    const next = await Address.findOne({ user: req.user._id });
    if (next) { next.isDefault = true; await next.save(); }
  }
  res.json({ success: true });
});

exports.notifications = asyncHandler(async (req, res) => {
  const data = await Notification.find({ user: req.user._id }).sort('-createdAt').limit(50);
  res.json({ success: true, data, unread: data.filter((n) => !n.isRead).length });
});

exports.markNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ success: true });
});
