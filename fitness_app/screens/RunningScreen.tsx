// 🏃 Running Screen - Live Activity Tracking

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { UI_COLORS, BRAND_COLORS } from '../constants/colors';
import gpsService from '../services/gpsService';

const { width } = Dimensions.get('window');

export default function RunningScreen({ navigation }: any) {
    const [isRunning, setIsRunning] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [duration, setDuration] = useState(0);
    const [distance, setDistance] = useState(0);
    const [pace, setPace] = useState(0);
    const [tilesGained, setTilesGained] = useState(0);

    useEffect(() => {
        let interval: any;
        if (isRunning && !isPaused) {
            interval = setInterval(() => {
                setDuration((prev) => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isRunning, isPaused]);

    const handleStart = async () => {
        setIsRunning(true);
        setIsPaused(false);

        // Start GPS tracking
        await gpsService.startTracking((point) => {
            // Update distance, pace, etc.
            console.log('GPS Update:', point);
        });
    };

    const handlePause = () => {
        setIsPaused(!isPaused);
    };

    const handleStop = () => {
        setIsRunning(false);
        gpsService.stopTracking();

        // Show summary modal
        navigation.goBack();
    };

    const formatDuration = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins
            .toString()
            .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const formatPace = (pace: number) => {
        const mins = Math.floor(pace);
        const secs = Math.floor((pace % 1) * 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <LinearGradient
            colors={[UI_COLORS.background.primary, UI_COLORS.background.secondary]}
            style={styles.container}
        >
            {/* Main Stats */}
            <View style={styles.mainStats}>
                {/* Duration */}
                <View style={styles.mainStatCard}>
                    <Text style={styles.mainStatLabel}>Duration</Text>
                    <Text style={styles.mainStatValue}>{formatDuration(duration)}</Text>
                </View>

                {/* Distance */}
                <View style={styles.mainStatCard}>
                    <Text style={styles.mainStatLabel}>Distance</Text>
                    <Text style={styles.mainStatValue}>
                        {(distance / 1000).toFixed(2)}
                    </Text>
                    <Text style={styles.mainStatUnit}>km</Text>
                </View>

                {/* Pace */}
                <View style={styles.mainStatCard}>
                    <Text style={styles.mainStatLabel}>Pace</Text>
                    <Text style={styles.mainStatValue}>{formatPace(pace)}</Text>
                    <Text style={styles.mainStatUnit}>min/km</Text>
                </View>
            </View>

            {/* Territory Stats */}
            <View style={styles.territoryCard}>
                <LinearGradient
                    colors={BRAND_COLORS.electricPurple.gradient}
                    style={styles.territoryGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <Ionicons name="map" size={24} color="white" />
                    <View style={styles.territoryInfo}>
                        <Text style={styles.territoryValue}>{tilesGained}</Text>
                        <Text style={styles.territoryLabel}>Tiles Gained</Text>
                    </View>
                </LinearGradient>
            </View>

            {/* Control Buttons */}
            <View style={styles.controls}>
                {!isRunning ? (
                    <TouchableOpacity
                        style={styles.startButton}
                        onPress={handleStart}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={BRAND_COLORS.neonGreen.gradient}
                            style={styles.controlButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Ionicons name="play" size={48} color="white" />
                        </LinearGradient>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.activeControls}>
                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={handlePause}
                            activeOpacity={0.8}
                        >
                            <View style={styles.secondaryButtonContent}>
                                <Ionicons
                                    name={isPaused ? 'play' : 'pause'}
                                    size={32}
                                    color={BRAND_COLORS.cyberCyan.main}
                                />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.stopButton}
                            onPress={handleStop}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={['#EF4444', '#DC2626']}
                                style={styles.controlButtonGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Ionicons name="stop" size={48} color="white" />
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
    },
    mainStats: {
        marginTop: 32,
        gap: 24,
    },
    mainStatCard: {
        alignItems: 'center',
    },
    mainStatLabel: {
        fontSize: 16,
        color: UI_COLORS.text.secondary,
        marginBottom: 8,
    },
    mainStatValue: {
        fontSize: 56,
        fontWeight: 'bold',
        color: UI_COLORS.text.primary,
    },
    mainStatUnit: {
        fontSize: 20,
        color: UI_COLORS.text.secondary,
        marginTop: 4,
    },
    territoryCard: {
        marginTop: 40,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: BRAND_COLORS.electricPurple.main,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    territoryGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 24,
        gap: 16,
    },
    territoryInfo: {
        flex: 1,
    },
    territoryValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: 'white',
    },
    territoryLabel: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: 4,
    },
    controls: {
        flex: 1,
        justifyContent: 'flex-end',
        paddingBottom: 32,
    },
    startButton: {
        alignSelf: 'center',
        width: 120,
        height: 120,
        borderRadius: 60,
        overflow: 'hidden',
        shadowColor: BRAND_COLORS.neonGreen.main,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 8,
    },
    activeControls: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 32,
    },
    secondaryButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: UI_COLORS.background.card,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: BRAND_COLORS.cyberCyan.main,
    },
    secondaryButtonContent: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    stopButton: {
        width: 120,
        height: 120,
        borderRadius: 60,
        overflow: 'hidden',
        shadowColor: '#EF4444',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 8,
    },
    controlButtonGradient: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
