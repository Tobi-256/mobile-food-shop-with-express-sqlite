import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';

import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import ManageProductsScreen from '../screens/admin/ManageProductsScreen';
import AddEditProductScreen from '../screens/admin/AddEditProductScreen';
import ManageCategoriesScreen from '../screens/admin/ManageCategoriesScreen';
import AdminOrdersScreen from '../screens/admin/AdminOrdersScreen';
import AdminProfileScreen from '../screens/admin/AdminProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const ProductsStack = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen 
                name="ManageProductsMain" 
                component={ManageProductsScreen} 
                options={{ headerShown: false }}
            />
            <Stack.Screen 
                name="AddEditProduct" 
                component={AddEditProductScreen}
                options={({ route }) => ({
                    title: route.params?.product ? 'Sửa sản phẩm' : 'Thêm sản phẩm',
                    headerBackTitle: 'Trở về'
                })}
            />
            <Stack.Screen 
                name="ManageCategories" 
                component={ManageCategoriesScreen}
                options={{ 
                    title: 'Quản lý danh mục',
                    headerBackTitle: 'Trở về'
                }}
            />
        </Stack.Navigator>
    );
};

export default function AdminNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    if (route.name === 'Dashboard') {
                        iconName = focused ? 'stats-chart' : 'stats-chart-outline';
                    } else if (route.name === 'ManageProducts') {
                        iconName = focused ? 'fast-food' : 'fast-food-outline';
                    } else if (route.name === 'Orders') {
                        iconName = focused ? 'receipt' : 'receipt-outline';
                    } else if (route.name === 'AdminProfile') {
                        iconName = focused ? 'person-circle' : 'person-circle-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#007bff',
                tabBarInactiveTintColor: 'gray',
                headerShown: false,
            })}
        >
            <Tab.Screen 
                name="Dashboard" 
                component={AdminDashboardScreen} 
                options={{ title: 'Dashboard' }} 
            />
            <Tab.Screen 
                name="ManageProducts" 
                component={ProductsStack} 
                options={{ title: 'Sản phẩm' }} 
            />
            <Tab.Screen 
                name="Orders" 
                component={AdminOrdersScreen} 
                options={{ title: 'Đơn hàng' }} 
            />
            <Tab.Screen 
                name="AdminProfile" 
                component={AdminProfileScreen} 
                options={{ title: 'Tài khoản' }} 
            />
        </Tab.Navigator>
    );
}
