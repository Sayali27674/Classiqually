# Classiqually E-commerce Platform

Classiqually is a jewelry e-commerce app with a React frontend, an Express backend, MySQL persistence, admin management screens, cart and wishlist flows, and Razorpay checkout support.

## Features

- Dynamic product and category catalog backed by MySQL
- Admin dashboard for products, orders, customers, and stock
- Session-based login, registration, and logout
- Authenticated cart and wishlist APIs
- Razorpay order creation and payment verification
- Product image uploads served from `public/uploads/products`

## Tech Stack

- Frontend: React 18, React Router, Axios
- Backend: Node.js, Express, express-session
- Database: MySQL via `mysql2`
- Payments: Razorpay
- Uploads: Multer

## Installation

1. Install root and frontend dependencies:

   ```bash
   npm run install-all
   ```

2. Create and seed the MySQL database:

   ```bash
   mysql -u root -p < database/schema.sql
   ```

3. Configure environment variables in a root `.env` file:

   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=root
   DB_NAME=ecommerce_db
   RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   SESSION_SECRET=your_session_secret
   PORT=3000
   ```

4. Start the backend:

   ```bash
   npm start
   ```

   For auto-reload during development:

   ```bash
   npm run dev
   ```

5. Start the frontend in another terminal:

   ```bash
   npm run frontend
   ```

The React dev server runs on port `4000` and proxies API requests to `http://localhost:3000`.

## Project Structure

```text
.
|-- backend/
|   |-- config/
|   |   `-- db.js
|   |-- controllers/
|   |   |-- cartController.js
|   |   |-- orderController.js
|   |   `-- wishlistController.js
|   |-- middleware/
|   |   `-- authMiddleware.js
|   |-- routes/
|   |   |-- adminRoutes.js
|   |   |-- authRoutes.js
|   |   |-- cartRoutes.js
|   |   |-- categoryRoutes.js
|   |   |-- orderRoutes.js
|   |   |-- productRoutes.js
|   |   `-- wishlistRoutes.js
|   `-- server.js
|-- database/
|   `-- schema.sql
|-- frontend/
|   |-- public/
|   |   `-- index.html
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |-- pages/
|   |   |   `-- admin/
|   |   |-- App.js
|   |   `-- index.js
|   `-- package.json
|-- public/
|   |-- images/
|   |-- uploads/
|   |   `-- products/
|-- package.json
`-- README.md
```

Generated folders such as `node_modules/`, `frontend/node_modules/`, and `frontend/build/` are intentionally not part of the maintained project structure. Recreate dependencies with `npm run install-all` and production assets with `npm run build` from `frontend/`.

## Scripts

- `npm start`: run `backend/server.js`
- `npm run dev`: run the backend with Nodemon
- `npm run frontend`: start the React app on port `4000`
- `npm run backend`: run the backend without Nodemon
- `npm run install-all`: install root and frontend dependencies

## API Endpoints

### Authentication

- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `POST /api/auth/register`

### Products

- `GET /api/products`
- `GET /api/products/:identifier`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`

### Categories

- `GET /api/categories`
- `GET /api/categories/:slug`

### Cart

- `GET /api/cart`
- `POST /api/cart/add`
- `PUT /api/cart/update`
- `DELETE /api/cart/remove`
- `DELETE /api/cart/clear`

### Wishlist

- `GET /api/wishlist`
- `POST /api/wishlist/add`
- `DELETE /api/wishlist/remove`
- `DELETE /api/wishlist/clear`

### Orders and Payments

- `GET /api/orders/checkout`
- `POST /api/orders/create`
- `GET /api/orders/my-orders`
- `GET /api/orders/:orderId`
- `GET /api/orders`
- `POST /api/create-order`
- `POST /api/verify-payment`
- `GET /payment-success` redirects to the React success page in development and serves the React app in production

### Admin

- `GET /api/admin/dashboard/stats`
- `GET /api/admin/customers`
- `GET /api/admin/customers/:id`
- `GET /api/admin/stock`
- `PUT /api/admin/stock/:id`
- `GET /api/admin/reports/sales`

## Default Admin Credentials

After running `database/schema.sql`, log in with:

- Username: `admin`
- Password: `admin123`

## Notes

- Keep secrets in `.env`; do not commit real Razorpay keys or database passwords.
- Uploaded product images are stored under `public/uploads/products/`.
- `orders.json` is a temporary Razorpay compatibility file and is ignored by Git.
- In production, build the frontend and run the backend with `NODE_ENV=production` so Express serves `frontend/build`.
