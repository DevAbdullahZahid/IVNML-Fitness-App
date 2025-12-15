// 👤 User Routes

const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { supabaseAdmin } = require('../config/supabase');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get current user profile
router.get('/profile', async (req, res) => {
    try {
        const { data: user, error } = await supabaseAdmin
            .from('users')
            .select('id, email, username, display_name, avatar, color, preferences, stats, created_at, updated_at')
            .eq('id', req.user.id)
            .single();

        if (error) throw error;

        res.json({ success: true, data: user });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Failed to get profile' });
    }
});

// Update profile
router.patch('/profile', async (req, res) => {
    try {
        const { displayName, preferences } = req.body;
        const updates = {};

        if (displayName) updates.display_name = displayName;
        if (preferences) updates.preferences = preferences;

        const { data: user, error } = await supabaseAdmin
            .from('users')
            .update(updates)
            .eq('id', req.user.id)
            .select()
            .single();

        if (error) throw error;

        res.json({ success: true, data: user });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// Update avatar
router.patch('/avatar', async (req, res) => {
    try {
        const { avatarUrl } = req.body;

        const { data: user, error } = await supabaseAdmin
            .from('users')
            .update({ avatar: avatarUrl })
            .eq('id', req.user.id)
            .select()
            .single();

        if (error) throw error;

        res.json({ success: true, data: user });
    } catch (error) {
        console.error('Update avatar error:', error);
        res.status(500).json({ error: 'Failed to update avatar' });
    }
});

// Update color
router.patch('/color', async (req, res) => {
    try {
        const { color } = req.body;

        if (!color) {
            return res.status(400).json({ error: 'Color required' });
        }

        const { data: user, error } = await supabaseAdmin
            .from('users')
            .update({ color })
            .eq('id', req.user.id)
            .select()
            .single();

        if (error) throw error;

        res.json({ success: true, data: user });
    } catch (error) {
        console.error('Update color error:', error);
        res.status(500).json({ error: 'Failed to update color' });
    }
});

module.exports = router;
