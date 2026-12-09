const mongoose = require('mongoose');

module.exports = mongoose.model(
  'Support',
  new mongoose.Schema(
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      type: { type: String, enum: ['contact', 'feedback', 'order'], default: 'contact' },
      name: { type: String, required: true },
      email: { type: String, required: true },
      subject: { type: String, default: '' },
      message: { type: String, required: true, maxlength: 2000 },
      orderId: { type: String, default: '' },
      rating: { type: Number, min: 1, max: 5 },
      status: { type: String, enum: ['open', 'resolved'], default: 'open' },
    },
    { timestamps: true }
  )
);
