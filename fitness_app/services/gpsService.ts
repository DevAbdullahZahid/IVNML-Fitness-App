// 📍 GPS Service with Anti-Cheat & Smoothing

import * as Location from 'expo-location';
import { RoutePoint, GPSValidation, SpeedCheck, TeleportCheck } from '../types';
import { APP_CONFIG } from '../constants/config';

class GPSService {
    private currentLocation: Location.LocationObject | null = null;
    private locationSubscription: Location.LocationSubscription | null = null;
    private routePoints: RoutePoint[] = [];
    private smoothingWindow: RoutePoint[] = [];

    /**
     * Request location permissions
     */
    async requestPermissions(): Promise<boolean> {
        try {
            const { status: foreground } = await Location.requestForegroundPermissionsAsync();
            const { status: background } = await Location.requestBackgroundPermissionsAsync();

            return foreground === 'granted' && background === 'granted';
        } catch (error) {
            console.error('Permission request failed:', error);
            return false;
        }
    }

    /**
     * Check if location permissions are granted
     */
    async hasPermissions(): Promise<boolean> {
        const { status: foreground } = await Location.getForegroundPermissionsAsync();
        const { status: background } = await Location.getBackgroundPermissionsAsync();

        return foreground === 'granted' && background === 'granted';
    }

