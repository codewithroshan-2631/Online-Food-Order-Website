# FoodieHub — MERN Food Delivery & Online Ordering Platform

Customer app, Admin panel, Restaurant-owner dashboard and Delivery-partner panel in one MERN project.
**Payments: Cash on Delivery only** (no online gateway). Order tracking uses **Socket.IO** and the delivery partner's **real device GPS**.

## Stack
React 18 · Next.js 15 · Tailwind CSS 3 · React Router · Context API · Axios · Framer Motion · Recharts · Leaflet (OpenStreetMap) ·
Node · Express · MongoDB/Mongoose · JWT + bcrypt · Socket.IO · Multer + Cloudinary · Helmet · rate limiting · express-validator

## Quick start
Requirements: Node 18+, MongoDB running locally (or an Atlas URI).

```bash
npm run install:all                 # installs root, server and client dependencies
cp server/.env.example server/.env  # then edit values (JWT_SECRET!)
cp client/.env.example client/.env
npm run seed                        # sample categories, restaurants, dishes, coupons, demo orders
npm run dev                         # starts API on :5000 and Next.js web app on :3000
```

Open http://localhost:3000

`npm run install:all` installs all three package folders. `npm run dev` starts both the backend and frontend together; there is no need to run them in separate terminals.

### Demo accounts (created by `npm run seed`)
| Role | Login | Password |
|---|---|---|
| Admin | admin@foodiehub.com | Admin@123 |
| Customer | user@foodiehub.com | User@1234 |
| Restaurant owner | owner1@foodiehub.com … owner8@foodiehub.com | Owner@123 |
| Delivery partner | delivery@foodiehub.com | Delivery@123 |

Coupons: `WELCOME50` (first order), `SAVE20`, `FLAT100`.

## Environment variables (`server/.env`)
| Name | Purpose |
|---|---|
| MONGO_URI, JWT_SECRET, CLIENT_URL | required |
| PORT, SERVER_URL | API port / public URL (used for locally stored uploads) |
| CLOUDINARY_* | optional. If empty, uploads are saved in `server/uploads` |
| SMTP_*, MAIL_FROM | optional. If empty, verification / reset emails are printed in the server console |

Client (`client/.env`): `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SOCKET_URL`.

## Order flow & real-time tracking
`placed → confirmed → preparing → ready → assigned → picked_up → out_for_delivery → delivered` (+ `cancelled` / `rejected`)

1. Customer places a COD order (server recomputes every price, tax, coupon).
2. Restaurant owner accepts / prepares / marks ready (live popup for new orders).
3. Admin assigns an available delivery partner to a *ready* order.
4. Partner accepts, marks picked up, and taps **Share live location** (browser GPS). Coordinates are sent over Socket.IO and accepted by the server only from the assigned partner on an in-transit order.
5. Customer's tracking page shows the map marker **only when a real GPS update exists**; otherwise it shows the latest verified status.
6. Partner marks **Delivered & cash collected** → payment status becomes **Paid**.

> GPS in browsers needs HTTPS (or `localhost`) — on a phone, deploy over HTTPS or use a tunnel.

## Folder structure
```
foodiehub/
  client/src/ {components, context, layouts, pages (account, admin, owner, delivery), routes, services, utils}
  server/     {config, controllers, middleware, models, routes, services, sockets, utils, data, tests, uploads, app.js, server.js, seed.js}
```

## Security notes
bcrypt (12 rounds) · JWT auth with role-based authorization · restaurant owners and delivery partners can only touch their own data ·
server-side price/coupon calculation · express-validator on auth, address, order, review · helmet · CORS locked to `CLIENT_URL` ·
rate limits (global + stricter on auth) · image-type and size limits on uploads · password-reset tokens stored hashed.

## Tests
`npm test --prefix server` runs unit tests for the pricing / coupon engine.

## Food images
Seed data stores Unsplash URLs in MongoDB (`server/data/images.js`). The seed gives each **category** one photo; add per-dish URLs in the `dishImages` map (or upload photos from the Admin / Restaurant panel) so every dish has its own. The UI shows a fallback image if a URL fails to load.

## Deployment checklist
- Set a strong `JWT_SECRET`, `NODE_ENV=production`, correct `CLIENT_URL` / `SERVER_URL`
- `npm run build` (client), then `npm run start` (Next.js) or deploy the `client` app to a Next.js host
- Run the API behind HTTPS with WebSocket support; use MongoDB Atlas and Cloudinary in production
- Configure SMTP for real verification / reset emails
