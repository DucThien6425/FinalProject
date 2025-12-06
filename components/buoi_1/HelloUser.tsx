import React from 'react';
import { View, Text, StyleSheet, Button, Alert } from 'react-native';

// Định nghĩa interface cho props
interface HelloUserProps {
  name: string;
  age: number;
}

// Component nhận props name và age
const HelloUser: React.FC<HelloUserProps> = ({ name, age }) => {
  const handlePress = () => {
    Alert.alert(`Hello ${name} - ${age} tuổi!`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Hello {name}
      </Text>
      <Button title="Nhấn vào đây" onPress={handlePress} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  text: {
    fontSize: 22,
    marginBottom: 20,
  },
  
});

export default HelloUser;
