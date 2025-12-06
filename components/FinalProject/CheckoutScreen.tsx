import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  CartItemWithProduct,
  createOrderFromCart,
  fetchCartItems,
  getUserProfile,
  upsertUserProfile,
} from '../../database/database';
import { useUser } from './UserContext';
import { HomeStackParamList } from './types';

const CheckoutScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
  const { currentUser } = useUser();
  const [items, setItems] = useState<CartItemWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [shippingName, setShippingName] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    if (!currentUser) {
      setItems([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [cartItems, profile] = await Promise.all([
        fetchCartItems(currentUser.id),
        getUserProfile(currentUser.id),
      ]);
      setItems(cartItems);
      setShippingName(profile?.fullName || currentUser.username);
      setShippingPhone(profile?.phone || '');
      setShippingAddress(profile?.address || '');
    } catch (error) {
      console.error('Checkout load error:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu thanh toán.');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const handlePlaceOrder = async () => {
    if (!currentUser) {
      Alert.alert('Thông báo', 'Vui lòng đăng nhập để đặt hàng.');
      return;
    }
    if (!items.length) {
      Alert.alert('Thông báo', 'Giỏ hàng của bạn đang trống.');
      return;
    }
    if (!shippingName.trim() || !shippingPhone.trim() || !shippingAddress.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng điền đầy đủ tên, số điện thoại và địa chỉ.');
      return;
    }
    try {
      setSaving(true);
      await upsertUserProfile({
        userId: currentUser.id,
        fullName: shippingName.trim(),
        phone: shippingPhone.trim(),
        address: shippingAddress.trim(),
      });
      await createOrderFromCart(
        currentUser.id,
        shippingName.trim(),
        shippingPhone.trim(),
        shippingAddress.trim(),
      );
      Alert.alert('Thành công', 'Đơn hàng của bạn đã được tạo.', [
        {
          text: 'Xem đơn hàng',
          onPress: () => navigation.navigate('OrderHistory'),
        },
      ]);
    } catch (error) {
      console.error('Place order error:', error);
      Alert.alert('Lỗi', 'Không thể đặt hàng. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  if (!currentUser) {
    return (
      <View style={styles.center}>
        <Text style={styles.infoText}>
          Vui lòng đăng nhập để tiếp tục thanh toán.
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#8B0000" />
      </View>
    );
  }

  return (
    <ScrollView 
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Checkout</Text>
        <Text style={styles.subtitle}>Hoàn tất đơn hàng của bạn</Text>
      </View>

      {/* Form container */}
      <View style={styles.formContainer}>
        {/* Contact Information */}
        <View style={styles.formSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Text style={styles.sectionIconText}>📱</Text>
            </View>
            <View>
              <Text style={styles.sectionTitle}>Thông tin liên hệ</Text>
              <Text style={styles.sectionSubtitle}>Chúng tôi sẽ liên hệ với bạn</Text>
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Họ và tên *</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Nhập họ và tên đầy đủ"
                placeholderTextColor="#999"
                value={shippingName}
                onChangeText={setShippingName}
              />
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Số điện thoại *</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Nhập số điện thoại"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={shippingPhone}
                onChangeText={setShippingPhone}
              />
            </View>
          </View>
        </View>

        {/* Shipping Address */}
        <View style={styles.formSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Text style={styles.sectionIconText}>📍</Text>
            </View>
            <View>
              <Text style={styles.sectionTitle}>Địa chỉ giao hàng</Text>
              <Text style={styles.sectionSubtitle}>Nơi nhận hàng của bạn</Text>
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Địa chỉ *</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Nhập địa chỉ chi tiết (số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố)"
                placeholderTextColor="#999"
                value={shippingAddress}
                onChangeText={setShippingAddress}
                multiline
                numberOfLines={4}
              />
            </View>
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.formSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Text style={styles.sectionIconText}>📦</Text>
            </View>
            <View>
              <Text style={styles.sectionTitle}>Tóm tắt đơn hàng</Text>
              <Text style={styles.sectionSubtitle}>{items.length} sản phẩm</Text>
            </View>
          </View>
          
          {items.length === 0 ? (
            <Text style={styles.emptyText}>Giỏ hàng đang trống.</Text>
          ) : (
            <>
              <View style={styles.orderItems}>
                {items.map(item => (
                  <View key={item.id} style={styles.orderItem}>
                    <View style={styles.orderItemLeft}>
                      <Text style={styles.orderItemName} numberOfLines={1}>{item.name}</Text>
                      <Text style={styles.orderItemQuantity}>Số lượng: {item.quantity}</Text>
                    </View>
                    <Text style={styles.orderItemPrice}>
                      {(item.price * item.quantity).toLocaleString('vi-VN')} đ
                    </Text>
                  </View>
                ))}
              </View>
              
              <View style={styles.orderTotal}>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Tổng cộng</Text>
                  <Text style={styles.totalValue}>{total.toLocaleString('vi-VN')} đ</Text>
                </View>
                <Text style={styles.totalNote}>Đã bao gồm thuế VAT (nếu có)</Text>
              </View>
            </>
          )}
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={[styles.primaryButton, (saving || !items.length) && styles.disabledButton]}
          disabled={saving || !items.length}
          onPress={handlePlaceOrder}
        >
          {saving ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <>
              <Text style={styles.primaryButtonText}>Xác nhận đặt hàng</Text>
              <Text style={styles.primaryButtonSubtext}>{total.toLocaleString('vi-VN')} đ</Text>
            </>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.secondaryButtonText}>Quay lại giỏ hàng</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F8FAFC',
    minHeight: '100%',
    paddingBottom: 30,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  infoText: {
    color: '#666',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
  },
  header: {
    backgroundColor: '#8B0000',
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 20,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: '#FFD700',
    textAlign: 'center',
    fontWeight: '500',
  },
  formContainer: {
    paddingHorizontal: 16,
  },
  formSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sectionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  sectionIconText: {
    fontSize: 22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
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
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  input: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 15,
    color: '#1E293B',
    backgroundColor: 'transparent',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
    paddingTop: 16,
  },
  emptyText: {
    color: '#94A3B8',
    textAlign: 'center',
    fontSize: 15,
    paddingVertical: 24,
    fontStyle: 'italic',
  },
  orderItems: {
    marginBottom: 16,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  orderItemLeft: {
    flex: 1,
    marginRight: 12,
  },
  orderItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 4,
  },
  orderItemQuantity: {
    fontSize: 13,
    color: '#64748B',
  },
  orderItemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#8B0000',
    minWidth: 100,
    textAlign: 'right',
  },
  orderTotal: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 18,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#475569',
  },
  totalValue: {
    fontSize: 26,
    fontWeight: '900',
    color: '#8B0000',
  },
  totalNote: {
    fontSize: 12,
    color: '#94A3B8',
    fontStyle: 'italic',
    marginTop: 4,
  },
  actionContainer: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: '#8B0000',
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#8B0000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  disabledButton: {
    backgroundColor: '#CBD5E1',
    elevation: 0,
    shadowOpacity: 0,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 18,
    marginBottom: 4,
  },
  primaryButtonSubtext: {
    color: '#FFD700',
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryButton: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#8B0000',
    backgroundColor: '#FFFFFF',
  },
  secondaryButtonText: {
    color: '#8B0000',
    fontWeight: '700',
    fontSize: 16,
  },
});

export default CheckoutScreen;