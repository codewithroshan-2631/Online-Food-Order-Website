const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    menuSection: { type: String, default: '' },
    name: { type: String, required: true, trim: true, index: true },
    description: { type: String, default: '', maxlength: 500 },
    image: { type: String, default: '' },
    price: { type: Number, required: true, min: 1 },
    discountPrice: { type: Number, min: 0, default: null, validate: { validator(v) { return v == null || v < this.price; }, message: 'Discounted price must be lower than price' } },
    effectivePrice: { type: Number, index: true }, // stored copy of discountPrice ?? price, used for sorting/filtering
    isVeg: { type: Boolean, default: true },
    prepTime: { type: Number, default: 15 },
    isBestseller: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    orderCount: { type: Number, default: 0, index: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

foodSchema.index({ name: 'text', description: 'text' });
foodSchema.pre('validate', function (next) { this.effectivePrice = this.discountPrice ?? this.price; next(); });
foodSchema.virtual('finalPrice').get(function () { return this.discountPrice ?? this.price; });
foodSchema.virtual('discountPercent').get(function () {
  return this.discountPrice ? Math.round(((this.price - this.discountPrice) / this.price) * 100) : 0;
});

// when a food is deleted, drop it from everyone's cart
foodSchema.post('findOneAndDelete', async (doc) => {
  if (doc) await mongoose.model('Cart').updateMany({}, { $pull: { items: { food: doc._id } } });
});

module.exports = mongoose.model('Food', foodSchema);
