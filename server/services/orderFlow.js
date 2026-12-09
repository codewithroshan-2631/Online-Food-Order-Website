const Order = require('../models/Order');
const Food = require('../models/Food');
const DeliveryPartner = require('../models/DeliveryPartner');
const AppError = require('../utils/AppError');
const { emitTo } = require('./realtime');
const { notify } = require('./notify');

// Which roles may move an order into which status, and from where.
const TRANSITIONS = {
  confirmed: { roles: ['restaurant', 'admin'], from: ['placed'] },
  rejected: { roles: ['restaurant', 'admin'], from: ['placed'] },
  preparing: { roles: ['restaurant', 'admin'], from: ['confirmed'] },
  ready: { roles: ['restaurant', 'admin'], from: ['preparing'] },
  picked_up: { roles: ['delivery', 'admin'], from: ['assigned'] },
  out_for_delivery: { roles: ['delivery', 'admin'], from: ['picked_up'] },
  delivered: { roles: ['delivery', 'admin'], from: ['out_for_delivery'] },
  cancelled: { roles: ['user', 'admin'], from: ['placed', 'confirmed', 'preparing', 'ready'] },
};
// 'assigned' is only reachable through assignPartner()

const LABELS = {
  placed: 'Order Placed', confirmed: 'Order Confirmed', preparing: 'Restaurant Preparing Food', ready: 'Food Ready',
  assigned: 'Delivery Partner Assigned', picked_up: 'Picked Up', out_for_delivery: 'Out for Delivery', delivered: 'Delivered',
  cancelled: 'Cancelled', rejected: 'Rejected by Restaurant',
};

function broadcast(order, extra = {}) {
  const payload = {
    orderId: order._id, orderCode: order.orderId, status: order.status, paymentStatus: order.paymentStatus,
    statusHistory: order.statusHistory, deliveryPartner: order.deliveryPartner, partnerAccepted: order.partnerAccepted, ...extra,
  };
  emitTo(`order:${order._id}`, 'order:update', payload);
  emitTo(`restaurant:${order.restaurant._id || order.restaurant}`, 'order:update', payload);
  emitTo('admin', 'order:update', payload);
}

async function applyStatus(order, status, actor) {
  order.status = status;
  order.statusHistory.push({ status, by: actor.role });
  if (status === 'delivered') {
    order.paymentStatus = 'Paid'; // cash collected by delivery partner
    order.paidAt = new Date();
    if (order.deliveryPartner) {
      const dp = await DeliveryPartner.findById(order.deliveryPartner);
      if (dp) {
        dp.totalEarnings += dp.perDeliveryEarning;
        dp.totalDeliveries += 1;
        dp.isAvailable = true;
        await dp.save();
      }
    }
    await Promise.all(order.items.map((i) => Food.updateOne({ _id: i.food }, { $inc: { orderCount: i.quantity } })));
  }
  if (status === 'cancelled' || status === 'rejected') {
    if (order.deliveryPartner) await DeliveryPartner.updateOne({ _id: order.deliveryPartner }, { isAvailable: true });
  }
  await order.save();
  await notify(order.user, LABELS[status], `Order ${order.orderId}`, `/orders/${order._id}`);
  broadcast(order);
  if (order.deliveryPartner) {
    const dp = await DeliveryPartner.findById(order.deliveryPartner);
    if (dp) emitTo(`user:${dp.user}`, 'order:update', { orderId: order._id, status });
  }
  return order;
}

async function updateStatus(order, status, actor) {
  const rule = TRANSITIONS[status];
  if (!rule) throw new AppError('Invalid status');
  if (!rule.roles.includes(actor.role)) throw new AppError('You cannot set this status', 403);
  if (!rule.from.includes(order.status)) throw new AppError(`Order cannot move from "${order.status}" to "${status}"`);
  if (status === 'picked_up' && actor.role === 'delivery' && !order.partnerAccepted) throw new AppError('Accept the delivery assignment first');
  return applyStatus(order, status, actor);
}

async function assignPartner(order, partnerId, actor) {
  if (order.status !== 'ready') throw new AppError('A delivery partner can be assigned once the food is ready');
  const dp = await DeliveryPartner.findById(partnerId).populate('user', 'name phone');
  if (!dp) throw new AppError('Delivery partner not found', 404);
  if (!dp.isAvailable) throw new AppError('This delivery partner is currently busy');
  dp.isAvailable = false;
  await dp.save();
  order.deliveryPartner = dp._id;
  order.partnerAccepted = false;
  await applyStatus(order, 'assigned', actor);
  await notify(dp.user._id, 'New delivery assigned', `Order ${order.orderId}`, '/delivery');
  return order;
}

module.exports = { updateStatus, assignPartner, broadcast, LABELS };
