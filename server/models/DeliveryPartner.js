const mongoose = require('mongoose');

module.exports = mongoose.model(
  'DeliveryPartner',
  new mongoose.Schema(
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
      vehicle: { type: String, default: 'Bike' },
      vehicleNumber: { type: String, default: '' },
      isAvailable: { type: Boolean, default: true },
      perDeliveryEarning: { type: Number, default: 40 },
      totalEarnings: { type: Number, default: 0 },
      totalDeliveries: { type: Number, default: 0 },
      lastLocation: { lat: Number, lng: Number, at: Date },
    },
    { timestamps: true }
  )
);
