import React, { useState, useContext } from 'react';
import { View, Text, TextInput, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getUser } from '../../utils/database';
import { AuthContext } from '../../contexts/AuthContext';
import { defaultAdmin } from '../../data/sampleData';
import CustomButton from '../../components/CustomButton';

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useContext(AuthContext);

    const handleLogin = () => {
        if (!email || !password) {
            Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin.');
            return;
        }
        try {
            const user = getUser(email, password);
            if (user) {
                console.log('Đăng nhập thành công với vai trò:', user.role);
                login(user); // Cập nhật Context
            } else {
                Alert.alert('Thất bại', 'Email hoặc mật khẩu không đúng.');
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Food Shop</Text>
                <Text style={styles.subtitle}>Đăng nhập để tiếp tục</Text>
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
                <CustomButton title="Đăng nhập" onPress={handleLogin} />
                <CustomButton 
                    title="Quên mật khẩu?" 
                    onPress={() => navigation.navigate('ForgotPassword')} 
                    style={styles.forgotButton}
                    textStyle={styles.forgotButtonText}
                />
                <View style={styles.signUpContainer}>
                    <Text style={styles.signUpText}>Chưa có tài khoản? </Text>
                    <CustomButton 
                        title="Đăng ký" 
                        onPress={() => navigation.navigate('SignUp')} 
                        style={styles.signUpButton}
                        textStyle={styles.signUpButtonText}
                    />
                </View>
                <Text style={styles.adminHint}>Admin: {defaultAdmin.email} / {defaultAdmin.password}</Text>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    content: { flex: 1, padding: 20, justifyContent: 'center' },
    title: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 10, color: '#007bff' },
    subtitle: { fontSize: 16, textAlign: 'center', marginBottom: 30, color: '#666' },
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
    signUpContainer: { 
        flexDirection: 'row', 
        justifyContent: 'center', 
        alignItems: 'center', 
        marginTop: 20 
    },
    signUpText: { fontSize: 16, color: '#666' },
    signUpButton: { 
        backgroundColor: 'transparent', 
        padding: 0,
        margin: 0,
        elevation: 0
    },
    signUpButtonText: { 
        color: '#007bff', 
        fontSize: 16,
        fontWeight: '600'
    },
    forgotButton: {
        backgroundColor: 'transparent',
        marginTop: 10,
        padding: 0,
        margin: 0,
        elevation: 0
    },
    forgotButtonText: {
        color: '#007bff',
        fontSize: 14,
        fontWeight: '500'
    },
    adminHint: { 
        textAlign: 'center', 
        marginTop: 30, 
        fontSize: 12, 
        color: '#999', 
        fontStyle: 'italic' 
    },
});

export default LoginScreen;

