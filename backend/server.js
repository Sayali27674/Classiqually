const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const Razorpay = require('razorpay');
const { validateWebhookSignature } = require('razorpay/dist/utils/razorpay-utils');
require('dotenv').config();

const db = require('./config/db');
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:4000', 'http://localhost:3001'], credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET || 'classiqually-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
}));
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Routes
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const authRoutes = require('./routes/authRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');

app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);

// Razorpay instance
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_ufOblr36aSGD64',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'aQcJ4s6zl8Hfvy3oKYvPZooi'
});

// Utility functions for order data (keeping for backward compatibility)
const readData = () => {
    if (fs.existsSync('orders.json')) {
        const data = fs.readFileSync('orders.json');
        return JSON.parse(data);
    }
    return [];
};

const writeData = (data) => {
    fs.writeFileSync('orders.json', JSON.stringify(data, null, 2));
};

if (!fs.existsSync('orders.json')) writeData([]);

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../frontend/build')));
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../frontend/build/index.html'));
    });
} else {
    // Serve static files from public folder in development
    app.use(express.static(path.join(__dirname, '../public')));
}

// Login route
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const [results] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        if (results.length === 0) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        const { password: _, ...userWithoutPassword } = user;
        req.session.user = userWithoutPassword;
        req.session.save((err) => {
            if (err) {
                console.error('Session save error:', err);
                return res.status(500).json({ success: false, message: 'Login error' });
            }
            res.json({ success: true, message: 'Login successful', user: userWithoutPassword });
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Login error' });
    }
});

// Registration route
app.post('/api/register', async (req, res) => {
    try {
        const { firstname = '', lastname = '', email = '', username = '', password = '', location = null } = req.body;

        if (!firstname || !lastname || !email || !username || !password) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        const [existing] = await db.query('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
        if (existing.length > 0) {
            return res.status(409).json({ success: false, message: 'Username or email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query(
            'INSERT INTO users (firstname, lastname, email, username, password, location) VALUES (?, ?, ?, ?, ?, ?)',
            [firstname, lastname, email, username, hashedPassword, location]
        );

        res.status(201).json({ success: true, message: 'Registration successful' });
    } catch (error) {
        console.error('Registration failed:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Create Razorpay order
app.post('/api/create-order', async (req, res) => {
    try {
        const { amount, currency, receipt, notes } = req.body;

        const options = {
            amount: amount * 100,
            currency,
            receipt,
            notes,
        };
        const order = await razorpay.orders.create(options);

        const orders = readData();
        orders.push({ order_id: order.id, amount: order.amount, currency: order.currency, receipt: order.receipt, status: 'created' });
        writeData(orders);

        res.json(order);
    } catch (error) {
        console.log(error);
        res.status(500).send('Error in creating the order');
    }
});

// Payment success page
app.get('/payment-success', (req, res) => {
    if (process.env.NODE_ENV === 'production') {
        return res.sendFile(path.join(__dirname, '../frontend/build/index.html'));
    }

    res.redirect('http://localhost:4000/payment-success');
});

// Verify Razorpay payment
app.post('/api/verify-payment', async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_data } = req.body;
    const secret = process.env.RAZORPAY_KEY_SECRET || 'aQcJ4s6zl8Hfvy3oKYvPZooi';
    const body = razorpay_order_id + '|' + razorpay_payment_id;

    try {
        const isValidSignature = validateWebhookSignature(body, razorpay_signature, secret);
        if (isValidSignature) {
            const orders = readData();
            const order = orders.find(o => o.order_id === razorpay_order_id);
            if (order) {
                order.status = 'paid';
                order.payment_id = razorpay_payment_id;
                writeData(orders);
            }
            
            // Create order in database if order_data is provided
            if (order_data) {
                try {
                    const orderRoutes = require('./routes/orderRoutes');
                    // This would need to be handled differently - for now just log
                    console.log('Order data received:', order_data);
                } catch (err) {
                    console.error('Error creating order:', err);
                }
            }
            
            res.status(200).json({ status: 'ok' });
        } else {
            res.status(400).json({ status: 'verification_failed' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 'error', message: 'Invalid signature' });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
