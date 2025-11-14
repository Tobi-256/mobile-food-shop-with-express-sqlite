import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthContext } from '../contexts/AuthContext';

import LoginScreen from '../screens/auth/LoginScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

import AdminNavigator from './AdminNavigator';
import UserNavigator from './UserNavigator';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    const { user } = useContext(AuthContext);

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {user ? (
                    // Nếu đã đăng nhập, kiểm tra vai trò
                    user.role === 'admin' ? (
                        <Stack.Screen name="Admin" component={AdminNavigator} />
                    ) : (
                        <Stack.Screen name="User" component={UserNavigator} />
                    )
                ) : (
                    // Nếu chưa đăng nhập, hiển thị màn hình xác thực
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="SignUp" component={SignUpScreen} options={{ headerShown: true, title: 'Đăng Ký' }} />
                        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ headerShown: true, title: 'Quên mật khẩu' }} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}