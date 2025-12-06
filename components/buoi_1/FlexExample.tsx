import React from "react";
import { View, StyleSheet } from "react-native";

const FlexExample = () => {
  return (
    <View style={styles.container}>
      <View style={[styles.box, { backgroundColor: "tomato" }]} />
      <View style={[styles.box, { backgroundColor: "skyblue" }]} />
      <View style={[styles.box, { backgroundColor: "limegreen" }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1, 
    flexDirection: "column", 
  },
  box: {
    flex: 1, 
  },
});

export default FlexExample;