    /**
     * Get current location
     */
    async getCurrentLocation(): Promise<Location.LocationObject | null> {
        try {
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.BestForNavigation,
            });
            this.currentLocation = location;
            return location;
        } catch (error) {
            console.error('Failed to get location:', error);
            return null;
        }
    }

    /**
     * Start tracking location with anti-cheat checks
     */
    async startTracking(
        onLocationUpdate: (point: RoutePoint) => void
    ): Promise<boolean> {
        try {
            this.routePoints = [];
            this.smoothingWindow = [];

            this.locationSubscription = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.BestForNavigation,
                    timeInterval: APP_CONFIG.gps.updateInterval,
                    distanceInterval: APP_CONFIG.gps.minDistanceUpdate,
                },
                (location) => {
                    const point: RoutePoint = {
                        latitude: location.coords.latitude,
                        longitude: location.coords.longitude,
                        altitude: location.coords.altitude ?? undefined,
                        accuracy: location.coords.accuracy ?? 0,
                        timestamp: new Date(location.timestamp).toISOString(),
                        speed: location.coords.speed ?? undefined,
                        mocked: location.mocked,
                    };

                    // Validate GPS point
                    const validation = this.validateGPSPoint(point);

                    if (validation.isValid) {
                        // Apply smoothing
                        const smoothedPoint = this.smoothGPSPoint(point);

                        this.routePoints.push(smoothedPoint);
                        onLocationUpdate(smoothedPoint);
                    } else {
                        console.warn('Invalid GPS point:', validation.errors);
                    }
                }
            );

            return true;
        } catch (error) {
            console.error('Failed to start tracking:', error);
            return false;
        }
    }

    /**
     * Stop tracking location
     */
    stopTracking(): void {
        if (this.locationSubscription) {
            this.locationSubscription.remove();
            this.locationSubscription = null;
        }
    }

    /**
     * Validate GPS point (Anti-Cheat)
     */
    validateGPSPoint(point: RoutePoint): GPSValidation {
        const errors: string[] = [];
        const warnings: string[] = [];

        // Check accuracy
        if (point.accuracy > APP_CONFIG.gps.accuracyThreshold) {
            warnings.push(`Low accuracy: ${point.accuracy}m`);
        }

        // Check for mock location (fake GPS)
        if (APP_CONFIG.antiCheat.checkMockLocation) {
            if (point.mocked) {
                errors.push('Mock location detected (fake GPS)');
            }
        }

        // Speed validation
        if (this.routePoints.length > 0) {
            const speedCheck = this.checkSpeed(point);
            if (!speedCheck.isValid) {
                errors.push(`Speed too high: ${speedCheck.currentSpeed.toFixed(1)} km/h`);
            }

            // Teleport detection
            const teleportCheck = this.checkTeleport(point);
            if (teleportCheck.isTeleport) {
                errors.push(`Teleport detected: jumped ${teleportCheck.distance.toFixed(0)}m`);
            }
        }

        return {
            isValid: errors.length === 0,
            errors,
            warnings,
        };
    }

    /**
     * Check if speed is within acceptable limits
     */
    checkSpeed(point: RoutePoint): SpeedCheck {
        if (this.routePoints.length === 0) {
            return {
                currentSpeed: 0,
                maxSpeed: APP_CONFIG.antiCheat.maxRunningSpeed,
                isValid: true,
            };
        }

        const lastPoint = this.routePoints[this.routePoints.length - 1];
        const distance = this.calculateDistance(
            lastPoint.latitude,
            lastPoint.longitude,
            point.latitude,
            point.longitude
        );

        const timeDelta = (new Date(point.timestamp).getTime() - new Date(lastPoint.timestamp).getTime()) / 1000;

        // Prevent division by zero
        if (timeDelta <= 0) {
            return {
                currentSpeed: 0,
                maxSpeed: APP_CONFIG.antiCheat.maxRunningSpeed,
                isValid: true,
            };
        }

        const speedMps = distance / timeDelta;
        const speedKmh = speedMps * 3.6;

        return {
            currentSpeed: speedKmh,
            maxSpeed: APP_CONFIG.antiCheat.maxRunningSpeed,
            isValid: speedKmh <= APP_CONFIG.antiCheat.maxRunningSpeed,
        };
    }

    /**
     * Check for teleportation (large GPS jumps)
     */
    checkTeleport(point: RoutePoint): TeleportCheck {
        if (this.routePoints.length === 0) {
            return {
                distance: 0,
                timeDelta: 0,
                calculatedSpeed: 0,
                isTeleport: false,
            };
        }

        const lastPoint = this.routePoints[this.routePoints.length - 1];
        const distance = this.calculateDistance(
            lastPoint.latitude,
            lastPoint.longitude,
            point.latitude,
            point.longitude
        );

        const timeDelta = new Date(point.timestamp).getTime() - new Date(lastPoint.timestamp).getTime();

        // Prevent division by zero
        if (timeDelta <= 0) {
            return {
                distance,
                timeDelta: 0,
                calculatedSpeed: 0,
                isTeleport: false,
            };
        }

        const calculatedSpeed = (distance / (timeDelta / 1000)) * 3.6; // km/h

        return {
            distance,
            timeDelta,
            calculatedSpeed,
            isTeleport: distance > APP_CONFIG.gps.teleportThreshold,
        };
    }

    /**
     * Smooth GPS point using moving average
     */
    smoothGPSPoint(point: RoutePoint): RoutePoint {
        this.smoothingWindow.push(point);

        if (this.smoothingWindow.length > APP_CONFIG.gps.smoothingWindow) {
            this.smoothingWindow.shift();
        }

        if (this.smoothingWindow.length < 3) {
            return point; // Not enough data for smoothing
        }

        const avgLat = this.smoothingWindow.reduce((sum, p) => sum + p.latitude, 0) / this.smoothingWindow.length;
        const avgLng = this.smoothingWindow.reduce((sum, p) => sum + p.longitude, 0) / this.smoothingWindow.length;

        return {
            ...point,
            latitude: avgLat,
            longitude: avgLng,
        };
    }

    /**
     * Calculate distance between two points (Haversine)
     */
    calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
        const R = 6371000; // Earth's radius in meters
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;

        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) *
            Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    /**
     * Calculate total distance of route
     */
    calculateRouteDistance(points: RoutePoint[]): number {
        let totalDistance = 0;

        for (let i = 1; i < points.length; i++) {
            totalDistance += this.calculateDistance(
                points[i - 1].latitude,
                points[i - 1].longitude,
                points[i].latitude,
                points[i].longitude
            );
        }

        return totalDistance;
    }

    /**
     * Calculate pace (min/km)
     */
    calculatePace(distance: number, duration: number): number {
        if (distance === 0) return 0;
        const distanceKm = distance / 1000;
        const durationMin = duration / 60;
        return durationMin / distanceKm;
    }

    /**
     * Get current route points
     */
    getRoutePoints(): RoutePoint[] {
        return this.routePoints;
    }

    /**
     * Clear route points
     */
    clearRoutePoints(): void {
        this.routePoints = [];
        this.smoothingWindow = [];
    }
}

export const gpsService = new GPSService();
export default gpsService;
