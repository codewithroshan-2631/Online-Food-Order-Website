require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Address = require('./models/Address');
const Category = require('./models/Category');
const Restaurant = require('./models/Restaurant');
const Food = require('./models/Food');
const Coupon = require('./models/Coupon');
const Order = require('./models/Order');
const Review = require('./models/Review');
const Cart = require('./models/Cart');
const Favourite = require('./models/Favourite');
const DeliveryPartner = require('./models/DeliveryPartner');
const Notification = require('./models/Notification');
const { calculateBill } = require('./services/pricing');
const { categoryImages, dishImages } = require('./data/images');
const { categories, restaurants, reviewComments } = require('./data/seedData');
const stateRestaurants = require('./data/stateRestaurants');
const { slugify, makeOrderId } = require('./utils/helpers');

const models = [User, Address, Category, Restaurant, Food, Coupon, Order, Review, Cart, Favourite, DeliveryPartner, Notification];
const day = 86400000;

async function seedRegionalLocations() {
  const categoryBySlug = {};
  for (const [i, [name, slug]] of categories.entries()) {
    categoryBySlug[slug] = await Category.findOneAndUpdate(
      { slug }, { $setOnInsert: { name, slug, image: categoryImages[slug], order: i } }, { upsert: true, new: true }
    );
  }

  for (const [i, [state, city, dish, category, price, veg, description, signatureImage]] of stateRestaurants.entries()) {
    const restaurantName = `${city} Regional Kitchen`;
    const ownerNumber = restaurants.length + i + 1;
    let owner = await User.findOne({ email: `owner${ownerNumber}@foodiehub.com` });
    if (!owner) owner = await User.create({
      name: `${restaurantName} Owner`, email: `owner${ownerNumber}@foodiehub.com`,
      phone: `90000001${String(ownerNumber - 1).padStart(2, '0')}`, password: 'Owner@123', role: 'restaurant', emailVerified: true,
    });

    let restaurant = await Restaurant.findOne({ name: restaurantName, city, state });
    if (!restaurant) restaurant = await Restaurant.create({
      owner: owner._id, name: restaurantName, description: `Regional favourites and local dishes from ${state}.`,
      cuisine: [state, 'Regional Indian'], logo: categoryImages[category], coverImage: categoryImages[category],
      rating: 4.3, ratingCount: 48, deliveryTime: 35, minOrder: 149, deliveryCharge: 30, packagingCharge: 10,
      address: `Main Market Road, ${city}`, city, state, openTime: '08:00', closeTime: '23:30', popularity: 50,
    });

    const menu = [
      [dish, category, price, veg, description, 20, signatureImage],
      ['Steamed Rice', 'north-indian', 89, true, 'Steamed rice served fresh with your meal.', 10, categoryImages['north-indian']],
      ['Gulab Jamun', 'desserts', 99, true, 'Soft milk dumplings in cardamom syrup.', 8, categoryImages.desserts],
    ];
    for (const [name, slug, itemPrice, isVeg, itemDescription, prepTime, image] of menu) {
      const existingFood = await Food.findOne({ restaurant: restaurant._id, name });
      if (existingFood) {
        if (existingFood.image !== image) await Food.updateOne({ _id: existingFood._id }, { $set: { image } });
        continue;
      }
      await Food.create({
        restaurant: restaurant._id, category: categoryBySlug[slug]._id, menuSection: categoryBySlug[slug].name,
        name, description: itemDescription, price: itemPrice, image,
        isVeg, prepTime, isBestseller: name === dish,
      });
    }
  }
  console.log(`Regional restaurants and menus added for ${stateRestaurants.length} state/UT locations.`);
}

