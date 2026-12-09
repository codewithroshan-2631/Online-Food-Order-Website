const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=85`;

import stateFoodImages from '../../../shared/stateFoodImages.json';

// Editorial regional favourites are informational; the orderable menu remains sourced from restaurants.
const specialties = {
  'Andaman and Nicobar Islands': { dish: 'Seafood Platter', image: photo('1585937421612-70a008356fbe') },
  'Andhra Pradesh': { dish: 'Hyderabadi Biryani', image: photo('1563379091339-03b21ab4a4f8') },
  'Arunachal Pradesh': { dish: 'Thukpa', image: photo('1585032226651-759b368d7246') },
  Assam: { dish: 'Masor Tenga', image: photo('1585937421612-70a008356fbe') },
  Bihar: { dish: 'Litti Chokha', image: photo('1585937421612-70a008356fbe') },
  Chandigarh: { dish: 'Chole Kulche', image: photo('1585937421612-70a008356fbe') },
  Chhattisgarh: { dish: 'Chila', image: photo('1630383249896-424e482df921') },
  'Dadra and Nagar Haveli and Daman and Diu': { dish: 'Ubadiyu', image: photo('1585937421612-70a008356fbe') },
  Delhi: { dish: 'Chole Bhature', image: photo('1585937421612-70a008356fbe') },
  Goa: { dish: 'Goan Fish Curry Rice', image: photo('1585937421612-70a008356fbe') },
  Gujarat: { dish: 'Dhokla', image: photo('1630383249896-424e482df921') },
  Haryana: { dish: 'Kadhi Pakora', image: photo('1585937421612-70a008356fbe') },
  'Himachal Pradesh': { dish: 'Dham', image: photo('1585937421612-70a008356fbe') },
  'Jammu and Kashmir': { dish: 'Rogan Josh', image: photo('1585937421612-70a008356fbe') },
  Jharkhand: { dish: 'Dhuska', image: photo('1630383249896-424e482df921') },
  Karnataka: { dish: 'Bisi Bele Bath', image: photo('1630383249896-424e482df921') },
  Kerala: { dish: 'Appam with Stew', image: photo('1630383249896-424e482df921') },
  Ladakh: { dish: 'Thukpa', image: photo('1585032226651-759b368d7246') },
  Lakshadweep: { dish: 'Coconut Fish Curry', image: photo('1585937421612-70a008356fbe') },
  'Madhya Pradesh': { dish: 'Poha', image: photo('1630383249896-424e482df921') },
  Maharashtra: { dish: 'Vada Pav', image: photo('1568901346375-23c9450c58cd') },
  Manipur: { dish: 'Eromba', image: photo('1585937421612-70a008356fbe') },
  Meghalaya: { dish: 'Jadoh', image: photo('1563379091339-03b21ab4a4f8') },
  Mizoram: { dish: 'Bai', image: photo('1585937421612-70a008356fbe') },
  Nagaland: { dish: 'Smoked Pork with Bamboo Shoot', image: photo('1555939594-58d7cb561ad1') },
  Odisha: { dish: 'Dalma', image: photo('1585937421612-70a008356fbe') },
  Puducherry: { dish: 'Crepes', image: photo('1630383249896-424e482df921') },
  Punjab: { dish: 'Sarson da Saag and Makki di Roti', image: photo('1585937421612-70a008356fbe') },
  Rajasthan: { dish: 'Dal Baati Churma', image: photo('1585937421612-70a008356fbe') },
  Sikkim: { dish: 'Momos', image: photo('1534422298391-e4f8c172dddb') },
  'Tamil Nadu': { dish: 'Chettinad Chicken', image: photo('1585937421612-70a008356fbe') },
  Telangana: { dish: 'Hyderabadi Haleem', image: photo('1585937421612-70a008356fbe') },
  Tripura: { dish: 'Mui Borok', image: photo('1585937421612-70a008356fbe') },
  'Uttar Pradesh': { dish: 'Awadhi Biryani', image: photo('1563379091339-03b21ab4a4f8') },
  Uttarakhand: { dish: 'Aloo ke Gutke', image: photo('1585937421612-70a008356fbe') },
  'West Bengal': { dish: 'Macher Jhol', image: photo('1585937421612-70a008356fbe') },
};

export const stateSpecialties = Object.fromEntries(
  Object.entries(specialties).map(([state, specialty]) => [state, { ...specialty, image: stateFoodImages[state] || specialty.image }])
);
