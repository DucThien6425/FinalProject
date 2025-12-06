import { useNavigation } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { 
  Alert, 
  Image, 
  ImageSourcePropType, 
  ScrollView, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View,
  Dimensions 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Category, addToCart, fetchCategories } from '../../database/database';
import { useUser } from './UserContext';
import { HomeStackParamList } from './types';

type DetailsScreenProps = NativeStackScreenProps<HomeStackParamList, 'Details'>;

const { width } = Dimensions.get('window');

const DetailsScreen = ({ route, navigation }: DetailsScreenProps) => {
  const { product } = route.params;
  const { currentUser } = useUser();
  const nav = useNavigation<any>();

  const [categories, setCategories] = useState<Category[]>([]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const loadCategories = async () => {
      const cats = await fetchCategories();
      setCategories(cats);
    };
    loadCategories();
  }, []);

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

  const handleSelectCategory = (id: number) => {
    const selected = categories.find(c => c.id === id);
    if (selected) {
      navigation.navigate('ProductsByCategory', {
        categoryId: selected.id,
        categoryName: selected.name,
      });
    }
  };

  const handleAddToCart = async () => {
    if (!currentUser) {
      Alert.alert('Thông báo', 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ.', [
        {
          text: 'Đăng nhập',
          onPress: () => nav.navigate('Login'),
        },
        { text: 'Huỷ', style: 'cancel' },
      ]);
      return;
    }
    try {
      await addToCart(currentUser.id, product.id, quantity);
      Alert.alert('Thành công', `Đã thêm ${quantity} sản phẩm vào giỏ hàng.`, [
        {
          text: 'Xem giỏ hàng',
          onPress: () => nav.navigate('UserHome', { screen: 'Cart' }),
        },
        { text: 'Tiếp tục', style: 'cancel' },
      ]);
    } catch (error) {
      console.error('Add to cart error:', error);
      Alert.alert('Lỗi', 'Không thể thêm sản phẩm vào giỏ.');
    }
  };

  const increaseQuantity = () => {
    setQuantity(prev => prev + 1);
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const getCategoryName = () => {
    const category = categories.find(c => c.id === product.categoryId);
    return category ? category.name : 'Không xác định';
  };

  return (
    <ScrollView 
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header với nút back */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#8B0000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết sản phẩm</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Ảnh sản phẩm */}
      <View style={styles.imageContainer}>
        <Image
          source={getImageSource(product.img)}
          style={styles.productImage}
          resizeMode="cover"
        />
        <View style={styles.categoryTag}>
          <Text style={styles.categoryTagText}>{getCategoryName()}</Text>
        </View>
      </View>

      {/* Thông tin sản phẩm */}
      <View style={styles.productCard}>
        <Text style={styles.productName}>{product.name}</Text>
        
        <View style={styles.priceSection}>
          <Text style={styles.productPrice}>{product.price.toLocaleString()} đ</Text>
          <View style={styles.stockBadge}>
            <Text style={styles.stockText}>Còn hàng</Text>
          </View>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="cube-outline" size={18} color="#666" />
              <Text style={styles.infoLabel}>Mã SP:</Text>
              <Text style={styles.infoValue}>#{product.id}</Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="grid-outline" size={18} color="#666" />
              <Text style={styles.infoLabel}>Danh mục:</Text>
              <Text style={styles.infoValue}>{getCategoryName()}</Text>
            </View>
          </View>
        </View>

        {/* Mô tả sản phẩm */}
        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>Mô tả sản phẩm</Text>
          <Text style={styles.descriptionText}>
            Sản phẩm chất lượng cao từ Saber Shop, thiết kế dành riêng cho những hiệp sĩ đích thực. 
            Với chất liệu bền bỉ và kiểu dáng tinh tế, sản phẩm này sẽ đồng hành cùng bạn trong mọi hành trình.
          </Text>
        </View>

        {/* Chọn số lượng */}
        <View style={styles.quantitySection}>
          <Text style={styles.sectionTitle}>Số lượng</Text>
          <View style={styles.quantityControl}>
            <TouchableOpacity 
              style={[styles.quantityButton, quantity === 1 && styles.quantityButtonDisabled]}
              onPress={decreaseQuantity}
              disabled={quantity === 1}
            >
              <Ionicons name="remove" size={20} color={quantity === 1 ? "#CCC" : "#8B0000"} />
            </TouchableOpacity>
            <View style={styles.quantityDisplay}>
              <Text style={styles.quantityText}>{quantity}</Text>
            </View>
            <TouchableOpacity 
              style={styles.quantityButton}
              onPress={increaseQuantity}
            >
              <Ionicons name="add" size={20} color="#8B0000" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sản phẩm cùng danh mục */}
        <View style={styles.relatedSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sản phẩm cùng danh mục</Text>
            <TouchableOpacity 
              style={styles.seeAllButton}
              onPress={() => handleSelectCategory(product.categoryId)}
            >
              <Text style={styles.seeAllText}>Xem tất cả</Text>
              <Ionicons name="arrow-forward" size={16} color="#8B0000" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.categoryChips}>
            {categories.filter(cat => cat.id !== product.categoryId).slice(0, 3).map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={styles.categoryChip}
                onPress={() => handleSelectCategory(cat.id)}
              >
                <Text style={styles.categoryChipText}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Nút hành động */}
      <View style={styles.actionBar}>
        <TouchableOpacity 
          style={styles.addToCartButton}
          onPress={handleAddToCart}
        >
          <Ionicons name="cart" size={20} color="#FFF" />
          <Text style={styles.addToCartText}>Thêm vào giỏ hàng</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.buyNowButton}
          onPress={() => {
            handleAddToCart();
            nav.navigate('UserHome', { screen: 'Cart' });
          }}
        >
          <Text style={styles.buyNowText}>Mua ngay</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F5F5F5',
    minHeight: '100%',
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  imageContainer: {
    position: 'relative',
    height: 300,
    backgroundColor: '#FFF',
    marginBottom: 12,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  categoryTag: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(139, 0, 0, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryTagText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  productCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginHorizontal: 12,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 12,
  },
  priceSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  productPrice: {
    fontSize: 24,
    fontWeight: '900',
    color: '#8B0000',
  },
  stockBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  stockText: {
    color: '#166534',
    fontSize: 12,
    fontWeight: '600',
  },
  infoSection: {
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    marginRight: 4,
  },
  infoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
  },
  descriptionSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#666',
  },
  quantitySection: {
    marginBottom: 24,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 140,
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  quantityButtonDisabled: {
    opacity: 0.5,
  },
  quantityDisplay: {
    width: 60,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  relatedSection: {
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    fontSize: 14,
    color: '#8B0000',
    fontWeight: '600',
    marginRight: 4,
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F8F8F8',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  categoryChipText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  actionBar: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    gap: 12,
  },
  addToCartButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#8B0000',
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  addToCartText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  buyNowButton: {
    flex: 1,
    backgroundColor: '#DC2626',
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buyNowText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default DetailsScreen;