import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  CartItemWithProduct,
  fetchCartItems,
  removeCartItem,
  updateCartItemQuantity,
} from '../../database/database';
import { useUser } from './UserContext';
import { HomeStackParamList } from './types';

const CartScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
  const { currentUser } = useUser();
  const [items, setItems] = useState<CartItemWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCart = useCallback(async () => {
    if (!currentUser) {
      setItems([]);
      setLoading(false);
      return;
    }
    try {
      if (!refreshing) {
        setLoading(true);
      }
      const data = await fetchCartItems(currentUser.id);
      setItems(data);
    } catch (error) {
      console.error('Load cart error:', error);
      Alert.alert('Lỗi', 'Không thể tải giỏ hàng.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser, refreshing]);

  useFocusEffect(
    useCallback(() => {
      loadCart();
    }, [loadCart]),
  );

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const handleChangeQuantity = async (
    item: CartItemWithProduct,
    delta: number,
  ) => {
    if (!currentUser) return;
    const next = item.quantity + delta;
    if (next <= 0) {
      await removeCartItem(currentUser.id, item.productId);
    } else {
      await updateCartItemQuantity(currentUser.id, item.productId, next);
    }
    loadCart();
  };

  const handleRemove = async (item: CartItemWithProduct) => {
    if (!currentUser) return;
    await removeCartItem(currentUser.id, item.productId);
    loadCart();
  };

  const getImageSource = (img: string) => {
    if (img.startsWith('file://') || img.startsWith('http')) {
      return { uri: img };
    }
    switch (img) {
      case 'shirt.jpg': return require('../../assets/images/productsApp/shirt.jpg');
      case 'shoes.jpg': return require('../../assets/images/productsApp/shoes.jpg');
      case 'backpack.jpg': return require('../../assets/images/productsApp/backpack.jpg');
      case 'hat.jpg': return require('../../assets/images/productsApp/hat.jpg');
      case 'bag.jpg': return require('../../assets/images/productsApp/bag.jpg');
      default: return require('../../assets/images/productsApp/shirt.jpg');
    }
  };

  if (!currentUser) {
    return (
      <View style={styles.center}>
        <Text style={styles.infoText}>
          Vui lòng đăng nhập để quản lý giỏ hàng của bạn.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🛒 Giỏ hàng của bạn</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#8B0000" />
          <Text style={styles.loadingText}>Đang tải giỏ hàng...</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={item => String(item.id)}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Image source={getImageSource(item.img)} style={styles.image} />
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.price}>
                    {(item.price || 0).toLocaleString('vi-VN')} đ
                  </Text>
                  <View style={styles.quantityRow}>
                    <TouchableOpacity
                      style={[styles.qtyButton, item.quantity === 1 && styles.qtyButtonDisabled]}
                      onPress={() => handleChangeQuantity(item, -1)}
                      disabled={item.quantity === 1}
                    >
                      <Text style={[styles.qtyButtonText, item.quantity === 1 && styles.qtyButtonTextDisabled]}>-</Text>
                    </TouchableOpacity>
                    <View style={styles.quantityBox}>
                      <Text style={styles.quantity}>{item.quantity}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.qtyButton}
                      onPress={() => handleChangeQuantity(item, 1)}
                    >
                      <Text style={styles.qtyButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => handleRemove(item)}
                >
                  <Text style={styles.removeButtonText}>Xóa</Text>
                </TouchableOpacity>
              </View>
            )}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  loadCart();
                }}
                colors={['#8B0000']}
                tintColor="#8B0000"
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Giỏ hàng của bạn đang trống.</Text>
                <TouchableOpacity
                  style={styles.shopButton}
                  onPress={() => navigation.navigate('Home')}
                >
                  <Text style={styles.shopButtonText}>Tiếp tục mua sắm</Text>
                </TouchableOpacity>
              </View>
            }
            contentContainerStyle={styles.listContent}
          />
          
          {items.length > 0 && (
            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tổng cộng</Text>
                <Text style={styles.summaryValue}>
                  {total.toLocaleString('vi-VN')} đ
                </Text>
              </View>
              <View style={styles.summaryActions}>
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => navigation.navigate('Home')}
                >
                  <Text style={styles.secondaryText}>Tiếp tục mua</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    items.length === 0 && styles.disabledButton,
                  ]}
                  disabled={items.length === 0}
                  onPress={() => navigation.navigate('Checkout')}
                >
                  <Text style={styles.primaryText}>Đặt hàng</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#8B0000',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 12,
    color: '#8B0000',
    fontWeight: '600',
    fontSize: 14,
  },
  infoText: {
    color: '#666',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
    paddingBottom: 120,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    gap: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 6,
  },
  price: {
    color: '#8B0000',
    marginTop: 4,
    fontWeight: '800',
    fontSize: 16,
    marginBottom: 10,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  qtyButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F8F8F8',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  qtyButtonDisabled: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E5E5E5',
  },
  qtyButtonText: {
    color: '#8B0000',
    fontSize: 18,
    fontWeight: '700',
  },
  qtyButtonTextDisabled: {
    color: '#999',
  },
  quantityBox: {
    minWidth: 36,
    height: 32,
    backgroundColor: '#FFF',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  quantity: {
    fontWeight: '700',
    color: '#1F2937',
    fontSize: 16,
  },
  removeButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  removeButtonText: {
    color: '#DC2626',
    fontWeight: '600',
    fontSize: 13,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    color: '#666',
    textAlign: 'center',
    fontSize: 16,
    marginBottom: 20,
  },
  shopButton: {
    backgroundColor: '#8B0000',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  shopButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  summary: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '900',
    color: '#8B0000',
  },
  summaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#8B0000',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  secondaryText: {
    color: '#8B0000',
    fontWeight: '700',
    fontSize: 16,
  },
  primaryButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#8B0000',
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#CBD5F5',
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
});

export default CartScreen;