# GreenShop Full-Stack Ecommerce

GreenShop is a responsive ecommerce platform for online plant shopping built with:

- Frontend: Next.js (App Router) + Tailwind CSS + Zustand
- Backend: Node.js + Express.js
- Database: MongoDB + Mongoose
- Auth: JWT in HTTP-only cookies

## Run Locally

1. Start MongoDB locally.
2. Install deps:
   - `cd client && npm install`
   - `cd server && npm install`
3. Seed database (from `server`):
   - Full seed: `cd server && npm run seed`
   - Blogs only: `cd server && npm run seed:blogs`
   - Users only: `cd server && npm run seed:users`
   - Categories only: `cd server && npm run seed:categories`
   - Products only: `cd server && npm run seed:products`
   - Repair product categories: `cd server && npm run fix:product-categories`
4. Start servers:
   - `cd server && npm run dev`
   - `cd client && npm run dev`

## Seed Scripts

If you are already inside the `server` folder, use:

- `npm run seed`
- `npm run seed:blogs`
- `npm run seed:users`
- `npm run seed:categories`
- `npm run seed:products`
- `npm run fix:product-categories`

## Implemented Routes (Frontend)

- `/`
- `/[locale]`
- `/[locale]/products`
- `/[locale]/product/[slug]`
- `/[locale]/cart`
- `/[locale]/checkout`
- `/[locale]/profile`
- `/[locale]/orders`
- `/[locale]/orders/[id]`
- `/[locale]/tracking/[trackingNumber]`
- `/[locale]/notifications`
- `/[locale]/wishlist`
- `/[locale]/auth/login`
- `/[locale]/auth/register`
- `/[locale]/blogs`
- `/[locale]/plant-care`
- `/[locale]/admin`
- `/[locale]/admin/products`
- `/[locale]/admin/orders`
- `/[locale]/admin/orders/[id]`
- `/[locale]/admin/users`
- `/[locale]/admin/categories`
- `/[locale]/admin/notifications`

## REST API Endpoints

Base URL: `/api`

- Auth: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- Products: `GET /products`, `GET /products/best-selling`, `GET /products/:slug`, `POST /products` (admin)
- Categories: `GET /categories`, `POST /categories` (admin)
- Cart: `GET /cart`, `POST /cart/items`, `PATCH /cart/coupon`
- Orders: `POST /orders`, `GET /orders`, `GET /orders/:id`, `PATCH /orders/:id/status` (admin)
- Tracking: `GET /tracking/:trackingNumber`
- Notifications: `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/broadcast` (admin)
- Admin dashboard: `GET /admin/dashboard`, and list endpoints for users/products/orders/categories/notifications

## Database Schemas

- `User`: identity, role, addresses
- `Category`: name, slug, image
- `Product`: slug, price, size, stock, category relation, images, bestseller flag
- `Cart`: user and cart items
- `Order`: user, items snapshot, shipping/payment, totals, status, tracking number
- `Tracking`: timeline events by tracking number
- `Notification`: per-user alerts for order and promo updates

## Order Tracking Flow

1. User places order from checkout (`POST /orders`).
2. Backend creates order + generated tracking number.
3. Backend creates tracking timeline first event (`processing`).
4. Admin updates order status + optional tracking number (`PATCH /orders/:id/status`).
5. Tracking timeline appends each status event.
6. User views live status at `/tracking/[trackingNumber]`.

## Notification Flow

1. Order placed triggers automatic order notification.
2. Admin status updates trigger user order notifications.
3. Admin can send promo broadcasts to all users.
4. User reads notifications in `/notifications` and marks as read.

## Zustand Stores

- `auth.store.ts`: login/register/logout/current user
- `cart.store.ts`: items, coupon, quantity updates, local persistence
- `filter.store.ts`: category/size/price/sort/pagination filter state
- `wishlist.store.ts`: wishlist ids with local persistence
- `notification.store.ts`: fetch and mark-read notification state
