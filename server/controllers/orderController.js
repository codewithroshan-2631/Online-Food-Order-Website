const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Food = require('../models/Food');
const Address = require('../models/Address');
const Coupon = require('../models/Coupon');
const Restaurant = require('../models/Restaurant');
const DeliveryPartner = require('../models/DeliveryPartner');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { makeOrderId } = require('../utils/helpers');
const { calculateBill } = require('../services/pricing');
const { emitTo } = require('../services/realtime');
const { notify } = require('../services/notify');
const flow = require('../services/orderFlow');

const orderPopulate = [
  { path: 'restaurant', select: 'name logo address location owner deliveryTime' },
  { path: 'deliveryPartner', populate: { path: 'user', select: 'name phone' } },
  { path: 'user', select: 'name phone email' },
];

// Who may see / act on an order
async function assertAccess(order, user) {
  if (user.role === 'admin') return;
  if (user.role === 'user' && String(order.user._id || order.user) === String(user._id)) return;
  if (user.role === 'restaurant') {
    const r = order.restaurant.owner ? order.restaurant : await Restaurant.findById(order.restaurant);
    if (r && String(r.owner) === String(user._id)) return;
  }
  if (user.role === 'delivery' && order.deliveryPartner) {
    const dp = order.deliveryPartner.user ? order.deliveryPartner : await DeliveryPartner.findById(order.deliveryPartner);
    if (dp && String(dp.user._id || dp.user) === String(user._id)) return;
  }
  throw new AppError('Order not found', 404);
}
exports.assertAccess = assertAccess;

exports.createOrder = asyncHandler(async (req, res) => {
  const { addressId, instructions = '' } = req.body;
  const address = await Address.findOne({ _id: addressId, user: req.user._id });
  if (!address) throw new AppError('Please select a valid delivery address');

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.food');
  if (!cart || !cart.items.length) throw new AppError('Your cart is empty');
  const restaurant = await Restaurant.findById(cart.restaurant);
  if (!restaurant || !restaurant.isAvailable) throw new AppError(`${restaurant ? restaurant.name : 'Restaurant'} is currently closed`);
  const lines = cart.items.filter((i) => i.food);
  const unavailable = lines.find((l) => !l.food.isAvailable || String(l.food.restaurant) !== String(restaurant._id));
  if (unavailable) throw new AppError(`"${unavailable.food.name}" is no longer available. Please update your cart.`);

  const coupon = cart.couponCode ? await Coupon.findOne({ code: cart.couponCode }) : null;
  const orderCount = await Order.countDocuments({ user: req.user._id, status: { $nin: ['cancelled', 'rejected'] } });
  const bill = calculateBill({ lines, restaurant, coupon, orderCount }); // throws if coupon invalid
  if (bill.subtotal < restaurant.minOrder) throw new AppError(`Minimum order for ${restaurant.name} is ₹${restaurant.minOrder}`);

  if (coupon && coupon.usageLimit) {
    const ok = await Coupon.findOneAndUpdate({ _id: coupon._id, $expr: { $lt: ['$usedCount', '$usageLimit'] } }, { $inc: { usedCount: 1 } });
    if (!ok) throw new AppError('This coupon has reached its usage limit');
  } else if (coupon) await Coupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: 1 } });

  const prep = Math.max(...lines.map((l) => l.food.prepTime || 15));
  const order = await Order.create({
    orderId: makeOrderId(),
    user: req.user._id,
    restaurant: restaurant._id,
    items: lines.map((l) => ({ food: l.food._id, name: l.food.name, image: l.food.image, isVeg: l.food.isVeg, price: l.food.finalPrice, quantity: l.quantity })),
    address: { name: address.name, phone: address.phone, house: address.house, street: address.street, landmark: address.landmark, city: address.city, state: address.state, pincode: address.pincode, location: address.location },
    instructions: String(instructions).slice(0, 300),
    bill,
    couponCode: coupon ? coupon.code : '',
    paymentMethod: 'COD',
    paymentStatus: 'Pending',
    status: 'placed',
    statusHistory: [{ status: 'placed', by: 'user' }],
    estimatedDelivery: new Date(Date.now() + (prep + restaurant.deliveryTime) * 60000),
  });

  cart.items = []; cart.restaurant = null; cart.couponCode = '';
  await cart.save();

  emitTo(`restaurant:${restaurant._id}`, 'order:new', { orderId: order._id, orderCode: order.orderId, total: bill.total });
  emitTo('admin', 'order:new', { orderId: order._id, orderCode: order.orderId });
  await notify(restaurant.owner, 'New order received', `Order ${order.orderId} • ₹${bill.total}`, '/restaurant/orders');
  await notify(req.user._id, 'Order placed', `Your order ${order.orderId} has been placed`, `/orders/${order._id}`);
  res.status(201).json({ success: true, order });
});

