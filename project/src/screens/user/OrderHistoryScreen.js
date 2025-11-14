import React, { useState, useEffect, useContext } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { AuthContext } from '../../contexts/AuthContext';
import { getUserOrders } from '../../utils/database';
import { formatCurrency } from '../../utils/formatters';
import Ionicons from '@expo/vector-icons/Ionicons';

const OrderHistoryScreen = () => {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const isFocused = useIsFocused();

    const loadHistory = () => {
        if (!user) {
            setOrders([]);
            return;
        }
        try {
            const history = getUserOrders(user.id);
            setOrders(history || []);
        } catch (error) {
            console.error('Lỗi khi tải lịch sử:', error);
            setOrders([]);
        }
    };

    useEffect(() => {
        if (isFocused && user) {
            loadHistory();
        }
    }, [isFocused, user]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return '#ffc107';
            case 'confirmed': return '#17a2b8';
            case 'delivering': return '#007bff';
            case 'completed': return '#28a745';
            case 'cancelled': return '#dc3545';
            default: return '#6c757d';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'pending': return 'Chờ xử lý';
            case 'confirmed': return 'Đã xác nhận';
            case 'delivering': return 'Đang giao';
            case 'completed': return 'Hoàn thành';
            case 'cancelled': return 'Đã hủy';
            default: return status;
        }
    };

    const renderItem = ({ item }) => {
        const items = Array.isArray(item.items) ? item.items : [];
        return (
            <View style={styles.orderContainer}>
                <View style={styles.orderHeader}>
                    <View>
                        <Text style={styles.orderId}>Đơn hàng #{item.id}</Text>
                        <Text style={styles.orderDate}>
                            {new Date(item.date).toLocaleDateString('vi-VN', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status || 'pending') }]}>
                        <Text style={styles.statusText}>{getStatusText(item.status || 'pending')}</Text>
                    </View>
                </View>
                {item.address && (
                    <View style={styles.addressContainer}>
                        <Ionicons name="location-outline" size={16} color="#666" />
                        <Text style={styles.addressText}>{item.address}</Text>
                    </View>
                )}
                {item.phone && (
                    <View style={styles.phoneContainer}>
                        <Ionicons name="call-outline" size={16} color="#666" />
                        <Text style={styles.phoneText}>{item.phone}</Text>
                    </View>
                )}
                <View style={styles.itemList}>
                    {items.map((product, index) => (
                        <View key={index} style={styles.productRow}>
                            <Text style={styles.productText}>{product.name}</Text>
                            <Text style={styles.productQuantity}>x{product.quantity || 1}</Text>
                            <Text style={styles.productPrice}>
                                {formatCurrency((product.price || 0) * (product.quantity || 1))}
                            </Text>
                        </View>
                    ))}
                </View>
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Tổng tiền:</Text>
                    <Text style={styles.orderTotal}>{formatCurrency(item.total)}</Text>
                </View>
            </View>
        );
    };

    if (!user) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.emptyContainer}>
                    <Ionicons name="receipt-outline" size={64} color="#ccc" />
                    <Text style={styles.emptyText}>Vui lòng đăng nhập để xem lịch sử đơn hàng</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={orders}
                renderItem={renderItem}
                keyExtractor={item => item.id?.toString() || Math.random().toString()}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="receipt-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>Bạn chưa có đơn hàng nào.</Text>
                    </View>
                }
                contentContainerStyle={orders.length === 0 ? styles.emptyList : styles.list}
                refreshing={false}
                onRefresh={loadHistory}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    list: { padding: 10 },
    emptyList: { flexGrow: 1 },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100
    },
    emptyText: { textAlign: 'center', marginTop: 20, fontSize: 16, color: '#999' },
    orderContainer: { 
        backgroundColor: '#fff', 
        padding: 15, 
        marginBottom: 10, 
        borderRadius: 8, 
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
    },
    orderHeader: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        marginBottom: 10, 
        borderBottomWidth: 1, 
        paddingBottom: 10, 
        borderBottomColor: '#eee' 
    },
    orderId: { fontWeight: 'bold', fontSize: 16, color: '#333', marginBottom: 5 },
    orderDate: { color: '#666', fontSize: 14 },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
    },
    statusText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    addressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
    },
    addressText: {
        fontSize: 14,
        color: '#666',
        marginLeft: 5,
        flex: 1,
    },
    phoneContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    phoneText: {
        fontSize: 14,
        color: '#666',
        marginLeft: 5,
    },
    itemList: { marginBottom: 10 },
    productRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 5,
    },
    productText: { fontSize: 15, color: '#333', flex: 1 },
    productQuantity: { fontSize: 14, color: '#666', marginHorizontal: 10 },
    productPrice: { fontSize: 15, fontWeight: '600', color: '#28a745' },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#eee',
        paddingTop: 10,
        marginTop: 5,
    },
    totalLabel: { fontWeight: '600', fontSize: 16, color: '#333' },
    orderTotal: { fontWeight: 'bold', fontSize: 18, color: '#28a745' },
});

export default OrderHistoryScreen;

