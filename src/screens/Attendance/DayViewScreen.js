import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useApp, getDailyAttendance, msToTimeStr } from '../../context/AppContext';

export default function DayViewScreen() {
  const { state } = useApp();
  const navigation = useNavigation();
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  const dateKey = useMemo(() => date.toISOString().slice(0, 10), [date]);
  const day = useMemo(() => getDailyAttendance(state, dateKey), [state, dateKey]);

  return (
    <SafeAreaView style={styles.container} edges={['top','bottom']}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <Ionicons name="menu" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.title}>Day View</Text>
        </View>
        <TouchableOpacity style={styles.dateBtn} onPress={() => setShowPicker(true)}>
          <Text style={styles.dateText}>{date.toDateString()}</Text>
        </TouchableOpacity>
      </View>
      {showPicker && (
        <DateTimePicker
          value={date}
          mode="date"
          onChange={(e, d) => {
            setShowPicker(false);
            if (d) setDate(d);
          }}
        />
      )}
      <FlatList
        data={day}
        keyExtractor={(item) => item.employeeId}
        ListEmptyComponent={<Text style={styles.empty}>No attendance yet for this day</Text>}
        renderItem={({ item }) => {
          const emp = state.employees[item.employeeId];
          return (
            <View style={styles.card}>
              <Text style={styles.name}>{emp?.name || item.employeeId}</Text>
              {item.sessions.length === 0 ? (
                <Text style={styles.meta}>No sessions</Text>
              ) : (
                item.sessions.map((s, idx) => (
                  <Text key={idx} style={styles.meta}>Session {idx + 1}: {msToTimeStr(s.in)} - {s.out ? msToTimeStr(s.out) : '—'}</Text>
                ))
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
  dateBtn: { backgroundColor: '#eef2ff', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  dateText: { color: '#3730a3', fontWeight: '600' },
  card: { marginHorizontal: 16, marginVertical: 8, padding: 12, borderWidth: 1, borderColor: '#f3f4f6', borderRadius: 12 },
  name: { fontSize: 16, fontWeight: '700' },
  meta: { color: '#6b7280', marginTop: 6 },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 24 },
});
