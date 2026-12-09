const Favourite = require('../models/Favourite');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

exports.list = asyncHandler(async (req, res) => {
  const favs = await Favourite.find({ user: req.user._id })
    .populate({ path: 'food', populate: [{ path: 'restaurant', select: 'name logo isOpen isActive openTime closeTime deliveryTime' }, { path: 'category', select: 'name slug' }] })
    .populate('restaurant', 'name logo coverImage cuisine rating deliveryTime');
  res.json({
    success: true,
    foods: favs.filter((f) => f.food).map((f) => f.food),
    restaurants: favs.filter((f) => f.restaurant).map((f) => f.restaurant),
  });
});

exports.toggle = asyncHandler(async (req, res) => {
  const { type, id } = req.body;
  if (!['food', 'restaurant'].includes(type)) throw new AppError('Invalid favourite type');
  const filter = { user: req.user._id, food: type === 'food' ? id : null, restaurant: type === 'restaurant' ? id : null };
  const existing = await Favourite.findOneAndDelete(filter);
  if (existing) return res.json({ success: true, favourited: false });
  await Favourite.create(filter);
  res.json({ success: true, favourited: true });
});
