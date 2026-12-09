const mongoose = require('mongoose');

module.exports = mongoose.model(
  'Notification',
  new mongoose.Schema(
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      title: { type: String, required: true },
      message: { type: String, default: '' },
      link: { type: String, default: '' },
      isRead: { type: Boolean, default: false },
    },
    { timestamps: true }
  )
);
