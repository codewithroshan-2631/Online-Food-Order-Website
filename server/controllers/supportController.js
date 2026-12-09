const Support = require('../models/Support');
const Subscriber = require('../models/Subscriber');
const asyncHandler = require('../utils/asyncHandler');
const { pick } = require('../utils/helpers');

exports.create = asyncHandler(async (req, res) => {
  const data = pick(req.body, ['type', 'name', 'email', 'subject', 'message', 'orderId', 'rating']);
  if (req.user) data.user = req.user._id;
  await Support.create(data);
  res.status(201).json({ success: true, message: 'Thanks! Our team will get back to you soon.' });
});

exports.subscribe = asyncHandler(async (req, res) => {
  await Subscriber.updateOne({ email: req.body.email.toLowerCase() }, { email: req.body.email.toLowerCase() }, { upsert: true });
  res.status(201).json({ success: true, message: 'Subscribed! Watch your inbox for offers.' });
});
