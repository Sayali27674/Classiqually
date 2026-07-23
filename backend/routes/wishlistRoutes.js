const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlistController');
const { requireLogin } = require('../middleware/authMiddleware');

// All wishlist routes require login
router.use(requireLogin);

// Get wishlist
router.get('/', wishlistController.getWishlist);

// Add to wishlist
router.post('/add', wishlistController.addToWishlist);

// Remove from wishlist
router.delete('/remove', wishlistController.removeFromWishlist);

// Clear wishlist
router.delete('/clear', wishlistController.clearWishlist);

module.exports = router;
