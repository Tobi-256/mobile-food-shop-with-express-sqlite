import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getProducts, deleteProduct } from '../../utils/database';
import { formatCurrency } from '../../utils/formatters';
import { getProductImageSource } from '../../utils/imageMap';
import Ionicons from '@expo/vector-icons/Ionicons';

const ManageProductsScreen = ({ navigation }) => {
    const [products, setProducts] = useState([]);

    const loadProducts = useCallback(() => {
        try {
            const products = getProducts();
            setProducts(products);
        } catch (error) {
            console.error(error);
        }
    }, []);

    useFocusEffect(loadProducts);

    const handleDelete = (id, name) => {
        Alert.alert(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa sản phẩm "${name}"?`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: () => {
                        try {
                            deleteProduct(id);
                            Alert.alert('Thành công', 'Đã xóa sản phẩm.');
                            loadProducts();
                        } catch (err) {
                            Alert.alert('Lỗi', err.message);
                        }
                    }
                }
            ]
        );
    };


    const renderItem = ({ item }) => (
        <View style={styles.itemContainer}>
            <Image source={getProductImageSource(item.image)} style={styles.itemImage} />
            <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                {item.category && (
                    <Text style={styles.itemCategory}>{item.category}</Text>
                )}
                <Text style={styles.itemPrice}>{formatCurrency(item.price)}</Text>
                {item.description && (
                    <Text style={styles.itemDescription} numberOfLines={2}>
                        {item.description}
                    </Text>
                )}
            </View>
            <View style={styles.itemActions}>
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => navigation.navigate('AddEditProduct', { product: item })}
                >
                    <Ionicons name="create-outline" size={20} color="#007bff" />
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(item.id, item.name)}
                >
                    <Ionicons name="trash-outline" size={20} color="#dc3545" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Quản lý sản phẩm</Text>
                <View style={styles.headerActions}>
                    <TouchableOpacity
                        style={styles.categoryButton}
                        onPress={() => navigation.navigate('ManageCategories')}
                    >
                        <Ionicons name="folder-outline" size={20} color="#007bff" />
                        <Text style={styles.categoryButtonText}>Danh mục</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={() => navigation.navigate('AddEditProduct')}
                    >
                        <Ionicons name="add" size={24} color="#fff" />
                        <Text style={styles.addButtonText}>Thêm mới</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <FlatList
                data={products}
                renderItem={renderItem}
                keyExtractor={item => item.id?.toString() || Math.random().toString()}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="fast-food-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>Chưa có sản phẩm nào</Text>
                        <TouchableOpacity
                            style={styles.emptyAddButton}
                            onPress={() => navigation.navigate('AddEditProduct')}
                        >
                            <Text style={styles.emptyAddButtonText}>Thêm sản phẩm đầu tiên</Text>
                        </TouchableOpacity>
                    </View>
                }
                refreshing={false}
                onRefresh={loadProducts}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        elevation: 2,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    categoryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#007bff',
    },
    categoryButtonText: {
        color: '#007bff',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 5,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#007bff',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 8,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 5,
    },
    list: {
        padding: 10,
    },
    itemContainer: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 10,
        marginBottom: 10,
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
        marginRight: 10,
    },
    itemInfo: {
        flex: 1,
    },
    itemName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 5,
    },
    itemCategory: {
        fontSize: 12,
        color: '#007bff',
        marginBottom: 5,
        fontWeight: '500',
    },
    itemPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#28a745',
        marginBottom: 5,
    },
    itemDescription: {
        fontSize: 12,
        color: '#666',
    },
    itemActions: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 10,
    },
    editButton: {
        padding: 8,
        marginRight: 5,
    },
    deleteButton: {
        padding: 8,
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
        marginBottom: 20,
    },
    emptyAddButton: {
        backgroundColor: '#007bff',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    emptyAddButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default ManageProductsScreen;
