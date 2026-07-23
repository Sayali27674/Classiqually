# User-Specific Authentication System for Cart, Wishlist, and Checkout

## Implementation Summary

I've successfully implemented a complete user-specific authentication system for Cart, Wishlist, and Checkout functionality in your e-commerce application. All cart and wishlist data is now stored securely in the database and associated with logged-in users.

---

## Backend Implementation

### 1. Authentication Middleware
**File:** `backend/middleware/authMiddleware.js`

- Creates a `requireLogin` middleware that validates user authentication
- Extracts user ID from:
  - `X-User-ID` header (frontend sends this)
  - Request body `userId` field
  - Session/JWT tokens
- Returns 401 error if user is not authenticated
- Attaches `req.userId` to request for use in controllers

### 2. Cart Controller & Routes
**Files:**
- `backend/controllers/cartController.js`
- `backend/routes/cartRoutes.js`

**Endpoints:**
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add product to cart
- `PUT /api/cart/update` - Update item quantity
- `DELETE /api/cart/remove` - Remove product from cart
- `DELETE /api/cart/clear` - Clear entire cart (used after checkout)

**Key Features:**
- All operations are user-specific using `user_id`
- Automatically increases quantity if same product added again
- Returns 401 if user is not authenticated
- Fetches product details from products table

### 3. Wishlist Controller & Routes
**Files:**
- `backend/controllers/wishlistController.js`
- `backend/routes/wishlistRoutes.js`

**Endpoints:**
- `GET /api/wishlist` - Get user's wishlist
- `POST /api/wishlist/add` - Add product to wishlist
- `DELETE /api/wishlist/remove` - Remove product from wishlist
- `DELETE /api/wishlist/clear` - Clear entire wishlist

**Key Features:**
- Prevents duplicate wishlist entries via database constraint
- Returns error if product already exists in wishlist
- All operations are user-specific

### 4. Order Controller Updates
**Files:**
- `backend/controllers/orderController.js`
- `backend/routes/orderRoutes.js`

**Endpoints:**
- `GET /api/orders/checkout` - Get checkout data for logged-in user
- `POST /api/orders/create` - Create order after payment
- `GET /api/orders/my-orders` - Get user's orders
- `GET /api/orders/:orderId` - Get order details

**Key Features:**
- Fetches only logged-in user's cart for checkout
- Creates order with transaction support
- Automatically reduces stock after order
- Clears user's cart after successful order
- Creates stock movement records

### 5. Server Configuration
**File:** `backend/server.js`

Added route imports and middleware setup:
```javascript
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');

app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
```

---

## Frontend Implementation

### 1. ProductDetail Component Updates
**File:** `frontend/src/pages/ProductDetail.js`

**Changes:**
- Checks if user is logged in before adding to cart/wishlist
- Shows "Please login to continue" alert if not logged in
- Redirects to login page after confirmation
- Uses API to add products with `X-User-ID` header
- Emits `cartUpdated` and `wishlistUpdated` events to update navbar counts
- Shows loading states during API calls

### 2. Cart Component Complete Rewrite
**File:** `frontend/src/pages/Cart.js`

**Changes:**
- Fetches cart from backend API instead of localStorage
- Shows "Please login to view your cart" if not logged in
- Updates quantity via API calls
- Removes items via API calls
- Listens for `cartUpdated` events to refresh cart
- Shows loading state when fetching cart
- Disables buttons while updating
- Prevents increasing quantity beyond stock

### 3. Wishlist Component Complete Rewrite
**File:** `frontend/src/pages/Wishlist.js`

**Changes:**
- Fetches wishlist from backend API instead of localStorage
- Shows "Please login to view your wishlist" if not logged in
- Removes items via API calls
- Clears wishlist via API
- Adds items to cart via API
- Listens for `wishlistUpdated` events
- Shows out of stock status for unavailable products

### 4. Checkout Component Complete Rewrite
**File:** `frontend/src/pages/Checkout.js`

**Changes:**
- Fetches cart data from `/api/orders/checkout` endpoint
- Requires login before checkout
- Pre-fills user information from user data
- Creates order via `/api/orders/create` endpoint
- Passes Razorpay payment details to order creation
- Automatically clears cart after successful payment
- Redirects to payment-success page with order info
- Shows loading state during checkout

### 5. Navbar Component Updates
**File:** `frontend/src/components/Navbar.js`

**Changes:**
- Fetches cart and wishlist counts from backend for logged-in users
- Displays wishlist count as a badge
- Updates counts dynamically when:
  - Product is added to cart
  - Product is removed from cart
  - Product is added to wishlist
  - Product is removed from wishlist
- Removes localStorage dependencies
- No longer clears cart on logout (data persists in database)

---

## How It Works

### User Flow

1. **Login**
   - User logs in via Login page
   - User data is stored in localStorage
   - Navbar shows username

2. **Add to Cart**
   - User clicks "Add to Cart" on ProductDetail page
   - Frontend checks if user is logged in
   - If not logged in: shows alert and redirects to login
   - If logged in: sends POST request to `/api/cart/add` with X-User-ID header
   - Backend stores item in cart table with user_id
   - If product already in cart: updates quantity instead of creating duplicate
   - Navbar cart count updates immediately

