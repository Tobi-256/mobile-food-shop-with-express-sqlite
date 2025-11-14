import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { getAllOrders, updateOrderStatus } from '../../utils/database';
import { formatCurrency } from '../../utils/formatters';
import Ionicons from '@expo/vector-icons/Ionicons';

const AdminOrdersScreen = () => {
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [statusFilter, setStatusFilter] = useState('Tất cả');
    const isFocused = useIsFocused();

    const loadOrders = useCallback(() => {
        try {
            const allOrders = getAllOrders();
            setOrders(allOrders || []);
        } catch (error) {
            console.error('Error loading orders:', error);
            setOrders([]);
        }
    }, []);

    useEffect(() => {
        if (isFocused) {
            loadOrders();
        }
    }, [isFocused, loadOrders]);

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

    const handleStatusChange = (orderId, newStatus) => {
        try {
            updateOrderStatus(orderId, newStatus);
            Alert.alert('Thành công', 'Đã cập nhật trạng thái đơn hàng!');
            loadOrders();
            setModalVisible(false);
        } catch (error) {
            console.error('Error updating order status:', error);
            Alert.alert('Lỗi', 'Đã có lỗi xảy ra khi cập nhật trạng thái.');
        }
    };

    const filteredOrders = statusFilter === 'Tất cả' 
        ? orders 
        : orders.filter(order => order.status === statusFilter);

    const statusOptions = ['Tất cả', 'pending', 'confirmed', 'delivering', 'completed', 'cancelled'];

    const renderStatusFilter = () => (
        <View style={styles.filterContainer}>
            <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={statusOptions}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[
                            styles.filterButton,
                            statusFilter === item && styles.filterButtonActive
                        ]}
                        onPress={() => setStatusFilter(item)}
                    >
                        <Text style={[
                            styles.filterText,
                            statusFilter === item && styles.filterTextActive
                        ]}>
                            {item === 'Tất cả' ? item : getStatusText(item)}
                        </Text>
                    </TouchableOpacity>
                )}
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={styles.filterList}
            />
        </View>
    );

    const renderItem = ({ item }) => {
        const items = Array.isArray(item.items) ? item.items : [];
        return (
            <TouchableOpacity
                style={styles.orderContainer}
                onPress={() => {
                    setSelectedOrder(item);
                    setModalVisible(true);
                }}
            >
                <View style={styles.orderHeader}>
                    <View>
                        <Text style={styles.orderId}>Đơn hàng #{item.id}</Text>
                        <Text style={styles.orderEmail}>{item.email}</Text>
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
                <View style={styles.orderInfo}>
                    <Text style={styles.orderItems}>{items.length} sản phẩm</Text>
                    <Text style={styles.orderTotal}>{formatCurrency(item.total)}</Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {renderStatusFilter()}
            <FlatList
                data={filteredOrders}
                renderItem={renderItem}
                keyExtractor={item => item.id?.toString() || Math.random().toString()}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="receipt-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>Chưa có đơn hàng nào</Text>
                    </View>
                }
                refreshing={false}
                onRefresh={loadOrders}
            />

            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Chi tiết đơn hàng</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>

                        {selectedOrder && (
                            <>
                                <View style={styles.modalSection}>
                                    <Text style={styles.modalLabel}>Khách hàng:</Text>
                                    <Text style={styles.modalValue}>{selectedOrder.email}</Text>
                                </View>

                                {selectedOrder.address && (
                                    <View style={styles.modalSection}>
                                        <Text style={styles.modalLabel}>Địa chỉ:</Text>
                                        <Text style={styles.modalValue}>{selectedOrder.address}</Text>
                                    </View>
                                )}

                                {selectedOrder.phone && (
                                    <View style={styles.modalSection}>
                                        <Text style={styles.modalLabel}>Số điện thoại:</Text>
                                        <Text style={styles.modalValue}>{selectedOrder.phone}</Text>
                                    </View>
                                )}

                                <View style={styles.modalSection}>
                                    <Text style={styles.modalLabel}>Sản phẩm:</Text>
                                    {(selectedOrder.items || []).map((product, index) => (
                                        <Text key={index} style={styles.modalValue}>
                                            - {product.name} x{product.quantity || 1}
                                        </Text>
                                    ))}
                                </View>

                                <View style={styles.modalSection}>
                                    <Text style={styles.modalLabel}>Tổng tiền:</Text>
                                    <Text style={[styles.modalValue, styles.modalTotal]}>
                                        {formatCurrency(selectedOrder.total)}
                                    </Text>
                                </View>

                                <View style={styles.modalSection}>
                                    <Text style={styles.modalLabel}>Trạng thái:</Text>
                                    <View style={styles.statusButtons}>
                                        {['pending', 'confirmed', 'delivering', 'completed', 'cancelled'].map(status => (
                                            <TouchableOpacity
                                                key={status}
                                                style={[
                                                    styles.statusButton,
                                                    selectedOrder.status === status && styles.statusButtonActive,
                                                    { borderColor: getStatusColor(status) }
                                                ]}
                                                onPress={() => handleStatusChange(selectedOrder.id, status)}
                                            >
                                                <Text style={[
                                                    styles.statusButtonText,
                                                    selectedOrder.status === status && styles.statusButtonTextActive,
                                                    { color: selectedOrder.status === status ? '#fff' : getStatusColor(status) }
                                                ]}>
                                                    {getStatusText(status)}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>
                            </>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    filterContainer: {
        backgroundColor: '#fff',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    filterList: {
        paddingHorizontal: 10,
    },
    filterButton: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        marginHorizontal: 5,
        borderRadius: 20,
        backgroundColor: '#f5f5f5',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    filterButtonActive: {
        backgroundColor: '#007bff',
        borderColor: '#007bff',
    },
    filterText: {
        fontSize: 14,
        color: '#666',
    },
    filterTextActive: {
        color: '#fff',
        fontWeight: '600',
    },
    list: {
        padding: 10,
    },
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
        borderBottomColor: '#eee',
        paddingBottom: 10,
    },
    orderId: {
        fontWeight: 'bold',
        fontSize: 16,
        color: '#333',
        marginBottom: 5,
    },
    orderEmail: {
        fontSize: 14,
        color: '#007bff',
        marginBottom: 5,
    },
    orderDate: {
        fontSize: 12,
        color: '#666',
    },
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
    orderInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    orderItems: {
        fontSize: 14,
        color: '#666',
    },
    orderTotal: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#28a745',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 20,
        fontSize: 16,
        color: '#999',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 20,
        width: '90%',
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 10,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    modalSection: {
        marginBottom: 15,
    },
    modalLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
        marginBottom: 5,
    },
    modalValue: {
        fontSize: 16,
        color: '#333',
        marginBottom: 5,
    },
    modalTotal: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#28a745',
    },
    statusButtons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 10,
    },
    statusButton: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
        borderWidth: 1,
        marginRight: 8,
        marginBottom: 8,
    },
    statusButtonActive: {
        backgroundColor: '#007bff',
    },
    statusButtonText: {
        fontSize: 12,
        fontWeight: '600',
    },
    statusButtonTextActive: {
        color: '#fff',
    },
});

export default AdminOrdersScreen;

