import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getCategories, addCategory, updateCategory, deleteCategory } from '../../utils/database';
import CustomButton from '../../components/CustomButton';
import Ionicons from '@expo/vector-icons/Ionicons';

const ManageCategoriesScreen = () => {
    const [categories, setCategories] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [categoryName, setCategoryName] = useState('');
    const [categoryDescription, setCategoryDescription] = useState('');

    const loadCategories = useCallback(() => {
        try {
            const cats = getCategories();
            setCategories(cats);
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }, []);

    useFocusEffect(loadCategories);

    const handleAdd = () => {
        setEditingCategory(null);
        setCategoryName('');
        setCategoryDescription('');
        setModalVisible(true);
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setCategoryName(category.name);
        setCategoryDescription(category.description || '');
        setModalVisible(true);
    };

    const handleDelete = (id, name) => {
        Alert.alert(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa danh mục "${name}"?`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: () => {
                        try {
                            deleteCategory(id);
                            Alert.alert('Thành công', 'Đã xóa danh mục.');
                            loadCategories();
                        } catch (error) {
                            Alert.alert('Lỗi', 'Không thể xóa danh mục này. Có thể đang có sản phẩm sử dụng danh mục này.');
                        }
                    }
                }
            ]
        );
    };

    const handleSave = () => {
        if (!categoryName.trim()) {
            Alert.alert('Lỗi', 'Vui lòng nhập tên danh mục.');
            return;
        }

        try {
            if (editingCategory) {
                updateCategory(editingCategory.id, categoryName.trim(), categoryDescription.trim());
                Alert.alert('Thành công', 'Đã cập nhật danh mục.');
            } else {
                addCategory(categoryName.trim(), categoryDescription.trim());
                Alert.alert('Thành công', 'Đã thêm danh mục mới.');
            }
            setModalVisible(false);
            loadCategories();
        } catch (error) {
            Alert.alert('Lỗi', 'Đã có lỗi xảy ra. Có thể tên danh mục đã tồn tại.');
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.categoryItem}>
            <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{item.name}</Text>
                {item.description && (
                    <Text style={styles.categoryDescription}>{item.description}</Text>
                )}
            </View>
            <View style={styles.categoryActions}>
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => handleEdit(item)}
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
                <Text style={styles.headerTitle}>Quản lý danh mục</Text>
                <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
                    <Ionicons name="add" size={24} color="#fff" />
                    <Text style={styles.addButtonText}>Thêm mới</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={categories}
                renderItem={renderItem}
                keyExtractor={item => item.id?.toString() || Math.random().toString()}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="folder-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>Chưa có danh mục nào</Text>
                        <TouchableOpacity style={styles.emptyAddButton} onPress={handleAdd}>
                            <Text style={styles.emptyAddButtonText}>Thêm danh mục đầu tiên</Text>
                        </TouchableOpacity>
                    </View>
                }
                refreshing={false}
                onRefresh={loadCategories}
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
                            <Text style={styles.modalTitle}>
                                {editingCategory ? 'Sửa danh mục' : 'Thêm danh mục mới'}
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.modalLabel}>Tên danh mục *</Text>
                        <TextInput
                            style={styles.modalInput}
                            value={categoryName}
                            onChangeText={setCategoryName}
                            placeholder="Nhập tên danh mục"
                            placeholderTextColor="#999"
                        />

                        <Text style={styles.modalLabel}>Mô tả</Text>
                        <TextInput
                            style={[styles.modalInput, styles.modalTextArea]}
                            value={categoryDescription}
                            onChangeText={setCategoryDescription}
                            placeholder="Nhập mô tả (tùy chọn)"
                            placeholderTextColor="#999"
                            multiline
                            numberOfLines={3}
                        />

                        <View style={styles.modalActions}>
                            <CustomButton
                                title="Hủy"
                                onPress={() => setModalVisible(false)}
                                style={styles.modalCancelButton}
                                textStyle={styles.modalCancelText}
                            />
                            <CustomButton
                                title={editingCategory ? 'Cập nhật' : 'Thêm'}
                                onPress={handleSave}
                                style={styles.modalSaveButton}
                            />
                        </View>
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
    categoryItem: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 15,
        marginBottom: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
    },
    categoryInfo: {
        flex: 1,
    },
    categoryName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        marginBottom: 5,
    },
    categoryDescription: {
        fontSize: 14,
        color: '#666',
    },
    categoryActions: {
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
    modalLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
        marginBottom: 8,
        marginTop: 10,
    },
    modalInput: {
        height: 50,
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 15,
        backgroundColor: '#fff',
        fontSize: 16,
    },
    modalTextArea: {
        height: 80,
        paddingTop: 12,
        textAlignVertical: 'top',
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        gap: 10,
    },
    modalCancelButton: {
        flex: 1,
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    modalCancelText: {
        color: '#333',
    },
    modalSaveButton: {
        flex: 1,
    },
});

export default ManageCategoriesScreen;