exports.myOrders = asyncHandler(async (req, res) => {
  const data = await Order.find({ user: req.user._id }).populate('restaurant', 'name logo').sort('-createdAt').limit(100);
  res.json({ success: true, data });
});

exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(orderPopulate);
  if (!order) throw new AppError('Order not found', 404);
  await assertAccess(order, req.user);
  res.json({ success: true, order });
});

// Orders for dashboards: admin = all, restaurant = own, delivery = assigned to me
exports.manageOrders = asyncHandler(async (req, res) => {
  const { scope = 'active', status } = req.query;
  const q = {};
  if (req.user.role === 'restaurant') {
    const r = await Restaurant.findOne({ owner: req.user._id });
    if (!r) throw new AppError('No restaurant is linked to your account', 404);
    q.restaurant = r._id;
  } else if (req.user.role === 'delivery') {
    const dp = await DeliveryPartner.findOne({ user: req.user._id });
    if (!dp) throw new AppError('Delivery profile not found', 404);
    q.deliveryPartner = dp._id;
  }
  const finals = ['delivered', 'cancelled', 'rejected'];
  if (status) q.status = status;
  else if (scope === 'active') q.status = { $nin: finals };
  else if (scope === 'history') q.status = { $in: finals };
  const data = await Order.find(q).populate(orderPopulate).sort('-createdAt').limit(200);
  res.json({ success: true, data });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(orderPopulate);
  if (!order) throw new AppError('Order not found', 404);
  await assertAccess(order, req.user);
  await flow.updateStatus(order, req.body.status, req.user);
  res.json({ success: true, order });
});

exports.assign = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(orderPopulate);
  if (!order) throw new AppError('Order not found', 404);
  await flow.assignPartner(order, req.body.partnerId, req.user);
  await order.populate(orderPopulate);
  res.json({ success: true, order });
});

exports.acceptDelivery = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(orderPopulate);
  if (!order) throw new AppError('Order not found', 404);
  await assertAccess(order, req.user);
  if (order.status !== 'assigned') throw new AppError('This order is not awaiting acceptance');
  order.partnerAccepted = true;
  await order.save();
  flow.broadcast(order);
  res.json({ success: true, order });
});

exports.reorder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new AppError('Order not found', 404);
  const foods = await Food.find({ _id: { $in: order.items.map((i) => i.food) }, isAvailable: true });
  if (!foods.length) throw new AppError('None of these items are available right now');
  const restaurant = await Restaurant.findById(order.restaurant);
  if (!restaurant || !restaurant.isActive) throw new AppError('This restaurant is not available right now');
  const cart = (await Cart.findOne({ user: req.user._id })) || new Cart({ user: req.user._id });
  cart.restaurant = order.restaurant;
  cart.couponCode = '';
  cart.items = foods.map((f) => ({ food: f._id, quantity: order.items.find((i) => String(i.food) === String(f._id)).quantity }));
  await cart.save();
  res.json({ success: true, skipped: order.items.length - foods.length });
});
