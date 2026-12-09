// All money math happens here, on the server. Client-sent prices are never used.
const AppError = require('../utils/AppError');

const GST_RATE = 0.05;
const round = (n) => Math.round(n * 100) / 100;

function evaluateCoupon(coupon, subtotal, orderCount) {
  if (!coupon || !coupon.isActive) throw new AppError('Invalid coupon code');
  if (coupon.expiresAt < new Date()) throw new AppError('This coupon has expired');
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new AppError('This coupon has reached its usage limit');
  if (coupon.firstOrderOnly && orderCount > 0) throw new AppError('This coupon is valid on your first order only');
  if (subtotal < coupon.minOrder) throw new AppError(`Add items worth ₹${Math.ceil(coupon.minOrder - subtotal)} more to use this coupon`);
  let discount = coupon.type === 'percent' ? (subtotal * coupon.value) / 100 : coupon.value;
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  return round(Math.min(discount, subtotal));
}

/**
 * lines: [{ food (populated doc), quantity }], restaurant: doc
 */
function calculateBill({ lines, restaurant, coupon = null, orderCount = 0 }) {
  const subtotal = round(lines.reduce((s, l) => s + l.food.finalPrice * l.quantity, 0));
  const itemSavings = round(lines.reduce((s, l) => s + (l.food.price - l.food.finalPrice) * l.quantity, 0));
  const couponDiscount = coupon ? evaluateCoupon(coupon, subtotal, orderCount) : 0;
  const deliveryFee = restaurant.deliveryCharge || 0;
  const packaging = restaurant.packagingCharge || 0;
  const tax = round((subtotal - couponDiscount) * GST_RATE);
  const total = round(subtotal - couponDiscount + deliveryFee + packaging + tax);
  return { subtotal, itemSavings, deliveryFee, packaging, tax, couponDiscount, total };
}

module.exports = { calculateBill, evaluateCoupon, GST_RATE };
