// 🌐 API Service - Communication with Backend

import axios, { AxiosInstance } from 'axios';
import { APP_CONFIG } from '../constants/config';
import {
    User,
    Activity,
    Tile,
    LeaderboardEntry,
    Goal,
    Notification,
    ApiResponse,
    PaginatedResponse,
    ActivitySummary,
} from '../types';

class APIService {
    private client: AxiosInstance;
    private authToken: string | null = null;

    constructor() {
        this.client = axios.create({
            baseURL: APP_CONFIG.apiUrl,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Request interceptor for auth
        this.client.interceptors.request.use(
            (config) => {
                if (this.authToken) {
                    config.headers.Authorization = `Bearer ${this.authToken}`;
                }
                return config;
            },
            (error) => Promise.reject(error)
        );

        // Response interceptor for error handling
        this.client.interceptors.response.use(
            (response) => response,
            (error) => {
                console.error('API Error:', error.response?.data || error.message);
                return Promise.reject(error);
            }
        );
    }

    setAuthToken(token: string): void {
        this.authToken = token;
    }

    clearAuthToken(): void {
        this.authToken = null;
    }

    // ============================================
    // AUTHENTICATION
    // ============================================

    async login(email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
        const response = await this.client.post('/auth/login', { email, password });
        return response.data;
    }

    async register(
        email: string,
        password: string,
        username: string,
        displayName: string
    ): Promise<ApiResponse<{ user: User; token: string }>> {
        const response = await this.client.post('/auth/register', {
            email,
            password,
            username,
            displayName,
        });
        return response.data;
    }

    async logout(): Promise<ApiResponse<void>> {
        const response = await this.client.post('/auth/logout');
        this.clearAuthToken();
        return response.data;
    }

    async resetPassword(email: string): Promise<ApiResponse<void>> {
        const response = await this.client.post('/auth/reset-password', { email });
        return response.data;
    }

    // ============================================
    // USER PROFILE
    // ============================================

    async getProfile(): Promise<ApiResponse<User>> {
        const response = await this.client.get('/users/profile');
        return response.data;
    }

    async updateProfile(data: Partial<User>): Promise<ApiResponse<User>> {
        const response = await this.client.patch('/users/profile', data);
        return response.data;
    }

    async updateAvatar(avatarUrl: string): Promise<ApiResponse<User>> {
        const response = await this.client.patch('/users/avatar', { avatarUrl });
        return response.data;
    }

    async updateColor(color: string): Promise<ApiResponse<User>> {
        const response = await this.client.patch('/users/color', { color });
        return response.data;
    }

    // ============================================
    // ACTIVITIES
    // ============================================

    async createActivity(activityData: Partial<Activity>): Promise<ApiResponse<Activity>> {
        const response = await this.client.post('/activities', activityData);
        return response.data;
    }

    async getActivity(activityId: string): Promise<ApiResponse<Activity>> {
        const response = await this.client.get(`/activities/${activityId}`);
        return response.data;
    }

    async getActivities(page = 1, pageSize = 20): Promise<PaginatedResponse<ActivitySummary>> {
        const response = await this.client.get('/activities', {
            params: { page, pageSize },
        });
        return response.data;
    }

    async updateActivity(activityId: string, data: Partial<Activity>): Promise<ApiResponse<Activity>> {
        const response = await this.client.patch(`/activities/${activityId}`, data);
        return response.data;
    }

    async deleteActivity(activityId: string): Promise<ApiResponse<void>> {
        const response = await this.client.delete(`/activities/${activityId}`);
        return response.data;
    }

    // ============================================
    // TERRITORIES & TILES
    // ============================================

    async claimTiles(activityId: string, tiles: Tile[]): Promise<ApiResponse<{ claimed: number; stolen: number }>> {
        const response = await this.client.post('/territories/claim', {
            activityId,
            tiles,
        });
        return response.data;
    }

    async getTilesInBounds(
        northEast: { latitude: number; longitude: number },
        southWest: { latitude: number; longitude: number }
    ): Promise<ApiResponse<Tile[]>> {
        const response = await this.client.get('/territories/tiles', {
            params: {
                neLat: northEast.latitude,
                neLng: northEast.longitude,
                swLat: southWest.latitude,
                swLng: southWest.longitude,
            },
        });
        return response.data;
    }

    async getUserTiles(userId?: string): Promise<ApiResponse<Tile[]>> {
        const endpoint = userId ? `/territories/user/${userId}` : '/territories/user';
        const response = await this.client.get(endpoint);
        return response.data;
    }

    async getTerritoryStats(userId?: string): Promise<ApiResponse<any>> {
        const endpoint = userId ? `/territories/stats/${userId}` : '/territories/stats';
        const response = await this.client.get(endpoint);
        return response.data;
    }

    // ============================================
    // LEADERBOARD
    // ============================================

    async getLeaderboard(page = 1, pageSize = 50): Promise<PaginatedResponse<LeaderboardEntry>> {
        const response = await this.client.get('/leaderboard', {
            params: { page, pageSize },
        });
        return response.data;
    }

    async getUserRank(userId?: string): Promise<ApiResponse<{ rank: number }>> {
        const endpoint = userId ? `/leaderboard/rank/${userId}` : '/leaderboard/rank';
        const response = await this.client.get(endpoint);
        return response.data;
    }

    // ============================================
    // GOALS
    // ============================================

    async getGoals(): Promise<ApiResponse<Goal[]>> {
        const response = await this.client.get('/goals');
        return response.data;
    }

    async updateGoalProgress(goalId: string, progress: number): Promise<ApiResponse<Goal>> {
        const response = await this.client.patch(`/goals/${goalId}`, { progress });
        return response.data;
    }

    // ============================================
    // NOTIFICATIONS
    // ============================================

    async getNotifications(): Promise<ApiResponse<Notification[]>> {
        const response = await this.client.get('/notifications');
        return response.data;
    }

    async markNotificationRead(notificationId: string): Promise<ApiResponse<void>> {
        const response = await this.client.patch(`/notifications/${notificationId}/read`);
        return response.data;
    }

    async registerPushToken(pushToken: string): Promise<ApiResponse<void>> {
        const response = await this.client.post('/notifications/register', { pushToken });
        return response.data;
    }
}

export const apiService = new APIService();
export default apiService;
