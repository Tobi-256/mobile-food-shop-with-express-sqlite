import React, { useState, useLayoutEffect, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, ScrollView, TouchableOpacity, Image, FlatList, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addProduct, updateProduct, getCategories } from '../../utils/database';
import { pickImage, takePhoto, saveImage, generateImageFilename, getSavedImages } from '../../utils/imageUtils';
import CustomButton from '../../components/CustomButton';
import Ionicons from '@expo/vector-icons/Ionicons';

const AddEditProductScreen = ({ route, navigation }) => {
    const productToEdit = route.params?.product;
    const [name, setName] = useState(productToEdit?.name || '');
    const [price, setPrice] = useState(productToEdit?.price?.toString() || '');
    const [description, setDescription] = useState(productToEdit?.description || '');
    const [image, setImage] = useState(productToEdit?.image || null);
    const [category, setCategory] = useState(productToEdit?.category || '');
    const [existingCategories, setExistingCategories] = useState([]);
    const [savedImages, setSavedImages] = useState([]);
    const [imageModalVisible, setImageModalVisible] = useState(false);

    useLayoutEffect(() => {
        navigation.setOptions({
            title: productToEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'
        });
        loadCategories();
    }, [navigation, productToEdit]);

    const loadCategories = () => {
        try {
            const cats = getCategories();
            setExistingCategories(cats || []);
            if (cats && cats.length > 0 && !category) {
                setCategory(cats[0].name);
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    };

    const loadSavedImages = async () => {
        try {
            const images = await getSavedImages();
            setSavedImages(images);
        } catch (error) {
            console.error('Error loading saved images:', error);
        }
    };

    useEffect(() => {
        loadSavedImages();
    }, []);

    const handleSave = () => {
        const priceNumber = parseFloat(price);
        if (!name || !name.trim()) {
            Alert.alert('Lỗi', 'Vui lòng nhập tên sản phẩm.');
            return;
        }
        if (!price || isNaN(priceNumber) || priceNumber <= 0) {
            Alert.alert('Lỗi', 'Vui lòng nhập giá hợp lệ.');
            return;
        }
        if (!category) {
            Alert.alert('Lỗi', 'Vui lòng chọn danh mục.');
            return;
        }

        try {
            const imageUri = image || '';
            if (productToEdit) {
                updateProduct(productToEdit.id, name.trim(), priceNumber, description.trim(), imageUri, category);
            } else {
                addProduct(name.trim(), priceNumber, description.trim(), imageUri, category);
            }
            Alert.alert('Thành công', `Đã ${productToEdit ? 'cập nhật' : 'thêm'} sản phẩm.`);
            navigation.goBack();
        } catch (err) {
            console.error('Error saving product:', err);
            Alert.alert('Lỗi', err.message || 'Đã có lỗi xảy ra.');
        }
    };

    const handlePickImage = async () => {
        Alert.alert(
            'Chọn ảnh sản phẩm',
            'Bạn muốn chọn ảnh từ đâu?',
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Thư viện ảnh',
                    onPress: async () => {
                        const imageUri = await pickImage();
                        if (imageUri) {
                            const filename = generateImageFilename('product');
                            const savedUri = await saveImage(imageUri, filename);
                            if (savedUri) {
                                setImage(savedUri);
                                loadSavedImages();
                            }
                        }
                    }
                },
                {
                    text: 'Chụp ảnh',
                    onPress: async () => {
                        const imageUri = await takePhoto();
                        if (imageUri) {
                            const filename = generateImageFilename('product');
                            const savedUri = await saveImage(imageUri, filename);
                            if (savedUri) {
                                setImage(savedUri);
                                loadSavedImages();
                            }
                        }
                    }
                },
                {
                    text: 'Chọn từ ảnh đã lưu',
                    onPress: () => setImageModalVisible(true)
                }
            ]
        );
    };


    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.scrollView}>
                <View style={styles.form}>
                    <Text style={styles.label}>Tên sản phẩm *</Text>
                    <TextInput
                        style={styles.input}
                        value={name}
                        onChangeText={setName}
                        placeholder="Nhập tên sản phẩm"
                        placeholderTextColor="#999"
                    />

                    <Text style={styles.label}>Giá (VNĐ) *</Text>
                    <TextInput
                        style={styles.input}
                        value={price}
                        onChangeText={setPrice}
                        keyboardType="numeric"
                        placeholder="Nhập giá sản phẩm"
                        placeholderTextColor="#999"
                    />

                    <Text style={styles.label}>Danh mục *</Text>
                    <View style={styles.categoryContainer}>
                        {existingCategories.map(cat => (
                            <TouchableOpacity
                                key={cat.id || cat.name}
                                style={[
                                    styles.categoryOption,
                                    category === (cat.name || cat) && styles.categoryOptionSelected
                                ]}
                                onPress={() => setCategory(cat.name || cat)}
                            >
                                <Text style={[
                                    styles.categoryText,
                                    category === (cat.name || cat) && styles.categoryTextSelected
                                ]}>
                                    {cat.name || cat}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Text style={styles.label}>Hình ảnh</Text>
                    <TouchableOpacity style={styles.imagePickerButton} onPress={handlePickImage}>
                        {image ? (
                            <Image source={{ uri: image }} style={styles.selectedImage} />
                        ) : (
                            <View style={styles.imagePlaceholder}>
                                <Ionicons name="image-outline" size={48} color="#999" />
                                <Text style={styles.imagePlaceholderText}>Chọn ảnh sản phẩm</Text>
                            </View>
                        )}
                        <View style={styles.imageEditBadge}>
                            <Ionicons name="camera" size={20} color="#fff" />
                        </View>
                    </TouchableOpacity>

                    <Text style={styles.label}>Mô tả</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        numberOfLines={4}
                        placeholder="Nhập mô tả sản phẩm"
                        placeholderTextColor="#999"
                    />

                    <CustomButton title="Lưu" onPress={handleSave} />
                </View>
            </ScrollView>

            <Modal
                visible={imageModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setImageModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Chọn từ ảnh đã lưu</Text>
                            <TouchableOpacity onPress={() => setImageModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={savedImages}
                            numColumns={3}
                            keyExtractor={(item, index) => index.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.savedImageItem}
                                    onPress={() => {
                                        setImage(item);
                                        setImageModalVisible(false);
                                    }}
                                >
                                    <Image source={{ uri: item }} style={styles.savedImage} />
                                </TouchableOpacity>
                            )}
                            ListEmptyComponent={
                                <View style={styles.emptyImagesContainer}>
                                    <Ionicons name="images-outline" size={48} color="#ccc" />
                                    <Text style={styles.emptyImagesText}>Chưa có ảnh đã lưu</Text>
                                </View>
                            }
                        />
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    scrollView: { flex: 1 },
    form: { padding: 20 },
    label: {
        fontSize: 16,
        marginBottom: 8,
        color: '#333',
        fontWeight: '600'
    },
    input: {
        height: 50,
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 8,
        marginBottom: 20,
        paddingHorizontal: 15,
        backgroundColor: '#fff',
        fontSize: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
        paddingTop: 15,
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 20,
    },
    categoryOption: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        marginRight: 10,
        marginBottom: 10,
        borderRadius: 20,
        backgroundColor: '#f5f5f5',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    categoryOptionSelected: {
        backgroundColor: '#007bff',
        borderColor: '#007bff',
    },
    categoryText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    categoryTextSelected: {
        color: '#fff',
        fontWeight: '600',
    },
    imagePickerButton: {
        width: '100%',
        height: 200,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#ddd',
        borderStyle: 'dashed',
        marginBottom: 20,
        position: 'relative',
        overflow: 'hidden',
    },
    selectedImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imagePlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    imagePlaceholderText: {
        marginTop: 10,
        fontSize: 14,
        color: '#999',
    },
    imageEditBadge: {
        position: 'absolute',
        bottom: 10,
        right: 10,
        backgroundColor: '#007bff',
        borderRadius: 20,
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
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
    savedImageItem: {
        width: '30%',
        margin: '1.5%',
        aspectRatio: 1,
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: '#ddd',
    },
    savedImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    emptyImagesContainer: {
        padding: 40,
        alignItems: 'center',
    },
    emptyImagesText: {
        marginTop: 10,
        fontSize: 16,
        color: '#999',
    },
});

export default AddEditProductScreen;