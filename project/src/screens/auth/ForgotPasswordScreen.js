import React, { useState } from 'react';
import { View, Text, TextInput, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getUserByEmail, updatePassword } from '../../utils/database';
import CustomButton from '../../components/CustomButton';
import Ionicons from '@expo/vector-icons/Ionicons';

const ForgotPasswordScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [step, setStep] = useState(1); // 1: nhập email, 2: nhập mật khẩu mới

    const handleVerifyEmail = () => {
        if (!email || !email.includes('@')) {
            Alert.alert('Lỗi', 'Vui lòng nhập email hợp lệ.');
            return;
        }

        try {
            const user = getUserByEmail(email);
            if (user) {
                setStep(2);
            } else {
                Alert.alert('Lỗi', 'Email không tồn tại trong hệ thống.');
            }
        } catch (error) {
            console.error('Error verifying email:', error);
            Alert.alert('Lỗi', 'Đã có lỗi xảy ra.');
        }
    };

    const handleResetPassword = () => {
        if (!newPassword || !confirmPassword) {
            Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin.');
            return;
        }
        if (newPassword.length < 6) {
            Alert.alert('Lỗi', 'Mật khẩu mới phải có ít nhất 6 ký tự.');
            return;
        }
        if (newPassword !== confirmPassword) {
            Alert.alert('Lỗi', 'Mật khẩu mới không khớp.');
            return;
        }

        try {
            const user = getUserByEmail(email);
            if (user) {
                updatePassword(user.id, newPassword);
                Alert.alert('Thành công', 'Đã đặt lại mật khẩu thành công!', [
                    { text: 'OK', onPress: () => navigation.goBack() }
                ]);
            } else {
                Alert.alert('Lỗi', 'Email không tồn tại trong hệ thống.');
            }
        } catch (error) {
            console.error('Error resetting password:', error);
            Alert.alert('Lỗi', 'Đã có lỗi xảy ra khi đặt lại mật khẩu.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Ionicons name="lock-closed-outline" size={64} color="#007bff" style={styles.icon} />
                <Text style={styles.title}>Quên mật khẩu</Text>
                <Text style={styles.subtitle}>
                    {step === 1 
                        ? 'Nhập email của bạn để đặt lại mật khẩu'
                        : 'Nhập mật khẩu mới'}
                </Text>

                {step === 1 ? (
                    <>
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            placeholderTextColor="#999"
                        />
                        <CustomButton title="Xác nhận" onPress={handleVerifyEmail} />
                    </>
                ) : (
                    <>
                        <TextInput
                            style={styles.input}
                            placeholder="Mật khẩu mới"
                            value={newPassword}
                            onChangeText={setNewPassword}
                            secureTextEntry
                            placeholderTextColor="#999"
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Xác nhận mật khẩu mới"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            placeholderTextColor="#999"
                        />
                        <CustomButton title="Đặt lại mật khẩu" onPress={handleResetPassword} />
                        <CustomButton
                            title="Quay lại"
                            onPress={() => setStep(1)}
                            style={styles.backButton}
                            textStyle={styles.backButtonText}
                        />
                    </>
                )}

                <CustomButton
                    title="Đăng nhập"
                    onPress={() => navigation.goBack()}
                    style={styles.loginButton}
                    textStyle={styles.loginButtonText}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    content: { flex: 1, padding: 20, justifyContent: 'center' },
    icon: { alignSelf: 'center', marginBottom: 20 },
    title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 10, color: '#333' },
    subtitle: { fontSize: 16, textAlign: 'center', marginBottom: 30, color: '#666' },
    input: {
        height: 50,
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 8,
        marginBottom: 15,
        paddingHorizontal: 15,
        backgroundColor: '#fff',
        fontSize: 16,
    },
    backButton: {
        backgroundColor: 'transparent',
        marginTop: 10,
    },
    backButtonText: {
        color: '#007bff',
    },
    loginButton: {
        backgroundColor: 'transparent',
        marginTop: 20,
    },
    loginButtonText: {
        color: '#007bff',
        fontSize: 16,
    },
});

export default ForgotPasswordScreen;

