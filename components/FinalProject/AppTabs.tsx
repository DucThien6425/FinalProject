import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigatorScreenParams } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import AdminStackScreen from './AdminStackScreen';
import HomeStackScreen from './HomeStackScreen';
import LoginScreen from './LoginScreen';
import SignupScreen from './SignupScreen';
import { AdminStackParamList, HomeStackParamList } from './types';
import { useUser } from './UserContext';

export type BottomTabParamList = {
  UserHome: NavigatorScreenParams<HomeStackParamList> | undefined;
  AdminHome: NavigatorScreenParams<AdminStackParamList> | undefined;
  Signup: undefined;
  Login: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

const AppTabs = () => {
  const { currentUser } = useUser();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#8B0000',
        tabBarInactiveTintColor: '#888',
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F0F0F0',
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      }}
    >
      {/* Tab Home luôn hiển thị */}
      <Tab.Screen
        name="UserHome"
        component={HomeStackScreen}
        options={{
          title: 'Trang chủ',
          tabBarIcon: ({ focused, color, size }) => (
            <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
              <Ionicons 
                name={focused ? "home" : "home-outline"} 
                size={size} 
                color={focused ? '#FFFFFF' : color} 
              />
            </View>
          ),
        }}
      />

      {/* Tab Admin chỉ hiển thị với admin */}
      {currentUser?.role === 'admin' && (
        <Tab.Screen
          name="AdminHome"
          component={AdminStackScreen}
          options={{
            title: 'Quản trị',
            tabBarIcon: ({ focused, color, size }) => (
              <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
                <Ionicons 
                  name={focused ? "shield" : "shield-outline"} 
                  size={size} 
                  color={focused ? '#FFFFFF' : color} 
                />
              </View>
            ),
          }}
        />
      )}

      {/* Tab Signup và Login luôn hiển thị */}
      <Tab.Screen
        name="Signup"
        component={SignupScreen}
        options={{
          title: 'Đăng ký',
          tabBarIcon: ({ focused, color, size }) => (
            <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
              <Ionicons 
                name={focused ? "person-add" : "person-add-outline"} 
                size={size} 
                color={focused ? '#FFFFFF' : color} 
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Login"
        component={LoginScreen}
        options={{
          title: 'Đăng nhập',
          tabBarIcon: ({ focused, color, size }) => (
            <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
              <Ionicons 
                name={focused ? "log-in" : "log-in-outline"} 
                size={size} 
                color={focused ? '#FFFFFF' : color} 
              />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  iconContainerActive: {
    backgroundColor: '#8B0000',
    shadowColor: '#8B0000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
});

export default AppTabs;