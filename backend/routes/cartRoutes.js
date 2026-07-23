const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { requireLogin } = require('../middleware/authMiddleware');

// All cart routes require login
router.use(requireLogin);

// Get cart
router.get('/', cartController.getCart);

// Add to cart
router.post('/add', cartController.addToCart);

// Update cart item
router.put('/update', cartController.updateCart);

// Remove from cart
router.delete('/remove', cartController.removeFromCart);

// Clear cart (used after checkout)
router.delete('/clear', cartController.clearCart);

module.exports = router;
