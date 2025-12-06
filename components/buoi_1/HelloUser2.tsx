import React, { useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';

const HelloUser2 = () => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');

  const handlePress = () => {
    if (name.trim() === '' || age.trim() === '') {
      Alert.alert('Vui lòng nhập đầy đủ thông tin!');
      return;
    }
    Alert.alert(`Hello ${name} - ${age} tuổi!`);
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 20,
      }}
    >
      <Text style={{ fontSize: 22, marginBottom: 20 }}>Nhập thông tin của bạn</Text>

      <TextInput
        placeholder="Nhập tên"
        value={name}
        onChangeText={setName}
        style={{
          width: '80%',
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 10,
          marginBottom: 15,
        }}
      />

      <TextInput
        placeholder="Nhập tuổi"
        value={age}
        onChangeText={setAge}
        keyboardType="numeric"
        style={{
          width: '80%',
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 10,
          marginBottom: 20,
        }}
      />

      <TouchableOpacity
        onPress={handlePress}
        style={{
          backgroundColor: '#4CAF50',
          paddingVertical: 12,
          paddingHorizontal: 24,
          borderRadius: 12,
        }}
      >
        <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
          Nhấn vào đây
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default HelloUser2;
