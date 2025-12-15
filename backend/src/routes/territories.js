// 🗺️ Territory Routes

const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { supabaseAdmin } = require('../config/supabase');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Claim tiles
router.post('/claim', async (req, res) => {
    try {
        const { activityId, tiles } = req.body;

        let claimedCount = 0;
        let stolenCount = 0;

        // Process each tile
        for (const tile of tiles) {
            // Check if tile already exists
            const { data: existing } = await supabaseAdmin
                .from('tiles')
                .select('*')
                .eq('id', tile.id)
                .single();

            if (existing) {
                // Tile is owned by someone else - steal it
                if (existing.owner_id !== req.user.id) {
                    stolenCount++;

                    await supabaseAdmin
                        .from('tiles')
                        .update({
                            owner_id: req.user.id,
                            owner_color: req.user.color,
                            claimed_at: new Date().toISOString(),
                            activity_id: activityId,
                        })
                        .eq('id', tile.id);
                }
            } else {
                // New tile - claim it
                claimedCount++;

                await supabaseAdmin
                    .from('tiles')
                    .insert([{
                        id: tile.id,
                        coordinates: tile.coordinates,
                        owner_id: req.user.id,
                        owner_color: req.user.color,
                        claimed_at: new Date().toISOString(),
                        activity_id: activityId,
                        shape: tile.shape,
                    }]);
            }
        }

        res.json({
            success: true,
            data: {
                claimed: claimedCount,
                stolen: stolenCount,
            },
        });
    } catch (error) {
        console.error('Claim tiles error:', error);
        res.status(500).json({ error: 'Failed to claim tiles' });
    }
});

// Get tiles in bounds
router.get('/tiles', async (req, res) => {
    try {
        const { neLat, neLng, swLat, swLng } = req.query;

        if (!neLat || !neLng || !swLat || !swLng) {
            return res.status(400).json({ error: 'Missing bounds parameters' });
        }

        // Note: This is a simplified query. In production, use PostGIS for spatial queries
        const { data: tiles, error } = await supabaseAdmin
            .from('tiles')
            .select('*')
            .gte('coordinates->center->>latitude', parseFloat(swLat))
            .lte('coordinates->center->>latitude', parseFloat(neLat))
            .gte('coordinates->center->>longitude', parseFloat(swLng))
            .lte('coordinates->center->>longitude', parseFloat(neLng));

        if (error) throw error;

        res.json({ success: true, data: tiles || [] });
    } catch (error) {
        console.error('Get tiles error:', error);
        res.status(500).json({ error: 'Failed to get tiles' });
    }
});

// Get user's tiles
router.get('/user/:userId?', async (req, res) => {
    try {
        const userId = req.params.userId || req.user.id;

        const { data: tiles, error } = await supabaseAdmin
            .from('tiles')
            .select('*')
            .eq('owner_id', userId)
            .order('claimed_at', { ascending: false });

        if (error) throw error;

        res.json({ success: true, data: tiles || [] });
    } catch (error) {
        console.error('Get user tiles error:', error);
        res.status(500).json({ error: 'Failed to get user tiles' });
    }
});

// Get territory stats
router.get('/stats/:userId?', async (req, res) => {
    try {
        const userId = req.params.userId || req.user.id;

        const { data: tiles, error } = await supabaseAdmin
            .from('tiles')
            .select('id')
            .eq('owner_id', userId);

        if (error) throw error;

        const tileCount = tiles?.length || 0;
        const tileSize = parseFloat(process.env.TILE_SIZE) || 50;
        const totalArea = tileCount * (tileSize * tileSize);

        res.json({
            success: true,
            data: {
                totalTiles: tileCount,
                totalArea,
            },
        });
    } catch (error) {
        console.error('Get territory stats error:', error);
        res.status(500).json({ error: 'Failed to get territory stats' });
    }
});

module.exports = router;
