// 🗺️ Tile Generation & Management Service
// Supports Hexagonal, Square, and Circular tiles

import { Tile, TileCoordinates } from '../types';
import { APP_CONFIG } from '../constants/config';

const EARTH_RADIUS = 6371000; // meters

/**
 * Convert meters to degrees (approximate)
 */
function metersToDegrees(meters: number, latitude: number): { lat: number; lng: number } {
    const latDelta = meters / EARTH_RADIUS * (180 / Math.PI);
    const lngDelta = meters / (EARTH_RADIUS * Math.cos(latitude * Math.PI / 180)) * (180 / Math.PI);
    return { lat: latDelta, lng: lngDelta };
}

/**
 * Generate a unique tile ID based on coordinates
 */
export function generateTileId(lat: number, lng: number, shape: string): string {
    const rounded = {
        lat: Math.floor(lat * 100000),
        lng: Math.floor(lng * 100000),
    };
    return `${shape}_${rounded.lat}_${rounded.lng}`;
}

/**
 * Calculate distance between two points (Haversine formula)
 */
export function calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return EARTH_RADIUS * c;
}

// ============================================
// HEXAGONAL TILE SYSTEM
// ============================================

/**
 * Convert lat/lng to hex grid coordinates (axial coordinates)
 */
function latLngToHexCoords(lat: number, lng: number, tileSize: number): { q: number; r: number } {
    const { lat: latDelta, lng: lngDelta } = metersToDegrees(tileSize, lat);

    const x = lng / lngDelta;
    const y = lat / latDelta;

    const q = (Math.sqrt(3) / 3 * x - 1 / 3 * y);
    const r = (2 / 3 * y);

    return hexRound(q, r);
}

/**
 * Round to nearest hex coordinate
 */
function hexRound(q: number, r: number): { q: number; r: number } {
    const s = -q - r;
    let rQ = Math.round(q);
    let rR = Math.round(r);
    let rS = Math.round(s);

    const qDiff = Math.abs(rQ - q);
    const rDiff = Math.abs(rR - r);
    const sDiff = Math.abs(rS - s);

    if (qDiff > rDiff && qDiff > sDiff) {
        rQ = -rR - rS;
    } else if (rDiff > sDiff) {
        rR = -rQ - rS;
    }

    return { q: rQ, r: rR };
}

/**
 * Convert hex coordinates back to lat/lng
 */
function hexCoordsToLatLng(q: number, r: number, tileSize: number, referenceLat: number): { lat: number; lng: number } {
    const { lat: latDelta, lng: lngDelta } = metersToDegrees(tileSize, referenceLat);

    const x = Math.sqrt(3) * q + Math.sqrt(3) / 2 * r;
    const y = 3 / 2 * r;

    return {
        lng: x * lngDelta,
        lat: y * latDelta,
    };
}

/**
 * Generate hexagonal tile vertices
 */
function generateHexVertices(centerLat: number, centerLng: number, tileSize: number): Array<{ latitude: number; longitude: number }> {
    const { lat: latDelta, lng: lngDelta } = metersToDegrees(tileSize / 2, centerLat);
    const vertices = [];

    for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i;
        vertices.push({
            latitude: centerLat + latDelta * Math.sin(angle),
            longitude: centerLng + lngDelta * Math.cos(angle),
        });
    }

    return vertices;
}

// ============================================
// SQUARE TILE SYSTEM
// ============================================

/**
 * Convert lat/lng to square grid coordinates
 */
function latLngToSquareCoords(lat: number, lng: number, tileSize: number): { x: number; y: number } {
    const { lat: latDelta, lng: lngDelta } = metersToDegrees(tileSize, lat);

    return {
        x: Math.floor(lng / lngDelta),
        y: Math.floor(lat / latDelta),
    };
}

/**
 * Convert square coordinates back to lat/lng
 */
function squareCoordsToLatLng(x: number, y: number, tileSize: number, referenceLat: number): { lat: number; lng: number } {
    const { lat: latDelta, lng: lngDelta } = metersToDegrees(tileSize, referenceLat);

    return {
        lat: y * latDelta + latDelta / 2,
        lng: x * lngDelta + lngDelta / 2,
    };
}

/**
 * Generate square tile vertices
 */
