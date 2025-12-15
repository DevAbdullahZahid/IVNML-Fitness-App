// 🎨 INTVL Color Palette - Vibrant & Premium

export const BRAND_COLORS = {
    // Primary Colors
    electricPurple: {
        main: '#8B5CF6',
        light: '#A78BFA',
        dark: '#7C3AED',
        gradient: ['#8B5CF6', '#A78BFA'],
    },
    cyberCyan: {
        main: '#06B6D4',
        light: '#22D3EE',
        dark: '#0891B2',
        gradient: ['#06B6D4', '#22D3EE'],
    },
    neonGreen: {
        main: '#10B981',
        light: '#34D399',
        dark: '#059669',
        gradient: ['#10B981', '#34D399'],
    },
    sunsetOrange: {
        main: '#F97316',
        light: '#FB923C',
        dark: '#EA580C',
        gradient: ['#F97316', '#FB923C'],
    },
    hotPink: {
        main: '#EC4899',
        light: '#F472B6',
        dark: '#DB2777',
        gradient: ['#EC4899', '#F472B6'],
    },
};

// User Color Options (for territory claiming)
export const USER_COLORS = [
    { id: 'purple', name: 'Electric Purple', color: BRAND_COLORS.electricPurple.main },
    { id: 'cyan', name: 'Cyber Cyan', color: BRAND_COLORS.cyberCyan.main },
    { id: 'green', name: 'Neon Green', color: BRAND_COLORS.neonGreen.main },
    { id: 'orange', name: 'Sunset Orange', color: BRAND_COLORS.sunsetOrange.main },
    { id: 'pink', name: 'Hot Pink', color: BRAND_COLORS.hotPink.main },
];

// UI Colors
export const UI_COLORS = {
    // Backgrounds
    background: {
        primary: '#0A0A0F',
        secondary: '#16161D',
        tertiary: '#1E1E28',
        card: '#252532',
    },

    // Text
    text: {
        primary: '#FFFFFF',
        secondary: '#A0A0B0',
        tertiary: '#6B6B7B',
        disabled: '#3F3F4F',
    },

    // Status
    status: {
        success: '#10B981',
        error: '#EF4444',
        warning: '#F59E0B',
        info: '#3B82F6',
    },

    // Territory
    territory: {
        neutral: '#404050',
        rival: '#EF4444',
        border: '#FFFFFF20',
    },

    // Overlays
    overlay: 'rgba(0, 0, 0, 0.7)',
    glassmorphism: 'rgba(255, 255, 255, 0.1)',
};

// Gradients
export const GRADIENTS = {
    primary: ['#8B5CF6', '#EC4899'],
    background: ['#0A0A0F', '#16161D'],
    card: ['#252532', '#1E1E28'],
    success: ['#10B981', '#059669'],
};

export default {
    BRAND_COLORS,
    USER_COLORS,
    UI_COLORS,
    GRADIENTS,
};
