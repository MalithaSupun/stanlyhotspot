import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, SectionList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useApp, msToTimeStr } from '../../context/AppContext';

function getMonthDateKeys(refDate = new Date()) {
  const year = refDate.getFullYear();
  const month = refDate.getMonth();
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0);
  const out = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    out.push(new Date(d).toISOString().slice(0, 10));
  }
  return out;
}

function combineDateAndTime(dateKey, h, m) {
  const [Y, M, D] = dateKey.split('-').map((x) => parseInt(x, 10));
  return new Date(Y, M - 1, D, h, m, 0, 0).getTime();
}

export default function MonthViewScreen() {
  const { state, editSessionTime } = useApp();
  const navigation = useNavigation();
  const [picker, setPicker] = useState(null);
  const [monthDate, setMonthDate] = useState(() => new Date());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  // picker: { dateKey, employeeId, index, field: 'in'|'out', value: Date }

  const monthKeys = useMemo(() => getMonthDateKeys(monthDate), [monthDate]);
  const employees = state.employees;

  const sections = useMemo(() => {
    return monthKeys.map((dk) => {
      const day = state.attendance[dk] || {};
      const items = Object.keys(employees)
        .sort((a, b) => employees[a].name.localeCompare(employees[b].name))
        .map((empId) => ({
          key: `${dk}_${empId}`,
          dateKey: dk,
          employeeId: empId,
          sessions: day[empId]?.sessions || [],
        }));
      return { title: dk, data: items };
    });
  }, [monthKeys, state.attendance, employees]);

  const onEditPress = (dateKey, empId, index, field, ts) => {
    let base = ts ? new Date(ts) : new Date();
    if (!ts && field === 'out') {
      // default 17:00 if missing
      base = new Date(new Date().setHours(17, 0, 0, 0));
    }
    setPicker({ dateKey, employeeId: empId, index, field, value: base });
  };

  const onTimePicked = (event, selectedDate) => {
    if (!picker) return;
    if (event?.type === 'dismissed') {
      setPicker(null);
      return;
    }
    const d = selectedDate || picker.value;
    const hours = d.getHours();
    const minutes = d.getMinutes();
    const newTs = combineDateAndTime(picker.dateKey, hours, minutes);

    // Validate: out >= in
    const daySessions = (state.attendance[picker.dateKey]?.[picker.employeeId]?.sessions) || [];
    const s = daySessions[picker.index];
    if (!s) {
      setPicker(null);
      return;
    }
    const newSession = { ...s, [picker.field]: newTs };
    if (newSession.out && newSession.in && newSession.out < newSession.in) {
      Alert.alert('Invalid time', 'Out time cannot be earlier than in time.');
      setPicker(null);
      return;
    }
    editSessionTime(picker.employeeId, picker.dateKey, picker.index, picker.field, newTs);
    setPicker(null);
  };

  const monthName = monthDate.toLocaleString(undefined, { month: 'long', year: 'numeric' });

  const changeMonth = (delta) => {
    const y = monthDate.getFullYear();
    const m = monthDate.getMonth();
    setMonthDate(new Date(y, m + delta, 1));
  };

  const onPickMonth = (e, d) => {
    setShowMonthPicker(false);
    if (d) setMonthDate(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top','bottom']}>
      <View style={[styles.headerRow, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <Ionicons name="menu" size={22} color="#111827" />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Month View</Text>
            <TouchableOpacity onPress={() => setShowMonthPicker(true)}>
              <Text style={styles.subtitle}>{monthName}</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.navBtn} onPress={() => changeMonth(-1)}>
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.navBtn} onPress={() => changeMonth(1)}>
            <Ionicons name="chevron-forward" size={22} color="#111827" />
          </TouchableOpacity>
        </View>
      </View>
      {showMonthPicker && (
        <DateTimePicker value={monthDate} mode="date" onChange={onPickMonth} />
      )}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.key}
        stickySectionHeadersEnabled
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{title}</Text></View>
        )}
        renderItem={({ item }) => {
          const emp = employees[item.employeeId];
          return (
            <View style={styles.card}>
              <Text style={styles.empName}>{emp?.name || item.employeeId}</Text>
              {item.sessions.length === 0 ? (
                <Text style={styles.empty}>No sessions</Text>
              ) : (
                item.sessions.map((s, idx) => (
                  <View key={idx} style={styles.sessionRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.sessionLabel}>Session {idx + 1}</Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.timeBtn, { backgroundColor: '#e0f2fe' }]}
                      onPress={() => onEditPress(item.dateKey, item.employeeId, idx, 'in', s.in)}
                    >
                      <Text style={styles.timeText}>In: {msToTimeStr(s.in)}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.timeBtn, { backgroundColor: '#fee2e2' }]}
                      onPress={() => onEditPress(item.dateKey, item.employeeId, idx, 'out', s.out)}
                    >
                      <Text style={styles.timeText}>Out: {s.out ? msToTimeStr(s.out) : '—'}</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          );
        }}
      />
      {picker && (
        <DateTimePicker
          value={picker.value}
          mode="time"
          is24Hour
          onChange={onTimePicked}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  headerRow: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  menuBtn: { padding: 6, marginRight: 8, borderRadius: 8, backgroundColor: '#f3f4f6' },
  navBtn: { padding: 6, marginLeft: 8, borderRadius: 8, backgroundColor: '#f3f4f6' },
  title: { fontSize: 20, fontWeight: '700' },
  subtitle: { color: '#6b7280', marginTop: 2 },
  sectionHeader: { backgroundColor: '#f9fafb', paddingHorizontal: 16, paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#f3f4f6', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  sectionTitle: { fontWeight: '700', color: '#111827' },
  card: { paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  empName: { fontSize: 16, fontWeight: '600' },
  empty: { color: '#6b7280', marginTop: 6 },
  sessionRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  sessionLabel: { color: '#374151', marginRight: 8 },
  timeBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, marginLeft: 8 },
  timeText: { color: '#111827', fontWeight: '600' },
});
