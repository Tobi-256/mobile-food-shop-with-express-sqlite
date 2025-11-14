import React, { useContext, useState } from 'react';
import { View, Text, Alert, StyleSheet, Image, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthContext } from '../../contexts/AuthContext';
import { getCart, saveCart, getProductById } from '../../utils/database';
import { formatCurrency } from '../../utils/formatters';
import { getProductImageSource } from '../../utils/imageMap';
import CustomButton from '../../components/CustomButton';
import Ionicons from '@expo/vector-icons/Ionicons';

const ProductDetailScreen = ({ route, navigation }) => {
    const { product: productParam } = route.params;
    const { user } = useContext(AuthContext);
    const [product, setProduct] = useState(productParam);
    const [quantity, setQuantity] = useState(1);

    React.useEffect(() => {
        // Load full product details if needed
        if (product && product.id && !product.description) {
            const fullProduct = getProductById(product.id);
            if (fullProduct) setProduct(fullProduct);
        }
    }, []);

    const addToCart = () => {
        if (!user) {
            Alert.alert('Lỗi', 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.');
            return;
        }
        try {
            const cart = getCart(user.id);
            const existingItemIndex = cart.findIndex(item => item.id === product.id);
            
            if (existingItemIndex >= 0) {
                cart[existingItemIndex].quantity += quantity;
            } else {
                cart.push({ 
                    ...product, 
                    quantity: quantity,
                    image: product.image || 'phobo.png'
                });
            }

            saveCart(user.id, cart);
            Alert.alert('Thành công', `Đã thêm ${quantity} x ${product.name} vào giỏ hàng!`);
            navigation.goBack();
        } catch (error) {
            console.error('Lỗi khi thêm vào giỏ hàng:', error);
            Alert.alert('Lỗi', 'Đã có lỗi xảy ra khi thêm vào giỏ hàng.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView>
                <Image source={getProductImageSource(product.image)} style={styles.image} />
                <View style={styles.content}>
                    <Text style={styles.name}>{product.name}</Text>
                    {product.category && (
                        <Text style={styles.category}>{product.category}</Text>
                    )}
                    <Text style={styles.price}>{formatCurrency(product.price)}</Text>
                    <Text style={styles.description}>{product.description || 'Không có mô tả'}</Text>
                    
                    <View style={styles.quantityContainer}>
                        <Text style={styles.quantityLabel}>Số lượng:</Text>
                        <View style={styles.quantityControls}>
                            <TouchableOpacity 
                                style={styles.quantityButton} 
                                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                            >
                                <Ionicons name="remove" size={20} color="#007bff" />
                            </TouchableOpacity>
                            <Text style={styles.quantityText}>{quantity}</Text>
                            <TouchableOpacity 
                                style={styles.quantityButton} 
                                onPress={() => setQuantity(quantity + 1)}
                            >
                                <Ionicons name="add" size={20} color="#007bff" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>
            <View style={styles.buttonContainer}>
                <CustomButton 
                    title={`Thêm vào giỏ hàng - ${formatCurrency(product.price * quantity)}`}
                    onPress={addToCart}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    image: { width: '100%', height: 300, resizeMode: 'cover' },
    content: { padding: 20 },
    name: { fontSize: 26, fontWeight: 'bold', marginBottom: 8, color: '#333' },
    category: { fontSize: 14, color: '#007bff', marginBottom: 10, fontWeight: '500' },
    price: { fontSize: 24, color: '#28a745', fontWeight: 'bold', marginBottom: 20 },
    description: { fontSize: 16, color: '#666', lineHeight: 24, marginBottom: 20 },
    quantityContainer: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginTop: 20,
        paddingVertical: 15,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#eee'
    },
    quantityLabel: { fontSize: 16, fontWeight: '600', color: '#333' },
    quantityControls: { 
        flexDirection: 'row', 
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
        padding: 5
    },
    quantityButton: { 
        padding: 8,
        backgroundColor: '#fff',
        borderRadius: 6,
        marginHorizontal: 5
    },
    quantityText: { 
        fontSize: 18, 
        fontWeight: 'bold', 
        marginHorizontal: 15,
        minWidth: 30,
        textAlign: 'center'
    },
    buttonContainer: { 
        padding: 20, 
        borderTopWidth: 1, 
        borderTopColor: '#eee',
        backgroundColor: '#fff'
    },
});

export default ProductDetailScreen;

