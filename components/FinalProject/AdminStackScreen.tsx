import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import AdminDashboard from './AdminDashboard';
import CategoryManagementScreen from './CategoryManagementScreen';
import OrderManagementScreen from './OrderManagementScreen';
import ProductManagementScreen from './ProductManagementScreen';
import { AdminStackParamList } from './types';
import UserManagementScreen from './UserManagementScreen';

const Stack = createNativeStackNavigator<AdminStackParamList>();

const AdminStackScreen = () => {
  return (
    <Stack.Navigator
      initialRouteName="AdminDashboard"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
      <Stack.Screen name="UserManagement" component={UserManagementScreen} />
      <Stack.Screen name="CategoryManagement" component={CategoryManagementScreen} />
      <Stack.Screen name="ProductManagement" component={ProductManagementScreen} />
      <Stack.Screen name="OrderManagement" component={OrderManagementScreen} />
    </Stack.Navigator>
  );
};

export default AdminStackScreen;

