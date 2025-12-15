// 🏆 Leaderboard Screen

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { UI_COLORS, BRAND_COLORS, USER_COLORS } from '../constants/colors';

export default function LeaderboardScreen() {
    // Mock data
    const leaders = [
        { rank: 1, username: 'SpeedDemon', tiles: 1250, color: USER_COLORS[0].color },
        { rank: 2, username: 'RunnerPro', tiles: 1100, color: USER_COLORS[1].color },
        { rank: 3, username: 'TerritoryKing', tiles: 980, color: USER_COLORS[2].color },
    ];

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                {leaders.map((leader) => (
                    <LinearGradient
                        key={leader.rank}
                        colors={['rgba(37, 37, 50, 0.95)', 'rgba(30, 30, 40, 0.95)']}
                        style={styles.leaderCard}
                    >
                        <View style={styles.rankBadge}>
                            <Text style={styles.rankText}>{leader.rank}</Text>
                        </View>

                        <View style={[styles.avatar, { backgroundColor: leader.color }]}>
                            <Text style={styles.avatarText}>
                                {leader.username.charAt(0)}
                            </Text>
                        </View>

                        <View style={styles.leaderInfo}>
                            <Text style={styles.username}>{leader.username}</Text>
                            <Text style={styles.tiles}>{leader.tiles} tiles owned</Text>
                        </View>

                        {leader.rank <= 3 && (
                            <Ionicons
                                name="trophy"
                                size={24}
                                color={leader.rank === 1 ? '#FFD700' : leader.rank === 2 ? '#C0C0C0' : '#CD7F32'}
                            />
                        )}
                    </LinearGradient>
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
        gap: 12,
    },
    leaderCard: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#FFFFFF10',
        gap: 16,
    },
    rankBadge: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: BRAND_COLORS.electricPurple.main,
        justifyContent: 'center',
        alignItems: 'center',
    },
    rankText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'white',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
    },
    leaderInfo: {
        flex: 1,
    },
    username: {
        fontSize: 16,
        fontWeight: '600',
        color: UI_COLORS.text.primary,
    },
    tiles: {
        fontSize: 14,
        color: UI_COLORS.text.secondary,
        marginTop: 2,
    },
});