function generateSquareVertices(centerLat: number, centerLng: number, tileSize: number): Array<{ latitude: number; longitude: number }> {
    const { lat: latDelta, lng: lngDelta } = metersToDegrees(tileSize / 2, centerLat);

    return [
        { latitude: centerLat + latDelta, longitude: centerLng - lngDelta },
        { latitude: centerLat + latDelta, longitude: centerLng + lngDelta },
        { latitude: centerLat - latDelta, longitude: centerLng + lngDelta },
        { latitude: centerLat - latDelta, longitude: centerLng - lngDelta },
    ];
}

// ============================================
// CIRCULAR TILE SYSTEM
// ============================================

/**
 * Generate circle tile (represented as polygon with 16 sides)
 */
function generateCircleVertices(centerLat: number, centerLng: number, tileSize: number): Array<{ latitude: number; longitude: number }> {
    const { lat: latDelta, lng: lngDelta } = metersToDegrees(tileSize / 2, centerLat);
    const vertices = [];
    const sides = 16;

    for (let i = 0; i < sides; i++) {
        const angle = (2 * Math.PI / sides) * i;
        vertices.push({
            latitude: centerLat + latDelta * Math.sin(angle),
            longitude: centerLng + lngDelta * Math.cos(angle),
        });
    }

    return vertices;
}

// ============================================
// MAIN TILE SERVICE
// ============================================

class TileService {
    private tileSize: number;
    private tileShape: 'hexagon' | 'square' | 'circle';

    constructor() {
        this.tileSize = APP_CONFIG.tiles.size;
        this.tileShape = APP_CONFIG.tiles.shape;
    }

    /**
     * Get the tile that contains a given lat/lng point
     */
    getTileAtLocation(latitude: number, longitude: number): Tile {
        let center: { lat: number; lng: number };
        let vertices: Array<{ latitude: number; longitude: number }>;

        switch (this.tileShape) {
            case 'hexagon': {
                const hexCoords = latLngToHexCoords(latitude, longitude, this.tileSize);
                center = hexCoordsToLatLng(hexCoords.q, hexCoords.r, this.tileSize, latitude);
                vertices = generateHexVertices(center.lat, center.lng, this.tileSize);
                break;
            }

            case 'square': {
                const squareCoords = latLngToSquareCoords(latitude, longitude, this.tileSize);
                center = squareCoordsToLatLng(squareCoords.x, squareCoords.y, this.tileSize, latitude);
                vertices = generateSquareVertices(center.lat, center.lng, this.tileSize);
                break;
            }

            case 'circle': {
                const squareCoords = latLngToSquareCoords(latitude, longitude, this.tileSize);
                center = squareCoordsToLatLng(squareCoords.x, squareCoords.y, this.tileSize, latitude);
                vertices = generateCircleVertices(center.lat, center.lng, this.tileSize);
                break;
            }
        }

        const tileId = generateTileId(center.lat, center.lng, this.tileShape);

        return {
            id: tileId,
            coordinates: {
                center: {
                    latitude: center.lat,
                    longitude: center.lng,
                },
                vertices,
            },
            status: 'neutral',
            shape: this.tileShape,
        };
    }

    /**
     * Get all tiles within a bounding box
     */
    getTilesInBounds(
        northEast: { latitude: number; longitude: number },
        southWest: { latitude: number; longitude: number }
    ): Tile[] {
        const tiles: Tile[] = [];
        const { lat: latStep, lng: lngStep } = metersToDegrees(this.tileSize, northEast.latitude);

        for (let lat = southWest.latitude; lat <= northEast.latitude; lat += latStep) {
            for (let lng = southWest.longitude; lng <= northEast.longitude; lng += lngStep) {
                tiles.push(this.getTileAtLocation(lat, lng));
            }
        }

        return tiles;
    }

    /**
     * Convert route points to tiles
     */
    routeToTiles(routePoints: Array<{ latitude: number; longitude: number }>): Tile[] {
        const tiles = new Map<string, Tile>();

        routePoints.forEach(point => {
            const tile = this.getTileAtLocation(point.latitude, point.longitude);
            tiles.set(tile.id, tile);
        });

        return Array.from(tiles.values());
    }

    /**
     * Check if a point is within minimum distance to claim a tile
     */
    canClaimTile(
        userLat: number,
        userLng: number,
        tileLat: number,
        tileLng: number
    ): boolean {
        const distance = calculateDistance(userLat, userLng, tileLat, tileLng);
        return distance <= APP_CONFIG.tiles.minDistanceToClaim;
    }
}

export const tileService = new TileService();
export default tileService;
