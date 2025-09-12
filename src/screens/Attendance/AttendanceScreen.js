import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions } from '@react-navigation/native';
import { useApp, useEmployeesArray, getEmployeeStatusForDate } from '../../context/AppContext';

export default function AttendanceScreen({ navigation }) {
  const employees = useEmployeesArray();
  const { state, clockIn, clockOut } = useApp();

  return (
    <SafeAreaView style={styles.container} edges={['top','bottom']}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <Ionicons name="menu" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.title}>Attendance</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('DayView')} style={styles.secondaryBtn}>
          <Text style={styles.secondaryText}>Day View</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={employees}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>Add employees to start marking attendance</Text>}
        renderItem={({ item }) => {
          const status = getEmployeeStatusForDate(state, item.id);
          const isIn = status.status === 'in';
          return (
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.meta}>{isIn ? `In since ${new Date(status.since).toLocaleTimeString()}` : 'Not clocked in'}</Text>
              </View>
              {isIn ? (
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#f59e0b' }]} onPress={() => clockOut(item.id)}>
                  <Text style={styles.actionText}>Clock Out</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#10b981' }]} onPress={() => clockIn(item.id)}>
                  <Text style={styles.actionText}>Clock In</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  menuBtn: { padding: 6, marginRight: 8, borderRadius: 8, backgroundColor: '#f3f4f6' },
  title: { fontSize: 20, fontWeight: '700' },
  secondaryBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: '#f3f4f6' },
  secondaryText: { color: '#111827', fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  name: { fontSize: 16, fontWeight: '600' },
  meta: { color: '#6b7280', marginTop: 4 },
  actionBtn: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8 },
  actionText: { color: '#fff', fontWeight: '700' },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 24 },
});
