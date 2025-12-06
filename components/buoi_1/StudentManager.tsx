import React, { useState } from "react";
import { View, Text, TextInput, Button, FlatList, TouchableOpacity, Alert, StyleSheet } from "react-native";

type Student = {
  id: number;
  name: string;
  age: number;
  grade: number;
};

const StudentManager = () => {
  const [students, setStudents] = useState<Student[]>([
    { id: 1, name: "An", age: 18, grade: 8 },
    { id: 2, name: "Bình", age: 19, grade: 7 },
    { id: 3, name: "Cường", age: 20, grade: 9 },
    { id: 4, name: "Dương", age: 17, grade: 6 },
    { id: 5, name: "Hà", age: 18, grade: 8.5 },
  ]);

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [grade, setGrade] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchText, setSearchText] = useState("");

  // ------------------ 1️ HÀM THÊM SINH VIÊN ------------------
  const addStudent = () => {
    if (!name || !age || !grade) {
      Alert.alert("Lỗi", "Vui lòng nhập đủ thông tin");
      return;
    }
    const newStudent: Student = {
      id: students.length + 1,
      name,
      age: Number(age),
      grade: Number(grade),
    };
    setStudents([...students, newStudent]);
    setName("");
    setAge("");
    setGrade("");
  };

  // ------------------ HÀM SỬA SINH VIÊN ------------------
  const editStudent = (student: Student) => {
    setName(student.name);
    setAge(student.age.toString());
    setGrade(student.grade.toString());
    setEditingId(student.id);
  };

  // ------------------ HÀM CẬP NHẬT SAU KHI SỬA ------------------
  const updateStudent = () => {
    if (editingId === null) return;
    const updatedList = students.map((stu) =>
      stu.id === editingId
        ? { ...stu, name, age: Number(age), grade: Number(grade) }
        : stu
    );
    setStudents(updatedList);
    setEditingId(null);
    setName("");
    setAge("");
    setGrade("");
  };

  // ------------------ HÀM XÓA SINH VIÊN ------------------
  const deleteStudent = (id: number) => {
    Alert.alert("Xác nhận", "Bạn có chắc muốn xóa sinh viên này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        onPress: () => setStudents(students.filter((s) => s.id !== id)),
      },
    ]);
  };

  // ------------------ HÀM SẮP XẾP THEO ĐIỂM ------------------
  const sortByGrade = () => {
    const sorted = [...students].sort((a, b) => b.grade - a.grade);
    setStudents(sorted);
  };

  // ------------------ HÀM LỌC SINH VIÊN CÓ ĐIỂM >= 8 ------------------
  const filterHighGrade = () => {
    const filtered = students.filter((s) => s.grade >= 8);
    setStudents(filtered);
  };

  // ------------------ 7️ HÀM TÌM KIẾM SINH VIÊN THEO TÊN ------------------
  const searchStudent = () => {
    if (!searchText) return;
    const result = students.filter((s) =>
      s.name.toLowerCase().includes(searchText.toLowerCase())
    );
    setStudents(result);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quản Lý Sinh Viên</Text>

      <TextInput
        style={styles.input}
        placeholder="Tên sinh viên"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Tuổi"
        keyboardType="numeric"
        value={age}
        onChangeText={setAge}
      />
      <TextInput
        style={styles.input}
        placeholder="Điểm"
        keyboardType="numeric"
        value={grade}
        onChangeText={setGrade}
      />

      {editingId ? (
        <Button title="Cập nhật sinh viên" onPress={updateStudent} />
      ) : (
        <Button title="Thêm sinh viên" onPress={addStudent} />
      )}

      <View style={styles.buttonRow}>
        <Button title="Sắp xếp theo điểm" onPress={sortByGrade} />
        <Button title="Lọc điểm >= 8" onPress={filterHighGrade} />
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.inputSearch}
          placeholder="Tìm sinh viên theo tên..."
          value={searchText}
          onChangeText={setSearchText}
        />
        <Button title="Tìm" onPress={searchStudent} />
      </View>

      <FlatList
        data={students}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.item}>
            <Text>
              {index + 1}. {item.name} | Tuổi: {item.age} | Điểm: {item.grade}
            </Text>
            <View style={styles.row}>
              <TouchableOpacity onPress={() => editStudent(item)}>
                <Text style={styles.edit}>Sửa</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteStudent(item.id)}>
                <Text style={styles.delete}>Xóa</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
};

export default StudentManager;

// ------------------ STYLES ------------------
const styles = StyleSheet.create({
  container: { padding: 20, flex: 1, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
  input: {
    borderWidth: 1,
    padding: 8,
    marginBottom: 8,
    borderRadius: 5,
    borderColor: "#ccc",
  },
  inputSearch: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#aaa",
    marginRight: 10,
    padding: 8,
    borderRadius: 5,
  },
  buttonRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 10 },
  searchRow: { flexDirection: "row", alignItems: "center", marginVertical: 10 },
  item: {
    backgroundColor: "#f1f1f1",
    padding: 10,
    marginVertical: 5,
    borderRadius: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  row: { flexDirection: "row" },
  edit: { color: "blue", marginRight: 10 },
  delete: { color: "red" },
});
