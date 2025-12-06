import React, { useEffect, useMemo, useState } from 'react';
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
    User,
    deleteUser,
    fetchUsers,
    initDatabase,
    updateUser,
} from '../../database/database';
import AdminBackButton from './AdminBackButton';
import Header from './Header';
import { useUser } from './UserContext';

const roleOptions: Array<{ value: string; label: string }> = [
  { value: 'admin', label: 'Quản trị viên' },
  { value: 'user', label: 'Người dùng' },
];

const UserManagementScreen = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [roleModalUser, setRoleModalUser] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);
  const { currentUser } = useUser();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      if (!refreshing) {
        setLoading(true);
      }
      await initDatabase();
      const data = await fetchUsers();
      setUsers(data);
    } catch (error) {
      console.error('Load users error:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách người dùng.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const openRoleModal = (user: User) => {
    setRoleModalUser(user);
  };

  const closeRoleModal = () => setRoleModalUser(null);

  const handleUpdateRole = async (role: string) => {
    if (!roleModalUser) return;
    if (roleModalUser.role === role) {
      closeRoleModal();
      return;
    }
    try {
      setSaving(true);
      const success = await updateUser({ ...roleModalUser, role });
      if (success) {
        setUsers(prev =>
          prev.map(u => (u.id === roleModalUser.id ? { ...u, role } : u)),
        );
        Alert.alert('Thành công', 'Đã cập nhật vai trò người dùng.');
      } else {
        Alert.alert('Thất bại', 'Cập nhật vai trò không thành công.');
      }
    } catch (error) {
      console.error('Update role error:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật vai trò.');
    } finally {
      setSaving(false);
      closeRoleModal();
    }
  };

  const confirmDeleteUser = (user: User) => {
    if (currentUser && currentUser.id === user.id) {
      Alert.alert('Không thể xóa', 'Bạn không thể tự xóa tài khoản của chính mình.');
      return;
    }
    Alert.alert(
      'Xóa người dùng',
      `Bạn có chắc chắn muốn xóa tài khoản "${user.username}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => handleDeleteUser(user.id),
        },
      ],
    );
  };

  const handleDeleteUser = async (id: number) => {
    try {
      setSaving(true);
      const success = await deleteUser(id);
      if (success) {
        setUsers(prev => prev.filter(u => u.id !== id));
        Alert.alert('Thành công', 'Đã xóa người dùng.');
      } else {
        Alert.alert('Thất bại', 'Không thể xóa người dùng.');
      }
    } catch (error) {
      console.error('Delete user error:', error);
      Alert.alert('Lỗi', 'Không thể xóa người dùng.');
    } finally {
      setSaving(false);
    }
  };

  const getRoleColor = (role: string) => {
    return role === 'admin' ? '#DC2626' : '#16A34A';
  };

  const getRoleIcon = (role: string) => {
    return role === 'admin' ? 'shield-checkmark' : 'person';
  };

  const renderUserItem = ({ item }: { item: User }) => {
    const isCurrentUser = currentUser?.id === item.id;
    const roleColor = getRoleColor(item.role);
    
    return (
      <View style={styles.userCard}>
        <View style={styles.userHeader}>
          <View style={styles.userAvatar}>
            <Ionicons name={getRoleIcon(item.role)} size={24} color={roleColor} />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.username}>{item.username}</Text>
            <View style={styles.userMeta}>
              <Text style={styles.userId}>ID: {item.id}</Text>
              <View style={[styles.roleBadge, { backgroundColor: `${roleColor}15` }]}>
                <Text style={[styles.roleText, { color: roleColor }]}>
                  {item.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
                </Text>
              </View>
            </View>
          </View>
        </View>
        
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.roleButton}
            onPress={() => openRoleModal(item)}
          >
            <Ionicons name="swap-vertical" size={16} color="#8B0000" />
            <Text style={styles.roleButtonText}>Thay đổi vai trò</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.deleteButton,
              isCurrentUser && styles.deleteButtonDisabled,
            ]}
            disabled={isCurrentUser}
            onPress={() => confirmDeleteUser(item)}
          >
            {isCurrentUser ? (
              <>
                <Ionicons name="person" size={16} color="#6B7280" />
                <Text style={styles.deleteButtonTextDisabled}>Đang sử dụng</Text>
              </>
            ) : (
              <>
                <Ionicons name="trash-outline" size={16} color="#DC2626" />
                <Text style={styles.deleteButtonText}>Xóa</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const emptyListComponent = useMemo(() => {
    if (loading) {
      return null;
    }
    return (
      <View style={styles.emptyState}>
        <Ionicons name="people-outline" size={60} color="#D1D5DB" />
        <Text style={styles.emptyTitle}>Chưa có người dùng nào</Text>
        <Text style={styles.emptySubtitle}>
          Người dùng sẽ xuất hiện khi có tài khoản được tạo.
        </Text>
      </View>
    );
  }, [loading]);

  return (
    <View style={styles.container}>
      <Header />
      <AdminBackButton />
      
      <View style={styles.headerContainer}>
        <View style={styles.titleRow}>
          <Ionicons name="people" size={28} color="#8B0000" />
          <Text style={styles.screenTitle}>Quản lý người dùng</Text>
        </View>
        <Text style={styles.screenSubtitle}>
          Quản lý, cập nhật vai trò và xóa tài khoản người dùng trong hệ thống
        </Text>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{users.length}</Text>
          <Text style={styles.statLabel}>Tổng số người dùng</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {users.filter(u => u.role === 'admin').length}
          </Text>
          <Text style={styles.statLabel}>Quản trị viên</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {users.filter(u => u.role === 'user').length}
          </Text>
          <Text style={styles.statLabel}>Người dùng thường</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B0000" />
          <Text style={styles.loadingText}>Đang tải danh sách người dùng...</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={item => String(item.id)}
          renderItem={renderUserItem}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadUsers();
              }}
              colors={['#8B0000']}
              tintColor="#8B0000"
            />
          }
          ListEmptyComponent={emptyListComponent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        visible={!!roleModalUser}
        transparent
        animationType="fade"
        onRequestClose={closeRoleModal}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Thay đổi vai trò</Text>
              <TouchableOpacity onPress={closeRoleModal} disabled={saving}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalSubtitle}>
              {roleModalUser ? `Tài khoản: ${roleModalUser.username}` : ''}
            </Text>
            
            {roleOptions.map(option => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.roleOption,
                  roleModalUser?.role === option.value && styles.roleOptionActive,
                ]}
                onPress={() => handleUpdateRole(option.value)}
                disabled={saving}
              >
                <View style={styles.roleOptionLeft}>
                  <Ionicons 
                    name={option.value === 'admin' ? 'shield-checkmark' : 'person'} 
                    size={20} 
                    color={roleModalUser?.role === option.value ? '#8B0000' : '#6B7280'} 
                  />
                  <Text
                    style={[
                      styles.roleOptionText,
                      roleModalUser?.role === option.value && styles.roleOptionTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </View>
                {roleModalUser?.role === option.value && (
                  <Ionicons name="checkmark-circle" size={20} color="#8B0000" />
                )}
              </TouchableOpacity>
            ))}
            
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={closeRoleModal}
              disabled={saving}
            >
              <Text style={styles.cancelButtonText}>Hủy bỏ</Text>
            </TouchableOpacity>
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
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
  userCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 2,
    borderColor: '#F0F0F0',
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 8,
  },
  userMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userId: {
    fontSize: 13,
    color: '#6B7280',
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  roleButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F8F8F8',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  roleButtonText: {
    color: '#8B0000',
    fontWeight: '600',
    fontSize: 14,
  },
  deleteButton: {
    width: 100,
    flexDirection: 'row',
    backgroundColor: '#FEF2F2',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteButtonDisabled: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
  },
  deleteButtonText: {
    color: '#DC2626',
    fontWeight: '600',
    fontSize: 14,
  },
  deleteButtonTextDisabled: {
    color: '#6B7280',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 40,
    paddingHorizontal: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#6B7280',
    fontSize: 14,
    textAlign: 'center',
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
  roleOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  roleOptionActive: {
    backgroundColor: '#FEF2F2',
    borderColor: '#8B0000',
  },
  roleOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  roleOptionText: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 16,
  },
  roleOptionTextActive: {
    color: '#8B0000',
    fontWeight: '700',
  },
  cancelButton: {
    marginTop: 8,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default UserManagementScreen;