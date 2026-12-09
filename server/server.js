require('dotenv').config();
const http = require('http');
const connectDB = require('./config/db');
const app = require('./app');
const initSockets = require('./sockets');

['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL'].forEach((k) => {
  if (!process.env[k]) { console.error(`Missing required env variable: ${k} (see .env.example)`); process.exit(1); }
});

(async () => {
  await connectDB();
  const server = http.createServer(app);
  initSockets(server);
  const port = process.env.PORT || 5000;
  server.listen(port, () => console.log(`FoodieHub API running on port ${port}`));
})().catch((e) => { console.error('Failed to start:', e.message); process.exit(1); });
