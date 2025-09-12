import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { useApp } from '../../context/AppContext';

export default function SettingsScreen() {
  const { state, logout, resetData } = useApp();
  const navigation = useNavigation();
  const email = state?.auth?.user?.email;

  const onReset = () => {
    Alert.alert(
      'Reset App Data',
      'This will delete all employees and attendance records. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: resetData },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top','bottom']}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <Ionicons name="menu" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.title}>Settings</Text>
        </View>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Shop</Text>
        <Text style={styles.value}>Stanly's Hot Spot</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Signed in as</Text>
        <Text style={styles.value}>{email || '—'}</Text>
      </View>

      <TouchableOpacity style={[styles.button, { backgroundColor: '#ef4444' }]} onPress={logout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.button, { backgroundColor: '#f59e0b' }]} onPress={onReset}>
        <Text style={styles.buttonText}>Reset App Data</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  headerRow: { marginBottom: 8 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  menuBtn: { padding: 6, marginRight: 8, borderRadius: 8, backgroundColor: '#f3f4f6' },
  title: { fontSize: 22, fontWeight: '700' },
  card: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  label: { color: '#6b7280' },
  value: { fontSize: 16, fontWeight: '600', marginTop: 2 },
  button: { marginTop: 16, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
  buttonText: { color: '#fff', fontWeight: '700' },
});
