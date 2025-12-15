// 🎯 Goals Routes

const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { supabaseAdmin } = require('../config/supabase');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get user's goals
router.get('/', async (req, res) => {
    try {
        const { data: goals, error } = await supabaseAdmin
            .from('goals')
            .select('*')
            .eq('user_id', req.user.id)
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json({ success: true, data: goals || [] });
    } catch (error) {
        console.error('Get goals error:', error);
        res.status(500).json({ error: 'Failed to get goals' });
    }
});

// Update goal progress
router.patch('/:id', async (req, res) => {
    try {
        const { progress } = req.body;

        const { data: goal, error } = await supabaseAdmin
            .from('goals')
            .update({
                progress,
                completed: progress >= 100,
            })
            .eq('id', req.params.id)
            .eq('user_id', req.user.id)
            .select()
            .single();

        if (error) throw error;

        res.json({ success: true, data: goal });
    } catch (error) {
        console.error('Update goal error:', error);
        res.status(500).json({ error: 'Failed to update goal' });
    }
});

module.exports = router;
