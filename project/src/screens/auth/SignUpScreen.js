import React, { useState } from 'react';
import { View, Text, TextInput, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addUser } from '../../utils/database';
import CustomButton from '../../components/CustomButton';

const SignUpScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleSignUp = () => {
        if (!email || !password || !confirmPassword) {
            Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin.');
            return;
        }
        if (password.length < 6) {
            Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 6 ký tự.');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Lỗi', 'Mật khẩu không khớp.');
            return;
        }
        if (!email.includes('@')) {
            Alert.alert('Lỗi', 'Email không hợp lệ.');
            return;
        }
        try {
            addUser(email, password);
            Alert.alert('Thành công', 'Đăng ký tài khoản thành công!', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            console.error('Lỗi khi đăng ký:', error);
            if (error.message && error.message.includes('UNIQUE constraint')) {
                Alert.alert('Lỗi', 'Email này đã được sử dụng.');
            } else {
                Alert.alert('Lỗi', 'Đã có lỗi xảy ra khi đăng ký.');
            }
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Tạo tài khoản</Text>
                <TextInput 
                    style={styles.input} 
                    placeholder="Email" 
                    value={email} 
                    onChangeText={setEmail} 
                    keyboardType="email-address" 
                    autoCapitalize="none"
                    placeholderTextColor="#999"
                />
                <TextInput 
                    style={styles.input} 
                    placeholder="Mật khẩu" 
                    value={password} 
                    onChangeText={setPassword} 
                    secureTextEntry
                    placeholderTextColor="#999"
                />
                <TextInput 
                    style={styles.input} 
                    placeholder="Xác nhận mật khẩu" 
                    value={confirmPassword} 
                    onChangeText={setConfirmPassword} 
                    secureTextEntry
                    placeholderTextColor="#999"
                />
                <CustomButton title="Đăng ký" onPress={handleSignUp} />
                <View style={styles.signInContainer}>
                    <Text style={styles.signInText}>Đã có tài khoản? </Text>
                    <CustomButton 
                        title="Đăng nhập" 
                        onPress={() => navigation.goBack()} 
                        style={styles.signInButton}
                        textStyle={styles.signInButtonText}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    content: { flex: 1, padding: 20, justifyContent: 'center' },
    title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 30, color: '#333' },
    input: { 
        height: 50, 
        borderColor: '#ddd', 
        borderWidth: 1, 
        borderRadius: 8, 
        marginBottom: 15, 
        paddingHorizontal: 15,
        backgroundColor: '#fff',
        fontSize: 16
    },
    signInContainer: { 
        flexDirection: 'row', 
        justifyContent: 'center', 
        alignItems: 'center', 
        marginTop: 20 
    },
    signInText: { fontSize: 16, color: '#666' },
    signInButton: { 
        backgroundColor: 'transparent', 
        padding: 0,
        margin: 0,
        elevation: 0
    },
    signInButtonText: { 
        color: '#007bff', 
        fontSize: 16,
        fontWeight: '600'
    },
});

export default SignUpScreen;

