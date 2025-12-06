import React from "react";
import { View, Text, StyleSheet } from "react-native";

const RowTextExample = () => {
  return (
    <View style={styles.container}>
      <View style={[styles.item, { backgroundColor: "#ffadad" }]}>
        <Text style={styles.text}>Section 1</Text>
      </View>
      <View style={[styles.item, { backgroundColor: "#ffd6a5" }]}>
        <Text style={styles.text}>Section 2</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
  },
  item: {
    flex: 1,
    justifyContent: "center", 
    alignItems: "center", 
  },
  text: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center", 
  },
});

export default RowTextExample;
