import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import Header from './Header';
import { AdminStackParamList } from './types';

const actions = [
  {
    key: 'users',
    title: 'Quản lý user',
    description: 'Xem, cập nhật vai trò, xóa user',
    icon: '👤',
    bgColor: '#FF6B6B',
    target: 'UserManagement' as const,
  },
  {
    key: 'categories',
    title: 'Quản lý loại sản phẩm',
    description: 'Xem, thêm, sửa, xóa loại',
    icon: '📒',
    bgColor: '#4ECDC4',
    target: 'CategoryManagement' as const,
  },
  {
    key: 'products',
    title: 'Quản lý sản phẩm',
    description: 'Xem, thêm, sửa, xóa sản phẩm',
    icon: '🗂',
    bgColor: '#45B7D1',
    target: 'ProductManagement' as const,
  },
  {
    key: 'orders',
    title: 'Quản lý đơn hàng',
    description: 'Xem và cập nhật trạng thái đơn hàng',
    icon: '📦',
    bgColor: '#96CEB4',
    target: 'OrderManagement' as const,
  },
];

const AdminDashboard = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<AdminStackParamList>>();

  return (
    <View style={styles.container}>
      <Header />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Banner */}
        <View style={styles.heroBanner}>
          <View style={styles.heroContent}>
            <View style={styles.badge}>
              <Ionicons name="shield-checkmark" size={18} color="#FFFFFF" />
              <Text style={styles.badgeText}>QUẢN TRỊ VIÊN</Text>
            </View>
            <Text style={styles.heroTitle}>Bảng điều khiển</Text>
            <Text style={styles.heroSubtitle}>
              Quản lý hệ thống Saber Shop một cách hiệu quả
            </Text>
          </View>
          <View style={styles.heroDecoration}>
            <View style={styles.decorationCircle} />
            <View style={styles.decorationSquare} />
          </View>
        </View>


        {/* Section Title */}
        <View style={styles.sectionTitleContainer}>
          <Ionicons name="grid" size={24} color="#8B0000" />
          <Text style={styles.sectionTitle}>Công cụ quản trị</Text>
        </View>

        {/* Action Grid - Card Style */}
        <View style={styles.gridContainer}>
          {actions.map((action, index) => (
            <TouchableOpacity
              key={action.key}
              style={[
                styles.actionCard,
                { backgroundColor: action.bgColor + '20' }
              ]}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(action.target)}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.iconWrapper, { backgroundColor: action.bgColor }]}>
                  <Text style={styles.icon}>{action.icon}</Text>
                </View>
                <View style={styles.cardBadge}>
                  <Text style={styles.cardBadgeText}>{index + 1}</Text>
                </View>
              </View>
              
              <View style={styles.cardBody}>
                <Text style={styles.actionTitle}>{action.title}</Text>
                <Text style={styles.actionDescription}>{action.description}</Text>
              </View>
              
              <View style={styles.cardFooter}>
                <View style={styles.actionTag}>
                  <Text style={styles.actionTagText}>Truy cập</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={action.bgColor} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  heroBanner: {
    backgroundColor: '#8B0000',
    borderRadius: 28,
    padding: 24,
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
    position: 'relative',
  },
  heroContent: {
    flex: 1,
    zIndex: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#FFD700',
    opacity: 0.9,
    lineHeight: 24,
  },
  heroDecoration: {
    position: 'absolute',
    right: -20,
    top: -20,
  },
  decorationCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  decorationSquare: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    position: 'absolute',
    right: 40,
    top: 40,
    transform: [{ rotate: '45deg' }],
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1F2937',
    marginLeft: 12,
  },
  gridContainer: {
    marginBottom: 24,
  },
  actionCard: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(139, 0, 0, 0.1)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  icon: {
    fontSize: 28,
  },
  cardBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  cardBadgeText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#8B0000',
  },
  cardBody: {
    marginBottom: 20,
  },
  actionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 8,
  },
  actionDescription: {
    color: '#666',
    fontSize: 14,
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionTag: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  actionTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#666',
  },
  
});

export default AdminDashboard;