// 🗺️ Map Screen - Territory Display

import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import MapView, { Polygon, Circle, PROVIDER_DEFAULT } from 'react-native-maps';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { UI_COLORS, BRAND_COLORS } from '../constants/colors';
import gpsService from '../services/gpsService';

const { width, height } = Dimensions.get('window');

export default function MapScreen({ navigation }: any) {
    const [userLocation, setUserLocation] = useState(null);
    const [tiles, setTiles] = useState<any[]>([]);
    const [stats, setStats] = useState({
        totalTiles: 0,
        totalArea: 0,
    });

    useEffect(() => {
        initializeMap();
    }, []);

    const initializeMap = async () => {
        // Request permissions
        const hasPermission = await gpsService.requestPermissions();
        if (!hasPermission) {
            alert('Location permission required');
            return;
        }

        // Get current location
        const location: any = await gpsService.getCurrentLocation();
        if (location) {
            setUserLocation(location.coords);
        }

        // Load tiles (TODO: Implement API call)
        loadTiles();
    };

    const loadTiles = async () => {
        // TODO: Fetch tiles from API
        // For now, mock data
        setStats({
            totalTiles: 42,
            totalArea: 105000, // square meters
        });
    };

    const handleStartRun = () => {
        navigation.navigate('Running');
    };

    return (
        <View style={styles.container}>
            {/* Map */}
            <MapView
                style={styles.map}
                provider={PROVIDER_DEFAULT}
                initialRegion={
                    userLocation
                        ? {
                            latitude: userLocation.latitude,
                            longitude: userLocation.longitude,
                            latitudeDelta: 0.01,
                            longitudeDelta: 0.01,
                        }
                        : {
                            latitude: 37.78825,
                            longitude: -122.4324,
                            latitudeDelta: 0.01,
                            longitudeDelta: 0.01,
                        }
                }
                showsUserLocation
                showsMyLocationButton={false}
                customMapStyle={darkMapStyle}
            >
                {/* Render tiles here */}
                {tiles.map((tile) => (
                    <Polygon
                        key={tile.id}
                        coordinates={tile.coordinates.vertices}
                        fillColor={tile.ownerColor + '60'}
                        strokeColor={tile.ownerColor}
                        strokeWidth={2}
                    />
                ))}
            </MapView>

            {/* Stats Card */}
            <View style={styles.statsCard}>
                <LinearGradient
                    colors={['rgba(37, 37, 50, 0.95)', 'rgba(30, 30, 40, 0.95)']}
                    style={styles.statsGradient}
                >
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{stats.totalTiles}</Text>
                        <Text style={styles.statLabel}>Tiles Owned</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>
                            {(stats.totalArea / 1000000).toFixed(2)} km²
                        </Text>
                        <Text style={styles.statLabel}>Total Area</Text>
                    </View>
                </LinearGradient>
            </View>

            {/* Start Run Button */}
            <TouchableOpacity
                style={styles.startRunButton}
                onPress={handleStartRun}
                activeOpacity={0.8}
            >
                <LinearGradient
                    colors={BRAND_COLORS.electricPurple.gradient}
                    style={styles.startRunGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <Ionicons name="play" size={28} color="white" />
                    <Text style={styles.startRunText}>Start Run</Text>
                </LinearGradient>
            </TouchableOpacity>

            {/* My Location Button */}
            <TouchableOpacity style={styles.myLocationButton} activeOpacity={0.8}>
                <LinearGradient
                    colors={['rgba(37, 37, 50, 0.95)', 'rgba(30, 30, 40, 0.95)']}
                    style={styles.myLocationGradient}
                >
                    <Ionicons name="locate" size={24} color={BRAND_COLORS.electricPurple.main} />
                </LinearGradient>
            </TouchableOpacity>
        </View>
    );
}

// Dark map style
const darkMapStyle = [
    {
        elementType: 'geometry',
        stylers: [{ color: '#1E1E28' }],
    },
    {
        elementType: 'labels.text.fill',
        stylers: [{ color: '#A0A0B0' }],
    },
    {
        elementType: 'labels.text.stroke',
        stylers: [{ color: '#0A0A0F' }],
    },
    {
        featureType: 'road',
        elementType: 'geometry',
        stylers: [{ color: '#252532' }],
    },
    {
        featureType: 'water',
        elementType: 'geometry',
        stylers: [{ color: '#06B6D4' }, { lightness: -20 }],
    },
];

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: UI_COLORS.background.primary,
    },
    map: {
        width: width,
        height: height,
    },
    statsCard: {
        position: 'absolute',
        top: 16,
        left: 16,
        right: 16,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    statsGradient: {
        flexDirection: 'row',
        padding: 16,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: UI_COLORS.text.primary,
    },
    statLabel: {
        fontSize: 12,
        color: UI_COLORS.text.secondary,
        marginTop: 4,
    },
    statDivider: {
        width: 1,
        backgroundColor: '#FFFFFF20',
        marginHorizontal: 16,
    },
    startRunButton: {
        position: 'absolute',
        bottom: 32,
        left: 16,
        right: 16,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: BRAND_COLORS.electricPurple.main,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 8,
    },
    startRunGradient: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        height: 64,
        gap: 12,
    },
    startRunText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
    },
    myLocationButton: {
        position: 'absolute',
        bottom: 112,
        right: 16,
        width: 56,
        height: 56,
        borderRadius: 28,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    myLocationGradient: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