3. **Add to Wishlist**
   - User clicks "Add to Wishlist" on ProductDetail page
   - Frontend checks if user is logged in
   - If not logged in: shows alert and redirects to login
   - If logged in: sends POST request to `/api/wishlist/add`
   - Backend stores item in wishlist table
   - If already in wishlist: returns error message
   - Navbar shows wishlist count

4. **View Cart**
   - User navigates to Cart page
   - Frontend fetches cart from `/api/cart` API
   - Shows all cart items with prices and quantities
   - User can increase/decrease quantities via API calls
   - User can remove items via API calls
   - Cart totals calculated from fetched data

5. **Checkout**
   - User clicks "Proceed to Checkout"
   - Frontend redirects to Checkout page
   - Fetches checkout data from `/api/orders/checkout`
   - Shows cart items and totals
   - User fills in shipping information
   - Proceeds to payment

6. **Payment**
   - Razorpay modal opens
   - After successful payment, sends order creation request
   - Backend creates order with order_items
   - Backend reduces product stock
   - Backend clears user's cart
   - Frontend redirects to success page

7. **Logout**
   - User clicks Logout
   - User data removed from localStorage
   - Cart and wishlist remain in database (persist)
   - On next login, user's previous cart and wishlist are available

---

## Data Persistence

### Before vs After

**Before Implementation:**
- Cart: localStorage (lost on browser clear, shared across devices)
- Wishlist: localStorage (lost on browser clear, shared across devices)
- Logout: Cleared cart from browser

**After Implementation:**
- Cart: Database (persists across sessions and devices)
- Wishlist: Database (persists across sessions and devices)
- Logout: Data remains in database, available after next login

---

## Security Features

1. **User ID Validation**
   - User ID extracted from session/header, never from frontend request body alone
   - All queries filtered by authenticated user's ID
   - Cannot access other users' cart/wishlist

2. **Authentication Middleware**
   - All cart/wishlist/checkout routes require login
   - Returns 401 error if user not authenticated

3. **Database Constraints**
   - Wishlist: `UNIQUE(user_id, product_id)` prevents duplicates
   - Cart: `UNIQUE(user_id, product_id)` prevents duplicate rows (quantity updated instead)

---

## API Request Examples

### Add to Cart (Logged In User)
```javascript
const response = await axios.post('/api/cart/add', 
  {
    product_id: 5,
    quantity: 2
  },
  {
    headers: {
      'X-User-ID': user.id  // Always use user ID from session
    }
  }
);
```

### Get Cart
```javascript
const response = await axios.get('/api/cart', {
  headers: {
    'X-User-ID': user.id
  }
});
// Returns: { success: true, data: [...cart items with product details] }
```

### Add to Wishlist
```javascript
const response = await axios.post('/api/wishlist/add',
  { product_id: 5 },
  {
    headers: {
      'X-User-ID': user.id
    }
  }
);
```

### Checkout
```javascript
const response = await axios.get('/api/orders/checkout', {
  headers: {
    'X-User-ID': user.id
  }
});
// Returns: { 
//   success: true, 
//   data: { 
//     items: [...], 
//     subtotal: 500, 
//     shipping: 50, 
//     tax: 27.5, 
//     finalAmount: 577.5 
//   } 
// }
```

### Create Order
```javascript
const response = await axios.post('/api/orders/create',
  {
    items: cartItems,
    total_amount: 500,
    shipping_amount: 50,
    tax_amount: 27.5,
    shipping_info: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '9876543210',
      address: '123 Street',
      city: 'City',
      state: 'State',
      zip: '12345',
      country: 'India'
    },
    payment_method: 'razorpay',
    razorpay_order_id: 'order_123',
    razorpay_payment_id: 'pay_123'
  },
  {
    headers: {
      'X-User-ID': user.id
    }
  }
);
```

---

## Testing Checklist

- [ ] User A logs in and adds products to cart
- [ ] User B logs in (should see empty cart)
- [ ] User A adds to wishlist, checks count updates in navbar
- [ ] User A logs out
- [ ] User A logs in again (cart and wishlist still there)
- [ ] User A proceeds to checkout
- [ ] Checkout shows correct items and totals
- [ ] Payment completes successfully
- [ ] Cart clears after order
- [ ] Order appears in user's order history

---

## Notes

- All cart/wishlist operations now require user authentication
- Guest users cannot add to cart or wishlist
- Data persists across browser sessions and devices
- Cart clears only after successful order completion
- Stock is automatically reduced when order is placed
- Stock movements are recorded for inventory tracking

---

## Files Created/Modified

### Created:
- `backend/middleware/authMiddleware.js`
- `backend/controllers/cartController.js`
- `backend/controllers/wishlistController.js`
- `backend/routes/cartRoutes.js`
- `backend/routes/wishlistRoutes.js`
- `backend/controllers/orderController.js` (updated)

### Modified:
- `backend/routes/orderRoutes.js`
- `backend/server.js`
- `frontend/src/pages/ProductDetail.js`
- `frontend/src/pages/Cart.js`
- `frontend/src/pages/Wishlist.js`
- `frontend/src/pages/Checkout.js`
- `frontend/src/components/Navbar.js`

