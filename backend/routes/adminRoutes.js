const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Dashboard statistics
router.get('/dashboard/stats', async (req, res) => {
    try {
        // Total customers
        const [customerCount] = await db.query('SELECT COUNT(*) as total FROM users WHERE role = "customer"');
        
        // Total products
        const [productCount] = await db.query('SELECT COUNT(*) as total FROM products');
        
        // Total orders
        const [orderCount] = await db.query('SELECT COUNT(*) as total FROM orders');
        
        // Total revenue
        const [revenue] = await db.query(
            'SELECT SUM(final_amount) as total FROM orders WHERE payment_status = "paid"'
        );
        
        // Recent orders
        const [recentOrders] = await db.query(
            `SELECT o.*, u.username, u.email 
             FROM orders o 
             LEFT JOIN users u ON o.user_id = u.id 
             ORDER BY o.created_at DESC 
             LIMIT 10`
        );
        
        // Low stock products
        const [lowStock] = await db.query(
            'SELECT * FROM products WHERE stock_quantity < 10 AND is_active = 1 ORDER BY stock_quantity ASC LIMIT 10'
        );
        
        res.json({
            customers: customerCount[0].total,
            products: productCount[0].total,
            orders: orderCount[0].total,
            revenue: revenue[0].total || 0,
            recentOrders,
            lowStock
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
    }
});

// Get all customers
router.get('/customers', async (req, res) => {
    try {
        const { page = 1, limit = 50, search } = req.query;
        let query = 'SELECT id, firstname, lastname, email, username, phone, location, created_at FROM users WHERE role = "customer"';
        const params = [];
        
        if (search) {
            query += ' AND (username LIKE ? OR email LIKE ? OR firstname LIKE ? OR lastname LIKE ?)';
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm, searchTerm, searchTerm);
        }
        
        query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));
        
        const [customers] = await db.query(query, params);
        
        // Get total count
        let countQuery = 'SELECT COUNT(*) as total FROM users WHERE role = "customer"';
        const countParams = [];
        if (search) {
            countQuery += ' AND (username LIKE ? OR email LIKE ? OR firstname LIKE ? OR lastname LIKE ?)';
            const searchTerm = `%${search}%`;
            countParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
        }
        const [countResult] = await db.query(countQuery, countParams);
        
        res.json({
            customers,
            total: countResult[0].total,
            page: parseInt(page),
            limit: parseInt(limit)
        });
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({ error: 'Failed to fetch customers' });
    }
});

// Get customer details
router.get('/customers/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [users] = await db.query('SELECT * FROM users WHERE id = ? AND role = "customer"', [id]);
        
        if (users.length === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        
        const customer = users[0];
        
        // Get customer orders
        const [orders] = await db.query(
            'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
            [id]
        );
        
        customer.orders = orders;
        
        res.json(customer);
    } catch (error) {
        console.error('Error fetching customer:', error);
        res.status(500).json({ error: 'Failed to fetch customer' });
    }
});

// Get stock information
router.get('/stock', async (req, res) => {
    try {
        const { low_stock_only } = req.query;
        let query = `
            SELECT p.id, p.name, p.slug, p.stock_quantity, p.price, c.name as category_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.is_active = 1
        `;
        
        if (low_stock_only === 'true') {
            query += ' AND p.stock_quantity < 10';
        }
        
        query += ' ORDER BY p.stock_quantity ASC';
        
        const [products] = await db.query(query);
        res.json(products);
    } catch (error) {
        console.error('Error fetching stock:', error);
        res.status(500).json({ error: 'Failed to fetch stock information' });
    }
});

// Update stock
router.put('/stock/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { stock_quantity, notes } = req.body;
        
        if (stock_quantity === undefined) {
            return res.status(400).json({ error: 'stock_quantity is required' });
        }
        
        // Get current stock
        const [products] = await db.query('SELECT stock_quantity FROM products WHERE id = ?', [id]);
        if (products.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        const currentStock = products[0].stock_quantity;
        const difference = stock_quantity - currentStock;
        
        // Update stock
        await db.query(
            'UPDATE products SET stock_quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [stock_quantity, id]
        );
        
        // Record stock movement
        await db.query(
            'INSERT INTO stock_movements (product_id, movement_type, quantity, notes) VALUES (?, ?, ?, ?)',
            [id, 'adjustment', difference, notes || 'Stock adjustment by admin']
        );
        
        res.json({ message: 'Stock updated successfully' });
    } catch (error) {
        console.error('Error updating stock:', error);
        res.status(500).json({ error: 'Failed to update stock' });
    }
});

// Get sales report
router.get('/reports/sales', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        let query = `
            SELECT 
                DATE(o.created_at) as date,
                COUNT(*) as order_count,
                SUM(o.final_amount) as total_revenue,
                SUM((SELECT COUNT(*) FROM order_items WHERE order_id = o.id)) as total_items
            FROM orders o
            WHERE o.payment_status = 'paid'
        `;
        const params = [];
        
        if (start_date) {
            query += ' AND DATE(o.created_at) >= ?';
            params.push(start_date);
        }
        if (end_date) {
            query += ' AND DATE(o.created_at) <= ?';
            params.push(end_date);
        }
        
        query += ' GROUP BY DATE(o.created_at) ORDER BY date DESC';
        
        const [sales] = await db.query(query, params);
        res.json(sales);
    } catch (error) {
        console.error('Error fetching sales report:', error);
        res.status(500).json({ error: 'Failed to fetch sales report' });
    }
});

module.exports = router;
