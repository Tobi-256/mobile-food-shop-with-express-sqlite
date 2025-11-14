import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, Alert, ScrollView, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeContext } from '../../contexts/ThemeContext';
import { AuthContext } from '../../contexts/AuthContext';
import { getUserById, updateUserProfile, updatePassword } from '../../utils/database';
import { pickImage, takePhoto, saveImage, generateImageFilename } from '../../utils/imageUtils';
import CustomButton from '../../components/CustomButton';
import Ionicons from '@expo/vector-icons/Ionicons';

const UserProfileScreen = ({ navigation }) => {
    const { isDarkMode, toggleTheme, colors } = useContext(ThemeContext);
    const { user, logout, login } = useContext(AuthContext);
    const [userData, setUserData] = useState(null);
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');
    const [avatar, setAvatar] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (user) {
            loadUserData();
        }
    }, [user]);

    const loadUserData = () => {
        if (!user) return;
        try {
            const data = getUserById(user.id);
            if (data) {
                setUserData(data);
                setAddress(data.address || '');
                setPhone(data.phone || '');
                setAvatar(data.avatar || null);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    };

    const handlePickAvatar = async () => {
        Alert.alert(
            'Chọn ảnh đại diện',
            'Bạn muốn chọn ảnh từ đâu?',
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Thư viện ảnh',
                    onPress: async () => {
                        const imageUri = await pickImage({ aspect: [1, 1] });
                        if (imageUri) {
                            const filename = generateImageFilename('avatar');
                            const savedUri = await saveImage(imageUri, filename);
                            if (savedUri) {
                                setAvatar(savedUri);
                            }
                        }
                    }
                },
                {
                    text: 'Chụp ảnh',
                    onPress: async () => {
                        const imageUri = await takePhoto({ aspect: [1, 1] });
                        if (imageUri) {
                            const filename = generateImageFilename('avatar');
                            const savedUri = await saveImage(imageUri, filename);
                            if (savedUri) {
                                setAvatar(savedUri);
                            }
                        }
                    }
                }
            ]
        );
    };

    const handleSaveProfile = async () => {
        if (!user) return;
        try {
            updateUserProfile(user.id, address, phone, avatar);
            const updatedUser = getUserById(user.id);
            if (updatedUser) {
                login(updatedUser); // Cập nhật context
            }
            Alert.alert('Thành công', 'Đã cập nhật thông tin cá nhân!');
            setIsEditing(false);
            loadUserData();
        } catch (error) {
            console.error('Error updating profile:', error);
            Alert.alert('Lỗi', 'Đã có lỗi xảy ra khi cập nhật thông tin.');
        }
    };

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

    if (!user) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Vui lòng đăng nhập</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.avatarContainer} onPress={handlePickAvatar}>
                        {avatar ? (
                            <Image source={{ uri: avatar }} style={styles.avatar} />
                        ) : (
                            <Ionicons name="person-circle" size={80} color="#007bff" />
                        )}
                        <View style={styles.avatarEditBadge}>
                            <Ionicons name="camera" size={20} color="#fff" />
                        </View>
                    </TouchableOpacity>
                    <Text style={[styles.email, { color: colors.text }]}>{user.email}</Text>
                    <Text style={[styles.role, { color: colors.text }]}>Khách hàng</Text>
                </View>

                <View style={[styles.section, { backgroundColor: colors.card }]}>
                    <View style={styles.sectionHeader}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Thông tin cá nhân</Text>
                        {!isEditing ? (
                            <TouchableOpacity onPress={() => setIsEditing(true)}>
                                <Ionicons name="create-outline" size={24} color="#007bff" />
                            </TouchableOpacity>
                        ) : (
                            <View style={styles.editActions}>
                                <TouchableOpacity onPress={() => {
                                    setIsEditing(false);
                                    loadUserData();
                                }} style={styles.cancelButton}>
                                    <Text style={styles.cancelText}>Hủy</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleSaveProfile} style={styles.saveButton}>
                                    <Text style={styles.saveText}>Lưu</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                    
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: colors.text }]}>Địa chỉ</Text>
                        {isEditing ? (
                            <View style={styles.inputWrapper}>
                                <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.textInput, { color: colors.text }]}
                                    value={address}
                                    onChangeText={setAddress}
                                    placeholder="Nhập địa chỉ"
                                    placeholderTextColor="#999"
                                    multiline
                                />
                            </View>
                        ) : (
                            <View style={styles.inputContainer}>
                                <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
                                <Text style={[styles.input, { color: colors.text }]}>
                                    {address || 'Chưa cập nhật'}
                                </Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: colors.text }]}>Số điện thoại</Text>
                        {isEditing ? (
                            <View style={styles.inputWrapper}>
                                <Ionicons name="call-outline" size={20} color="#666" style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.textInput, { color: colors.text }]}
                                    value={phone}
                                    onChangeText={setPhone}
                                    placeholder="Nhập số điện thoại"
                                    placeholderTextColor="#999"
                                    keyboardType="phone-pad"
                                />
                            </View>
                        ) : (
                            <View style={styles.inputContainer}>
                                <Ionicons name="call-outline" size={20} color="#666" style={styles.inputIcon} />
                                <Text style={[styles.input, { color: colors.text }]}>
                                    {phone || 'Chưa cập nhật'}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                <View style={[styles.section, { backgroundColor: colors.card }]}>
                    <View style={styles.settingRow}>
                        <View style={styles.settingInfo}>
                            <Ionicons name="moon-outline" size={24} color={colors.text} />
                            <Text style={[styles.settingLabel, { color: colors.text }]}>Chế độ tối</Text>
                        </View>
                        <Switch
                            trackColor={{ false: "#767577", true: "#81b0ff" }}
                            thumbColor={isDarkMode ? "#f5dd4b" : "#f4f3f4"}
                            onValueChange={toggleTheme}
                            value={isDarkMode}
                        />
                    </View>
                </View>

                <View style={[styles.section, { backgroundColor: colors.card }]}>
                    <TouchableOpacity
                        style={styles.menuItem}
                        onPress={() => navigation.navigate('ChangePassword')}
                    >
                        <Ionicons name="lock-closed-outline" size={24} color="#007bff" />
                        <Text style={[styles.menuText, { color: colors.text }]}>Đổi mật khẩu</Text>
                        <Ionicons name="chevron-forward" size={24} color="#999" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.menuItem}
                        onPress={() => navigation.navigate('Orders', { screen: 'OrdersMain' })}
                    >
                        <Ionicons name="receipt-outline" size={24} color="#007bff" />
                        <Text style={[styles.menuText, { color: colors.text }]}>Lịch sử đơn hàng</Text>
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
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    avatarContainer: {
        marginBottom: 10,
        position: 'relative',
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
    },
    avatarEditBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#007bff',
        borderRadius: 15,
        width: 30,
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    email: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 5,
    },
    role: {
        fontSize: 14,
        color: '#666',
    },
    section: {
        marginHorizontal: 15,
        marginVertical: 10,
        padding: 12,
        borderRadius: 10,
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
        marginBottom: 10,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
    },
    editActions: {
        flexDirection: 'row',
        gap: 8,
    },
    cancelButton: {
        paddingHorizontal: 15,
        paddingVertical: 5,
    },
    cancelText: {
        color: '#dc3545',
        fontSize: 16,
    },
    saveButton: {
        paddingHorizontal: 15,
        paddingVertical: 5,
        backgroundColor: '#007bff',
        borderRadius: 5,
    },
    saveText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    inputGroup: {
        marginBottom: 12,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 6,
        color: '#666',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontSize: 16,
    },
    textInput: {
        flex: 1,
        fontSize: 16,
        padding: 0,
    },
    hint: {
        fontSize: 12,
        color: '#666',
        fontStyle: 'italic',
        marginTop: 10,
        textAlign: 'center',
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    settingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    settingLabel: {
        fontSize: 16,
        marginLeft: 12,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    menuText: {
        fontSize: 16,
        flex: 1,
        marginLeft: 12,
    },
    logoutContainer: {
        padding: 12,
        marginBottom: 12,
    },
    logoutButton: {
        backgroundColor: '#dc3545',
    },
    logoutButtonText: {
        color: '#fff',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
    },
});

export default UserProfileScreen;
