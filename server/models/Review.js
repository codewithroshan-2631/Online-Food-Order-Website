const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', default: null, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', maxlength: 600 },
    images: { type: [String], default: [] },
  },
  { timestamps: true }
);
// one review per user per order per target
reviewSchema.index({ user: 1, order: 1, food: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
