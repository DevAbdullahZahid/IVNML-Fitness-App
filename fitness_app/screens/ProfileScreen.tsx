// 👤 Profile Screen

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
import { UI_COLORS, BRAND_COLORS, USER_COLORS } from '../constants/colors';

export default function ProfileScreen() {
    const user = {
        username: 'Runner123',
        displayName: 'John Doe',
        color: USER_COLORS[0].color,
        stats: {
            totalDistance: 142.5,
            totalTiles: 42,
            totalActivities: 18,
            rank: 15,
        },
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                {/* Profile Header */}
                <View style={styles.header}>
                    <View style={[styles.avatar, { backgroundColor: user.color }]}>
                        <Text style={styles.avatarText}>
                            {user.displayName.charAt(0)}
                        </Text>
                    </View>
                    <Text style={styles.displayName}>{user.displayName}</Text>
                    <Text style={styles.username}>@{user.username}</Text>
                </View>

                {/* Stats Card */}
                <LinearGradient
                    colors={['rgba(37, 37, 50, 0.95)', 'rgba(30, 30, 40, 0.95)']}
                    style={styles.statsCard}
                >
                    <View style={styles.statRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{user.stats.totalDistance}</Text>
                            <Text style={styles.statLabel}>km Run</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{user.stats.totalTiles}</Text>
                            <Text style={styles.statLabel}>Tiles</Text>
                        </View>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{user.stats.totalActivities}</Text>
                            <Text style={styles.statLabel}>Activities</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>#{user.stats.rank}</Text>
                            <Text style={styles.statLabel}>Rank</Text>
                        </View>
                    </View>
                </LinearGradient>

                {/* Color Picker */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Territory Color</Text>
                    <View style={styles.colorPicker}>
                        {USER_COLORS.map((color) => (
                            <TouchableOpacity
                                key={color.id}
                                style={[
                                    styles.colorOption,
                                    { backgroundColor: color.color },
                                    user.color === color.color && styles.colorOptionSelected,
                                ]}
                                activeOpacity={0.8}
                            >
                                {user.color === color.color && (
                                    <Iconicons name="checkmark" size={20} color="white" />
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Settings */}
                <View style={styles.section}>
                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="settings-outline" size={24} color={UI_COLORS.text.primary} />
                        <Text style={styles.menuItemText}>Settings</Text>
                        <Ionicons name="chevron-forward" size={20} color={UI_COLORS.text.secondary} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="log-out-outline" size={24} color="#EF4444" />
                        <Text style={[styles.menuItemText, { color: '#EF4444' }]}>Logout</Text>
                    </TouchableOpacity>
                </View>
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
        gap: 24,
    },
    header: {
        alignItems: 'center',
        paddingVertical: 24,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatarText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: 'white',
    },
    displayName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: UI_COLORS.text.primary,
    },
    username: {
        fontSize: 16,
        color: UI_COLORS.text.secondary,
        marginTop: 4,
    },
    statsCard: {
        borderRadius: 16,
        padding: 24,
        borderWidth: 1,
        borderColor: '#FFFFFF10',
    },
    statRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    statItem: {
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
        height: 1,
        backgroundColor: '#FFFFFF20',
        marginVertical: 16,
    },
    section: {
        gap: 12,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: UI_COLORS.text.primary,
    },
    colorPicker: {
        flexDirection: 'row',
        gap: 12,
    },
    colorOption: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    colorOptionSelected: {
        borderWidth: 3,
        borderColor: 'white',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: UI_COLORS.background.card,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#FFFFFF10',
        gap: 12,
    },
    menuItemText: {
        flex: 1,
        fontSize: 16,
        color: UI_COLORS.text.primary,
    },
});
