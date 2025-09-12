import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions } from '@react-navigation/native';
import { useApp, useEmployeesArray } from '../../context/AppContext';

export default function EmployeeListScreen({ navigation }) {
  const employees = useEmployeesArray();
  const { deleteEmployee, logout } = useApp();

  const confirmDelete = (id) => {
    Alert.alert('Delete Employee', 'Are you sure you want to delete this employee?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteEmployee(id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top','bottom']}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <Ionicons name="menu" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.title}>Employees</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('EmployeeForm')} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={employees}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No employees yet</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>NIC: {item.nic}  |  {item.mobile}</Text>
            </View>
            <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.navigate('EmployeeForm', { id: item.id })}>
              <Text style={styles.linkText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.linkBtn, { marginLeft: 8 }]} onPress={() => confirmDelete(item.id)}>
              <Text style={[styles.linkText, { color: '#ef4444' }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  menuBtn: { padding: 6, marginRight: 8, borderRadius: 8, backgroundColor: '#f3f4f6' },
  title: { fontSize: 20, fontWeight: '700' },
  addBtn: { backgroundColor: '#10b981', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  addBtnText: { color: '#fff', fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  name: { fontSize: 16, fontWeight: '600' },
  meta: { color: '#6b7280', marginTop: 4 },
  linkBtn: { paddingVertical: 6, paddingHorizontal: 8, borderRadius: 6, backgroundColor: '#f3f4f6' },
  linkText: { color: '#0ea5e9', fontWeight: '600' },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 24 },
  logoutBtn: { alignSelf: 'center', marginVertical: 16, paddingVertical: 10, paddingHorizontal: 16, backgroundColor: '#e5e7eb', borderRadius: 8 },
  logoutText: { color: '#111827', fontWeight: '600' },
});
