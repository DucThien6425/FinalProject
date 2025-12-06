import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { fetchOrdersWithUser, updateOrderStatus } from '../../database/database';
import AdminBackButton from './AdminBackButton';
import Header from './Header';

const AdminOrdersScreen = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState<number | null>(null);
  const [newStatus, setNewStatus] = useState<string>('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      if (!refreshing) setLoading(true);
      const data = await fetchOrdersWithUser();
      setOrders(data);
    } catch (error) {
      console.error(error);
      Alert.alert('Lỗi', 'Không thể tải danh sách đơn hàng.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const openStatusModal = (orderId: number, current: string) => {
    setCurrentOrderId(orderId);
    setNewStatus(current);
    setStatusModalVisible(true);
  };

  const closeStatusModal = () => {
    setCurrentOrderId(null);
    setNewStatus('');
    setStatusModalVisible(false);
  };

  const handleUpdateStatus = async () => {
    if (currentOrderId === null) return;
    try {
      setUpdatingStatus(true);
      const success = await updateOrderStatus(currentOrderId, newStatus);
      if (success) {
        Alert.alert('Thành công', 'Đã cập nhật trạng thái đơn hàng.');
        await loadOrders();
        closeStatusModal();
      } else {
        Alert.alert('Thất bại', 'Không thể cập nhật trạng thái.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Lỗi', 'Không thể cập nhật trạng thái.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const toggleExpandOrder = (orderId: number) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return '#F59E0B';
      case 'processing': return '#3B82F6';
      case 'completed': return '#10B981';
      case 'cancelled': return '#EF4444';
      case 'shipped': return '#8B5CF6';
      default: return '#6B7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'time-outline';
      case 'processing': return 'sync-outline';
      case 'completed': return 'checkmark-circle-outline';
      case 'cancelled': return 'close-circle-outline';
      case 'shipped': return 'cube-outline';
      default: return 'document-text-outline';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'Chờ xử lý';
      case 'processing': return 'Đang xử lý';
      case 'completed': return 'Hoàn thành';
      case 'cancelled': return 'Đã hủy';
      case 'shipped': return 'Đang giao';
      default: return status;
    }
  };

  const renderOrderItem = ({ item }: { item: any }) => {
    const isExpanded = expandedOrderId === item.id;
    const statusColor = getStatusColor(item.status);
    
    return (
      <View style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <View style={styles.orderIdContainer}>
            <Text style={styles.orderId}>Đơn hàng #{item.id}</Text>
            <View style={[styles.statusBadge, { backgroundColor: `${statusColor}15` }]}>
              <Ionicons name={getStatusIcon(item.status)} size={14} color={statusColor} />
              <Text style={[styles.statusText, { color: statusColor }]}>
                {getStatusLabel(item.status).toUpperCase()}
              </Text>
            </View>
          </View>
          
          <TouchableOpacity
            style={styles.statusButton}
            onPress={() => openStatusModal(item.id, item.status)}
          >
            <Ionicons name="swap-vertical" size={16} color="#8B0000" />
            <Text style={styles.statusButtonText}>Cập nhật</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.userInfo}>
          <View style={styles.userInfoRow}>
            <Ionicons name="person-outline" size={14} color="#6B7280" />
            <Text style={styles.userText}>
              {item.fullName || item.username} • {item.email}
            </Text>
          </View>
          <View style={styles.userInfoRow}>
            <Ionicons name="call-outline" size={14} color="#6B7280" />
            <Text style={styles.userText}>{item.phone}</Text>
          </View>
          <View style={styles.userInfoRow}>
            <Ionicons name="location-outline" size={14} color="#6B7280" />
            <Text style={styles.userText} numberOfLines={1}>{item.address}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.expandRow}
          onPress={() => toggleExpandOrder(item.id)}
        >
          <Text style={styles.expandText}>
            {isExpanded ? 'Ẩn sản phẩm' : 'Xem sản phẩm trong đơn'}
          </Text>
          <Ionicons 
            name={isExpanded ? "chevron-up" : "chevron-down"} 
            size={18} 
            color="#8B0000" 
          />
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.itemsSection}>
            <Text style={styles.itemsTitle}>Sản phẩm trong đơn</Text>
            {item.items && item.items.length > 0 ? (
              item.items.map((prod: any) => (
                <View key={prod.orderItemId} style={styles.itemRow}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {prod.productName}
                    </Text>
                    <Text style={styles.itemQuantity}>×{prod.quantity}</Text>
                  </View>
                  <Text style={styles.itemPrice}>
                    {(prod.price * prod.quantity).toLocaleString('vi-VN')} đ
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyItemsText}>Không có sản phẩm nào.</Text>
            )}
          </View>
        )}

        <View style={styles.orderFooter}>
          <Text style={styles.orderDate}>
            {new Date(item.createdAt).toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </Text>
          <Text style={styles.orderTotal}>
            {item.totalAmount.toLocaleString('vi-VN')} đ
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header />
      <AdminBackButton />
      
      <View style={styles.headerContainer}>
        <View style={styles.titleRow}>
          <Ionicons name="receipt" size={28} color="#8B0000" />
          <Text style={styles.screenTitle}>Quản lý đơn hàng</Text>
        </View>
        <Text style={styles.screenSubtitle}>
          Quản lý, xem chi tiết và cập nhật trạng thái đơn hàng
        </Text>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{orders.length}</Text>
          <Text style={styles.statLabel}>Tổng đơn</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {orders.filter(o => o.status === 'completed').length}
          </Text>
          <Text style={styles.statLabel}>Hoàn thành</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {orders.filter(o => ['pending', 'processing'].includes(o.status)).length}
          </Text>
          <Text style={styles.statLabel}>Đang xử lý</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B0000" />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderOrderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadOrders();
              }}
              colors={['#8B0000']}
              tintColor="#8B0000"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        visible={statusModalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeStatusModal}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cập nhật trạng thái</Text>
              <TouchableOpacity onPress={closeStatusModal} disabled={updatingStatus}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalSubtitle}>
              Đơn hàng #{currentOrderId}
            </Text>
            
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={newStatus}
                onValueChange={(value) => setNewStatus(value)}
                style={styles.picker}
                dropdownIconColor="#8B0000"
              >
                <Picker.Item label="Chờ xử lý" value="pending" color="#333" />
                <Picker.Item label="Đang xử lý" value="processing" color="#333" />
                <Picker.Item label="Đang giao" value="shipped" color="#333" />
                <Picker.Item label="Hoàn thành" value="completed" color="#333" />
                <Picker.Item label="Đã hủy" value="cancelled" color="#333" />
              </Picker>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={closeStatusModal}
                disabled={updatingStatus}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSave, updatingStatus && styles.modalSaveDisabled]}
                onPress={handleUpdateStatus}
                disabled={updatingStatus}
              >
                {updatingStatus ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                    <Text style={styles.modalSaveText}>Xác nhận</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  headerContainer: {
    marginBottom: 20,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
    marginLeft: 12,
  },
  screenSubtitle: {
    color: '#6B7280',
    fontSize: 14,
    lineHeight: 20,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: '#8B0000',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#F3F4F6',
  },
  listContent: {
    paddingBottom: 24,
  },
  orderCard: {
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
    borderColor: '#F0F0F0',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  orderIdContainer: {
    flex: 1,
  },
  orderId: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  statusButtonText: {
    color: '#8B0000',
    fontWeight: '600',
    fontSize: 13,
  },
  userInfo: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  userText: {
    fontSize: 13,
    color: '#4B5563',
    flex: 1,
  },
  expandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    marginBottom: 12,
  },
  expandText: {
    color: '#8B0000',
    fontWeight: '600',
    fontSize: 14,
  },
  itemsSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  itemsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  itemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  itemName: {
    fontSize: 13,
    color: '#4B5563',
    flex: 1,
  },
  itemQuantity: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600',
    marginLeft: 8,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8B0000',
  },
  emptyItemsText: {
    color: '#9CA3AF',
    fontStyle: 'italic',
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 8,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  orderDate: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  orderTotal: {
    fontSize: 18,
    fontWeight: '900',
    color: '#8B0000',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
  },
  loadingText: {
    marginTop: 12,
    color: '#8B0000',
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937',
  },
  modalSubtitle: {
    color: '#6B7280',
    marginBottom: 24,
    fontSize: 15,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
    marginBottom: 24,
  },
  picker: {
    height: 52,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCancel: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  modalCancelText: {
    color: '#6B7280',
    fontWeight: '600',
    fontSize: 15,
  },
  modalSave: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#8B0000',
    gap: 8,
  },
  modalSaveDisabled: {
    backgroundColor: '#9CA3AF',
  },
  modalSaveText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});

export default AdminOrdersScreen;