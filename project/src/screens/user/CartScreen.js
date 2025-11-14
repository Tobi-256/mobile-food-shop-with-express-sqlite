import React, { useState, useEffect, useContext } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { AuthContext } from '../../contexts/AuthContext';
import { getCart, saveCart } from '../../utils/database';
import { formatCurrency } from '../../utils/formatters';
import { getProductImageSource } from '../../utils/imageMap';
import CustomButton from '../../components/CustomButton';
import Ionicons from '@expo/vector-icons/Ionicons';

const CartScreen = ({ navigation }) => {
    const { user } = useContext(AuthContext);
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);
    const isFocused = useIsFocused();

    const loadCart = () => {
        if (!user) {
            setCartItems([]);
            setTotal(0);
            return;
        }
        try {
            const cart = getCart(user.id);
            setCartItems(cart || []);
            const cartTotal = (cart || []).reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
            setTotal(cartTotal);
        } catch (error) {
            console.error('Lỗi khi tải giỏ hàng:', error);
            setCartItems([]);
            setTotal(0);
        }
    };

    useEffect(() => {
        if (isFocused && user) {
            loadCart();
        }
    }, [isFocused, user]);

    const updateQuantity = (itemId, newQuantity) => {
        if (!user) return;
        if (newQuantity <= 0) {
            removeItem(itemId);
            return;
        }
        try {
            const cart = getCart(user.id);
            const updatedCart = cart.map(item => 
                item.id === itemId ? { ...item, quantity: newQuantity } : item
            );
            saveCart(user.id, updatedCart);
            loadCart();
        } catch (error) {
            console.error('Lỗi khi cập nhật số lượng:', error);
        }
    };

    const removeItem = (itemId) => {
        if (!user) return;
        Alert.alert(
            'Xác nhận',
            'Bạn có chắc chắn muốn xóa sản phẩm này?',
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: () => {
                        try {
                            const cart = getCart(user.id);
                            const updatedCart = cart.filter(item => item.id !== itemId);
                            saveCart(user.id, updatedCart);
                            loadCart();
                        } catch (error) {
                            console.error('Lỗi khi xóa sản phẩm:', error);
                        }
                    }
                }
            ]
        );
    };



    const handleCheckout = () => {
        if (cartItems.length === 0) {
            Alert.alert('Thông báo', 'Giỏ hàng của bạn đang trống.');
            return;
        }
        navigation.navigate('Checkout', { cartItems, total });
    };

    const renderItem = ({ item }) => (
        <View style={styles.itemContainer}>
            <Image source={getProductImageSource(item.image)} style={styles.itemImage} />
            <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>{formatCurrency(item.price)}</Text>
                <View style={styles.quantityContainer}>
                    <TouchableOpacity 
                        style={styles.quantityButton} 
                        onPress={() => updateQuantity(item.id, (item.quantity || 1) - 1)}
                    >
                        <Ionicons name="remove-circle-outline" size={24} color="#007bff" />
                    </TouchableOpacity>
                    <Text style={styles.quantityText}>{item.quantity || 1}</Text>
                    <TouchableOpacity 
                        style={styles.quantityButton} 
                        onPress={() => updateQuantity(item.id, (item.quantity || 1) + 1)}
                    >
                        <Ionicons name="add-circle-outline" size={24} color="#007bff" />
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={styles.deleteButton} 
                        onPress={() => removeItem(item.id)}
                    >
                        <Ionicons name="trash-outline" size={20} color="#dc3545" />
                    </TouchableOpacity>
                </View>
            </View>
            <Text style={styles.itemTotal}>{formatCurrency((item.price || 0) * (item.quantity || 1))}</Text>
        </View>
    );

    if (!user) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.emptyContainer}>
                    <Ionicons name="cart-outline" size={64} color="#ccc" />
                    <Text style={styles.emptyText}>Vui lòng đăng nhập để xem giỏ hàng</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={cartItems}
                renderItem={renderItem}
                keyExtractor={item => item.id?.toString() || Math.random().toString()}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="cart-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>Giỏ hàng của bạn đang trống.</Text>
                    </View>
                }
                contentContainerStyle={cartItems.length === 0 ? styles.emptyList : styles.list}
            />
            {cartItems.length > 0 && (
                <View style={styles.footer}>
                    <View style={styles.totalContainer}>
                        <Text style={styles.totalLabel}>Tổng cộng:</Text>
                        <Text style={styles.total}>{formatCurrency(total)}</Text>
                    </View>
                    <CustomButton 
                        title="Tiến hành thanh toán" 
                        onPress={handleCheckout}
                    />
                </View>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    list: { paddingVertical: 10 },
    itemContainer: { 
        flexDirection: 'row', 
        backgroundColor: '#fff', 
        marginHorizontal: 10,
        marginBottom: 10,
        borderRadius: 8,
        padding: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
    },
    itemImage: { 
        width: 80, 
        height: 80, 
        borderRadius: 8,
        marginRight: 10
    },
    itemInfo: { flex: 1 },
    itemName: { fontSize: 16, fontWeight: '600', marginBottom: 5, color: '#333' },
    itemPrice: { fontSize: 14, color: '#666', marginBottom: 10 },
    quantityContainer: { 
        flexDirection: 'row', 
        alignItems: 'center',
        marginTop: 5
    },
    quantityButton: { 
        padding: 5
    },
    quantityText: { 
        fontSize: 16, 
        fontWeight: '600', 
        marginHorizontal: 10,
        minWidth: 30,
        textAlign: 'center'
    },
    deleteButton: { 
        marginLeft: 'auto',
        padding: 5
    },
    itemTotal: { 
        fontSize: 16, 
        fontWeight: 'bold', 
        color: '#28a745',
        alignSelf: 'flex-start',
        marginTop: 10
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100
    },
    emptyList: {
        flexGrow: 1
    },
    emptyText: { 
        textAlign: 'center', 
        marginTop: 20, 
        fontSize: 16, 
        color: '#999' 
    },
    footer: { 
        padding: 20, 
        backgroundColor: '#fff', 
        borderTopWidth: 1, 
        borderTopColor: '#eee',
        elevation: 4
    },
    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15
    },
    totalLabel: { 
        fontSize: 18, 
        fontWeight: '600',
        color: '#333'
    },
    total: { 
        fontSize: 20, 
        fontWeight: 'bold', 
        color: '#28a745' 
    },
});

export default CartScreen;

