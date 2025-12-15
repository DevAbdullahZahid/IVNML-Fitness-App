// 🏃 Activity Routes

const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { supabaseAdmin } = require('../config/supabase');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Create activity
router.post('/', async (req, res) => {
    try {
        const { startTime, endTime, duration, distance, averagePace, route, stats } = req.body;

        const { data: activity, error } = await supabaseAdmin
            .from('activities')
            .insert([{
                user_id: req.user.id,
                start_time: startTime,
                end_time: endTime,
                duration,
                distance,
                average_pace: averagePace,
                route,
                status: 'completed',
                stats,
            }])
            .select()
            .single();

        if (error) throw error;

        // Update user stats
        await supabaseAdmin
            .from('users')
            .update({
                stats: {
                    ...req.user.stats,
                    totalDistance: (req.user.stats.totalDistance || 0) + distance,
                    totalActivities: (req.user.stats.totalActivities || 0) + 1,
                    totalTiles: (req.user.stats.totalTiles || 0) + (stats.tilesClaimedCount || 0),
                },
            })
            .eq('id', req.user.id);

        res.status(201).json({ success: true, data: activity });
    } catch (error) {
        console.error('Create activity error:', error);
        res.status(500).json({ error: 'Failed to create activity' });
    }
});

// Get activity by ID
router.get('/:id', async (req, res) => {
    try {
        const { data: activity, error } = await supabaseAdmin
            .from('activities')
            .select('*')
            .eq('id', req.params.id)
            .eq('user_id', req.user.id)
            .single();

        if (error || !activity) {
            return res.status(404).json({ error: 'Activity not found' });
        }

        res.json({ success: true, data: activity });
    } catch (error) {
        console.error('Get activity error:', error);
        res.status(500).json({ error: 'Failed to get activity' });
    }
});

// Get all activities for user (paginated)
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const pageSize = parseInt(req.query.pageSize) || 20;
        const offset = (page - 1) * pageSize;

        const { data: activities, error, count } = await supabaseAdmin
            .from('activities')
            .select('id, start_time, distance, duration, average_pace, stats', { count: 'exact' })
            .eq('user_id', req.user.id)
            .order('start_time', { ascending: false })
            .range(offset, offset + pageSize - 1);

        if (error) throw error;

        res.json({
            data: activities,
            page,
            pageSize,
            total: count,
            hasMore: count > offset + pageSize,
        });
    } catch (error) {
        console.error('Get activities error:', error);
        res.status(500).json({ error: 'Failed to get activities' });
    }
});

// Delete activity
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabaseAdmin
            .from('activities')
            .delete()
            .eq('id', req.params.id)
            .eq('user_id', req.user.id);

        if (error) throw error;

        res.json({ success: true, message: 'Activity deleted' });
    } catch (error) {
        console.error('Delete activity error:', error);
        res.status(500).json({ error: 'Failed to delete activity' });
    }
});

module.exports = router;
