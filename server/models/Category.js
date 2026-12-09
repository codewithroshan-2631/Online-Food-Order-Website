const mongoose = require('mongoose');

module.exports = mongoose.model(
  'Category',
  new mongoose.Schema(
    {
      name: { type: String, required: true, unique: true, trim: true },
      slug: { type: String, required: true, unique: true, lowercase: true },
      image: { type: String, default: '' },
      isActive: { type: Boolean, default: true },
      order: { type: Number, default: 0 },
    },
    { timestamps: true }
  )
);
