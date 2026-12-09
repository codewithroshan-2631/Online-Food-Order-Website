const Notification = require('../models/Notification');
const { emitTo } = require('./realtime');

exports.notify = async (userId, title, message = '', link = '') => {
  const n = await Notification.create({ user: userId, title, message, link });
  emitTo(`user:${userId}`, 'notification', n);
  return n;
};
