const Category = require('../models/Category');
const Restaurant = require('../models/Restaurant');
const Food = require('../models/Food');
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../utils/helpers');

const REST_FIELDS = 'name logo coverImage cuisine rating ratingCount deliveryTime minOrder deliveryCharge address city state openTime closeTime isOpen isActive description';
const STATE_CITIES = {
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Tirupati', 'Guntur'],
  'Arunachal Pradesh': ['Itanagar'], Assam: ['Guwahati', 'Dibrugarh'], Bihar: ['Patna', 'Gaya', 'Muzaffarpur'],
  Chandigarh: ['Chandigarh'], Chhattisgarh: ['Raipur', 'Bilaspur'],
  'Dadra and Nagar Haveli and Daman and Diu': ['Silvassa', 'Daman'], Delhi: ['New Delhi'], Goa: ['Panaji', 'Margao'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'], Haryana: ['Gurugram', 'Faridabad', 'Rohtak'],
  'Himachal Pradesh': ['Shimla', 'Manali', 'Dharamshala'], 'Jammu and Kashmir': ['Srinagar', 'Jammu'],
  Jharkhand: ['Ranchi', 'Jamshedpur', 'Dhanbad'], Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru'],
  Kerala: ['Thiruvananthapuram', 'Kochi', 'Kozhikode'], Ladakh: ['Leh'], Lakshadweep: ['Kavaratti'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur'], Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane'],
  Manipur: ['Imphal'], Meghalaya: ['Shillong'], Mizoram: ['Aizawl'], Nagaland: ['Kohima', 'Dimapur'],
  Odisha: ['Bhubaneswar', 'Cuttack'], Puducherry: ['Puducherry'], Punjab: ['Amritsar', 'Ludhiana', 'Jalandhar'],
  Rajasthan: ['Jaipur', 'Udaipur', 'Jodhpur', 'Kota'], Sikkim: ['Gangtok'], 'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai'],
  Telangana: ['Hyderabad', 'Warangal'], Tripura: ['Agartala'], 'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Varanasi', 'Agra'],
  Uttarakhand: ['Dehradun', 'Haridwar', 'Nainital'], 'West Bengal': ['Kolkata', 'Howrah', 'Siliguri', 'Darjeeling'],
  'Andaman and Nicobar Islands': ['Port Blair'],
};
const stateFilter = (state) => ({
  $or: [
    { state: new RegExp(`^${escapeRegex(state)}$`, 'i') },
    { city: { $in: (STATE_CITIES[state] || []).map((city) => new RegExp(`^${escapeRegex(city)}$`, 'i')) } },
  ],
});
const foodPopulate = [
  { path: 'restaurant', select: 'name logo deliveryTime openTime closeTime isOpen isActive deliveryCharge minOrder' },
  { path: 'category', select: 'name slug' },
];

exports.categories = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await Category.find({ isActive: true }).sort('order name') });
});

exports.listRestaurants = asyncHandler(async (req, res) => {
  const { search, cuisine, rating, maxTime, city, state, sort = 'popular' } = req.query;
  const q = { isActive: true };
  if (city) q.city = new RegExp(`^${escapeRegex(city)}$`, 'i');
  if (state) q.$and = [stateFilter(state)];
  if (search) { const rx = new RegExp(escapeRegex(search), 'i'); q.$or = [{ name: rx }, { cuisine: rx }]; }
  if (cuisine) q.cuisine = new RegExp(`^${escapeRegex(cuisine)}$`, 'i');
  if (rating) q.rating = { $gte: Number(rating) };
  if (maxTime) q.deliveryTime = { $lte: Number(maxTime) };
  const sorts = { popular: { popularity: -1 }, rating: { rating: -1 }, time: { deliveryTime: 1 }, newest: { createdAt: -1 } };
  const data = await Restaurant.find(q).select(REST_FIELDS).sort(sorts[sort] || sorts.popular).limit(60);
  res.json({ success: true, data });
});

exports.cities = asyncHandler(async (req, res) => {
  res.json({ success: true, data: (await Restaurant.distinct('city', { isActive: true })).filter(Boolean).sort() });
});

exports.getRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findOne({ _id: req.params.id, isActive: true });
  if (!restaurant) throw new AppError('Restaurant not found', 404);
  const [foods, offers] = await Promise.all([
    Food.find({ restaurant: restaurant._id }).populate('category', 'name slug').sort('-isBestseller -orderCount'),
    Coupon.find({ isActive: true, expiresAt: { $gt: new Date() } }).select('code title description type value minOrder').limit(5),
  ]);
  res.json({ success: true, restaurant, foods, offers });
});

