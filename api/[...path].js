const mongoose = require('mongoose');
const app = require('../server/app');

// Reuse the Mongo connection across warm function invocations.
let connectionPromise;
async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not configured in Vercel environment variables');
  if (!connectionPromise) {
    mongoose.set('strictQuery', true);
    connectionPromise = mongoose.connect(process.env.MONGO_URI).catch((error) => {
      connectionPromise = undefined;
      throw error;
    });
  }
  await connectionPromise;
}

module.exports = async (req, res) => {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error('API initialization failed:', error.message);
    return res.status(500).json({ success: false, message: 'API initialization failed. Check Vercel environment variables and database access.' });
  }
};
