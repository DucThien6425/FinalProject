import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { getUserProfile, upsertUserProfile } from '../../database/database';
import { useUser } from './UserContext';

const ProfileScreen = () => {
  const { currentUser } = useUser();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      if (!currentUser) {
        setFullName('');
        setEmail('');
        setPhone('');
        setAddress('');
        return;
      }
      const profile = await getUserProfile(currentUser.id);
      setFullName(profile?.fullName || '');
      setEmail(profile?.email || '');
      setPhone(profile?.phone || '');
      setAddress(profile?.address || '');
    };
    loadProfile();
  }, [currentUser]);

  const handleSave = async () => {
    if (!currentUser) {
      Alert.alert('Thông báo', 'Vui lòng đăng nhập.');
      return;
    }
    try {
      setSaving(true);
      await upsertUserProfile({
        userId: currentUser.id,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      Alert.alert('Thành công', 'Đã cập nhật thông tin tài khoản.');
    } catch (error) {
      console.error('Save profile error:', error);
      Alert.alert('Lỗi', 'Không thể lưu thông tin.');
    } finally {
      setSaving(false);
    }
  };

  if (!currentUser) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="person-circle-outline" size={80} color="#8B0000" />
        <Text style={styles.loginTitle}>Vui lòng đăng nhập</Text>
        <Text style={styles.loginSubtitle}>
          Đăng nhập để xem và cập nhật thông tin cá nhân
        </Text>
      </View>
    );
  }

  return (
    <ScrollView 
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header với thông tin người dùng */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {currentUser.username.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{currentUser.username}</Text>
            <Text style={styles.userRole}>
              {currentUser.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}
            </Text>
          </View>
        </View>
        <Text style={styles.title}>Hồ sơ cá nhân</Text>
      </View>

      {/* Form cập nhật thông tin */}
      <View style={styles.formCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="person-outline" size={22} color="#8B0000" />
          <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>
        </View>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Họ và tên</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="person" size={18} color="#8B0000" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nhập họ và tên đầy đủ"
              placeholderTextColor="#999"
              value={fullName}
              onChangeText={setFullName}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Email</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={18} color="#8B0000" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nhập địa chỉ email"
              placeholderTextColor="#999"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Số điện thoại</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="call-outline" size={18} color="#8B0000" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nhập số điện thoại"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
          </View>
        </View>
      </View>

      {/* Địa chỉ */}
      <View style={styles.formCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="location-outline" size={22} color="#8B0000" />
          <Text style={styles.sectionTitle}>Địa chỉ giao hàng</Text>
        </View>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Địa chỉ chi tiết</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="home-outline" size={18} color="#8B0000" style={styles.inputIcon} />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Nhập địa chỉ đầy đủ (số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố)"
              placeholderTextColor="#999"
              value={address}
              onChangeText={setAddress}
              multiline
              numberOfLines={4}
            />
          </View>
        </View>
      </View>

      {/* Thông tin tài khoản */}
      <View style={styles.formCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="shield-checkmark-outline" size={22} color="#8B0000" />
          <Text style={styles.sectionTitle}>Thông tin tài khoản</Text>
        </View>
        
        <View style={styles.accountInfo}>
          <View style={styles.infoRow}>
            <Ionicons name="person-circle-outline" size={18} color="#6B7280" />
            <Text style={styles.infoLabel}>Tên đăng nhập:</Text>
            <Text style={styles.infoValue}>{currentUser.username}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="key-outline" size={18} color="#6B7280" />
            <Text style={styles.infoLabel}>Vai trò:</Text>
            <Text style={[styles.infoValue, styles.roleValue]}>
              {currentUser.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}
            </Text>
          </View>
          
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          disabled={saving}
          onPress={handleSave}
        >
          {saving ? (
            <>
              <Ionicons name="sync" size={20} color="#FFFFFF" style={styles.buttonIcon} />
              <Text style={styles.saveButtonText}>Đang lưu...</Text>
            </>
          ) : (
            <>
              <Ionicons name="save-outline" size={20} color="#FFFFFF" style={styles.buttonIcon} />
              <Text style={styles.saveButtonText}>Lưu thay đổi</Text>
            </>
          )}
        </TouchableOpacity>

        
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F5F5F5',
    minHeight: '100%',
    paddingBottom: 30,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    backgroundColor: '#F5F5F5',
  },
  loginTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  loginSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  header: {
    backgroundColor: '#8B0000',
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 20,
  },
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 3,
    borderColor: '#FFD700',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#8B0000',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userRole: {
    fontSize: 14,
    color: '#FFD700',
    fontWeight: '600',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.9,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
    marginLeft: 12,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  inputIcon: {
    marginHorizontal: 16,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 15,
    color: '#1E293B',
    backgroundColor: 'transparent',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 16,
  },
  accountInfo: {
    marginTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 12,
    marginRight: 8,
    width: 120,
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
  },
  roleValue: {
    color: '#8B0000',
    fontWeight: '700',
  },
  actionContainer: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  saveButton: {
    backgroundColor: '#8B0000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingVertical: 18,
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#8B0000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  saveButtonDisabled: {
    backgroundColor: '#9CA3AF',
    opacity: 0.8,
    elevation: 0,
    shadowOpacity: 0,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 17,
  },
  buttonIcon: {
    marginRight: 8,
  },
});

export default ProfileScreen;