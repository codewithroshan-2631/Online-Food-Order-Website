const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const User = require('../models/User');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const DeliveryPartner = require('../models/DeliveryPartner');
const { setIO, emitTo } = require('../services/realtime');
const { assertAccess } = require('../controllers/orderController');

module.exports = function initSockets(httpServer) {
  const io = new Server(httpServer, { cors: { origin: process.env.CLIENT_URL, credentials: true } });
  setIO(io);

  // Every socket must present a valid JWT
  io.use(async (socket, next) => {
    try {
      const decoded = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user || user.isBlocked) throw new Error('unauthorized');
      socket.user = user;
      next();
    } catch { next(new Error('Authentication failed')); }
  });

  io.on('connection', async (socket) => {
    const u = socket.user;
    socket.join(`user:${u._id}`);
    if (u.role === 'admin') socket.join('admin');
    if (u.role === 'restaurant') {
      const r = await Restaurant.findOne({ owner: u._id }).select('_id');
      if (r) socket.join(`restaurant:${r._id}`);
    }

    // Join an order room only if the user is allowed to see that order
    socket.on('order:join', async (orderId, ack) => {
      try {
        const order = await Order.findById(orderId).populate('restaurant', 'owner').populate('deliveryPartner');
        if (!order) throw new Error('not found');
        await assertAccess(order, u);
        socket.join(`order:${order._id}`);
        ack?.({ ok: true, lastLocation: order.lastLocation?.at ? order.lastLocation : null });
      } catch { ack?.({ ok: false }); }
    });
    socket.on('order:leave', (orderId) => socket.leave(`order:${orderId}`));

    // Real GPS from the delivery partner's device. Accepted only from the partner assigned to an order that is in transit.
    socket.on('partner:location', async ({ orderId, lat, lng } = {}, ack) => {
      try {
        if (u.role !== 'delivery') throw new Error('forbidden');
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) throw new Error('bad coords');
        const dp = await DeliveryPartner.findOne({ user: u._id });
        const order = await Order.findOne({ _id: orderId, deliveryPartner: dp?._id, status: { $in: ['picked_up', 'out_for_delivery'] } });
        if (!order) throw new Error('no active order');
        const at = new Date();
        await Order.updateOne({ _id: order._id }, { lastLocation: { lat, lng, at } });
        await DeliveryPartner.updateOne({ _id: dp._id }, { lastLocation: { lat, lng, at } });
        emitTo(`order:${order._id}`, 'order:location', { orderId: order._id, lat, lng, at });
        ack?.({ ok: true });
      } catch (e) { ack?.({ ok: false, message: e.message }); }
    });
  });
  return io;
};
