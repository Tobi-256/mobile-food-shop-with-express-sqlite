import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthContext } from '../../contexts/AuthContext';
import CustomButton from '../../components/CustomButton';
import Ionicons from '@expo/vector-icons/Ionicons';

const AdminProfileScreen = ({ navigation }) => {
    const { user, logout } = useContext(AuthContext);

    const handleLogout = () => {
        Alert.alert(
            'Đăng xuất',
            'Bạn có chắc chắn muốn đăng xuất?',
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Đăng xuất',
                    style: 'destructive',
                    onPress: () => {
                        logout();
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    <Ionicons name="person-circle" size={80} color="#007bff" />
                </View>
                <Text style={styles.email}>{user?.email || 'Admin'}</Text>
                <Text style={styles.role}>Quản trị viên</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Thống kê</Text>
                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Ionicons name="fast-food-outline" size={32} color="#007bff" />
                        <Text style={styles.statLabel}>Sản phẩm</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Ionicons name="receipt-outline" size={32} color="#28a745" />
                        <Text style={styles.statLabel}>Đơn hàng</Text>
                    </View>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Chức năng</Text>
                
                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => navigation.navigate('ManageProducts', { screen: 'ManageProductsMain' })}
                >
                    <Ionicons name="fast-food-outline" size={24} color="#007bff" />
                    <Text style={styles.menuText}>Quản lý sản phẩm</Text>
                    <Ionicons name="chevron-forward" size={24} color="#999" />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => navigation.navigate('Orders', { screen: 'OrdersMain' })}
                >
                    <Ionicons name="receipt-outline" size={24} color="#007bff" />
                    <Text style={styles.menuText}>Quản lý đơn hàng</Text>
                    <Ionicons name="chevron-forward" size={24} color="#999" />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => navigation.navigate('ManageProducts', { screen: 'ManageCategories' })}
                >
                    <Ionicons name="folder-outline" size={24} color="#007bff" />
                    <Text style={styles.menuText}>Quản lý danh mục</Text>
                    <Ionicons name="chevron-forward" size={24} color="#999" />
                </TouchableOpacity>
            </View>

            <View style={styles.logoutContainer}>
                <CustomButton
                    title="Đăng xuất"
                    onPress={handleLogout}
                    style={styles.logoutButton}
                    textStyle={styles.logoutButtonText}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    avatarContainer: {
        marginBottom: 10,
    },
    email: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 5,
        color: '#333',
    },
    role: {
        fontSize: 14,
        color: '#666',
    },
    section: {
        margin: 15,
        padding: 15,
        backgroundColor: '#fff',
        borderRadius: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 15,
        color: '#333',
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
        padding: 15,
    },
    statLabel: {
        marginTop: 8,
        fontSize: 14,
        color: '#666',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    menuText: {
        fontSize: 16,
        flex: 1,
        marginLeft: 12,
        color: '#333',
    },
    logoutContainer: {
        padding: 15,
        marginBottom: 20,
    },
    logoutButton: {
        backgroundColor: '#dc3545',
    },
    logoutButtonText: {
        color: '#fff',
    },
});

export default AdminProfileScreen;

