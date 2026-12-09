const mongoose = require('mongoose');

const STATUSES = ['placed', 'confirmed', 'preparing', 'ready', 'assigned', 'picked_up', 'out_for_delivery', 'delivered', 'cancelled', 'rejected'];

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    items: [
      {
        food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food' },
        name: String,
        image: String,
        isVeg: Boolean,
        price: Number, // unit price at time of order (server-verified)
        quantity: Number,
        _id: false,
      },
    ],
    address: {
      name: String, phone: String, house: String, street: String, landmark: String,
      city: String, state: String, pincode: String, location: { lat: Number, lng: Number },
    },
    instructions: { type: String, default: '', maxlength: 300 },
    bill: {
      subtotal: Number, itemSavings: Number, deliveryFee: Number, packaging: Number,
      tax: Number, couponDiscount: Number, total: Number,
    },
    couponCode: { type: String, default: '' },
    paymentMethod: { type: String, enum: ['COD'], default: 'COD' },
    paymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
    paidAt: Date,
    status: { type: String, enum: STATUSES, default: 'placed', index: true },
    statusHistory: [{ status: String, at: { type: Date, default: Date.now }, by: String, _id: false }],
    estimatedDelivery: Date,
    deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'DeliveryPartner', default: null, index: true },
    partnerAccepted: { type: Boolean, default: false },
    lastLocation: { lat: Number, lng: Number, at: Date }, // only set from the partner's real GPS
    reviewed: { restaurant: { type: Boolean, default: false }, foods: [{ type: mongoose.Schema.Types.ObjectId }] },
  },
  { timestamps: true }
);

orderSchema.statics.STATUSES = STATUSES;
module.exports = mongoose.model('Order', orderSchema);
