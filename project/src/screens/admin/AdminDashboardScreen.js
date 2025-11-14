import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getDashboardStats } from '../../utils/database';
import { formatCurrency } from '../../utils/formatters';
import Ionicons from '@expo/vector-icons/Ionicons';

const AdminDashboardScreen = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0,
        completedOrders: 0,
    });
    const [refreshing, setRefreshing] = useState(false);

    const loadStats = useCallback(() => {
        try {
            const dashboardStats = getDashboardStats();
            setStats(dashboardStats);
        } catch (error) {
            console.error('Error loading dashboard stats:', error);
        }
    }, []);

    useFocusEffect(loadStats);

    const onRefresh = () => {
        setRefreshing(true);
        loadStats();
        setTimeout(() => setRefreshing(false), 1000);
    };

    const StatCard = ({ icon, title, value, color, iconColor }) => (
        <View style={[styles.statCard, { borderLeftColor: color }]}>
            <View style={[styles.statIconContainer, { backgroundColor: iconColor + '20' }]}>
                <Ionicons name={icon} size={32} color={iconColor} />
            </View>
            <View style={styles.statContent}>
                <Text style={styles.statTitle}>{title}</Text>
                <Text style={[styles.statValue, { color }]}>{value}</Text>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Dashboard</Text>
                    <Text style={styles.headerSubtitle}>Thống kê tổng quan</Text>
                </View>

                <View style={styles.statsContainer}>
                    <StatCard
                        icon="people-outline"
                        title="Tổng người dùng"
                        value={stats.totalUsers}
                        color="#007bff"
                        iconColor="#007bff"
                    />
                    <StatCard
                        icon="fast-food-outline"
                        title="Tổng sản phẩm"
                        value={stats.totalProducts}
                        color="#28a745"
                        iconColor="#28a745"
                    />
                    <StatCard
                        icon="receipt-outline"
                        title="Tổng đơn hàng"
                        value={stats.totalOrders}
                        color="#ffc107"
                        iconColor="#ffc107"
                    />
                    <StatCard
                        icon="cash-outline"
                        title="Tổng doanh thu"
                        value={formatCurrency(stats.totalRevenue)}
                        color="#28a745"
                        iconColor="#28a745"
                    />
                    <StatCard
                        icon="time-outline"
                        title="Đơn chờ xử lý"
                        value={stats.pendingOrders}
                        color="#ffc107"
                        iconColor="#ffc107"
                    />
                    <StatCard
                        icon="checkmark-circle-outline"
                        title="Đơn hoàn thành"
                        value={stats.completedOrders}
                        color="#28a745"
                        iconColor="#28a745"
                    />
                </View>

                <View style={styles.summaryContainer}>
                    <Text style={styles.summaryTitle}>Tóm tắt</Text>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Tỷ lệ hoàn thành:</Text>
                        <Text style={styles.summaryValue}>
                            {stats.totalOrders > 0
                                ? ((stats.completedOrders / stats.totalOrders) * 100).toFixed(1)
                                : 0}%
                        </Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Đơn hàng trung bình:</Text>
                        <Text style={styles.summaryValue}>
                            {stats.completedOrders > 0
                                ? formatCurrency(stats.totalRevenue / stats.completedOrders)
                                : formatCurrency(0)}
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    scrollView: {
        flex: 1,
    },
    header: {
        backgroundColor: '#fff',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#666',
    },
    statsContainer: {
        padding: 15,
    },
    statCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        marginBottom: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        borderLeftWidth: 4,
    },
    statIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    statContent: {
        flex: 1,
        justifyContent: 'center',
    },
    statTitle: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    summaryContainer: {
        backgroundColor: '#fff',
        margin: 15,
        padding: 20,
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    summaryTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    summaryLabel: {
        fontSize: 16,
        color: '#666',
    },
    summaryValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#007bff',
    },
});

export default AdminDashboardScreen;

