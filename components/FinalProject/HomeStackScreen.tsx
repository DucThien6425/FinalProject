import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import CartScreen from './CartScreen';
import CheckoutScreen from './CheckoutScreen';
import DetailsScreen from './DetailsScreen';
import HomeScreen from './HomeScreen';
import OrderHistoryScreen from './OrderHistoryScreen';
import ProductsByCategoryScreen from './ProductsByCategoryScreen';
import ProfileScreen from './ProfileScreen';
import { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

const HomeStackScreen = () => {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Details" component={DetailsScreen} />
      <Stack.Screen name="ProductsByCategory" component={ProductsByCategoryScreen} /> 
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
};

export default HomeStackScreen;
