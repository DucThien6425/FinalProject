import React, { useState, useRef } from "react";
import { View, Text, TextInput, StyleSheet, Alert, TouchableOpacity } from "react-native";

const PtBacNhat = () => {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState<string | null>(null);

  const inputARef = useRef<TextInput>(null);
  const inputBRef = useRef<TextInput>(null);

  const handleSolve = () => {
    const numA = parseFloat(a);
    const numB = parseFloat(b);

    if (a.trim() === "") {
      Alert.alert("Lỗi", "Vui lòng nhập giá trị a!");
      inputARef.current?.focus();
      return;
    }

    if (b.trim() === "") {
      Alert.alert("Lỗi", "Vui lòng nhập giá trị b!");
      inputBRef.current?.focus();
      return;
    }

    if (isNaN(numA) || isNaN(numB)) {
      Alert.alert("Lỗi", "Giá trị nhập phải là số!");
      setA("");
      setB("");
      setResult(null);
      inputARef.current?.focus();
      return;
    }

    if (numA === 0) {
      if (numB === 0) {
        setResult("Phương trình có vô số nghiệm");
      } else {
        setResult("Phương trình vô nghiệm");
      }
    } else {
      const x = (-numB / numA).toFixed(2);
      setResult(`Nghiệm x = ${x}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Giải phương trình bậc nhất: ax + b = 0</Text>

      <TextInput
        ref={inputARef}
        style={styles.input}
        placeholder="Nhập a"
        keyboardType="numeric"
        value={a}
        onChangeText={setA}
      />
      <TextInput
        ref={inputBRef}
        style={styles.input}
        placeholder="Nhập b"
        keyboardType="numeric"
        value={b}
        onChangeText={setB}
      />

      <TouchableOpacity style={styles.button} onPress={handleSolve}>
        <Text style={styles.buttonText}>Giải Phương Trình</Text>
      </TouchableOpacity>

      {result && (
        <View style={styles.resultContainer}>
          <View style={styles.resultBox}>
            <Text style={styles.result}>{result}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#F9F5FF", // nền tím pastel nhạt
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#6C5DD3", // tím đậm sang trọng
  },
  input: {
    borderWidth: 1,
    borderColor: "#D8B4FE", // viền tím nhạt
    borderRadius: 10,
    width: "80%",
    padding: 12,
    marginBottom: 12,
    textAlign: "center",
    backgroundColor: "#fff",
    fontSize: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  button: {
    backgroundColor: "#A78BFA", // tím pastel nhẹ
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  resultContainer: {
    marginTop: 30,
    width: "85%",
    backgroundColor: "#EDE9FE", // tím pastel sáng
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  resultBox: {
    backgroundColor: "#DDD6FE", // khung kết quả tím nhạt
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    width: "100%",
  },
  result: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    color: "#6C5DD3", // chữ tím đậm
  },
});

export default PtBacNhat;
