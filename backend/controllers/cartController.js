const db = require('../config/db');

const cartController = {
    // Get user's cart
    getCart: async (req, res) => {
        try {
            const userId = req.userId;

            const [cartItems] = await db.query(
                `SELECT c.*, p.name, p.price, p.image_url, p.stock_quantity 
                 FROM cart c 
                 JOIN products p ON c.product_id = p.id 
                 WHERE c.user_id = ? 
                 ORDER BY c.created_at DESC`,
                [userId]
            );

            res.json({
                success: true,
                message: "Cart retrieved successfully",
                data: cartItems
            });
        } catch (error) {
            console.error('Get cart error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to retrieve cart"
            });
        }
    },

    // Add product to cart
    addToCart: async (req, res) => {
        try {
            const userId = req.userId;
            const { product_id, quantity = 1 } = req.body;

            if (!product_id || quantity <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product or quantity"
                });
            }

            // Check if product exists
            const [product] = await db.query(
                'SELECT id, stock_quantity FROM products WHERE id = ?',
                [product_id]
            );

            if (product.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found"
                });
            }

            // Check if product already in cart
            const [existing] = await db.query(
                'SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ?',
                [userId, product_id]
            );

            if (existing.length > 0) {
                // Update quantity if already exists
                await db.query(
                    'UPDATE cart SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?',
                    [quantity, userId, product_id]
                );
            } else {
                // Insert new cart item
                await db.query(
                    'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
                    [userId, product_id, quantity]
                );
            }

            res.json({
                success: true,
                message: "Product added to cart successfully"
            });
        } catch (error) {
            console.error('Add to cart error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to add product to cart"
            });
        }
    },

    // Update cart item quantity
    updateCart: async (req, res) => {
        try {
            const userId = req.userId;
            const { product_id, quantity } = req.body;

            if (!product_id || quantity < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product or quantity"
                });
            }

            if (quantity === 0) {
                // Delete if quantity is 0
                await db.query(
                    'DELETE FROM cart WHERE user_id = ? AND product_id = ?',
                    [userId, product_id]
                );
            } else {
                // Update quantity
                await db.query(
                    'UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?',
                    [quantity, userId, product_id]
                );
            }

            res.json({
                success: true,
                message: "Cart updated successfully"
            });
        } catch (error) {
            console.error('Update cart error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to update cart"
            });
        }
    },

    // Remove product from cart
    removeFromCart: async (req, res) => {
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
                'DELETE FROM cart WHERE user_id = ? AND product_id = ?',
                [userId, product_id]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found in cart"
                });
            }

            res.json({
                success: true,
                message: "Product removed from cart successfully"
            });
        } catch (error) {
            console.error('Remove from cart error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to remove product from cart"
            });
        }
    },

    // Clear user's cart (used after checkout)
    clearCart: async (req, res) => {
        try {
            const userId = req.userId;

            await db.query('DELETE FROM cart WHERE user_id = ?', [userId]);

            res.json({
                success: true,
                message: "Cart cleared successfully"
            });
        } catch (error) {
            console.error('Clear cart error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to clear cart"
            });
        }
    }
};

module.exports = cartController;
