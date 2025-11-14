import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';

import HomeScreen from '../screens/user/HomeScreen';
import CartScreen from '../screens/user/CartScreen';
import OrderHistoryScreen from '../screens/user/OrderHistoryScreen';
import UserProfileScreen from '../screens/user/UserProfileScreen';
import ProductDetailScreen from '../screens/user/ProductDetailScreen';
import CheckoutScreen from '../screens/user/CheckoutScreen';
import ChangePasswordScreen from '../screens/user/ChangePasswordScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const HomeStack = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen 
                name="HomeMain" 
                component={HomeScreen} 
                options={{ headerShown: false }}
            />
            <Stack.Screen 
                name="ProductDetail" 
                component={ProductDetailScreen}
                options={{ 
                    title: 'Chi tiết sản phẩm',
                    headerBackTitle: 'Trở về'
                }}
            />
        </Stack.Navigator>
    );
};

const CartStack = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen 
                name="CartMain" 
                component={CartScreen} 
                options={{ headerShown: false }}
            />
            <Stack.Screen 
                name="Checkout" 
                component={CheckoutScreen}
                options={{ 
                    title: 'Thanh toán',
                    headerBackTitle: 'Giỏ hàng'
                }}
            />
        </Stack.Navigator>
    );
};

const ProfileStack = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen 
                name="ProfileMain" 
                component={UserProfileScreen} 
                options={{ headerShown: false }}
            />
            <Stack.Screen 
                name="ChangePassword" 
                component={ChangePasswordScreen}
                options={{ 
                    title: 'Đổi mật khẩu',
                    headerBackTitle: 'Trở về'
                }}
            />
        </Stack.Navigator>
    );
};

export default function UserNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    if (route.name === 'Home') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Cart') {
                        iconName = focused ? 'cart' : 'cart-outline';
                    } else if (route.name === 'Orders') {
                        iconName = focused ? 'receipt' : 'receipt-outline';
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#007bff',
                tabBarInactiveTintColor: 'gray',
                headerShown: false,
            })}
        >
            <Tab.Screen 
                name="Home" 
                component={HomeStack} 
                options={{ title: 'Trang chủ' }} 
            />
            <Tab.Screen 
                name="Cart" 
                component={CartStack} 
                options={{ title: 'Giỏ hàng' }} 
            />
            <Tab.Screen 
                name="Orders" 
                component={OrderHistoryScreen} 
                options={{ title: 'Đơn hàng' }} 
            />
            <Tab.Screen 
                name="Profile" 
                component={ProfileStack} 
                options={{ title: 'Tài khoản' }} 
            />
        </Tab.Navigator>
    );
}
