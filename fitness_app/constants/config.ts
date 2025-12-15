// 🔧 App Configuration

export const APP_CONFIG = {
    // App Info
    name: 'INTVL',
    version: '1.0.0',

    // API
    apiUrl: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api', // Note: localhost won't work on physical devices. Use your computer's IP.
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',

    // Map Configuration
    map: {
        defaultZoom: 16,
        maxZoom: 19,
        minZoom: 13,
        centerOnUser: true,
    },

    // Tile System Configuration
    tiles: {
        // Tile shape: 'hexagon', 'square', 'circle'
        shape: 'hexagon' as 'hexagon' | 'square' | 'circle',

        // Tile size in meters
        size: 50,

        // Minimum distance to claim a tile (meters)
        minDistanceToClaim: 25,
    },

    // GPS Configuration
    gps: {
        // Accuracy threshold (meters)
        accuracyThreshold: 20,

        // Minimum distance between updates (meters)
        minDistanceUpdate: 5,

        // Update interval (milliseconds)
        updateInterval: 2000,

        // GPS smoothing window
        smoothingWindow: 5,

        // Max speed threshold (km/h)
        maxSpeedThreshold: 30,

        // Teleport detection distance (meters)
        teleportThreshold: 100,
    },

    // Activity Tracking
    activity: {
        // Auto-pause threshold (seconds of no movement)
        autoPauseThreshold: 30,

        // Minimum activity duration to save (seconds)
        minActivityDuration: 60,
    },

    // Anti-Cheat Configuration
    antiCheat: {
        enabled: true,

        // Speed validation
        maxRunningSpeed: 30, // km/h

        // Acceleration validation (m/s²)
        maxAcceleration: 5,

        // Fake GPS detection
        checkMockLocation: true,

        // Vehicle detection
        detectVehicle: true,
    },

    // Notifications
    notifications: {
        territoryStolen: true,
        dailyGoals: true,
        weeklyReport: true,
    },

    // Leaderboard
    leaderboard: {
        pageSize: 50,
        updateInterval: 60000, // 1 minute
    },
};

export const UNITS = {
    distance: {
        km: 'kilometers',
        mi: 'miles',
    },
    pace: {
        kmPerMin: 'min/km',
        miPerMin: 'min/mi',
    },
};

export default APP_CONFIG;
