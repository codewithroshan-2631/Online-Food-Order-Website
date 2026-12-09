const mongoose = require('mongoose');

module.exports = mongoose.model(
  'Cart',
  new mongoose.Schema(
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
      restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null },
      items: [
        {
          food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', required: true },
          quantity: { type: Number, required: true, min: 1, max: 20 },
          _id: false,
        },
      ],
      couponCode: { type: String, default: '' },
    },
    { timestamps: true }
  )
);
