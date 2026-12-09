const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, index: true },
    description: { type: String, default: '', maxlength: 600 },
    logo: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    cuisine: { type: [String], default: [], index: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    deliveryTime: { type: Number, default: 30, min: 5 }, // minutes
    minOrder: { type: Number, default: 0, min: 0 },
    deliveryCharge: { type: Number, default: 30, min: 0 },
    packagingCharge: { type: Number, default: 10, min: 0 },
    address: { type: String, required: true },
    city: { type: String, default: '' },
    state: { type: String, default: '', index: true },
    location: { lat: Number, lng: Number },
    openTime: { type: String, default: '10:00' }, // HH:mm
    closeTime: { type: String, default: '23:00' },
    isOpen: { type: Boolean, default: true }, // owner can pause the restaurant
    isActive: { type: Boolean, default: true },
    popularity: { type: Number, default: 0, index: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

restaurantSchema.index({ name: 'text', cuisine: 'text' });

// Availability = owner toggle + inside opening hours (supports overnight hours)
restaurantSchema.virtual('isAvailable').get(function () {
  if (!this.isOpen || !this.isActive) return false;
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const toM = (t) => { const [h, m] = (t || '0:0').split(':').map(Number); return h * 60 + m; };
  const o = toM(this.openTime), c = toM(this.closeTime);
  return o <= c ? mins >= o && mins < c : mins >= o || mins < c;
});

module.exports = mongoose.model('Restaurant', restaurantSchema);
