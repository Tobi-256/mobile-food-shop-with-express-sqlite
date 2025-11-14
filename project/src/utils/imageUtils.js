import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

// Thư mục lưu ảnh trong app
const IMAGE_DIR = `${FileSystem.documentDirectory}images/`;

// Tạo thư mục nếu chưa có
const ensureImageDir = async () => {
    const dirInfo = await FileSystem.getInfoAsync(IMAGE_DIR);
    if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(IMAGE_DIR, { intermediates: true });
    }
};

// Lấy danh sách ảnh đã lưu
export const getSavedImages = async () => {
    try {
        await ensureImageDir();
        const files = await FileSystem.readDirectoryAsync(IMAGE_DIR);
        return files.map(file => `${IMAGE_DIR}${file}`);
    } catch (error) {
        console.error('Error getting saved images:', error);
        return [];
    }
};

// Chọn ảnh từ thư viện hoặc chụp ảnh
export const pickImage = async (options = {}) => {
    try {
        // Yêu cầu quyền truy cập
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            alert('Cần quyền truy cập thư viện ảnh!');
            return null;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: options.aspect || [1, 1],
            quality: options.quality || 0.8,
            ...options,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            return result.assets[0].uri;
        }
        return null;
    } catch (error) {
        console.error('Error picking image:', error);
        return null;
    }
};

// Chụp ảnh
export const takePhoto = async (options = {}) => {
    try {
        // Yêu cầu quyền camera
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            alert('Cần quyền truy cập camera!');
            return null;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: options.aspect || [1, 1],
            quality: options.quality || 0.8,
            ...options,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            return result.assets[0].uri;
        }
        return null;
    } catch (error) {
        console.error('Error taking photo:', error);
        return null;
    }
};

// Lưu ảnh vào thư mục app
export const saveImage = async (imageUri, filename) => {
    try {
        await ensureImageDir();
        const fileUri = `${IMAGE_DIR}${filename}`;
        await FileSystem.copyAsync({
            from: imageUri,
            to: fileUri,
        });
        return fileUri;
    } catch (error) {
        console.error('Error saving image:', error);
        return null;
    }
};

// Xóa ảnh đã lưu
export const deleteImage = async (filename) => {
    try {
        const fileUri = `${IMAGE_DIR}${filename}`;
        const fileInfo = await FileSystem.getInfoAsync(fileUri);
        if (fileInfo.exists) {
            await FileSystem.deleteAsync(fileUri);
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error deleting image:', error);
        return false;
    }
};

// Tạo tên file duy nhất
export const generateImageFilename = (prefix = 'img') => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(7);
    return `${prefix}_${timestamp}_${random}.jpg`;
};

