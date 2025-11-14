import React, { useState, useContext } from 'react';
import { View, Text, Alert, StyleSheet, TextInput, ScrollView, Switch, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthContext } from '../../contexts/AuthContext';
import { addOrder, getUserById } from '../../utils/database';
import { formatCurrency } from '../../utils/formatters';
import CustomButton from '../../components/CustomButton';
import Ionicons from '@expo/vector-icons/Ionicons';

const CheckoutScreen = ({ route, navigation }) => {
    const { cartItems, total } = route.params;
    const { user } = useContext(AuthContext);
    const [useDefaultAddress, setUseDefaultAddress] = useState(true);
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');

    React.useEffect(() => {
        // Load user profile to get saved address and phone
        if (user) {
            const userData = getUserById(user.id);
            if (userData) {
                if (useDefaultAddress) {
                    setAddress(userData.address || '');
                    setPhone(userData.phone || '');
                }
            }
        }
    }, [user, useDefaultAddress]);

    const placeOrder = () => {
        if (!user) {
            Alert.alert('Lỗi', 'Vui lòng đăng nhập để đặt hàng.');
            return;
        }
        if (!address.trim()) {
            Alert.alert('Lỗi', 'Vui lòng nhập địa chỉ giao hàng.');
            return;
        }
        if (!phone.trim()) {
            Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại.');
            return;
        }
        try {
            const date = new Date().toISOString();
            addOrder(user.id, date, total, cartItems, address.trim(), phone.trim());
            
            Alert.alert('Thành công', 'Đặt hàng thành công!',
                [{ text: 'OK', onPress: () => navigation.navigate('User', { screen: 'Home' }) }]
            );
        } catch (error) {
            console.error('Lỗi khi đặt hàng:', error);
            Alert.alert('Lỗi', 'Đã có lỗi xảy ra khi đặt hàng.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.scrollView}>
                <View style={styles.content}>
                    <Text style={styles.title}>Xác nhận Đơn hàng</Text>
                    
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Thông tin giao hàng</Text>
                        </View>
                        
                        <View style={styles.switchContainer}>
                            <View style={styles.switchLabelContainer}>
                                <Ionicons name="location-outline" size={20} color="#007bff" />
                                <Text style={styles.switchLabel}>Dùng địa chỉ mặc định từ profile</Text>
                            </View>
                            <Switch
                                value={useDefaultAddress}
                                onValueChange={(value) => {
                                    setUseDefaultAddress(value);
                                    if (value && user) {
                                        const userData = getUserById(user.id);
                                        if (userData) {
                                            setAddress(userData.address || '');
                                            setPhone(userData.phone || '');
                                        }
                                    } else {
                                        setAddress('');
                                        setPhone('');
                                    }
                                }}
                                trackColor={{ false: "#767577", true: "#81b0ff" }}
                                thumbColor={useDefaultAddress ? "#007bff" : "#f4f3f4"}
                            />
                        </View>

                        <TextInput
                            style={styles.input}
                            placeholder="Địa chỉ giao hàng"
                            value={address}
                            onChangeText={setAddress}
                            multiline
                            placeholderTextColor="#999"
                            editable={!useDefaultAddress}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Số điện thoại"
                            value={phone}
                            onChangeText={setPhone}
                            keyboardType="phone-pad"
                            placeholderTextColor="#999"
                            editable={!useDefaultAddress}
                        />
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Sản phẩm đã chọn</Text>
                        {cartItems.map(item => (
                            <View key={item.id} style={styles.itemRow}>
                                <Text style={styles.itemText}>{item.name}</Text>
                                <Text style={styles.itemQuantity}>x{item.quantity || 1}</Text>
                                <Text style={styles.itemPrice}>
                                    {formatCurrency((item.price || 0) * (item.quantity || 1))}
                                </Text>
                            </View>
                        ))}
                    </View>

                    <View style={styles.totalContainer}>
                        <Text style={styles.totalLabel}>Tổng tiền:</Text>
                        <Text style={styles.total}>{formatCurrency(total)}</Text>
                    </View>
                </View>
            </ScrollView>
            <View style={styles.buttonContainer}>
                <CustomButton title="Xác nhận Đặt hàng" onPress={placeOrder} />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    scrollView: { flex: 1 },
    content: { padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#333' },
    section: { 
        backgroundColor: '#fff', 
        borderRadius: 8, 
        padding: 15, 
        marginBottom: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionTitle: { 
        fontSize: 18, 
        fontWeight: '600', 
        color: '#333' 
    },
    switchContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    switchLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    switchLabel: {
        fontSize: 16,
        color: '#333',
        marginLeft: 10,
    },
    input: {
        minHeight: 50,
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 8,
        marginBottom: 15,
        paddingHorizontal: 15,
        paddingVertical: 12,
        backgroundColor: '#fff',
        fontSize: 16,
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    itemText: { fontSize: 16, flex: 1, color: '#333' },
    itemQuantity: { fontSize: 14, color: '#666', marginHorizontal: 10 },
    itemPrice: { fontSize: 16, fontWeight: '600', color: '#28a745' },
    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 20,
        marginTop: 10,
        elevation: 2,
    },
    totalLabel: { fontSize: 20, fontWeight: '600', color: '#333' },
    total: { fontSize: 24, fontWeight: 'bold', color: '#28a745' },
    buttonContainer: { 
        padding: 20, 
        borderTopWidth: 1, 
        borderTopColor: '#eee',
        backgroundColor: '#fff'
    },
});

export default CheckoutScreen;

