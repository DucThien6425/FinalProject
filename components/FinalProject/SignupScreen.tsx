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
    Image,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { addUser, initDatabase } from '../../database/database';
import { BottomTabParamList } from './AppTabs';

const SignupScreen = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigation = useNavigation<BottomTabNavigationProp<BottomTabParamList>>();

  const handleSignup = async () => {
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();
    const trimmedConfirmPassword = confirmPassword.trim();

    if (!trimmedUsername || !trimmedPassword || !trimmedConfirmPassword) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ thông tin đăng ký.');
      return;
    }

    if (trimmedPassword !== trimmedConfirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu và xác nhận mật khẩu không khớp.');
      return;
    }

    if (trimmedPassword.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    try {
      await initDatabase();
      const success = await addUser(trimmedUsername, trimmedPassword, 'user');
      if (success) {
        Alert.alert('Thành công', 'Đăng ký tài khoản thành công!', [
          {
            text: 'Đăng nhập ngay',
            onPress: () => navigation.navigate('Login'),
          }
        ]);
        setUsername('');
        setPassword('');
        setConfirmPassword('');
      } else {
        Alert.alert('Lỗi', 'Tên đăng nhập đã tồn tại.');
      }
    } catch (error) {
      console.error('Signup error:', error);
      Alert.alert('Lỗi', 'Không thể đăng ký. Vui lòng thử lại sau.');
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
        <Text style={styles.welcomeText}>Tạo tài khoản mới</Text>
        <Text style={styles.subtitle}>Tham gia cùng hiệp sĩ của chúng tôi</Text>
      </View>

      {/* Form đăng ký */}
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
          <Text style={styles.inputHelper}>Tên đăng nhập phải là duy nhất</Text>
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
          <Text style={styles.inputHelper}>Ít nhất 6 ký tự</Text>
        </View>

        {/* Xác nhận mật khẩu */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Xác nhận mật khẩu</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#8B0000" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nhập lại mật khẩu"
              placeholderTextColor="#999"
              secureTextEntry={!showConfirmPassword}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity 
              style={styles.eyeButton}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Ionicons 
                name={showConfirmPassword ? "eye-off-outline" : "eye-outline"} 
                size={20} 
                color="#8B0000" 
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.inputHelper}>Nhập lại mật khẩu để xác nhận</Text>
        </View>

        {/* Terms and Conditions */}
        <View style={styles.termsContainer}>
          <View style={styles.checkbox}>
            <Ionicons name="checkbox" size={20} color="#8B0000" />
          </View>
          <Text style={styles.termsText}>
            Tôi đồng ý với <Text style={styles.termsLink}>Điều khoản dịch vụ</Text> và <Text style={styles.termsLink}>Chính sách bảo mật</Text> của Saber Shop
          </Text>
        </View>

        {/* Button đăng ký */}
        <TouchableOpacity style={styles.signupButton} onPress={handleSignup}>
          <Text style={styles.signupButtonText}>Đăng ký tài khoản</Text>
          <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>hoặc</Text>
          <View style={styles.divider} />
        </View>

        {/* Đăng nhập */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Đã có tài khoản?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Đăng nhập ngay</Text>
          </TouchableOpacity>
        </View>

        {/* Back to home */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.navigate('UserHome')}
        >
          <Ionicons name="arrow-back" size={18} color="#8B0000" />
          <Text style={styles.backButtonText}>Quay về trang chủ</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2024 Saber Shop. All rights reserved.</Text>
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
  inputHelper: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 6,
    marginLeft: 4,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  checkbox: {
    marginRight: 12,
    marginTop: 2,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  termsLink: {
    color: '#8B0000',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  signupButton: {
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
  signupButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 18,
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
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  loginText: {
    fontSize: 15,
    color: '#6B7280',
    marginRight: 8,
  },
  loginLink: {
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
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});

export default SignupScreen;