// Header.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const Header = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>ABC Store</Text>
      <View style={styles.menu}>
        <TouchableOpacity onPress={() => navigation.navigate('Home' as never)}>
          <Text style={styles.menuText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('About' as never)}>
          <Text style={styles.menuText}>Giới thiệu</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#E91E63',
  },
  logo: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  menu: { flexDirection: 'row' },
  menuText: { color: '#fff', marginHorizontal: 10, fontWeight: 'bold' },
});

export default Header;