import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useApp, eachDateRange, msToTimeStr } from '../../context/AppContext';

export default function ExportScreen() {
  const { state } = useApp();
  const navigation = useNavigation();
  const [from, setFrom] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [to, setTo] = useState(() => new Date());
  const [showFrom, setShowFrom] = useState(false);
  const [showTo, setShowTo] = useState(false);
  const [busy, setBusy] = useState(false);

  const fromKey = useMemo(() => from.toISOString().slice(0, 10), [from]);
  const toKey = useMemo(() => to.toISOString().slice(0, 10), [to]);

  const generateHtml = () => {
    const dates = eachDateRange(fromKey, toKey);
    const employees = state.employees;
    const styles = `
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
      h1 { font-size: 20px; }
      h2 { font-size: 16px; margin-top: 24px; }
      table { width: 100%; border-collapse: collapse; margin-top: 8px; }
      th, td { border: 1px solid #e5e7eb; padding: 6px; font-size: 12px; text-align: left; }
      th { background: #f9fafb; }
      .small { color: #6b7280; font-size: 10px; }
    `;
    const sections = dates.map((dk) => {
      const day = state.attendance[dk] || {};
      const rows = Object.keys(employees).map((empId) => {
        const emp = employees[empId];
        const sessions = day[empId]?.sessions || [];
        const text = sessions.length === 0 ? '-' : sessions.map(s => `${msToTimeStr(s.in)} - ${s.out ? msToTimeStr(s.out) : ''}`).join('; ');
        return `<tr><td>${emp.name}</td><td>${emp.nic}</td><td>${text}</td></tr>`;
      }).join('');
      return `
        <h2>${dk}</h2>
        <table>
          <thead><tr><th>Name</th><th>NIC</th><th>Sessions</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    }).join('');
    return `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <style>${styles}</style>
        </head>
        <body>
          <h1>Stanly's Hot Spot - Attendance Report</h1>
          <div class="small">Range: ${fromKey} to ${toKey}</div>
          ${sections}
        </body>
      </html>
    `;
  };

  const onExport = async () => {
    try {
      setBusy(true);
      const html = generateHtml();
      const { uri } = await Print.printToFileAsync({ html });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share attendance report' });
      } else {
        Alert.alert('Exported', `PDF saved to: ${uri}`);
      }
    } catch (e) {
      console.warn(e);
      Alert.alert('Error', 'Failed to generate or share PDF');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top','bottom']}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <Ionicons name="menu" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.title}>Export Attendance (PDF)</Text>
        </View>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>From</Text>
        <TouchableOpacity style={styles.dateBtn} onPress={() => setShowFrom(true)}>
          <Text style={styles.dateText}>{from.toDateString()}</Text>
        </TouchableOpacity>
      </View>
      {showFrom && (
        <DateTimePicker
          value={from}
          mode="date"
          onChange={(e, d) => { setShowFrom(false); if (d) setFrom(d); }}
        />
      )}
      <View style={styles.row}>
        <Text style={styles.label}>To</Text>
        <TouchableOpacity style={styles.dateBtn} onPress={() => setShowTo(true)}>
          <Text style={styles.dateText}>{to.toDateString()}</Text>
        </TouchableOpacity>
      </View>
      {showTo && (
        <DateTimePicker
          value={to}
          mode="date"
          onChange={(e, d) => { setShowTo(false); if (d) setTo(d); }}
        />
      )}
      <TouchableOpacity disabled={busy} onPress={onExport} style={[styles.exportBtn, busy && { opacity: 0.7 }]}>
        <Text style={styles.exportText}>{busy ? 'Exporting...' : 'Export to PDF'}</Text>
      </TouchableOpacity>
      <ScrollView style={{ marginTop: 16, paddingHorizontal: 16 }}>
        <Text style={{ color: '#6b7280' }}>Tip: Select a month range (e.g., January 1 to January 31) to export the full month.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 12 },
  headerRow: { paddingHorizontal: 16, marginBottom: 8 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  menuBtn: { padding: 6, marginRight: 8, borderRadius: 8, backgroundColor: '#f3f4f6' },
  title: { fontSize: 20, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 12 },
  label: { fontWeight: '600' },
  dateBtn: { backgroundColor: '#eef2ff', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8 },
  dateText: { color: '#3730a3', fontWeight: '600' },
  exportBtn: { marginTop: 24, alignSelf: 'center', backgroundColor: '#0ea5e9', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8 },
  exportText: { color: '#fff', fontWeight: '700' },
});
