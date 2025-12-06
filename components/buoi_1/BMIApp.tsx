import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

const BMIApp = () => {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bmi, setBmi] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [color, setColor] = useState("#000");

  const calculateBMI = () => {
    const h = parseFloat(height) / 100; // cm → m
    const w = parseFloat(weight);

    if (!h || !w || h <= 0 || w <= 0) {
      setBmi(null);
      setStatus("Please enter valid height and weight!");
      setColor("#555");
      return;
    }

    const bmiValue = w / (h * h);
    setBmi(parseFloat(bmiValue.toFixed(1)));

    if (bmiValue < 18.5) {
      setStatus("Underweight");
      setColor("#0096FF");
    } else if (bmiValue < 25) {
      setStatus("Normal");
      setColor("#00C851");
    } else if (bmiValue < 30) {
      setStatus("Overweight");
      setColor("#FF8800");
    } else {
      setStatus("Obese");
      setColor("#FF4444");
    }
  };

  const reset = () => {
    setHeight("");
    setWeight("");
    setBmi(null);
    setStatus("");
    setColor("#000");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
    >
      <Text style={styles.title}>BMI Calculator</Text>

      <TextInput
        style={styles.input}
        keyboardType="numeric"
        placeholder="Height (cm)"
        value={height}
        onChangeText={setHeight}
      />
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        placeholder="Weight (kg)"
        value={weight}
        onChangeText={setWeight}
      />

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.calcButton} onPress={calculateBMI}>
          <Text style={styles.buttonText}>Calculate</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.resetButton} onPress={reset}>
          <Text style={styles.buttonText}>Reset</Text>
        </TouchableOpacity>
      </View>

      {bmi && (
        <View style={[styles.resultBox, { borderColor: color }]}>
          <Text style={[styles.resultText, { color }]}>BMI: {bmi}</Text>
          <Text style={[styles.resultStatus, { color }]}>{status}</Text>
        </View>
      )}

      {!bmi && status && (
        <Text style={[styles.warning, { color }]}>{status}</Text>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#222",
  },
  input: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
    textAlign: "center",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  calcButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  resetButton: {
    backgroundColor: "#FF3B30",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  resultBox: {
    marginTop: 30,
    borderWidth: 2,
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    backgroundColor: "#fff",
  },
  resultText: {
    fontSize: 24,
    fontWeight: "bold",
  },
  resultStatus: {
    fontSize: 18,
    marginTop: 5,
  },
  warning: {
    marginTop: 20,
    fontSize: 16,
    fontStyle: "italic",
  },
});

export default BMIApp;
