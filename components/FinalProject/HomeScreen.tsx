import { Picker } from '@react-native-picker/picker';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
  ScrollView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  Category,
  Product,
  addToCart,
  fetchCategories,
  fetchProducts,
  initDatabase,
} from '../../database/database';
import Header from './Header';
import { useUser } from './UserContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 40) / 2; // 2 cột với padding 12 và gap 8

const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const { currentUser } = useUser();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      await initDatabase();
      const [cats, prods] = await Promise.all([fetchCategories(), fetchProducts()]);
      setCategories(cats);
      setAllProducts(prods.reverse());
      setProducts(prods.reverse());
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const categoryNameMap = useMemo(() => {
    const map: Record<number, string> = {};
    categories.forEach((c) => {
      map[c.id] = c.name;
    });
    return map;
  }, [categories]);

  useEffect(() => {
    let filtered = allProducts;
    const keyword = searchKeyword.trim().toLowerCase();

    if (keyword) {
      filtered = filtered.filter((product) => {
        const nameMatch = product.name.toLowerCase().includes(keyword);
        const categoryMatch = (categoryNameMap[product.categoryId] || '')
          .toLowerCase()
          .includes(keyword);
        return nameMatch || categoryMatch;
      });
    }

    if (selectedCategoryId) {
      filtered = filtered.filter((product) => product.categoryId === selectedCategoryId);
    }

    const min = parseFloat(minPrice);
    const max = parseFloat(maxPrice);
    if (!Number.isNaN(min)) {
      filtered = filtered.filter((product) => product.price >= min);
    }
    if (!Number.isNaN(max)) {
      filtered = filtered.filter((product) => product.price <= max);
    }

    setProducts(filtered);
  }, [allProducts, searchKeyword, selectedCategoryId, minPrice, maxPrice, categoryNameMap]);

  const getImageSource = (img: string): ImageSourcePropType => {
    if (img.startsWith('file://')) return { uri: img };
    switch (img) {
      case 'shirt.jpg': return require('../../assets/images/productsApp/shirt.jpg');
      case 'shoes.jpg': return require('../../assets/images/productsApp/shoes.jpg');
      case 'backpack.jpg': return require('../../assets/images/productsApp/backpack.jpg');
      case 'hat.jpg': return require('../../assets/images/productsApp/hat.jpg');
      case 'bag.jpg': return require('../../assets/images/productsApp/bag.jpg');
      default: return require('../../assets/images/productsApp/shirt.jpg');
    }
  };

  const handleCategoryPress = () => {
    if (!categories.length) {
      Alert.alert('Thông báo', 'Đang tải danh mục sản phẩm...');
      return;
    }
    const firstCategory = categories[0];
    navigation.navigate('ProductsByCategory', {
      categoryId: firstCategory.id,
      categoryName: firstCategory.name,
    });
  };

  const handleAddToCart = async (product: Product) => {
    if (!currentUser) {
      Alert.alert('Thông báo', 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ.', [
        {
          text: 'Đăng nhập',
          onPress: () => navigation.navigate('Login'),
        },
        { text: 'Huỷ', style: 'cancel' },
      ]);
      return;
    }
    try {
      await addToCart(currentUser.id, product.id, 1);
      Alert.alert('Thành công', 'Đã thêm sản phẩm vào giỏ hàng.', [
        {
          text: 'Xem giỏ hàng',
          onPress: () => navigation.navigate('Cart'),
        },
        { text: 'Tiếp tục', style: 'cancel' },
      ]);
    } catch (error) {
      console.error('Add to cart error:', error);
      Alert.alert('Lỗi', 'Không thể thêm sản phẩm vào giỏ.');
    }
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => navigation.navigate('Details', { product: item })}
    >
      <View style={styles.imageContainer}>
        <Image source={getImageSource(item.img)} style={styles.productImage} />
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{categoryNameMap[item.categoryId] || 'Khác'}</Text>
        </View>
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>
          {item.name}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.productPrice}>{item.price.toLocaleString()} đ</Text>
          <TouchableOpacity
            style={styles.cartIconButton}
            onPress={event => {
              event.stopPropagation();
              handleAddToCart(item);
            }}
          >
            <Ionicons name="cart-outline" size={20} color="#8B0000" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderFilterModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showFilterModal}
      onRequestClose={() => setShowFilterModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Bộ lọc nâng cao</Text>
            <TouchableOpacity onPress={() => setShowFilterModal(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalBody}>
            <Text style={styles.filterLabel}>Danh mục</Text>
            <View style={styles.categoryFilter}>
              <TouchableOpacity
                style={[
                  styles.categoryChip,
                  selectedCategoryId === null && styles.categoryChipActive
                ]}
                onPress={() => setSelectedCategoryId(null)}
              >
                <Text style={[
                  styles.categoryChipText,
                  selectedCategoryId === null && styles.categoryChipTextActive
                ]}>Tất cả</Text>
              </TouchableOpacity>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryChip,
                    selectedCategoryId === cat.id && styles.categoryChipActive
                  ]}
                  onPress={() => setSelectedCategoryId(cat.id)}
                >
                  <Text style={[
                    styles.categoryChipText,
                    selectedCategoryId === cat.id && styles.categoryChipTextActive
                  ]}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <Text style={styles.filterLabel}>Khoảng giá</Text>
            <View style={styles.priceInputs}>
              <View style={styles.priceInputContainer}>
                <Text style={styles.priceLabel}>Từ</Text>
                <TextInput
                  style={styles.modalPriceInput}
                  placeholder="0"
                  placeholderTextColor="#888"
                  keyboardType="numeric"
                  value={minPrice}
                  onChangeText={setMinPrice}
                />
              </View>
              <Text style={styles.priceSeparator}>-</Text>
              <View style={styles.priceInputContainer}>
                <Text style={styles.priceLabel}>Đến</Text>
                <TextInput
                  style={styles.modalPriceInput}
                  placeholder="Max"
                  placeholderTextColor="#888"
                  keyboardType="numeric"
                  value={maxPrice}
                  onChangeText={setMaxPrice}
                />
              </View>
            </View>
          </ScrollView>
          
          <View style={styles.modalFooter}>
            <TouchableOpacity 
              style={styles.resetButton}
              onPress={() => {
                setSelectedCategoryId(null);
                setMinPrice('');
                setMaxPrice('');
              }}
            >
              <Text style={styles.resetButtonText}>Đặt lại</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={() => setShowFilterModal(false)}
            >
              <Text style={styles.applyButtonText}>Áp dụng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#8B0000" />
        <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header />
      
      {/* Banner với tìm kiếm tích hợp */}
      <View style={styles.bannerSection}>
        <Image
          source={require('../../assets/images/productsApp/banner.jpg')}
          style={styles.bannerImage}
          resizeMode="cover"
        />
        <View style={styles.bannerOverlay}>
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerTitle}>⚔️ Saber Shop</Text>
            <Text style={styles.bannerSubtitle}>Vũ khí và phụ kiện cho hiệp sĩ</Text>
          </View>
          
          {/* Thanh tìm kiếm nổi bật */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#8B0000" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm sản phẩm..."
              placeholderTextColor="#888"
              value={searchKeyword}
              onChangeText={setSearchKeyword}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
            {searchKeyword ? (
              <TouchableOpacity onPress={() => setSearchKeyword('')}>
                <Ionicons name="close-circle" size={20} color="#888" />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>

      {/* Thanh lọc nhanh */}
      <View style={styles.quickFilterBar}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickFilterScroll}
        >
          <TouchableOpacity 
            style={[
              styles.filterChip,
              selectedCategoryId === null && styles.filterChipActive
            ]}
            onPress={() => setSelectedCategoryId(null)}
          >
            <Text style={[
              styles.filterChipText,
              selectedCategoryId === null && styles.filterChipTextActive
            ]}>Tất cả</Text>
          </TouchableOpacity>
          {categories.slice(0, 5).map((cat) => (
            <TouchableOpacity 
              key={cat.id}
              style={[
                styles.filterChip,
                selectedCategoryId === cat.id && styles.filterChipActive
              ]}
              onPress={() => setSelectedCategoryId(cat.id)}
            >
              <Text style={[
                styles.filterChipText,
                selectedCategoryId === cat.id && styles.filterChipTextActive
              ]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity 
            style={styles.filterChip}
            onPress={() => setShowFilterModal(true)}
          >
            <Ionicons name="filter" size={16} color="#8B0000" />
            <Text style={[styles.filterChipText, { marginLeft: 4 }]}>
              {minPrice || maxPrice ? 'Đã lọc' : 'Lọc nâng cao'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Bộ đếm và sắp xếp */}
      <View style={styles.productHeader}>
        <Text style={styles.productCount}>
          {products.length} sản phẩm
          {selectedCategoryId ? ` trong "${categories.find(c => c.id === selectedCategoryId)?.name}"` : ''}
          {searchKeyword ? ` cho "${searchKeyword}"` : ''}
        </Text>
        <TouchableOpacity style={styles.sortButton}>
          <Ionicons name="swap-vertical" size={16} color="#8B0000" />
          <Text style={styles.sortButtonText}>Mới nhất</Text>
        </TouchableOpacity>
      </View>

      {/* Danh sách sản phẩm */}
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.productList}
        renderItem={renderProduct}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={60} color="#8B0000" />
            <Text style={styles.emptyText}>Không tìm thấy sản phẩm</Text>
            <Text style={styles.emptySubtext}>Thử điều chỉnh bộ lọc hoặc từ khóa</Text>
            <TouchableOpacity 
              style={styles.emptyButton}
              onPress={() => {
                setSearchKeyword('');
                setSelectedCategoryId(null);
                setMinPrice('');
                setMaxPrice('');
              }}
            >
              <Text style={styles.emptyButtonText}>Xóa bộ lọc</Text>
            </TouchableOpacity>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {renderFilterModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#8B0000',
    fontWeight: '600',
    fontSize: 16,
  },
  bannerSection: {
    height: 180,
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  bannerTextContainer: {
    marginBottom: 16,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  bannerSubtitle: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    height: '100%',
  },
  quickFilterBar: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  quickFilterScroll: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F8F8F8',
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filterChipActive: {
    backgroundColor: '#8B0000',
    borderColor: '#8B0000',
  },
  filterChipText: {
    color: '#666',
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    marginTop: 1,
  },
  productCount: {
    color: '#666',
    fontSize: 12,
    fontWeight: '600',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F8F8F8',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  sortButtonText: {
    color: '#8B0000',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  productList: {
    padding: 12,
    paddingBottom: 80,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  productCard: {
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 140,
    backgroundColor: '#F8F8F8',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(139, 0, 0, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    height: 36,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productPrice: {
    color: '#8B0000',
    fontWeight: '800',
    fontSize: 14,
  },
  cartIconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    textAlign: 'center',
    color: '#8B0000',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    textAlign: 'center',
    color: '#888',
    fontSize: 14,
    marginBottom: 20,
  },
  emptyButton: {
    backgroundColor: '#8B0000',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  modalBody: {
    padding: 20,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  categoryFilter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F8F8F8',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  categoryChipActive: {
    backgroundColor: '#8B0000',
    borderColor: '#8B0000',
  },
  categoryChipText: {
    color: '#666',
    fontSize: 13,
    fontWeight: '600',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },
  priceInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceInputContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  modalPriceInput: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 14,
    color: '#333',
  },
  priceSeparator: {
    fontSize: 18,
    color: '#333',
    marginHorizontal: 12,
    marginTop: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    gap: 12,
  },
  resetButton: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  resetButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 14,
  },
  applyButton: {
    flex: 1,
    backgroundColor: '#8B0000',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default HomeScreen;