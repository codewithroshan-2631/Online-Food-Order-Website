const mongoose = require('mongoose');

module.exports = mongoose.model(
  'Coupon',
  new mongoose.Schema(
    {
      code: { type: String, required: true, unique: true, uppercase: true, trim: true },
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      banner: { type: String, default: '' },
      type: { type: String, enum: ['percent', 'fixed'], required: true },
      value: { type: Number, required: true, min: 1 },
      minOrder: { type: Number, default: 0 },
      maxDiscount: { type: Number, default: 0 }, // 0 = no cap
      expiresAt: { type: Date, required: true },
      firstOrderOnly: { type: Boolean, default: false },
      usageLimit: { type: Number, default: 0 }, // 0 = unlimited
      usedCount: { type: Number, default: 0 },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);
