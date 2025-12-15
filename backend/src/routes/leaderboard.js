// 🏆 Leaderboard Routes

const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { supabaseAdmin } = require('../config/supabase');

const router = express.Router();

// Get leaderboard (no auth required for viewing)
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const pageSize = parseInt(req.query.pageSize) || 50;
        const offset = (page - 1) * pageSize;

        // Get top users by total tiles
        const { data: users, error, count } = await supabaseAdmin
            .from('users')
            .select('id, username, display_name, avatar, color, stats', { count: 'exact' })
            .order('stats->totalTiles', { ascending: false })
            .range(offset, offset + pageSize - 1);

        if (error) throw error;

        // Convert to leaderboard format
        const leaderboard = users.map((user, index) => ({
            rank: offset + index + 1,
            userId: user.id,
            username: user.username,
            displayName: user.display_name,
            avatar: user.avatar,
            color: user.color,
            totalTiles: user.stats?.totalTiles || 0,
            totalArea: (user.stats?.totalTiles || 0) * 2500, // Assuming 50m x 50m tiles
        }));

        res.json({
            data: leaderboard,
            page,
            pageSize,
            total: count,
            hasMore: count > offset + pageSize,
        });
    } catch (error) {
        console.error('Get leaderboard error:', error);
        res.status(500).json({ error: 'Failed to get leaderboard' });
    }
});

// Get user rank (requires auth)
router.get('/rank/:userId?', authMiddleware, async (req, res) => {
    try {
        const userId = req.params.userId || req.user.id;

        // Get user's tile count
        const { data: user, error: userError } = await supabaseAdmin
            .from('users')
            .select('stats')
            .eq('id', userId)
            .single();

        if (userError) throw userError;

        const userTiles = user.stats?.totalTiles || 0;

        // Count users with more tiles
        const { count, error: countError } = await supabaseAdmin
            .from('users')
            .select('id', { count: 'exact', head: true })
            .gt('stats->totalTiles', userTiles);

        if (countError) throw countError;

        const rank = (count || 0) + 1;

        res.json({ success: true, data: { rank } });
    } catch (error) {
        console.error('Get rank error:', error);
        res.status(500).json({ error: 'Failed to get rank' });
    }
});

module.exports = router;
