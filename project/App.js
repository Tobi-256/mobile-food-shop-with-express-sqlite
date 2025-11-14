import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View, StatusBar } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import { initDB, addDefaultAdmin } from './src/utils/database';
import { AuthProvider } from './src/contexts/AuthContext';
import { ThemeProvider } from './src/contexts/ThemeContext';

export default function App() {
  const [dbInitialized, setDbInitialized] = useState(false);

  useEffect(() => {
    try {
      // initDB() đã được gọi tự động khi module được import
      addDefaultAdmin();
      setDbInitialized(true);
      console.log("Database initialized successfully!");
    } catch (err) {
      console.log("Database initialization failed:", err);
      setDbInitialized(true);
    }
  }, []);

  if (!dbInitialized) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <AuthProvider>
      <ThemeProvider>
        {/* StatusBar giúp thanh trạng thái (cột sóng, pin) đổi màu theo theme */}
        <StatusBar barStyle="light-content" />
        <AppNavigator />
      </ThemeProvider>
    </AuthProvider>
  );
}