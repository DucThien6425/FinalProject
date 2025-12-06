import React from "react";
import { View, Text, StyleSheet } from "react-native";

const GridExample = () => {
  return (
    <View style={styles.container}>
      {/* Hàng 1 */}
      <View style={styles.row}>
        <View style={[styles.box, { backgroundColor: "#ffadad" }]}>
          <Text style={styles.text}>1</Text>
        </View>
        <View style={[styles.box, { backgroundColor: "#ffd6a5" }]}>
          <Text style={styles.text}>2</Text>
        </View>
        <View style={[styles.box, { backgroundColor: "#fdffb6" }]}>
          <Text style={styles.text}>3</Text>
        </View>
      </View>

      {/* Hàng 2 */}
      <View style={styles.row}>
        <View style={[styles.box, { backgroundColor: "#caffbf" }]}>
          <Text style={styles.text}>4</Text>
        </View>
        <View style={[styles.box, { backgroundColor: "#9bf6ff" }]}>
          <Text style={styles.text}>5</Text>
        </View>
        <View style={[styles.box, { backgroundColor: "#a0c4ff" }]}>
          <Text style={styles.text}>6</Text>
        </View>
      </View>

      {/* Hàng 3 */}
      <View style={styles.row}>
        <View style={[styles.box, { backgroundColor: "#bdb2ff" }]}>
          <Text style={styles.text}>7</Text>
        </View>
        <View style={[styles.box, { backgroundColor: "#ffc6ff" }]}>
          <Text style={styles.text}>8</Text>
        </View>
        <View style={[styles.box, { backgroundColor: "#fffffc" }]}>
          <Text style={styles.text}>9</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1, 
    backgroundColor: "#f5f5f5",
  },
  row: {
    flex: 1, 
    flexDirection: "row", 
  },
  box: {
    flex: 1, 
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#afaf1fff",
  },
  text: {
    fontSize: 24,
    fontWeight: "bold",
  },
});

export default GridExample;
