import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";

const Product = () => {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Header</Text>
      </View>

      {/* Body (Danh sách sản phẩm) */}
      <ScrollView contentContainerStyle={styles.productContainer}>
        {/* Sản phẩm 1 */}
        <View style={styles.productBox}>
          <Image
            source={{
              uri: "https://www.elleman.vn/wp-content/uploads/2020/03/26/174263/1-giay-sneaker-trang-elleman.jpg",
            }}
            style={styles.image}
          />
          <Text style={styles.productName}>Giày thể thao</Text>
          <Text style={styles.price}>299.000₫</Text>

          {/* Nút Mua ngay */}
          <TouchableOpacity style={styles.buyButton}>
            <Text style={styles.buyText}>Mua ngay</Text>
          </TouchableOpacity>
        </View>

        {/* Sản phẩm 2 */}
        <View style={styles.productBox}>
          <Image
            source={{
              uri: "https://www.elleman.vn/wp-content/uploads/2020/03/26/174263/1-giay-sneaker-trang-elleman.jpg",
            }}
            style={styles.image}
          />
          <Text style={styles.productName}>Giày thể thao</Text>
          <Text style={styles.price}>299.000₫</Text>

          <TouchableOpacity style={styles.buyButton}>
            <Text style={styles.buyText}>Mua ngay</Text>
          </TouchableOpacity>
        </View>

        {/* Sản phẩm 3 */}
        <View style={styles.productBox}>
          <Image
            source={{
              uri: "https://www.elleman.vn/wp-content/uploads/2020/03/26/174263/1-giay-sneaker-trang-elleman.jpg",
            }}
            style={styles.image}
          />
          <Text style={styles.productName}>Giày thể thao</Text>
          <Text style={styles.price}>299.000₫</Text>

          <TouchableOpacity style={styles.buyButton}>
            <Text style={styles.buyText}>Mua ngay</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.productBox}>
          <Image
            source={{
              uri: "https://www.elleman.vn/wp-content/uploads/2020/03/26/174263/1-giay-sneaker-trang-elleman.jpg",
            }}
            style={styles.image}
          />
          <Text style={styles.productName}>Giày thể thao</Text>
          <Text style={styles.price}>299.000₫</Text>

          <TouchableOpacity style={styles.buyButton}>
            <Text style={styles.buyText}>Mua ngay</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.productBox}>
          <Image
            source={{
              uri: "https://www.elleman.vn/wp-content/uploads/2020/03/26/174263/1-giay-sneaker-trang-elleman.jpg",
            }}
            style={styles.image}
          />
          <Text style={styles.productName}>Giày thể thao</Text>
          <Text style={styles.price}>299.000₫</Text>

          <TouchableOpacity style={styles.buyButton}>
            <Text style={styles.buyText}>Mua ngay</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.productBox}>
          <Image
            source={{
              uri: "https://www.elleman.vn/wp-content/uploads/2020/03/26/174263/1-giay-sneaker-trang-elleman.jpg",
            }}
            style={styles.image}
          />
          <Text style={styles.productName}>Giày thể thao</Text>
          <Text style={styles.price}>299.000₫</Text>

          <TouchableOpacity style={styles.buyButton}>
            <Text style={styles.buyText}>Mua ngay</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.productBox}>
          <Image
            source={{
              uri: "https://www.elleman.vn/wp-content/uploads/2020/03/26/174263/1-giay-sneaker-trang-elleman.jpg",
            }}
            style={styles.image}
          />
          <Text style={styles.productName}>Giày thể thao</Text>
          <Text style={styles.price}>299.000₫</Text>

          <TouchableOpacity style={styles.buyButton}>
            <Text style={styles.buyText}>Mua ngay</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.productBox}>
          <Image
            source={{
              uri: "https://www.elleman.vn/wp-content/uploads/2020/03/26/174263/1-giay-sneaker-trang-elleman.jpg",
            }}
            style={styles.image}
          />
          <Text style={styles.productName}>Giày thể thao</Text>
          <Text style={styles.price}>299.000₫</Text>

          <TouchableOpacity style={styles.buyButton}>
            <Text style={styles.buyText}>Mua ngay</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.productBox}>
          <Image
            source={{
              uri: "https://www.elleman.vn/wp-content/uploads/2020/03/26/174263/1-giay-sneaker-trang-elleman.jpg",
            }}
            style={styles.image}
          />
          <Text style={styles.productName}>Giày thể thao</Text>
          <Text style={styles.price}>299.000₫</Text>

          <TouchableOpacity style={styles.buyButton}>
            <Text style={styles.buyText}>Mua ngay</Text>
          </TouchableOpacity>
        </View>
        
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Footer</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: "gold",
    paddingVertical: 20,
    alignItems: "center",
  },
  headerText: {
    fontSize: 22,
    fontWeight: "bold",
  },
  productContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    paddingVertical: 10,
  },
  productBox: {
    width: "30%",
    backgroundColor: "#fafafa",
    borderRadius: 10,
    alignItems: "center",
    padding: 10,
    marginVertical: 10,
    borderColor: "#ddd",
    borderWidth: 1,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 10,
  },
  productName: {
    marginTop: 5,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  price: {
    color: "gray",
    fontSize: 13,
  },
  buyButton: {
    marginTop: 8,
    backgroundColor: "#ff4d4d",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  buyText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  footer: {
    backgroundColor: "pink",
    paddingVertical: 20,
    alignItems: "center",
  },
  footerText: {
    fontSize: 18,
    fontWeight: "bold",
  },
});

export default Product;
