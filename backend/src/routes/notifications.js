// 🔔 Notification Routes

const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { supabaseAdmin } = require('../config/supabase');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get notifications
router.get('/', async (req, res) => {
    try {
        const { data: notifications, error } = await supabaseAdmin
            .from('notifications')
            .select('*')
            .eq('user_id', req.user.id)
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) throw error;

        res.json({ success: true, data: notifications || [] });
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ error: 'Failed to get notifications' });
    }
});

// Mark notification as read
router.patch('/:id/read', async (req, res) => {
    try {
        const { error } = await supabaseAdmin
            .from('notifications')
            .update({ read: true })
            .eq('id', req.params.id)
            .eq('user_id', req.user.id);

        if (error) throw error;

        res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) {
        console.error('Mark notification read error:', error);
        res.status(500).json({ error: 'Failed to mark notification as read' });
    }
});

// Register push token
router.post('/register', async (req, res) => {
    try {
        const { pushToken } = req.body;

        if (!pushToken) {
            return res.status(400).json({ error: 'Push token required' });
        }

        // Store push token for user
        const { error } = await supabaseAdmin
            .from('push_tokens')
            .upsert({
                user_id: req.user.id,
                token: pushToken,
                updated_at: new Date().toISOString(),
            });

        if (error) throw error;

        res.json({ success: true, message: 'Push token registered' });
    } catch (error) {
        console.error('Register push token error:', error);
        res.status(500).json({ error: 'Failed to register push token' });
    }
});

module.exports = router;
