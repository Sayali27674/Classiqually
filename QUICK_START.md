# Quick Start Guide - User Authentication System

## What Changed?

Your e-commerce app now has a complete user-specific authentication system for carts and wishlists. Data is no longer stored in localStorage, but in the database, persisting across sessions.

## Quick Setup & Testing

### 1. Backend Routes Added

All routes require authentication (X-User-ID header):

```
POST   /api/cart/add          - Add product to cart
GET    /api/cart              - Get user's cart
PUT    /api/cart/update       - Update cart item quantity
DELETE /api/cart/remove       - Remove product from cart
DELETE /api/cart/clear        - Clear entire cart

POST   /api/wishlist/add      - Add product to wishlist
GET    /api/wishlist          - Get user's wishlist
DELETE /api/wishlist/remove   - Remove from wishlist
DELETE /api/wishlist/clear    - Clear entire wishlist

GET    /api/orders/checkout   - Get checkout data
POST   /api/orders/create     - Create order after payment
```

### 2. Frontend Changes

- **ProductDetail**: Check login before adding to cart/wishlist
- **Cart**: Fetch from API instead of localStorage
- **Wishlist**: Fetch from API instead of localStorage
- **Checkout**: Load cart from `/api/orders/checkout`
- **Navbar**: Show cart and wishlist counts from backend

### 3. User Experience Flow

```
Login → Add Products to Cart → View Cart → Checkout → Payment → Success
↓
Logout → Login Again → Cart Still There ✓
```

## Testing Steps

### Test 1: Basic Cart Functionality
1. Login with any user account
2. Go to product detail page
3. Click "Add to Cart"
4. Check navbar - cart count should increase
5. Go to Cart page - your items should be there
6. Change quantity - should update in cart
7. Logout and login again - cart should still be there ✓

### Test 2: Wishlist Functionality
1. Login with any user account
2. Go to product detail page
3. Click "Add to Wishlist"
4. Check navbar - wishlist badge should appear
5. Go to Wishlist page - your items should be there
6. Add item from wishlist to cart
7. Remove item from wishlist
8. Logout and login again - wishlist items should still be there ✓

### Test 3: User Isolation
1. User A: Login and add products to cart
2. User A: Logout
3. User B: Login (should have empty cart)
4. User B: Add different products to cart
5. User B: Logout
6. User A: Login (should see User A's original cart, not User B's) ✓

### Test 4: Checkout & Payment
1. Login
2. Add products to cart
3. Go to Cart and click "Proceed to Checkout"
4. Enter shipping information
5. Click "Pay Now"
6. Complete payment (use test card in Razorpay)
7. Cart should be empty after order ✓
8. Order should appear in order history ✓

## Important Notes

### For Developers

1. **Always use X-User-ID header for API calls:**
   ```javascript
   const headers = { 'X-User-ID': user.id };
   ```

2. **Never trust user_id from frontend:**
   ```javascript
   // ❌ WRONG - User could change this
   const userId = req.body.userId;
   
   // ✅ CORRECT - Comes from header
   const userId = req.headers['x-user-id'];
   ```

3. **Listen for cart/wishlist updates:**
   ```javascript
   // After adding to cart/wishlist, dispatch custom event
   window.dispatchEvent(new CustomEvent('cartUpdated'));
   window.dispatchEvent(new CustomEvent('wishlistUpdated'));
   ```

### For Users

1. **Login is required** for all cart/wishlist operations
2. **Cart and wishlist data persists** - won't lose data on logout
3. **Each user has isolated data** - can't see other users' carts
4. **Cart clears after successful order** - not before

## Troubleshooting

### Cart shows "Please login to view your cart"
- This means you're not logged in
- Click the login link and log in first

### Navbar cart count shows 0 even after adding items
- Refresh the page or log out and log in again
- The navbar automatically updates when you add items (within same session)

### "Please login to continue" when trying to add to cart
- You need to be logged in
- Click the alert to go to login page

### Products not appearing in cart after adding
- Check browser console for errors
- Verify the backend is running
- Check network tab in developer tools

### Cart not clearing after payment
- Payment might not have completed successfully
- Check order status in admin panel
- Try payment again

## Database Requirements

The system uses existing tables:
- `users` - stores user info
- `products` - stores product info  
- `cart` - stores user cart items
- `wishlist` - stores user wishlist items
- `orders` - stores orders
- `order_items` - stores items in orders
- `stock_movements` - tracks inventory

No database schema changes needed!

## Files to Know

### Backend
- `middleware/authMiddleware.js` - Authentication check
- `controllers/cartController.js` - Cart operations
- `controllers/wishlistController.js` - Wishlist operations
- `controllers/orderController.js` - Order operations

### Frontend
- `pages/ProductDetail.js` - Add to cart/wishlist
- `pages/Cart.js` - View and manage cart
- `pages/Wishlist.js` - View and manage wishlist
- `pages/Checkout.js` - Checkout process
- `components/Navbar.js` - Show cart/wishlist counts

## API Response Format

All APIs return consistent JSON:

**Success:**
```json
{
  "success": true,
  "message": "Operation completed",
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description"
}
```

## Next Steps

1. Test the system thoroughly using the testing steps above
2. Monitor console for any errors
3. Check database to verify data is being stored
4. Deploy to production when ready

---

**Questions?** Check [AUTHENTICATION_SYSTEM.md](./AUTHENTICATION_SYSTEM.md) for detailed documentation.
