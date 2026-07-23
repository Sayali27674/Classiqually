const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { requireLogin } = require('../middleware/authMiddleware');
const db = require('../config/db');

// Protected routes (require login)

// Get checkout data
router.get('/checkout', requireLogin, orderController.getCheckout);

// Create order (after payment)
router.post('/create', requireLogin, orderController.createOrder);

// Get user's orders
router.get('/my-orders', requireLogin, orderController.getUserOrders);

// Get order details
router.get('/:orderId', requireLogin, orderController.getOrderDetails);

// Admin routes (unprotected for now, but should add admin middleware)

// Get all orders (Admin)
router.get('/', async (req, res) => {
    try {
        const { status, page = 1, limit = 50 } = req.query;
        let query = `
            SELECT o.*, 
             u.username, u.email,
             (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id
        `;
        const params = [];
        
        if (status) {
            query += ' WHERE o.status = ?';
            params.push(status);
        }
        
        query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));
        
        const [orders] = await db.query(query, params);
        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

module.exports = router;
