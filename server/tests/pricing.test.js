const test = require('node:test');
const assert = require('node:assert');
const { calculateBill } = require('../services/pricing');

const food = (price, discountPrice = null) => ({ price, discountPrice, finalPrice: discountPrice ?? price });
const restaurant = { deliveryCharge: 30, packagingCharge: 10 };
const future = new Date(Date.now() + 86400000);

test('bill = subtotal + delivery + packaging + 5% GST', () => {
  const b = calculateBill({ lines: [{ food: food(200, 150), quantity: 2 }], restaurant });
  assert.strictEqual(b.subtotal, 300);
  assert.strictEqual(b.itemSavings, 100);
  assert.strictEqual(b.tax, 15);
  assert.strictEqual(b.total, 355);
});

test('percent coupon respects max discount', () => {
  const coupon = { isActive: true, type: 'percent', value: 50, maxDiscount: 100, minOrder: 0, expiresAt: future, usedCount: 0, usageLimit: 0 };
  const b = calculateBill({ lines: [{ food: food(1000), quantity: 1 }], restaurant, coupon });
  assert.strictEqual(b.couponDiscount, 100);
});

test('first-order coupon rejected for returning customer', () => {
  const coupon = { isActive: true, type: 'fixed', value: 50, firstOrderOnly: true, minOrder: 0, expiresAt: future, usedCount: 0, usageLimit: 0 };
  assert.throws(() => calculateBill({ lines: [{ food: food(300), quantity: 1 }], restaurant, coupon, orderCount: 2 }), /first order/);
});

test('expired coupon and minimum order are enforced', () => {
  const base = { isActive: true, type: 'fixed', value: 50, minOrder: 500, expiresAt: future, usedCount: 0, usageLimit: 0 };
  assert.throws(() => calculateBill({ lines: [{ food: food(300), quantity: 1 }], restaurant, coupon: base }), /more to use/);
  assert.throws(() => calculateBill({ lines: [{ food: food(900), quantity: 1 }], restaurant, coupon: { ...base, expiresAt: new Date(Date.now() - 1000) } }), /expired/);
});
