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
    addCategory,
    addProduct,
    deleteCategoryById,
    fetchCategories,
    fetchProductsByCategory,
    initDatabase,
    updateCategoryById,
} from '../../database/database';
import AdminBackButton from './AdminBackButton';
import Header from './Header';

const CategoryManagementScreen = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);

  const [productModalCategory, setProductModalCategory] = useState<Category | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    img: '',
  });
  const [savingProduct, setSavingProduct] = useState(false);
  const [productImageUri, setProductImageUri] = useState<string | null>(null);

  const [expandedCategoryId, setExpandedCategoryId] = useState<number | null>(null);
  const [productsByCategory, setProductsByCategory] = useState<Record<number, Product[]>>({});
  const [productsLoadingId, setProductsLoadingId] = useState<number | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      if (!refreshing) {
        setLoading(true);
      }
      await initDatabase();
      const data = await fetchCategories();
      setCategories(data);
    } catch (error) {
      console.error('Load categories error:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách loại sản phẩm.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const openAddCategoryModal = () => {
    setEditingCategory(null);
    setCategoryName('');
    setCategoryModalVisible(true);
  };

  const openEditCategoryModal = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategoryModalVisible(true);
  };

  const closeCategoryModal = () => {
    setCategoryModalVisible(false);
    setCategoryName('');
    setEditingCategory(null);
  };

  const handleSaveCategory = async () => {
    const trimmed = categoryName.trim();
    if (!trimmed) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên loại sản phẩm.');
      return;
    }
    try {
      setSavingCategory(true);
      let success = false;
      if (editingCategory) {
        success = await updateCategoryById(editingCategory.id, trimmed);
      } else {
        success = await addCategory(trimmed);
      }
      if (success) {
        await loadCategories();
        closeCategoryModal();
        Alert.alert('Thành công', editingCategory ? 'Đã cập nhật loại.' : 'Đã thêm loại mới.');
      } else {
        Alert.alert('Thất bại', 'Không thể lưu loại sản phẩm.');
      }
    } catch (error) {
      console.error('Save category error:', error);
      Alert.alert('Lỗi', 'Không thể lưu loại sản phẩm.');
    } finally {
      setSavingCategory(false);
    }
  };

  const confirmDeleteCategory = (category: Category) => {
    Alert.alert(
      'Xóa loại sản phẩm',
      `Xóa "${category.name}" sẽ xóa toàn bộ sản phẩm thuộc loại này. Bạn chắc chắn chứ?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => handleDeleteCategory(category.id),
        },
      ],
    );
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      setSavingCategory(true);
      const success = await deleteCategoryById(id);
      if (success) {
        await loadCategories();
        setProductsByCategory(prev => {
          const clone = { ...prev };
          delete clone[id];
          return clone;
        });
        if (expandedCategoryId === id) {
          setExpandedCategoryId(null);
        }
        Alert.alert('Thành công', 'Đã xóa loại sản phẩm.');
      } else {
        Alert.alert('Thất bại', 'Không thể xóa loại sản phẩm.');
      }
    } catch (error) {
      console.error('Delete category error:', error);
      Alert.alert('Lỗi', 'Không thể xóa loại sản phẩm.');
    } finally {
      setSavingCategory(false);
    }
  };

  const toggleProducts = async (category: Category) => {
    if (expandedCategoryId === category.id) {
      setExpandedCategoryId(null);
      return;
    }
    setExpandedCategoryId(category.id);
    if (!productsByCategory[category.id]) {
      try {
        setProductsLoadingId(category.id);
        const products = await fetchProductsByCategory(category.id);
        setProductsByCategory(prev => ({ ...prev, [category.id]: products }));
      } catch (error) {
        console.error('Fetch category products error:', error);
        Alert.alert('Lỗi', 'Không thể tải sản phẩm cho loại này.');
      } finally {
        setProductsLoadingId(null);
      }
    }
  };

  const openAddProductModal = (category: Category) => {
    setProductModalCategory(category);
    setProductForm({ name: '', price: '', img: '' });
    setProductImageUri(null);
  };

  const closeProductModal = () => {
    setProductModalCategory(null);
    setProductForm({ name: '', price: '', img: '' });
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
      return null;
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
    if (!productModalCategory) return;
    const trimmedName = productForm.name.trim();
    const trimmedImg = productForm.img.trim();
    const priceValue = Number(productForm.price);

    if (!trimmedName || !priceValue || priceValue <= 0) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên và giá sản phẩm hợp lệ.');
      return;
    }

    if (!productImageUri && !trimmedImg) {
      Alert.alert('Thiếu hình ảnh', 'Vui lòng chọn hình từ thư viện hoặc nhập tên file ảnh.');
      return;
    }

    try {
      setSavingProduct(true);
      const imageValue = productImageUri ?? trimmedImg;
      await addProduct({
        name: trimmedName,
        price: priceValue,
        img: imageValue,
        categoryId: productModalCategory.id,
      });
      Alert.alert('Thành công', 'Đã thêm sản phẩm mới.');
      if (expandedCategoryId === productModalCategory.id) {
        const products = await fetchProductsByCategory(productModalCategory.id);
        setProductsByCategory(prev => ({ ...prev, [productModalCategory.id]: products }));
      }
      closeProductModal();
    } catch (error) {
      console.error('Add product error:', error);
      Alert.alert('Lỗi', 'Không thể thêm sản phẩm.');
    } finally {
      setSavingProduct(false);
    }
  };

  const getCategoryColor = (index: number) => {
    const colors = ['#8B0000', '#DC2626', '#EA580C', '#CA8A04', '#16A34A', '#0891B2', '#7C3AED', '#DB2777'];
    return colors[index % colors.length];
  };

  const renderCategoryItem = ({ item, index }: { item: Category; index: number }) => {
    const isExpanded = expandedCategoryId === item.id;
    const products = productsByCategory[item.id] ?? [];
    const isLoadingProducts = productsLoadingId === item.id;
    const categoryColor = getCategoryColor(index);

    return (
      <View style={styles.categoryCard}>
        <View style={[styles.categoryHeader, { borderLeftColor: categoryColor }]}>
          <View style={styles.categoryInfo}>
            <View style={[styles.categoryIcon, { backgroundColor: `${categoryColor}15` }]}>
              <Ionicons name="pricetag" size={20} color={categoryColor} />
            </View>
            <View>
              <Text style={styles.categoryName}>{item.name}</Text>
              <Text style={styles.categoryMeta}>ID: {item.id} • {products.length} sản phẩm</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.addProductButton}
              onPress={() => openAddProductModal(item)}
            >
              <Ionicons name="add-circle" size={16} color="#FFFFFF" />
              <Text style={styles.addProductButtonText}>SP</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => openEditCategoryModal(item)}
            >
              <Ionicons name="create-outline" size={16} color="#8B0000" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => confirmDeleteCategory(item)}
            >
              <Ionicons name="trash-outline" size={16} color="#DC2626" />
            </TouchableOpacity>
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.expandRow}
          onPress={() => toggleProducts(item)}
        >
          <View style={styles.expandLeft}>
            <Ionicons name={isExpanded ? "chevron-up" : "chevron-down"} size={18} color="#8B0000" />
            <Text style={styles.expandText}>
              {isExpanded ? 'Ẩn sản phẩm' : 'Xem sản phẩm'}
            </Text>
          </View>
          <Text style={styles.productCount}>
            {products.length} sản phẩm
          </Text>
        </TouchableOpacity>
        
        {isExpanded && (
          <View style={styles.productsSection}>
            {isLoadingProducts ? (
              <View style={styles.productsLoading}>
                <ActivityIndicator size="small" color="#8B0000" />
                <Text style={styles.productsLoadingText}>Đang tải sản phẩm...</Text>
              </View>
            ) : products.length === 0 ? (
              <View style={styles.emptyProducts}>
                <Ionicons name="cube-outline" size={32} color="#D1D5DB" />
                <Text style={styles.emptyProductsText}>Chưa có sản phẩm nào</Text>
                <TouchableOpacity
                  style={styles.addProductLink}
                  onPress={() => openAddProductModal(item)}
                >
                  <Text style={styles.addProductLinkText}>Thêm sản phẩm đầu tiên</Text>
                </TouchableOpacity>
              </View>
            ) : (
              products.map(product => {
                const previewSource = getImageSource(product.img);
                return (
                  <View key={product.id} style={styles.productRow}>
                    {previewSource ? (
                      <Image source={previewSource} style={styles.productImage} />
                    ) : (
                      <View style={styles.productImagePlaceholder}>
                        <Ionicons name="image-outline" size={20} color="#9CA3AF" />
                      </View>
                    )}
                    <View style={styles.productInfo}>
                      <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
                      <Text style={styles.productPrice}>
                        {product.price.toLocaleString('vi-VN')} đ
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
                  </View>
                );
              })
            )}
          </View>
        )}
      </View>
    );
  };

  const emptyListComponent = useMemo(() => {
    if (loading) {
      return null;
    }
    return (
      <View style={styles.emptyState}>
        <Ionicons name="pricetags-outline" size={60} color="#D1D5DB" />
        <Text style={styles.emptyTitle}>Chưa có danh mục nào</Text>
        <Text style={styles.emptySubtitle}>
          Tạo danh mục đầu tiên để bắt đầu quản lý sản phẩm
        </Text>
        <TouchableOpacity
          style={styles.addCategoryButtonLarge}
          onPress={openAddCategoryModal}
        >
          <Ionicons name="add-circle" size={20} color="#FFFFFF" />
          <Text style={styles.addCategoryButtonLargeText}>Tạo danh mục đầu tiên</Text>
        </TouchableOpacity>
      </View>
    );
  }, [loading]);

  return (
    <View style={styles.container}>
      <Header />
      <AdminBackButton />
      
      <View style={styles.headerContainer}>
        <View style={styles.titleRow}>
          <Ionicons name="pricetags" size={28} color="#8B0000" />
          <Text style={styles.screenTitle}>Quản lý danh mục</Text>
        </View>
        <Text style={styles.screenSubtitle}>
          Quản lý, thêm mới và xóa các danh mục sản phẩm trong hệ thống
        </Text>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{categories.length}</Text>
          <Text style={styles.statLabel}>Tổng danh mục</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {Object.values(productsByCategory).flat().length}
          </Text>
          <Text style={styles.statLabel}>Sản phẩm hiển thị</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {categories.filter(cat => cat.id === expandedCategoryId).length}
          </Text>
          <Text style={styles.statLabel}>Đang mở rộng</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.addButton}
        onPress={openAddCategoryModal}
      >
        <Ionicons name="add-circle" size={20} color="#FFFFFF" />
        <Text style={styles.addButtonText}>Thêm danh mục mới</Text>
      </TouchableOpacity>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B0000" />
          <Text style={styles.loadingText}>Đang tải danh sách danh mục...</Text>
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={item => String(item.id)}
          renderItem={renderCategoryItem}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadCategories();
              }}
              colors={['#8B0000']}
              tintColor="#8B0000"
            />
          }
          ListEmptyComponent={emptyListComponent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Category Modal */}
      <Modal
        visible={categoryModalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeCategoryModal}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingCategory ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
              </Text>
              <TouchableOpacity onPress={closeCategoryModal} disabled={savingCategory}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Tên danh mục *</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="pricetag-outline" size={18} color="#8B0000" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Nhập tên danh mục"
                  placeholderTextColor="#999"
                  value={categoryName}
                  onChangeText={setCategoryName}
                />
              </View>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={closeCategoryModal}
                disabled={savingCategory}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSave, savingCategory && styles.modalSaveDisabled]}
                onPress={handleSaveCategory}
                disabled={savingCategory}
              >
                {savingCategory ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                    <Text style={styles.modalSaveText}>
                      {editingCategory ? 'Cập nhật' : 'Tạo mới'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Product Modal */}
      <Modal
        visible={!!productModalCategory}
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
                  Thêm sản phẩm cho "{productModalCategory?.name}"
                </Text>
                <TouchableOpacity onPress={closeProductModal} disabled={savingProduct}>
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Tên sản phẩm *</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="cube-outline" size={18} color="#8B0000" style={styles.inputIcon} />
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
                      <Ionicons name="add-circle" size={18} color="#FFFFFF" />
                      <Text style={styles.modalSaveText}>Thêm sản phẩm</Text>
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
  addCategoryButtonLarge: {
    flexDirection: 'row',
    backgroundColor: '#8B0000',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 8,
  },
  addCategoryButtonLargeText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
  categoryCard: {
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
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingLeft: 12,
    borderLeftWidth: 4,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 4,
  },
  categoryMeta: {
    fontSize: 13,
    color: '#6B7280',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addProductButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16A34A',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  addProductButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  expandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  expandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expandText: {
    color: '#8B0000',
    fontWeight: '600',
    fontSize: 14,
  },
  productCount: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  productsSection: {
    marginTop: 8,
  },
  productsLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    justifyContent: 'center',
    gap: 8,
  },
  productsLoadingText: {
    color: '#8B0000',
    fontSize: 14,
  },
  emptyProducts: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyProductsText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    marginBottom: 12,
  },
  addProductLink: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#8B0000',
  },
  addProductLinkText: {
    color: '#8B0000',
    fontSize: 13,
    fontWeight: '600',
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  productImage: {
    width: 48,
    height: 48,
    borderRadius: 12,
    marginRight: 12,
  },
  productImagePlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8B0000',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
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
    flex: 1,
    paddingRight: 12,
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

export default CategoryManagementScreen;