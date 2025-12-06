import { StyleSheet, Text, View, Image, ImageSourcePropType, TouchableOpacity } from 'react-native'
import React from 'react'

type Product = {
  id: number;
  name: string;
  price: number;
  image: ImageSourcePropType;
};

const Card = ({ name, price, image }: Product) => {
  return (
    <View style={styles.container}>
      <Image source={image} style={styles.boxImg} />
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.price}>{price}₫</Text>
      <TouchableOpacity style={styles.button}>
        <Text style={styles.text}>Mua Ngay</Text>
      </TouchableOpacity>
    </View>
  );
};

const ArrayProducts = () => {
  const productList: Product[] = [
    { id: 1, name: 'Sản phẩm 1', price: 12000, image: require('../../assets/images/products/images.jpg') },
    { id: 2, name: 'Sản phẩm 2', price: 13000, image: require('../../assets/images/products/images.jpg') },
    { id: 3, name: 'Sản phẩm 3', price: 14000, image: require('../../assets/images/products/images.jpg') },
    { id: 4, name: 'Sản phẩm 4', price: 15000, image: require('../../assets/images/products/images.jpg') },
    { id: 5, name: 'Sản phẩm 5', price: 16000, image: require('../../assets/images/products/images.jpg') },
    { id: 6, name: 'Sản phẩm 6', price: 17000, image: require('../../assets/images/products/images.jpg') },
    { id: 7, name: 'Sản phẩm 7', price: 18000, image: require('../../assets/images/products/images.jpg') },
    { id: 8, name: 'Sản phẩm 8', price: 19000, image: require('../../assets/images/products/images.jpg') },
    { id: 9, name: 'Sản phẩm 9', price: 20000, image: require('../../assets/images/products/images.jpg') },
  ];

  return (
    <View style={styles.productList}>
      {productList.map((item) => (
        <Card key={item.id} {...item} />
      ))}
    </View>
  );
};

export default ArrayProducts;

const styles = StyleSheet.create({
  container: {
    width: '30%',
    height: '32%',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 15,
    backgroundColor: '#FFF',
    padding: 5,
  },
  boxImg: {
    width: 90,
    height: 60,
    borderRadius: 8,
  },
  productList: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    justifyContent: 'center',
    paddingTop: 10,
  },
  button: {
    backgroundColor: '#B7A3E3',
    width: 70,
    height: 30,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
  },
  text: {
    fontSize: 14,
    color: '#FFF1CB',
  },
  name: {
    color: '#FF8F8F',
    fontWeight: '600',
  },
  price: {
    color: '#CD2C58',
  },
});