exports.listFoods = asyncHandler(async (req, res) => {
  const { search, category, restaurant, veg, minPrice, maxPrice, rating, discount, maxTime, sort = 'popular', page = 1, limit = 12 } = req.query;
  const q = { isAvailable: true };
  const restQ = { isActive: true };
  if (req.query.city) restQ.city = new RegExp(`^${escapeRegex(req.query.city)}$`, 'i');
  if (req.query.state) restQ.$and = [stateFilter(req.query.state)];
  if (maxTime) restQ.deliveryTime = { $lte: Number(maxTime) };
  const activeIds = await Restaurant.find(restQ).distinct('_id');
  q.restaurant = restaurant ? (activeIds.some((id) => String(id) === restaurant) ? restaurant : null) : { $in: activeIds };

  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    const [restIds, catIds] = await Promise.all([
      Restaurant.find({ ...restQ, $or: [{ name: rx }, { cuisine: rx }] }).distinct('_id'),
      Category.find({ name: rx }).distinct('_id'),
    ]);
    q.$or = [{ name: rx }, { restaurant: { $in: restIds } }, { category: { $in: catIds } }];
  }
  if (category) { const cat = await Category.findOne({ slug: category }); q.category = cat ? cat._id : null; }
  if (veg === 'true') q.isVeg = true;
  if (veg === 'false') q.isVeg = false;
  if (minPrice || maxPrice) q.effectivePrice = { ...(minPrice && { $gte: Number(minPrice) }), ...(maxPrice && { $lte: Number(maxPrice) }) };
  if (rating) q.rating = { $gte: Number(rating) };
  if (discount === 'true') q.discountPrice = { $ne: null };

  const sorts = { popular: { orderCount: -1 }, rating: { rating: -1 }, price_asc: { effectivePrice: 1 }, price_desc: { effectivePrice: -1 }, newest: { createdAt: -1 } };
  const p = Math.max(1, Number(page)), l = Math.min(48, Math.max(1, Number(limit)));
  const [foods, total] = await Promise.all([
    Food.find(q).populate(foodPopulate).sort(sorts[sort] || sorts.popular).skip((p - 1) * l).limit(l),
    Food.countDocuments(q),
  ]);
  res.json({ success: true, foods, total, page: p, pages: Math.ceil(total / l) });
});

exports.getFood = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id).populate([{ path: 'restaurant', select: REST_FIELDS }, { path: 'category', select: 'name slug' }]);
  if (!food) throw new AppError('Food item not found', 404);
  const [reviews, related] = await Promise.all([
    Review.find({ food: food._id }).populate('user', 'name avatar').sort('-createdAt').limit(20),
    Food.find({ category: food.category._id, _id: { $ne: food._id }, isAvailable: true }).populate(foodPopulate).sort('-orderCount').limit(4),
  ]);
  res.json({ success: true, food, reviews, related });
});

exports.home = asyncHandler(async (req, res) => {
  const { location } = req.query;
  const restaurantQuery = { isActive: true };
  if (location) {
    const isState = Object.keys(STATE_CITIES).some((state) => state.toLowerCase() === location.toLowerCase());
    if (isState) restaurantQuery.$and = [stateFilter(location)];
    else restaurantQuery.city = new RegExp(`^${escapeRegex(location)}$`, 'i');
  }
  const activeIds = await Restaurant.find(restaurantQuery).distinct('_id');
  const base = { isAvailable: true, restaurant: { $in: activeIds } };
  const top = (extra, sort, n = 8) => Food.find({ ...base, ...extra }).populate(foodPopulate).sort(sort).limit(n);

  let recommendedQuery = top({}, { rating: -1, orderCount: -1 });
  if (req.user) {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt').limit(15).select('items.food');
    const foodIds = orders.flatMap((o) => o.items.map((i) => i.food));
    if (foodIds.length) {
      const cats = await Food.find({ _id: { $in: foodIds } }).distinct('category');
      recommendedQuery = top({ category: { $in: cats } }, { rating: -1, orderCount: -1 });
    }
  }
  const [bestSellers, trending, newArrivals, recommended, topRestaurants, offers, reviews, counts] = await Promise.all([
    top({ isBestseller: true }, { orderCount: -1 }),
    top({}, { orderCount: -1 }),
    top({}, { createdAt: -1 }, 6),
    recommendedQuery,
    Restaurant.find({ ...restaurantQuery }).select(REST_FIELDS).sort({ rating: -1, popularity: -1 }).limit(8),
    Coupon.find({ isActive: true, expiresAt: { $gt: new Date() } }).select('-usedCount -usageLimit').limit(6),
    Review.find({ rating: { $gte: 4 }, comment: { $ne: '' } }).populate('user', 'name avatar').populate('restaurant', 'name').sort('-createdAt').limit(6),
    Promise.all([Restaurant.countDocuments(restaurantQuery), Food.countDocuments({ restaurant: { $in: activeIds } }), User.countDocuments({ role: 'user' })]),
  ]);
  res.json({ success: true, bestSellers, trending, newArrivals, recommended, topRestaurants, offers, reviews, stats: { restaurants: counts[0], foods: counts[1], customers: counts[2] } });
});

exports.coupons = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await Coupon.find({ isActive: true, expiresAt: { $gt: new Date() } }).select('-usedCount -usageLimit').sort('-createdAt') });
});
