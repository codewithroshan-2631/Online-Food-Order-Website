const mongoose = require('mongoose');

const favSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', default: null },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null },
  },
  { timestamps: true }
);
favSchema.index({ user: 1, food: 1, restaurant: 1 }, { unique: true });

module.exports = mongoose.model('Favourite', favSchema);
