// Food image sources (Unsplash, royalty-free). Stored in MongoDB as plain URLs at seed time.
// 1) Category-level defaults below. 2) Add per-dish overrides in `dishImages` (key = exact dish name)
//    so each item gets its own photo. 3) Anything can also be replaced from the Admin / Restaurant panel (upload).
// NOTE: Unsplash photo ids can be removed by their authors - the client shows a fallback image if one fails to load.
const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

const categoryImages = {
  pizza: u('1513104890138-7c749659a591'),
  burger: u('1568901346375-23c9450c58cd'),
  biryani: u('1563379091339-03b21ab4a4f8'),
  chinese: u('1585032226651-759b368d7246'),
  'south-indian': u('1630383249896-424e482df921'),
  'north-indian': u('1585937421612-70a008356fbe'),
  sandwich: u('1528735602780-2552fd46c7af'),
  pasta: u('1621996346565-e3dbc646d9a9'),
  rolls: u('1626700051175-6818013e1d4f'),
  momos: u('1534422298391-e4f8c172dddb'),
  desserts: u('1551024601-bec78aea704b'),
  'ice-cream': u('1563805042-7684c019e1cb'),
  cakes: u('1578985545062-69928b1d9587'),
  beverages: u('1544145945-f90425340c7e'),
  'healthy-food': u('1512621776951-a57141f2eefd'),
  'fast-food': u('1550547660-d9450f859349'),
};

// Optional per-dish overrides: { 'Margherita Pizza': u('...') }
const dishImages = {};

module.exports = { categoryImages, dishImages, u };
