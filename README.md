# Classiqually E-commerce Platform

A full-stack jewelry e-commerce web application with a React frontend, Express backend and MySQL database. It includes a product catalog, cart and wishlist, Razorpay checkout and an admin dashboard for managing products, orders, customers and stock.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-mysql2-4479A1?logo=mysql&logoColor=white)
![Razorpay](https://img.shields.io/badge/Payments-Razorpay-0C2451)


## Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Payment Flow](#payment-flow)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Scripts](#scripts)
- [API Reference](#api-reference)
- [Default Admin Credentials](#default-admin-credentials)
- [Production Build](#production-build)
- [Security Notes](#security-notes)
- [Future Enhancements](#future-enhancements)

## Features

### Customer
| Feature | Details |
|---|---|
| Product catalog | Dynamic products and categories backed by MySQL |
| Authentication | Session-based registration, login and logout using `express-session` |
| Cart | Authenticated cart APIs to add, update, remove and clear items |
| Wishlist | Authenticated wishlist APIs to add, remove and clear items |
| Checkout and payments | Razorpay order creation and server-side payment verification |
| Orders | Order placement, order history and order detail views |

### Admin
| Feature | Details |
|---|---|
| Dashboard | Summary statistics for the store |
| Product management | Create, update and delete products with image uploads (Multer) |
| Order management | View and track all customer orders |
| Customer management | List customers and view individual customer details |
| Stock management | View and update stock levels per product |
| Sales reports | Sales report endpoint for admin analysis |

## Screenshots

_Add screenshots here (home page, product listing, cart, checkout, admin dashboard)._

```md
![Home](docs/screenshots/home.png)
![Admin Dashboard](docs/screenshots/admin.png)
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Axios |
| Backend | Node.js, Express, express-session |
| Database | MySQL via `mysql2` |
| Payments | Razorpay API |
| File uploads | Multer |
| Dev tools | Nodemon, Git |

## Payment Flow

1. The customer proceeds to checkout from the cart.
2. The frontend calls `POST /api/create-order`, and the backend creates a Razorpay order.
3. The Razorpay checkout window opens and the customer completes the payment.
4. The frontend sends the payment details to `POST /api/verify-payment`.
5. The backend verifies the payment, and on success the order is stored and the user is redirected to the payment success page.

## Project Structure

```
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
|   `-- uploads/
|       `-- products/
|-- package.json
`-- README.md
```

Generated folders such as `node_modules/`, `frontend/node_modules/` and `frontend/build/` are not part of the maintained structure. Recreate dependencies with `npm run install-all` and production assets with `npm run build` from `frontend/`.

## Installation

### Prerequisites

- Node.js 18 or higher
- MySQL 8 or higher
- A Razorpay account (test mode keys are enough for development)

### Steps

1. Clone the repository:

   ```bash
   git clone <your-repo-url>
   cd <your-repo-folder>
   ```

2. Install root and frontend dependencies:

   ```bash
   npm run install-all
   ```

3. Create and seed the MySQL database:

   ```bash
   mysql -u root -p < database/schema.sql
   ```

4. Create a `.env` file in the project root (see below).

## Environment Variables

Create a `.env` file in the project root:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=ecommerce_db
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
SESSION_SECRET=your_session_secret
PORT=3000
```

Never commit your real `.env` file. Make sure it is listed in `.gitignore`.

## Running the Project

Start the backend:

```bash
npm start
```

For auto-reload during development:

```bash
npm run dev
```

Start the frontend in a second terminal:

```bash
npm run frontend
```

- Backend: http://localhost:3000
- Frontend: http://localhost:4000 (proxies API requests to the backend)

## Scripts

| Command | Description |
|---|---|
| `npm start` | Run `backend/server.js` |
| `npm run dev` | Run the backend with Nodemon |
| `npm run backend` | Run the backend without Nodemon |
| `npm run frontend` | Start the React app on port 4000 |
| `npm run install-all` | Install root and frontend dependencies |

## API Reference

Cart, wishlist, order and admin routes require a logged-in session.

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get the current logged-in user |
| POST | `/api/auth/logout` | Log out |

### Products
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | List all products |
| GET | `/api/products/:identifier` | Get a single product |
| POST | `/api/products` | Create a product (admin) |
| PUT | `/api/products/:id` | Update a product (admin) |
| DELETE | `/api/products/:id` | Delete a product (admin) |

### Categories
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | List all categories |
| GET | `/api/categories/:slug` | Get a category by slug |

### Cart
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cart` | Get the cart |
| POST | `/api/cart/add` | Add an item |
| PUT | `/api/cart/update` | Update item quantity |
| DELETE | `/api/cart/remove` | Remove an item |
| DELETE | `/api/cart/clear` | Clear the cart |

### Wishlist
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/wishlist` | Get the wishlist |
| POST | `/api/wishlist/add` | Add an item |
| DELETE | `/api/wishlist/remove` | Remove an item |
| DELETE | `/api/wishlist/clear` | Clear the wishlist |

### Orders and Payments
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/orders/checkout` | Get checkout details |
| POST | `/api/orders/create` | Create an order |
| GET | `/api/orders/my-orders` | List the current user's orders |
| GET | `/api/orders/:orderId` | Get a single order |
| GET | `/api/orders` | List all orders (admin) |
| POST | `/api/create-order` | Create a Razorpay order |
| POST | `/api/verify-payment` | Verify a Razorpay payment |

`GET /payment-success` redirects to the React success page in development and serves the React app in production.

### Admin
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard/stats` | Dashboard statistics |
| GET | `/api/admin/customers` | List customers |
| GET | `/api/admin/customers/:id` | Customer details |
| GET | `/api/admin/stock` | View stock levels |
| PUT | `/api/admin/stock/:id` | Update stock for a product |
| GET | `/api/admin/reports/sales` | Sales report |

## Default Admin Credentials

After running `database/schema.sql`, log in with:

- Username: `admin`
- Password: `admin123`

These are for local development only. **Change the admin password immediately** in any deployed environment.

## Production Build

Build the frontend and run the backend in production mode so Express serves `frontend/build`:

```bash
cd frontend
npm run build
cd ..
NODE_ENV=production npm start
```

## Security Notes

- Keep all secrets in `.env` and never commit real Razorpay keys or database passwords.
- Uploaded product images are stored in `public/uploads/products/`.
- `orders.json` is a temporary Razorpay compatibility file and is ignored by Git.
- Change the default admin credentials before deploying.

## Future Enhancements

- Order status tracking and email notifications
- Product search, filters and reviews
- Coupon codes and discounts
- Deployment with a hosted MySQL database
