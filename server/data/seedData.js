const categories = [
  ['Pizza', 'pizza'], ['Burger', 'burger'], ['Biryani', 'biryani'], ['Chinese', 'chinese'], ['South Indian', 'south-indian'],
  ['North Indian', 'north-indian'], ['Sandwich', 'sandwich'], ['Pasta', 'pasta'], ['Rolls', 'rolls'], ['Momos', 'momos'],
  ['Desserts', 'desserts'], ['Ice Cream', 'ice-cream'], ['Cakes', 'cakes'], ['Beverages', 'beverages'], ['Healthy Food', 'healthy-food'], ['Fast Food', 'fast-food'],
];

// dish: [name, categorySlug, price, discountPrice(0=none), veg(1/0), description, bestseller(1/0), prepMinutes]
const restaurants = [
  {
    name: 'Pizza Palace', cuisine: ['Pizza', 'Italian', 'Pasta'], deliveryTime: 30, minOrder: 199, deliveryCharge: 35, desc: 'Wood-fired pizzas with hand-stretched dough and fresh toppings.',
    dishes: [
      ['Margherita Pizza', 'pizza', 249, 199, 1, 'Classic tomato sauce, fresh mozzarella and basil.', 1, 20],
      ['Farmhouse Pizza', 'pizza', 349, 299, 1, 'Loaded with capsicum, onion, mushroom and sweet corn.', 1, 22],
      ['Paneer Pizza', 'pizza', 369, 0, 1, 'Spiced paneer cubes, onion and red paprika.', 0, 22],
      ['Cheese Burst Pizza', 'pizza', 429, 379, 1, 'Molten cheese-filled crust with a double cheese topping.', 1, 25],
      ['Veg Supreme Pizza', 'pizza', 399, 0, 1, 'Olives, jalapeno, bell peppers, mushrooms and onion.', 0, 22],
      ['Chicken Tikka Pizza', 'pizza', 449, 0, 0, 'Tandoori chicken tikka, onion and green chilli.', 0, 25],
      ['Penne Arrabbiata', 'pasta', 269, 0, 1, 'Penne in a spicy tomato and garlic sauce.', 0, 18],
      ['White Sauce Pasta', 'pasta', 289, 249, 1, 'Creamy béchamel pasta with herbs and veggies.', 1, 18],
    ],
  },
  {
    name: 'Burger Barn', cuisine: ['Burger', 'Fast Food', 'Sandwich'], deliveryTime: 25, minOrder: 149, deliveryCharge: 30, desc: 'Juicy stacked burgers, crispy fries and thick shakes.',
    dishes: [
      ['Classic Burger', 'burger', 149, 0, 0, 'Grilled patty, lettuce, tomato and house sauce.', 1, 15],
      ['Cheese Burger', 'burger', 179, 149, 0, 'Double cheese slice on a juicy patty.', 1, 15],
      ['Veg Burger', 'burger', 129, 0, 1, 'Crispy veggie patty with mint mayo.', 0, 12],
      ['Chicken Burger', 'burger', 189, 0, 0, 'Crunchy fried chicken fillet with slaw.', 0, 15],
      ['Double Patty Burger', 'burger', 259, 229, 0, 'Two patties, two cheese slices, caramelised onions.', 1, 18],
      ['Peri Peri Fries', 'fast-food', 109, 0, 1, 'Crispy fries tossed in peri peri seasoning.', 1, 10],
      ['Grilled Veg Sandwich', 'sandwich', 119, 99, 1, 'Grilled bread with veggies and cheese.', 0, 10],
      ['Cold Coffee', 'beverages', 129, 0, 1, 'Thick chilled coffee with ice cream.', 0, 8],
    ],
  },
  {
    name: 'Biryani House', cuisine: ['Biryani', 'North Indian', 'Mughlai'], deliveryTime: 40, minOrder: 249, deliveryCharge: 40, desc: 'Dum-cooked biryanis and rich Mughlai curries.',
    dishes: [
      ['Chicken Biryani', 'biryani', 299, 259, 0, 'Fragrant basmati layered with spiced chicken, slow cooked on dum.', 1, 30],
      ['Veg Biryani', 'biryani', 229, 0, 1, 'Seasonal vegetables and saffron rice.', 0, 25],
      ['Mutton Biryani', 'biryani', 399, 0, 0, 'Tender mutton pieces in aromatic rice.', 1, 35],
      ['Butter Chicken', 'north-indian', 329, 0, 0, 'Smoky chicken in a creamy tomato gravy.', 1, 25],
      ['Paneer Butter Masala', 'north-indian', 279, 0, 1, 'Soft paneer in a rich buttery gravy.', 1, 22],
      ['Dal Makhani', 'north-indian', 219, 0, 1, 'Black lentils simmered overnight with cream.', 0, 20],
      ['Butter Naan', 'north-indian', 49, 0, 1, 'Soft tandoor-baked bread brushed with butter.', 0, 10],
      ['Tandoori Roti', 'north-indian', 25, 0, 1, 'Whole wheat roti baked in the tandoor.', 0, 8],
    ],
  },
  {
    name: 'Dragon Wok', cuisine: ['Chinese', 'Momos', 'Asian'], deliveryTime: 35, minOrder: 199, deliveryCharge: 35, desc: 'Indo-Chinese street classics and steaming momos.',
    dishes: [
      ['Veg Noodles', 'chinese', 169, 0, 1, 'Stir-fried noodles with crunchy vegetables.', 0, 15],
      ['Hakka Noodles', 'chinese', 189, 159, 1, 'Wok-tossed hakka noodles in soy and garlic.', 1, 15],
      ['Veg Fried Rice', 'chinese', 179, 0, 1, 'Smoky wok fried rice with spring onions.', 0, 15],
      ['Veg Manchurian', 'chinese', 199, 0, 1, 'Crisp veg balls in a tangy manchurian sauce.', 1, 18],
      ['Spring Rolls', 'chinese', 149, 0, 1, 'Golden crispy rolls stuffed with cabbage and carrot.', 0, 12],
      ['Steamed Veg Momos', 'momos', 129, 0, 1, 'Eight juicy veg dumplings with red chutney.', 1, 14],
      ['Chicken Momos', 'momos', 159, 139, 0, 'Eight steamed chicken dumplings with spicy dip.', 1, 14],
      ['Chicken Hakka Noodles', 'chinese', 219, 0, 0, 'Noodles tossed with shredded chicken and veggies.', 0, 16],
    ],
  },
  {
    name: 'Dosa Corner', cuisine: ['South Indian', 'Breakfast'], deliveryTime: 25, minOrder: 99, deliveryCharge: 25, desc: 'Crispy dosas, fluffy idlis and filter coffee, the South Indian way.',
    dishes: [
      ['Masala Dosa', 'south-indian', 119, 0, 1, 'Crisp rice crepe filled with spiced potato.', 1, 15],
      ['Idli Sambar', 'south-indian', 79, 0, 1, 'Four soft idlis with sambar and chutneys.', 0, 10],
      ['Medu Vada', 'south-indian', 89, 0, 1, 'Crunchy lentil doughnuts with sambar.', 0, 10],
      ['Mysore Masala Dosa', 'south-indian', 139, 119, 1, 'Dosa smeared with spicy red chutney.', 1, 15],
      ['Uttapam', 'south-indian', 109, 0, 1, 'Thick pancake topped with onion and tomato.', 0, 14],
      ['Rava Dosa', 'south-indian', 129, 0, 1, 'Lacy semolina dosa with cashews.', 0, 15],
      ['Filter Coffee', 'beverages', 49, 0, 1, 'Strong South Indian decoction coffee.', 1, 5],
      ['Pongal', 'south-indian', 99, 0, 1, 'Peppery rice and lentil comfort dish.', 0, 12],
    ],
  },
  {
    name: 'Spice Route Kitchen', cuisine: ['North Indian', 'Rolls', 'Tandoor'], deliveryTime: 35, minOrder: 199, deliveryCharge: 30, desc: 'Home-style North Indian thalis, tandoor kebabs and kathi rolls.',
    dishes: [
      ['Paneer Tikka Roll', 'rolls', 149, 129, 1, 'Smoky paneer tikka rolled in a flaky paratha.', 1, 14],
      ['Chicken Kathi Roll', 'rolls', 169, 0, 0, 'Egg-wrapped paratha with spicy chicken filling.', 1, 14],
      ['Egg Roll', 'rolls', 119, 0, 0, 'Classic egg roll with onions and chutney.', 0, 10],
      ['Kadai Paneer', 'north-indian', 259, 0, 1, 'Paneer cooked with bell peppers and kadai masala.', 0, 20],
      ['Chole Bhature', 'north-indian', 159, 0, 1, 'Spicy chickpeas with two fluffy bhature.', 1, 15],
      ['Dal Tadka', 'north-indian', 179, 0, 1, 'Yellow lentils tempered with garlic and ghee.', 0, 15],
      ['Jeera Rice', 'north-indian', 119, 0, 1, 'Basmati rice flavoured with cumin.', 0, 10],
      ['Sweet Lassi', 'beverages', 79, 0, 1, 'Thick chilled yogurt drink.', 0, 5],
    ],
  },
  {
    name: 'Sweet Tooth Bakery', cuisine: ['Desserts', 'Cakes', 'Ice Cream'], deliveryTime: 30, minOrder: 149, deliveryCharge: 30, desc: 'Fresh cakes, warm brownies and handcrafted ice creams.',
    dishes: [
      ['Chocolate Truffle Cake', 'cakes', 499, 449, 1, 'Rich dark chocolate cake with ganache, 500g.', 1, 20],
      ['Fudgy Brownie', 'desserts', 119, 0, 1, 'Warm gooey brownie with chocolate chunks.', 1, 10],
      ['Vanilla Ice Cream Tub', 'ice-cream', 199, 0, 1, 'Madagascar vanilla ice cream, 500ml.', 0, 5],
      ['Gulab Jamun', 'desserts', 99, 0, 1, 'Six soft milk dumplings in cardamom syrup.', 1, 8],
      ['New York Cheesecake', 'desserts', 229, 199, 1, 'Creamy baked cheesecake on a biscuit base.', 1, 10],
      ['Red Velvet Cake', 'cakes', 549, 0, 1, 'Velvety red sponge with cream cheese frosting, 500g.', 0, 20],
      ['Butterscotch Ice Cream', 'ice-cream', 179, 0, 1, 'Caramel crunch butterscotch scoops.', 0, 5],
      ['Rasmalai', 'desserts', 149, 0, 1, 'Soft cottage cheese discs in saffron milk.', 0, 8],
    ],
  },
  {
    name: 'Green Bowl', cuisine: ['Healthy Food', 'Salads', 'Sandwich'], deliveryTime: 25, minOrder: 149, deliveryCharge: 25, desc: 'Fresh salads, power bowls and cold-pressed juices.',
    dishes: [
      ['Greek Salad Bowl', 'healthy-food', 229, 0, 1, 'Cucumber, olives, feta and cherry tomatoes.', 1, 10],
      ['Quinoa Power Bowl', 'healthy-food', 279, 249, 1, 'Quinoa, chickpeas, avocado and tahini dressing.', 1, 12],
      ['Grilled Chicken Salad', 'healthy-food', 299, 0, 0, 'Grilled chicken breast over greens.', 0, 14],
      ['Veggie Club Sandwich', 'sandwich', 169, 0, 1, 'Triple-layer toasted sandwich with fresh veggies.', 0, 10],
      ['Paneer Wrap', 'rolls', 189, 0, 1, 'Whole wheat wrap with grilled paneer and hummus.', 0, 12],
      ['Fresh Orange Juice', 'beverages', 99, 0, 1, 'Cold-pressed orange juice, no sugar added.', 1, 5],
      ['Mango Smoothie', 'beverages', 129, 109, 1, 'Alphonso mango blended with yogurt.', 0, 5],
      ['Chicken Caesar Sandwich', 'sandwich', 199, 0, 0, 'Grilled chicken, romaine and parmesan on sourdough.', 0, 12],
    ],
  },
];

const reviewComments = [
  'Absolutely delicious and arrived piping hot!', 'Great portion size and very tasty. Will order again.',
  'Packaging was neat and the delivery partner was polite.', 'Best in the area. The flavours were spot on.',
  'Quick delivery, food was fresh.', 'Loved it! Worth every rupee.',
];

module.exports = { categories, restaurants, reviewComments };
