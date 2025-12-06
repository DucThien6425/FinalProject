import React, { useState } from 'react';
import { View, Text, TextInput, Button } from 'react-native';

export default function LinearEquationSolver() {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [result, setResult] = useState('');

  const solveEquation = () => {
    const A = parseFloat(a);
    const B = parseFloat(b);

    if (isNaN(A) || isNaN(B)) {
      setResult('Vui lòng nhập số hợp lệ cho a và b');
      return;
    }

    if (A === 0 && B === 0) {
      setResult('Phương trình vô số nghiệm');
    } else if (A === 0 && B !== 0) {
      setResult('Phương trình vô nghiệm');
    } else {
      const x = -B / A;
      setResult(`Nghiệm: x = ${x}`);
    }
  };

  return (
    <View style={{ padding: 20, marginTop: 50 }}>
      <Text>Giải phương trình bậc nhất: a·x + b = 0</Text>

      <TextInput
        placeholder="Nhập a"
        value={a}
        onChangeText={setA}
        keyboardType="numeric"
        style={{ borderWidth: 1, marginVertical: 10, padding: 5 }}
      />

      <TextInput
        placeholder="Nhập b"
        value={b}
        onChangeText={setB}
        keyboardType="numeric"
        style={{ borderWidth: 1, marginVertical: 10, padding: 5 }}
      />

      <Button title="Giải" onPress={solveEquation} />

      <Text style={{ marginTop: 20 }}>{result}</Text>
    </View>
  );
}
