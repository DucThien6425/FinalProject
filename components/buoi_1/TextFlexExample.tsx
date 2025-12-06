import React from "react";
import { View, Text, StyleSheet } from "react-native";

const TextFlexExample = () => {
  return (
    <View style={styles.container}>
      <View style={[styles.section, { backgroundColor: "#ff9a9e" }]}>
        <Text style={styles.text}>Section 1</Text>
      </View>

      <View style={[styles.section, {backgroundColor: "#a1c4fd" }]}>
        <Text style={styles.text}>Section 2</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#6e0d0dff",
  },
});

export default TextFlexExample;
