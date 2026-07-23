const db = require('../config/db');

const orderController = {
    // Get checkout data for logged-in user
    getCheckout: async (req, res) => {
        try {
            const userId = req.userId;

            // Get user's cart with product details
            const [cartItems] = await db.query(
                `SELECT c.*, p.name, p.price, p.image_url, p.stock_quantity 
                 FROM cart c 
                 JOIN products p ON c.product_id = p.id 
                 WHERE c.user_id = ? 
                 ORDER BY c.created_at DESC`,
                [userId]
            );

            if (cartItems.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Your cart is empty"
                });
            }

            // Calculate totals
            const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const shipping = 50; // Fixed shipping amount
            const tax = subtotal * 0.05; // 5% tax
            const finalAmount = subtotal + shipping + tax;

            res.json({
                success: true,
                message: "Checkout data retrieved successfully",
                data: {
                    items: cartItems,
                    subtotal: parseFloat(subtotal.toFixed(2)),
                    shipping: parseFloat(shipping.toFixed(2)),
                    tax: parseFloat(tax.toFixed(2)),
                    finalAmount: parseFloat(finalAmount.toFixed(2))
                }
            });
        } catch (error) {
            console.error('Get checkout error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to retrieve checkout data"
            });
        }
    },

    // Create order after payment
    createOrder: async (req, res) => {
        try {
            const userId = req.userId;
            const {
                items,
                total_amount,
                shipping_amount = 50,
                tax_amount,
                shipping_info,
                payment_method,
                razorpay_order_id,
                razorpay_payment_id
            } = req.body;

            // Validate required fields
            if (!items || items.length === 0 || !shipping_info) {
                return res.status(400).json({
                    success: false,
                    message: "Missing required order information"
                });
            }

            const final_amount = parseFloat(total_amount) + parseFloat(shipping_amount) + parseFloat(tax_amount);
            const order_number = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();

            // Start transaction
            const connection = await db.getConnection();
            await connection.beginTransaction();

            try {
                // Create order
                const [orderResult] = await connection.query(
                    `INSERT INTO orders (
                        user_id, order_number, total_amount, shipping_amount, tax_amount, final_amount,
                        payment_method, payment_status, razorpay_order_id, razorpay_payment_id,
                        shipping_name, shipping_email, shipping_phone, shipping_address,
                        shipping_city, shipping_state, shipping_zip, shipping_country
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        userId,
                        order_number,
                        total_amount,
                        shipping_amount,
                        tax_amount,
                        final_amount,
                        payment_method || 'razorpay',
                        'paid', // Payment is confirmed by Razorpay webhook
                        razorpay_order_id || null,
                        razorpay_payment_id || null,
                        shipping_info.name,
                        shipping_info.email,
                        shipping_info.phone,
                        shipping_info.address,
                        shipping_info.city,
                        shipping_info.state,
                        shipping_info.zip,
                        shipping_info.country || 'India'
                    ]
                );

                const orderId = orderResult.insertId;

                // Create order items and update stock
                for (const item of items) {
                    await connection.query(
                        'INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity, subtotal) VALUES (?, ?, ?, ?, ?, ?)',
                        [orderId, item.product_id, item.name, item.price, item.quantity, item.price * item.quantity]
                    );

                    // Update stock
                    await connection.query(
                        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
                        [item.quantity, item.product_id]
                    );

                    // Record stock movement
                    await connection.query(
                        'INSERT INTO stock_movements (product_id, movement_type, quantity, reference_type, reference_id) VALUES (?, ?, ?, ?, ?)',
                        [item.product_id, 'out', item.quantity, 'order', orderId]
                    );
                }

                // Clear user's cart after successful order
                await connection.query('DELETE FROM cart WHERE user_id = ?', [userId]);

                await connection.commit();
                await connection.release();

                res.status(201).json({
                    success: true,
                    message: "Order created successfully",
                    data: {
                        order_id: orderId,
                        order_number: order_number,
                        final_amount: final_amount
                    }
                });
            } catch (error) {
                await connection.rollback();
                await connection.release();
                throw error;
            }
        } catch (error) {
            console.error('Create order error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to create order"
            });
        }
    },

    // Get user's orders
    getUserOrders: async (req, res) => {
        try {
            const userId = req.userId;

            const [orders] = await db.query(
                `SELECT o.*, 
                        COUNT(oi.id) as item_count 
                 FROM orders o 
                 LEFT JOIN order_items oi ON o.id = oi.order_id 
                 WHERE o.user_id = ? 
                 GROUP BY o.id 
                 ORDER BY o.created_at DESC`,
                [userId]
            );

            res.json({
                success: true,
                message: "Orders retrieved successfully",
                data: orders
            });
        } catch (error) {
            console.error('Get orders error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to retrieve orders"
            });
        }
    },

    // Get order details
    getOrderDetails: async (req, res) => {
        try {
            const userId = req.userId;
            const { orderId } = req.params;

            // Get order
            const [order] = await db.query(
                'SELECT * FROM orders WHERE id = ? AND user_id = ?',
                [orderId, userId]
            );

            if (order.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found"
                });
            }

            // Get order items
            const [items] = await db.query(
                'SELECT * FROM order_items WHERE order_id = ?',
                [orderId]
            );

            res.json({
                success: true,
                message: "Order details retrieved successfully",
                data: {
                    ...order[0],
                    items: items
                }
            });
        } catch (error) {
            console.error('Get order details error:', error);
            res.status(500).json({
                success: false,
                message: "Failed to retrieve order details"
            });
        }
    }
};

module.exports = orderController;
