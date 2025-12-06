import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Modal,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
    Category,
    Product,
    addProduct,
    deleteProduct,
    fetchCategories,
    fetchProducts,
    initDatabase,
    updateProduct,
} from '../../database/database';
import AdminBackButton from './AdminBackButton';
import Header from './Header';

const ProductManagementScreen = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState<number | null>(null);

  const [productModalVisible, setProductModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    img: '',
    categoryId: 0,
  });
  const [productImageUri, setProductImageUri] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      if (!refreshing) {
        setLoading(true);
      }
      await initDatabase();
      const [catData, productData] = await Promise.all([
        fetchCategories(),
        fetchProducts(),
      ]);
      setCategories(catData);
      setProducts(productData.reverse());
    } catch (error) {
      console.error('Load products error:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách sản phẩm.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filteredProducts = useMemo(() => {
    let data = products;
    const keyword = searchKeyword.trim().toLowerCase();
    if (keyword) {
      data = data.filter(
        product =>
          product.name.toLowerCase().includes(keyword) ||
          String(product.price).includes(keyword),
      );
    }
    if (filterCategoryId) {
      data = data.filter(product => product.categoryId === filterCategoryId);
    }
    return data;
  }, [products, searchKeyword, filterCategoryId]);

  const openAddProductModal = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      price: '',
      img: '',
      categoryId: categories[0]?.id ?? 0,
    });
    setProductImageUri(null);
    setProductModalVisible(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      price: String(product.price),
      img: product.img,
      categoryId: product.categoryId,
    });
    setProductImageUri(product.img.startsWith('file://') ? product.img : null);
    setProductModalVisible(true);
  };

  const closeProductModal = () => {
    setProductModalVisible(false);
    setEditingProduct(null);
    setProductForm({
      name: '',
      price: '',
      img: '',
      categoryId: categories[0]?.id ?? 0,
    });
    setProductImageUri(null);
  };

  const handlePickProductImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setProductImageUri(result.assets[0].uri);
    }
  };

  const getImageSource = (img: string) => {
    if (!img) {
      return require('../../assets/images/productsApp/banner.jpg');
    }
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

  const productPreviewSource = useMemo(() => {
    if (productImageUri) {
      return { uri: productImageUri };
    }
    const trimmed = productForm.img.trim();
    if (trimmed) {
      return getImageSource(trimmed);
    }
    return null;
  }, [productImageUri, productForm.img]);

  const handleSaveProduct = async () => {
    const trimmedName = productForm.name.trim();
    const priceValue = Number(productForm.price);
    const trimmedImg = productForm.img.trim();
    const categoryId = productForm.categoryId;

    if (!trimmedName || !priceValue || priceValue <= 0) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên và giá sản phẩm hợp lệ.');
      return;
    }

    if (!categoryId) {
      Alert.alert('Thiếu thông tin', 'Vui lòng chọn danh mục.');
      return;
    }

    if (!productImageUri && !trimmedImg) {
      Alert.alert(
        'Thiếu hình ảnh',
        'Vui lòng chọn hình từ thư viện hoặc nhập tên file ảnh.',
      );
      return;
    }

    const imageValue = productImageUri ?? trimmedImg;

    try {
      setSavingProduct(true);
      if (editingProduct) {
        await updateProduct({
          id: editingProduct.id,
          name: trimmedName,
          price: priceValue,
          img: imageValue,
          categoryId,
        });
      } else {
        await addProduct({
          name: trimmedName,
          price: priceValue,
          img: imageValue,
          categoryId,
        });
      }
      await loadData();
      closeProductModal();
      Alert.alert(
        'Thành công',
        editingProduct ? 'Đã cập nhật sản phẩm.' : 'Đã thêm sản phẩm mới.',
      );
    } catch (error) {
      console.error('Save product error:', error);
      Alert.alert('Lỗi', 'Không thể lưu sản phẩm.');
    } finally {
      setSavingProduct(false);
    }
  };

  const confirmDeleteProduct = (product: Product) => {
    Alert.alert(
      'Xóa sản phẩm',
      `Bạn chắc chắn muốn xóa "${product.name}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => handleDeleteProduct(product.id),
        },
      ],
    );
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      setSavingProduct(true);
      await deleteProduct(id);
      await loadData();
      Alert.alert('Thành công', 'Đã xóa sản phẩm.');
    } catch (error) {
      console.error('Delete product error:', error);
      Alert.alert('Lỗi', 'Không thể xóa sản phẩm.');
    } finally {
      setSavingProduct(false);
    }
  };

  const getCategoryName = (categoryId: number) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : 'Không xác định';
  };

  const renderProductItem = ({ item }: { item: Product }) => (
    <View style={styles.productCard}>
      <Image source={getImageSource(item.img)} style={styles.productImage} />
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.productPrice}>{item.price.toLocaleString('vi-VN')} đ</Text>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{getCategoryName(item.categoryId)}</Text>
        </View>
      </View>
      <View style={styles.productActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => openEditProductModal(item)}
        >
          <Ionicons name="create-outline" size={18} color="#8B0000" />
          <Text style={styles.editButtonText}>Sửa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => confirmDeleteProduct(item)}
        >
          <Ionicons name="trash-outline" size={18} color="#DC2626" />
          <Text style={styles.deleteButtonText}>Xóa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header />
      <AdminBackButton />
      
      <View style={styles.headerContainer}>
        <View style={styles.titleRow}>
          <Ionicons name="cube" size={28} color="#8B0000" />
          <Text style={styles.screenTitle}>Quản lý sản phẩm</Text>
        </View>
        <Text style={styles.screenSubtitle}>
          Quản lý, thêm mới, chỉnh sửa và xóa sản phẩm trong hệ thống
        </Text>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{products.length}</Text>
          <Text style={styles.statLabel}>Tổng sản phẩm</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{categories.length}</Text>
          <Text style={styles.statLabel}>Danh mục</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {filteredProducts.length}
          </Text>
          <Text style={styles.statLabel}>Đang hiển thị</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.addButton} onPress={openAddProductModal}>
        <Ionicons name="add-circle" size={20} color="#FFFFFF" />
        <Text style={styles.addButtonText}>Thêm sản phẩm mới</Text>
      </TouchableOpacity>

      <View style={styles.filterCard}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#8B0000" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm sản phẩm..."
            placeholderTextColor="#999"
            value={searchKeyword}
            onChangeText={setSearchKeyword}
          />
        </View>
        
        <View style={styles.filterRow}>
          <Text style={styles.filterLabel}>Lọc theo danh mục:</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={filterCategoryId ?? 0}
              onValueChange={value => setFilterCategoryId(value === 0 ? null : value)}
              style={styles.picker}
              dropdownIconColor="#8B0000"
            >
              <Picker.Item label="Tất cả danh mục" value={0} color="#333" />
              {categories.map(cat => (
                <Picker.Item key={cat.id} label={cat.name} value={cat.id} color="#333" />
              ))}
            </Picker>
          </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B0000" />
          <Text style={styles.loadingText}>Đang tải sản phẩm...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={item => String(item.id)}
          renderItem={renderProductItem}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadData();
              }}
              colors={['#8B0000']}
              tintColor="#8B0000"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="cube-outline" size={60} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>Không có sản phẩm nào</Text>
              <Text style={styles.emptySubtitle}>
                {searchKeyword || filterCategoryId 
                  ? 'Thử thay đổi bộ lọc tìm kiếm' 
                  : 'Hãy thêm sản phẩm đầu tiên của bạn'}
              </Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        visible={productModalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeProductModal}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <ScrollView 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollContent}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingProduct ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
                </Text>
                <TouchableOpacity onPress={closeProductModal} disabled={savingProduct}>
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Tên sản phẩm *</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="pricetag-outline" size={18} color="#8B0000" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Nhập tên sản phẩm"
                    placeholderTextColor="#999"
                    value={productForm.name}
                    onChangeText={value => setProductForm(prev => ({ ...prev, name: value }))}
                  />
                </View>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Giá sản phẩm *</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="cash-outline" size={18} color="#8B0000" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Nhập giá (VNĐ)"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={productForm.price}
                    onChangeText={value => setProductForm(prev => ({ ...prev, price: value }))}
                  />
                </View>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Danh mục *</Text>
                <View style={styles.categoryPickerContainer}>
                  <Picker
                    selectedValue={productForm.categoryId}
                    onValueChange={value =>
                      setProductForm(prev => ({ ...prev, categoryId: value }))
                    }
                    style={styles.modalPicker}
                    dropdownIconColor="#8B0000"
                  >
                    {categories.map(cat => (
                      <Picker.Item key={cat.id} label={cat.name} value={cat.id} color="#333" />
                    ))}
                  </Picker>
                </View>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Hình ảnh sản phẩm</Text>
                <View style={styles.imageSection}>
                  <TouchableOpacity
                    style={styles.imagePickerButton}
                    onPress={handlePickProductImage}
                    disabled={savingProduct}
                  >
                    <Ionicons name="image-outline" size={20} color="#8B0000" />
                    <Text style={styles.imagePickerText}>
                      {productImageUri ? 'Chọn lại hình ảnh' : 'Chọn hình từ thư viện'}
                    </Text>
                  </TouchableOpacity>
                  
                  <TextInput
                    style={styles.imageInput}
                    placeholder="Hoặc nhập tên file ảnh"
                    placeholderTextColor="#999"
                    value={productForm.img}
                    onChangeText={value => setProductForm(prev => ({ ...prev, img: value }))}
                  />
                  
                  {productPreviewSource && (
                    <View style={styles.previewContainer}>
                      <Image source={productPreviewSource} style={styles.previewImage} />
                      <Text style={styles.previewText}>Xem trước</Text>
                    </View>
                  )}
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancel}
                  onPress={closeProductModal}
                  disabled={savingProduct}
                >
                  <Text style={styles.modalCancelText}>Hủy</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalSave, savingProduct && styles.modalSaveDisabled]}
                  onPress={handleSaveProduct}
                  disabled={savingProduct}
                >
                  {savingProduct ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="save-outline" size={18} color="#FFFFFF" />
                      <Text style={styles.modalSaveText}>
                        {editingProduct ? 'Cập nhật' : 'Thêm mới'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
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
    marginBottom: 16,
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
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#8B0000',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 8,
    elevation: 3,
    shadowColor: '#8B0000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  filterCard: {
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    marginBottom: 16,
  },
  searchIcon: {
    marginHorizontal: 16,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1F2937',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  pickerContainer: {
    flex: 1,
    marginLeft: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  productInfo: {
    flex: 1,
    marginLeft: 16,
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 6,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#8B0000',
    marginBottom: 8,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  productActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  editButtonText: {
    color: '#8B0000',
    fontWeight: '600',
    fontSize: 13,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteButtonText: {
    color: '#DC2626',
    fontWeight: '600',
    fontSize: 13,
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
    maxHeight: '90%',
  },
  modalScrollContent: {
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937',
  },
  formGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
  },
  inputIcon: {
    marginHorizontal: 16,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1F2937',
  },
  categoryPickerContainer: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
  },
  modalPicker: {
    height: 52,
  },
  imageSection: {
    gap: 12,
  },
  imagePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  imagePickerText: {
    color: '#8B0000',
    fontWeight: '600',
    fontSize: 14,
  },
  imageInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
  },
  previewContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  previewImage: {
    width: 120,
    height: 120,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  previewText: {
    marginTop: 8,
    fontSize: 13,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 24,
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

export default ProductManagementScreen;