import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions } from '@react-navigation/native';
import { useApp } from '../../context/AppContext';

export default function EmployeeFormScreen({ route, navigation }) {
  const { state, addEmployee, updateEmployee } = useApp();
  const id = route?.params?.id;
  const editing = !!id;
  const existing = useMemo(() => (id ? state.employees[id] : null), [id, state.employees]);

  const [name, setName] = useState(existing?.name || '');
  const [nic, setNic] = useState(existing?.nic || '');
  const [address, setAddress] = useState(existing?.address || '');
  const [email, setEmail] = useState(existing?.email || '');
  const [mobile, setMobile] = useState(existing?.mobile || '');

  const onSave = () => {
    if (!name || !nic || !mobile) {
      Alert.alert('Missing fields', 'Please fill name, NIC, and mobile number.');
      return;
    }
    const data = { name, nic, address, email, mobile };
    if (editing) {
      updateEmployee(id, data);
    } else {
      addEmployee(data);
    }
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top','bottom']}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <Ionicons name="menu" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.title}>{editing ? 'Edit Employee' : 'Add Employee'}</Text>
        </View>
      </View>
      <TextInput style={styles.input} placeholder="Full Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="NIC" value={nic} onChangeText={setNic} />
      <TextInput style={styles.input} placeholder="Address" value={address} onChangeText={setAddress} />
      <TextInput style={styles.input} placeholder="Email (optional)" value={email} onChangeText={setEmail} autoCapitalize='none' keyboardType='email-address' />
      <TextInput style={styles.input} placeholder="Mobile Number" value={mobile} onChangeText={setMobile} keyboardType='phone-pad' />
      <TouchableOpacity style={styles.button} onPress={onSave}>
        <Text style={styles.buttonText}>Save</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  menuBtn: { padding: 6, marginRight: 8, borderRadius: 8, backgroundColor: '#f3f4f6' },
  title: { fontSize: 18, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 12, marginBottom: 12 },
  button: { backgroundColor: '#10b981', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
