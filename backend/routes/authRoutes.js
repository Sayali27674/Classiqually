const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');

const sanitizeUser = (user) => {
    const { password, ...safeUser } = user;
    return safeUser;
};

// Login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const [results] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        if (results.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const userWithoutPassword = sanitizeUser(user);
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

// Get current user
router.get('/me', (req, res) => {
    if (!req.session?.user?.id) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    res.json({ success: true, user: req.session.user });
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Logout failed' });
        }
        res.clearCookie('connect.sid');
        res.json({ success: true, message: 'Logged out successfully' });
    });
});

// Register
router.post('/register', async (req, res) => {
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

module.exports = router;
