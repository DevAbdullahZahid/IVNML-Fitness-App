// 📊 Activity History Screen

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { UI_COLORS, BRAND_COLORS } from '../constants/colors';

export default function ActivityScreen() {
    // Mock data
    const activities = [
        { id: '1', date: '2024-12-07', distance: 5.2, duration: 1800, tilesGained: 12 },
        { id: '2', date: '2024-12-05', distance: 3.8, duration: 1320, tilesGained: 8 },
    ];

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        return `${mins} min`;
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                {activities.map((activity) => (
                    <TouchableOpacity key={activity.id} activeOpacity={0.8}>
                        <LinearGradient
                            colors={['rgba(37, 37, 50, 0.95)', 'rgba(30, 30, 40, 0.95)']}
                            style={styles.activityCard}
                        >
                            <View style={styles.activityHeader}>
                                <Ionicons name="footsteps" size={24} color={BRAND_COLORS.electricPurple.main} />
                                <Text style={styles.activityDate}>{activity.date}</Text>
                            </View>

                            <View style={styles.activityStats}>
                                <View style={styles.stat}>
                                    <Text style={styles.statValue}>{activity.distance.toFixed(1)} km</Text>
                                    <Text style={styles.statLabel}>Distance</Text>
                                </View>
                                <View style={styles.stat}>
                                    <Text style={styles.statValue}>{formatDuration(activity.duration)}</Text>
                                    <Text style={styles.statLabel}>Duration</Text>
                                </View>
                                <View style={styles.stat}>
                                    <Text style={styles.statValue}>{activity.tilesGained}</Text>
                                    <Text style={styles.statLabel}>Tiles</Text>
                                </View>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: UI_COLORS.background.primary,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        gap: 16,
    },
    activityCard: {
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#FFFFFF10',
    },
    activityHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    activityDate: {
        fontSize: 16,
        color: UI_COLORS.text.primary,
        fontWeight: '600',
    },
    activityStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    stat: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: UI_COLORS.text.primary,
    },
    statLabel: {
        fontSize: 12,
        color: UI_COLORS.text.secondary,
        marginTop: 4,
    },
});
