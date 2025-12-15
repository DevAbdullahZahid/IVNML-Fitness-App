// 📦 TypeScript Types & Interfaces

// ============================================
// User Types
// ============================================

export interface User {
    id: string;
    email: string;
    username: string;
    displayName: string;
    avatar?: string;
    color: string; // User's chosen territory color
    preferences: UserPreferences;
    stats: UserStats;
    createdAt: string;
    updatedAt: string;
}

export interface UserPreferences {
    units: 'km' | 'mi';
    notifications: {
        territoryStolen: boolean;
        dailyGoals: boolean;
        weeklyReport: boolean;
    };
}

export interface UserStats {
    totalDistance: number; // in meters
    totalTiles: number;
    totalActivities: number;
    rank: number;
}

// ============================================
// Activity Types
// ============================================

export interface Activity {
    id: string;
    userId: string;
    startTime: string;
    endTime?: string;
    duration: number; // seconds
    distance: number; // meters
    averagePace: number; // min/km
    currentPace: number; // min/km
    route: RoutePoint[];
    status: 'active' | 'paused' | 'completed';
    stats: ActivityStats;
}

export interface RoutePoint {
    latitude: number;
    longitude: number;
    altitude?: number;
    accuracy: number;
    timestamp: string;
    speed?: number;
    mocked?: boolean;
}

export interface ActivityStats {
    tilesClaimedCount: number;
    tilesStolenCount: number;
    tilesLostCount: number;
    tilesClaimedIds: string[];
    tilesStolenIds: string[];
}

export interface ActivitySummary {
    id: string;
    date: string;
    distance: number;
    duration: number;
    pace: number;
    tilesGained: number;
    tilesStolen: number;
}

// ============================================
// Territory & Tile Types
// ============================================

export interface Tile {
    id: string;
    coordinates: TileCoordinates;
    ownerId?: string;
    ownerColor?: string;
    claimedAt?: string;
    status: 'neutral' | 'owned' | 'rival';
    shape: 'hexagon' | 'square' | 'circle';
}

export interface TileCoordinates {
    center: {
        latitude: number;
        longitude: number;
    };
    bounds?: {
        north: number;
        south: number;
        east: number;
        west: number;
    };
    vertices?: Array<{ latitude: number; longitude: number }>;
}

export interface TerritoryStats {
    totalTiles: number;
    tilesOwned: number;
    tilesStolen: number;
    tilesLost: number;
    totalArea: number; // in square meters
}

// ============================================
// Map Types
// ============================================

export interface MapRegion {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
}

export interface MapBounds {
    northEast: { latitude: number; longitude: number };
    southWest: { latitude: number; longitude: number };
}

// ============================================
// Leaderboard Types
// ============================================

export interface LeaderboardEntry {
    rank: number;
    userId: string;
    username: string;
    displayName: string;
    avatar?: string;
    color: string;
    totalTiles: number;
    totalArea: number;
    isCurrentUser?: boolean;
}

// ============================================
// Goal Types
// ============================================

export interface Goal {
    id: string;
    type: 'daily' | 'weekly';
    target: GoalTarget;
    progress: number;
    completed: boolean;
    expiresAt: string;
}

export interface GoalTarget {
    type: 'distance' | 'tiles' | 'activities';
    value: number;
    unit?: string;
}

// ============================================
// Notification Types
// ============================================

export interface Notification {
    id: string;
    type: 'territory_stolen' | 'goal_achieved' | 'weekly_report';
    title: string;
    message: string;
    data?: any;
    read: boolean;
    createdAt: string;
}

// ============================================
// GPS & Anti-Cheat Types
// ============================================

export interface GPSValidation {
    isValid: boolean;
    errors: string[];
    warnings: string[];
}

export interface SpeedCheck {
    currentSpeed: number; // km/h
    maxSpeed: number;
    isValid: boolean;
}

export interface TeleportCheck {
    distance: number; // meters
    timeDelta: number; // milliseconds
    calculatedSpeed: number; // km/h
    isTeleport: boolean;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    page: number;
    pageSize: number;
    total: number;
    hasMore: boolean;
}