async function run() {
  await connectDB();
  if (process.argv.includes('--regional-only')) {
    await seedRegionalLocations();
    return;
  }
  await Promise.all(models.map((m) => m.deleteMany({})));
  if (process.argv.includes('--destroy')) { console.log('All data removed'); return; }

  const admin = await User.create({ name: 'FoodieHub Admin', email: 'admin@foodiehub.com', phone: '9000000001', password: 'Admin@123', role: 'admin', emailVerified: true });
  const customer = await User.create({ name: 'Demo Customer', email: 'user@foodiehub.com', phone: '9000000002', password: 'User@1234', emailVerified: true });
  const dUser = await User.create({ name: 'Ravi Delivery', email: 'delivery@foodiehub.com', phone: '9000000003', password: 'Delivery@123', role: 'delivery', emailVerified: true });
  const partner = await DeliveryPartner.create({ user: dUser._id, vehicle: 'Bike', vehicleNumber: 'MH 12 AB 1234', perDeliveryEarning: 40 });

  const cats = {};
  for (const [i, [name, slug]] of categories.entries()) cats[slug] = await Category.create({ name, slug, image: categoryImages[slug], order: i });

  const allFoods = [];
  const rests = [];
  const regionalRestaurants = stateRestaurants.map(([state, city, dish, category, price, veg, description, signatureImage]) => ({
    name: `${city} Regional Kitchen`, state, city,
    cuisine: [state, 'Regional Indian'], deliveryTime: 35, minOrder: 149, deliveryCharge: 30,
    desc: `Regional favourites and local dishes from ${state}.`,
    dishes: [
      [dish, category, price, 0, veg ? 1 : 0, description, 1, 20, signatureImage],
      ['Steamed Rice', 'north-indian', 89, 0, 1, 'Steamed rice served fresh with your meal.', 0, 10],
      ['Gulab Jamun', 'desserts', 99, 0, 1, 'Soft milk dumplings in cardamom syrup.', 0, 8],
    ],
  }));
  const seedRestaurants = [...restaurants.map((r) => ({ ...r, city: 'Pune', state: 'Maharashtra' })), ...regionalRestaurants];
  for (const [ri, r] of seedRestaurants.entries()) {
    const owner = await User.create({ name: `${r.name} Owner`, email: `owner${ri + 1}@foodiehub.com`, phone: `90000001${String(ri).padStart(2, '0')}`, password: 'Owner@123', role: 'restaurant', emailVerified: true });
    const cover = categoryImages[r.dishes[0][1]];
    const rest = await Restaurant.create({
      owner: owner._id, name: r.name, description: r.desc, cuisine: r.cuisine, logo: categoryImages[r.dishes[1][1]], coverImage: cover,
      rating: +(4 + ((ri * 7) % 9) / 10).toFixed(1), ratingCount: 120 + ri * 37, deliveryTime: r.deliveryTime, minOrder: r.minOrder, deliveryCharge: r.deliveryCharge,
      packagingCharge: 10, address: `${10 + ri} Main Market Road`, city: r.city, state: r.state,
      ...(r.state === 'Maharashtra' ? { location: { lat: 18.52 + ri * 0.004, lng: 73.85 + ri * 0.004 } } : {}),
      openTime: '08:00', closeTime: '23:30', popularity: 100 - ri * 7,
    });
    rests.push(rest);
    for (const [di, [name, cat, price, disc, veg, description, best, prep, image]] of r.dishes.entries()) {
      const food = await Food.create({
        restaurant: rest._id, category: cats[cat]._id, menuSection: cats[cat].name, name, description, price, discountPrice: disc || null,
        image: image || dishImages[name] || categoryImages[cat], isVeg: !!veg, isBestseller: !!best, prepTime: prep,
        rating: +(3.9 + ((ri + di * 3) % 10) / 11).toFixed(1), ratingCount: 20 + ((ri * 13 + di * 7) % 80), orderCount: 10 + ((ri * 31 + di * 17) % 90),
      });
      allFoods.push(food);
    }
  }

  const in30 = new Date(Date.now() + 30 * day), in60 = new Date(Date.now() + 60 * day);
  await Coupon.create([
    { code: 'WELCOME50', title: 'Welcome offer', description: '50% off on your first order (up to ₹100)', type: 'percent', value: 50, minOrder: 199, maxDiscount: 100, firstOrderOnly: true, expiresAt: in60 },
    { code: 'SAVE20', title: 'Save 20%', description: '20% off on orders above ₹299 (up to ₹150)', type: 'percent', value: 20, minOrder: 299, maxDiscount: 150, expiresAt: in30 },
    { code: 'FLAT100', title: 'Flat ₹100 off', description: 'Flat ₹100 off on orders above ₹599', type: 'fixed', value: 100, minOrder: 599, expiresAt: in30 },
  ]);

  await Address.create({ user: customer._id, label: 'Home', name: customer.name, phone: customer.phone, house: 'Flat 402, Sunrise Apartments', street: 'Baner Road', landmark: 'Near City Mall', city: 'Pune', state: 'Maharashtra', pincode: '411045', location: { lat: 18.559, lng: 73.78 }, isDefault: true });
  const addr = await Address.findOne({ user: customer._id });

  // ~45 delivered orders over the last 6 months so charts / reports have data
  for (let i = 0; i < 45; i++) {
    const rest = rests[i % restaurants.length];
    const pool = allFoods.filter((f) => String(f.restaurant) === String(rest._id));
    const picks = [pool[i % pool.length], pool[(i * 3 + 1) % pool.length]].filter((f, idx, a) => a.indexOf(f) === idx);
    const lines = picks.map((f, k) => ({ food: f, quantity: 1 + ((i + k) % 2) }));
    const bill = calculateBill({ lines, restaurant: rest });
    const created = new Date(Date.now() - (i * 4 + 1) * day);
    const order = await Order.create({
      orderId: makeOrderId(), user: customer._id, restaurant: rest._id,
      items: lines.map((l) => ({ food: l.food._id, name: l.food.name, image: l.food.image, isVeg: l.food.isVeg, price: l.food.finalPrice, quantity: l.quantity })),
      address: { name: addr.name, phone: addr.phone, house: addr.house, street: addr.street, landmark: addr.landmark, city: addr.city, state: addr.state, pincode: addr.pincode, location: addr.location },
      bill, paymentMethod: 'COD', paymentStatus: 'Paid', paidAt: created, status: 'delivered', deliveryPartner: partner._id, partnerAccepted: true,
      statusHistory: ['placed', 'confirmed', 'preparing', 'ready', 'assigned', 'picked_up', 'out_for_delivery', 'delivered'].map((s, k) => ({ status: s, at: new Date(created.getTime() + k * 6 * 60000), by: 'seed' })),
      estimatedDelivery: new Date(created.getTime() + 45 * 60000), createdAt: created, updatedAt: created,
    });
    if (i < 6) {
      await Review.create({ user: customer._id, order: order._id, restaurant: rest._id, rating: 4 + (i % 2), comment: reviewComments[i] });
      await Order.updateOne({ _id: order._id }, { 'reviewed.restaurant': true });
    }
  }
  const count = await Order.countDocuments();
  await DeliveryPartner.updateOne({ _id: partner._id }, { totalDeliveries: count, totalEarnings: count * 40 });

  console.log('\nSeed complete. Demo accounts:');
  console.log('  Admin          admin@foodiehub.com     Admin@123');
  console.log('  Customer       user@foodiehub.com      User@1234');
  console.log(`  Restaurants    owner1@foodiehub.com    Owner@123   (owner1..owner${seedRestaurants.length})`);
  console.log('  Delivery       delivery@foodiehub.com  Delivery@123');
  console.log('  Coupons        WELCOME50 (first order), SAVE20, FLAT100\n');
}

run().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => mongoose.disconnect());
