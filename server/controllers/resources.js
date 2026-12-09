// CRUD definitions for each manageable resource
const crud = require('./crud');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Category = require('../models/Category');
const Food = require('../models/Food');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');
const Support = require('../models/Support');
const AppError = require('../utils/AppError');
const { slugify } = require('../utils/helpers');

const cuisineToArray = (b) => {
  if (typeof b.cuisine === 'string') b.cuisine = b.cuisine.split(',').map((s) => s.trim()).filter(Boolean);
  return b;
};

exports.users = crud({
  Model: User,
  search: ['name', 'email', 'phone'],
  protectSelf: true,
  normalize: (b) => { if (!b.password) delete b.password; return b; },
});

exports.restaurants = crud({
  Model: Restaurant,
  populate: [{ path: 'owner', select: 'name email' }],
  search: ['name', 'city'],
  normalize: cuisineToArray,
  validate: async (body) => {
    if (body.owner) {
      const owner = await User.findById(body.owner);
      if (!owner || owner.role !== 'restaurant') throw new AppError('Owner must be a user with the "restaurant" role');
    }
  },
});

exports.categories = crud({
  Model: Category,
  sort: 'order name',
  search: ['name'],
  normalize: (b) => { if (b.name && !b.slug) b.slug = slugify(b.name); return b; },
});

const foodPop = [{ path: 'restaurant', select: 'name' }, { path: 'category', select: 'name' }];
exports.foods = crud({ Model: Food, populate: foodPop, search: ['name'] });

exports.coupons = crud({ Model: Coupon, search: ['code', 'title'] });

exports.reviews = crud({
  Model: Review,
  populate: [{ path: 'user', select: 'name' }, { path: 'restaurant', select: 'name' }, { path: 'food', select: 'name' }],
  afterRemove: async (r) => {
    const Target = r.food ? Food : Restaurant;
    const doc = await Target.findById(r.food || r.restaurant);
    if (!doc) return;
    doc.rating = doc.ratingCount > 1 ? Math.round(((doc.rating * doc.ratingCount - r.rating) / (doc.ratingCount - 1)) * 10) / 10 : 0;
    doc.ratingCount = Math.max(0, doc.ratingCount - 1);
    await doc.save({ validateBeforeSave: false });
  },
});

exports.support = crud({ Model: Support, search: ['name', 'email', 'subject', 'orderId'] });

// Restaurant-owner menu manager: only ever touches the owner's own restaurant
exports.ownerFoods = crud({
  Model: Food,
  populate: [{ path: 'category', select: 'name' }],
  search: ['name'],
  scope: (req) => ({ restaurant: req.restaurant._id }),
  inject: (req) => ({ restaurant: req.restaurant._id }),
});
