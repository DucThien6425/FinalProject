import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { useRoute, RouteProp } from '@react-navigation/native';
import React from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BottomTabParamList } from './AppTabs';
import { useUser } from './UserContext';

const Header = () => {
  const navigation =
    useNavigation<BottomTabNavigationProp<BottomTabParamList>>();
  const route = useRoute<RouteProp<BottomTabParamList>>();
  const { currentUser, logout } = useUser();
  const showActions = currentUser && route.name === 'Home';

  const handleLogout = async () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Đăng xuất',
          onPress: async () => {
            await logout();
            navigation.navigate('Login');
          },
          style: 'destructive',
        },
      ]
    );
  };

  return (
    <View style={styles.wrapper}>
      {/* Header chính */}
      <View style={styles.container}>
        <View style={styles.userInfo}>
          <View style={styles.avatarContainer}>
            {currentUser ? (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {currentUser.username.charAt(0).toUpperCase()}
                </Text>
              </View>
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person-outline" size={20} color="#8B0000" />
              </View>
            )}
            <View style={styles.userTextContainer}>
              <Text style={styles.title}>
                {currentUser ? `Hi, ${currentUser.username}` : 'Xin chào!'}
              </Text>
              <Text style={styles.subtitle}>
                {currentUser
                  ? `Vai trò: ${currentUser.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}`
                  : 'Đăng nhập để mua sắm'}
              </Text>
            </View>
          </View>
          
          <View style={styles.actionButtons}>
            {currentUser ? (
              <TouchableOpacity 
                style={styles.iconButton}
                onPress={handleLogout}
              >
                <Ionicons name="log-out-outline" size={22} color="#DC2626" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.loginButton}
                onPress={() => navigation.navigate('Login')}
              >
                <Text style={styles.loginButtonText}>Đăng nhập</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Quick actions chỉ hiển thị khi đã đăng nhập và ở Home */}
      {showActions && (
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('UserHome', { screen: 'Cart' })}
          >
            <View style={styles.quickActionIcon}>
              <Ionicons name="cart" size={18} color="#8B0000" />
            </View>
            <Text style={styles.quickActionText}>Giỏ hàng</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() =>
              navigation.navigate('UserHome', { screen: 'OrderHistory' })
            }
          >
            <View style={styles.quickActionIcon}>
              <Ionicons name="receipt-outline" size={18} color="#8B0000" />
            </View>
            <Text style={styles.quickActionText}>Đơn hàng</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('UserHome', { screen: 'Profile' })}
          >
            <View style={styles.quickActionIcon}>
              <Ionicons name="person" size={18} color="#8B0000" />
            </View>
            <Text style={styles.quickActionText}>Hồ sơ</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  userInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#8B0000',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#8B0000',
  },
  userTextContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  loginButton: {
    backgroundColor: '#8B0000',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#8B0000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  quickAction: {
    alignItems: 'center',
    flex: 1,
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  quickActionText: {
    fontSize: 12,
    color: '#8B0000',
    fontWeight: '600',
  },
});

export default Header;