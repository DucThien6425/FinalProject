import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { getUserByCredentials, initDatabase } from '../../database/database';
import { BottomTabParamList } from './AppTabs';
import { useUser } from './UserContext';

const LoginScreen = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<BottomTabNavigationProp<BottomTabParamList>>();
  const { setCurrentUser } = useUser();

  const handleLogin = async () => {
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    try {
      setLoading(true);
      await initDatabase();
      const user = await getUserByCredentials(trimmedUsername, trimmedPassword);
      if (user) {
        await setCurrentUser(user);
        Alert.alert(
          'Đăng nhập thành công',
          `Xin chào ${user.username}!${
            user.role === 'admin' ? '\nChuyển đến trang quản trị...' : ''
          }`,
        );
        if (user.role === 'admin') {
          navigation.navigate('AdminHome');
        } else {
          navigation.navigate('UserHome', { screen: 'Home' });
        }
      } else {
        Alert.alert('Thất bại', 'Tên đăng nhập hoặc mật khẩu không đúng.');
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Lỗi', 'Không thể đăng nhập. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header với logo */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Ionicons name="shield" size={40} color="#FFFFFF" />
          </View>
          <Text style={styles.appTitle}>Saber Shop</Text>
        </View>
        <Text style={styles.welcomeText}>Đăng nhập</Text>
        <Text style={styles.subtitle}>Chào mừng trở lại, hiệp sĩ!</Text>
      </View>

      {/* Form đăng nhập */}
      <View style={styles.formContainer}>
        {/* Tên đăng nhập */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Tên đăng nhập</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="person-outline" size={20} color="#8B0000" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nhập tên đăng nhập"
              placeholderTextColor="#999"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        </View>

        {/* Mật khẩu */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Mật khẩu</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#8B0000" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nhập mật khẩu"
              placeholderTextColor="#999"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity 
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons 
                name={showPassword ? "eye-off-outline" : "eye-outline"} 
                size={20} 
                color="#8B0000" 
              />
            </TouchableOpacity>
          </View>
        </View>


        {/* Button đăng nhập */}
        <TouchableOpacity 
          style={[styles.loginButton, loading && styles.loginButtonDisabled]} 
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <>
              <Ionicons name="sync" size={20} color="#FFFFFF" style={styles.buttonIcon} />
              <Text style={styles.loginButtonText}>Đang đăng nhập...</Text>
            </>
          ) : (
            <>
              <Ionicons name="log-in-outline" size={20} color="#FFFFFF" style={styles.buttonIcon} />
              <Text style={styles.loginButtonText}>Đăng nhập</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>hoặc</Text>
          <View style={styles.divider} />
        </View>

        {/* Đăng ký */}
        <View style={styles.signupContainer}>
          <Text style={styles.signupText}>Chưa có tài khoản?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.signupLink}>Đăng ký ngay</Text>
          </TouchableOpacity>
        </View>

        {/* Back to home */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.navigate('UserHome')}
        >
          <Ionicons name="arrow-back" size={18} color="#8B0000" />
          <Text style={styles.backButtonText}>Tiếp tục không đăng nhập</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F5F5F5',
    minHeight: '100%',
  },
  header: {
    backgroundColor: '#8B0000',
    paddingVertical: 40,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    alignItems: 'center',
    marginBottom: 24,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  welcomeText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFD700',
    fontWeight: '500',
  },
  formContainer: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  inputIcon: {
    marginHorizontal: 16,
  },
  input: {
    flex: 1,
    paddingVertical: 18,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: 'transparent',
  },
  eyeButton: {
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  loginButton: {
    backgroundColor: '#8B0000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    paddingVertical: 20,
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#8B0000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  loginButtonDisabled: {
    backgroundColor: '#9CA3AF',
    opacity: 0.8,
    elevation: 0,
    shadowOpacity: 0,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 18,
    marginRight: 8,
  },
  buttonIcon: {
    marginRight: 8,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 16,
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '500',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  signupText: {
    fontSize: 15,
    color: '#6B7280',
    marginRight: 8,
  },
  signupLink: {
    fontSize: 15,
    color: '#8B0000',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#8B0000',
    backgroundColor: '#FFFFFF',
  },
  backButtonText: {
    color: '#8B0000',
    fontWeight: '700',
    fontSize: 16,
    marginLeft: 8,
  },
});

export default LoginScreen;