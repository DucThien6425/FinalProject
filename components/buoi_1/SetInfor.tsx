import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

const SetInfor = () => {
  const [name, setName] = useState('Co Hai Bao');
  const [age, setAge] = useState('12');

  return (
    <View style={{ marginTop: 20, padding:10 }} >
      <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Information</Text>
      <Text>Name: {name}</Text>
      <Text>Age: {age}</Text>

      <ChildComponent name={name} age={age} setName={setName} setAge={setAge} />
    </View>
  )
}

export default SetInfor;

export const ChildComponent = ({ name, age, setName, setAge }: {
  name: string;
  age: string;
  setName: (name: string) => void;
  setAge: (age: string) => void;
}) => {
  return (
    <View style={{ marginTop: 20, padding:10 }}>
      <Text style={{ fontSize: 16, fontWeight: 'bold' }}>ChildComponent</Text>

      <TextInput
        placeholder="Enter your name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />

      <TextInput
        placeholder="Enter your age"
        value={age}
        onChangeText={setAge}
        keyboardType="numeric"
        style={styles.input}
      />
    </View>
  )
}
const styles = StyleSheet.create({
    input: {
        borderWidth: 1,
          borderColor: '#ccc',
          marginVertical: 8,
          padding: 8,
          borderRadius: 5,
    }
})