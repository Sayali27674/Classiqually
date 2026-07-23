const db = require('../config/db');

const wishlistController = {
    // Get user's wishlist
    getWishlist: async (req, res) => {
        try {
            const userId = req.userId;

            const [wishlistItems] = await db.query(
                `SELECT w.*, p.name, p.price, p.image_url, p.stock_quantity 
                 FROM wishlist w 
                 JOIN products p ON w.product_id = p.id 
                 WHERE w.user_id = ? 
                 ORDER BY w.created_at DESC`,
                [userId]
            );

            res.json({
                success: true,
                message: "Wishlist retrieved successfully",
                data: wishlistItems
            });
        } catch (error) {
            console.error('Get wishlist error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to retrieve wishlist"
            });
        }
    },

    // Add product to wishlist
    addToWishlist: async (req, res) => {
        try {
            const userId = req.userId;
            const { product_id } = req.body;

            if (!product_id) {
                return res.status(400).json({
                    success: false,
                    message: "Product ID is required"
                });
            }

            // Check if product exists
            const [product] = await db.query(
                'SELECT id FROM products WHERE id = ?',
                [product_id]
            );

            if (product.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found"
                });
            }

            // Check if product already in wishlist
            const [existing] = await db.query(
                'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?',
                [userId, product_id]
            );

            if (existing.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Product already exists in wishlist"
                });
            }

            // Insert into wishlist
            await db.query(
                'INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)',
                [userId, product_id]
            );

            res.json({
                success: true,
                message: "Product added to wishlist successfully"
            });
        } catch (error) {
            console.error('Add to wishlist error:', error);
            // Handle duplicate entry constraint
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    success: false,
                    message: "Product already exists in wishlist"
                });
            }
            res.status(500).json({
                success: false,
                message: "Failed to add product to wishlist"
            });
        }
    },

    // Remove product from wishlist
    removeFromWishlist: async (req, res) => {
        try {
            const userId = req.userId;
            const { product_id } = req.body;

            if (!product_id) {
                return res.status(400).json({
                    success: false,
                    message: "Product ID is required"
                });
            }

            const [result] = await db.query(
                'DELETE FROM wishlist WHERE user_id = ? AND product_id = ?',
                [userId, product_id]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found in wishlist"
                });
            }

            res.json({
                success: true,
                message: "Product removed from wishlist successfully"
            });
        } catch (error) {
            console.error('Remove from wishlist error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to remove product from wishlist"
            });
        }
    },

    // Clear entire wishlist
    clearWishlist: async (req, res) => {
        try {
            const userId = req.userId;

            await db.query('DELETE FROM wishlist WHERE user_id = ?', [userId]);

            res.json({
                success: true,
                message: "Wishlist cleared successfully"
            });
        } catch (error) {
            console.error('Clear wishlist error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to clear wishlist"
            });
        }
    }
};

module.exports = wishlistController;
