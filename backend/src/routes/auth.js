// 🔐 Authentication Routes

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { supabaseAdmin } = require('../config/supabase');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
    try {
        const { email, password, username, displayName } = req.body;

        // Validate input
        if (!email || !password || !username || !displayName) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Check if user exists
        const { data: existing } = await supabaseAdmin
            .from('users')
            .select('id')
            .or(`email.eq.${email},username.eq.${username}`)
            .single();

        if (existing) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const { data: user, error } = await supabaseAdmin
            .from('users')
            .insert([{
                email,
                password: hashedPassword,
                username,
                display_name: displayName,
                color: '#8B5CF6', // Default purple
                preferences: {
                    units: 'km',
                    notifications: {
                        territoryStolen: true,
                        dailyGoals: true,
                        weeklyReport: true,
                    },
                },
                stats: {
                    totalDistance: 0,
                    totalTiles: 0,
                    totalActivities: 0,
                    rank: 0,
                },
            }])
            .select()
            .single();

        if (error) {
            throw error;
        }

        // Generate token
        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        });

        res.status(201).json({
            success: true,
            data: { user, token },
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Missing email or password' });
        }

        // Get user
        const { data: user, error } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('email', email)
            .single();

        if (error || !user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check password
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate token
        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        });

        // Remove password from response
        delete user.password;

        res.json({
            success: true,
            data: { user, token },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Logout (client-side primarily, but can be extended)
router.post('/logout', (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

// Reset password (simplified)
router.post('/reset-password', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email required' });
        }

        // In a real app, send email with reset link
        // For now, just acknowledge
        res.json({ success: true, message: 'Password reset email sent' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ error: 'Password reset failed' });
    }
});

module.exports = router;
