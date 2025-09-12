import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SectionList, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { useApp, getLitroMoneyOwedGroups, getLitroEmptyOwedGroups, getLitroHistoryByDate } from '../../context/AppContext';

function Segment({ value, onChange }) {
  const items = [
    { key: 'issue', label: 'Issue' },
    { key: 'empty', label: 'Receive Empty' },
    { key: 'outstanding', label: 'Outstanding' },
    { key: 'history', label: 'History' },
  ];
  return (
    <View style={styles.segment}>
      {items.map((it) => (
        <TouchableOpacity key={it.key} style={[styles.segmentBtn, value === it.key && styles.segmentBtnActive]} onPress={() => onChange(it.key)}>
          <Text style={[styles.segmentText, value === it.key && styles.segmentTextActive]}>{it.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function LitroGasScreen() {
  const navigation = useNavigation();
  const { addLitroIssue, addLitroEmptyReturn, markLitroPaidBulk, state } = useApp();
  const [tab, setTab] = useState('issue');

  // Issue form
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [cyl, setCyl] = useState('12.5kg');
  const [qty, setQty] = useState(1);
  const [paid, setPaid] = useState(true);
  const [amount, setAmount] = useState('');
  const [emptyReceived, setEmptyReceived] = useState(true);
  const [note, setNote] = useState('');

  // Receive empty form
  const [rName, setRName] = useState('');
  const [rMobile, setRMobile] = useState('');
  const [rCyl, setRCyl] = useState('12.5kg');
  const [rQty, setRQty] = useState(1);
  const [rNote, setRNote] = useState('');

  const moneyOwed = useMemo(() => getLitroMoneyOwedGroups(state), [state]);
  const emptyOwed = useMemo(() => getLitroEmptyOwedGroups(state), [state]);
  const historySections = useMemo(() => getLitroHistoryByDate(state), [state]);

  const onSubmitIssue = () => {
    if (!name || !qty) {
      Alert.alert('Missing info', 'Please enter customer name and quantity.');
      return;
    }
    addLitroIssue({ customerName: name, mobile, cylinderType: cyl, qty, paid, amount: amount ? Number(amount) : undefined, emptyReceived, note });
    setName(''); setMobile(''); setQty(1); setPaid(true); setAmount(''); setEmptyReceived(true); setNote('');
    Alert.alert('Saved', 'Gas issue recorded.');
  };

  const onSubmitEmpty = () => {
    if (!rName || !rQty) {
      Alert.alert('Missing info', 'Please enter customer name and quantity.');
      return;
    }
    addLitroEmptyReturn({ customerName: rName, mobile: rMobile, cylinderType: rCyl, qty: rQty, note: rNote });
    setRName(''); setRMobile(''); setRQty(1); setRNote('');
    Alert.alert('Saved', 'Empty cylinder received.');
  };

  const markPaid = (ids) => {
    markLitroPaidBulk(ids);
  };

  const receiveAllEmptyFor = (g) => {
    addLitroEmptyReturn({ customerName: g.customerName, mobile: g.mobile, cylinderType: 'unknown', qty: g.oweQty, note: 'Auto settle empties' });
  };

  const renderIssueForm = () => (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Issue Cylinder</Text>
      <TextInput style={styles.input} placeholder="Customer name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Mobile (optional)" value={mobile} onChangeText={setMobile} keyboardType='phone-pad' />
      <View style={styles.rowBetween}>
        <View style={styles.pillRow}>
          {['2.3kg', '5kg', '12.5kg'].map((t) => (
            <TouchableOpacity key={t} style={[styles.pill, cyl === t && styles.pillActive]} onPress={() => setCyl(t)}>
              <Text style={[styles.pillText, cyl === t && styles.pillTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.qtyRow}>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty(Math.max(1, qty - 1))}><Text style={styles.qtyBtnText}>-</Text></TouchableOpacity>
          <Text style={styles.qtyValue}>{qty}</Text>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty(qty + 1)}><Text style={styles.qtyBtnText}>+</Text></TouchableOpacity>
        </View>
      </View>
      <View style={styles.toggleRow}>
        <TouchableOpacity style={[styles.toggleBtn, paid && styles.toggleBtnActive]} onPress={() => setPaid(!paid)}>
          <Ionicons name={paid ? 'cash' : 'cash-outline'} size={18} color={paid ? '#fff' : '#111827'} />
          <Text style={[styles.toggleText, paid && styles.toggleTextActive]}>{paid ? 'Paid' : 'Unpaid'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toggleBtn, emptyReceived && styles.toggleBtnActive]} onPress={() => setEmptyReceived(!emptyReceived)}>
          <Ionicons name="swap-vertical" size={18} color={emptyReceived ? '#fff' : '#111827'} />
          <Text style={[styles.toggleText, emptyReceived && styles.toggleTextActive]}>{emptyReceived ? 'Empty Received' : 'Empty Not Received'}</Text>
        </TouchableOpacity>
      </View>
      <TextInput style={styles.input} placeholder="Amount (optional)" value={amount} onChangeText={setAmount} keyboardType='decimal-pad' />
      <TextInput style={[styles.input, { height: 80 }]} placeholder="Note (optional)" value={note} onChangeText={setNote} multiline />
      <TouchableOpacity style={styles.primaryBtn} onPress={onSubmitIssue}>
        <Text style={styles.primaryBtnText}>Save Issue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderReceiveEmptyForm = () => (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Receive Empty Only</Text>
      <TextInput style={styles.input} placeholder="Customer name" value={rName} onChangeText={setRName} />
      <TextInput style={styles.input} placeholder="Mobile (optional)" value={rMobile} onChangeText={setRMobile} keyboardType='phone-pad' />
      <View style={styles.rowBetween}>
        <View style={styles.pillRow}>
          {['2.3kg', '5kg', '12.5kg'].map((t) => (
            <TouchableOpacity key={t} style={[styles.pill, rCyl === t && styles.pillActive]} onPress={() => setRCyl(t)}>
              <Text style={[styles.pillText, rCyl === t && styles.pillTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.qtyRow}>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => setRQty(Math.max(1, rQty - 1))}><Text style={styles.qtyBtnText}>-</Text></TouchableOpacity>
          <Text style={styles.qtyValue}>{rQty}</Text>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => setRQty(rQty + 1)}><Text style={styles.qtyBtnText}>+</Text></TouchableOpacity>
        </View>
      </View>
      <TextInput style={[styles.input, { height: 80 }]} placeholder="Note (optional)" value={rNote} onChangeText={setRNote} multiline />
      <TouchableOpacity style={styles.primaryBtn} onPress={onSubmitEmpty}>
        <Text style={styles.primaryBtnText}>Save Empty Receipt</Text>
      </TouchableOpacity>
    </View>
  );

  const renderOutstanding = () => (
    <View style={{ flex: 1 }}>
      <Text style={styles.listHeader}>Money Owed</Text>
      <FlatList
        data={moneyOwed}
        keyExtractor={(item, idx) => `${item.customerName}-${item.mobile}-${idx}`}
        ListEmptyComponent={<Text style={styles.empty}>No outstanding payments</Text>}
        renderItem={({ item }) => (
          <View style={styles.outRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.customerName}</Text>
              <Text style={styles.meta}>{item.mobile || '—'}</Text>
              <Text style={styles.meta}>Qty: {item.qty}{item.amount ? `  |  Rs. ${item.amount}` : ''}</Text>
            </View>
            <TouchableOpacity style={[styles.smallBtn, { backgroundColor: '#10b981' }]} onPress={() => markPaid(item.ids)}>
              <Text style={styles.smallBtnText}>Mark Paid</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      <Text style={styles.listHeader}>Empty Owed</Text>
      <FlatList
        data={emptyOwed}
        keyExtractor={(item, idx) => `${item.customerName}-${item.mobile}-${idx}`}
        ListEmptyComponent={<Text style={styles.empty}>No empty cylinders owed</Text>}
        renderItem={({ item }) => (
          <View style={styles.outRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.customerName}</Text>
              <Text style={styles.meta}>{item.mobile || '—'}</Text>
              <Text style={styles.meta}>Owes: {item.oweQty} empty</Text>
            </View>
            <TouchableOpacity style={[styles.smallBtn, { backgroundColor: '#0ea5e9' }]} onPress={() => receiveAllEmptyFor(item)}>
              <Text style={styles.smallBtnText}>Receive</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );

  const renderHistory = () => (
    <SectionList
      sections={historySections}
      keyExtractor={(item) => item.id}
      renderSectionHeader={({ section: { title } }) => (
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{title}</Text></View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No transactions yet</Text>}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Text style={styles.name}>{item.customerName}</Text>
          <Text style={styles.meta}>{item.type === 'issue' ? `Issued ${item.qty} ${item.cylinderType}` : `Received ${item.qty} empty`}</Text>
          {item.type === 'issue' && (
            <Text style={styles.meta}>{item.paid ? 'Paid' : 'Unpaid'} • {item.emptyReceived ? 'Empty received' : 'No empty'}</Text>
          )}
          {item.note ? <Text style={styles.meta}>Note: {item.note}</Text> : null}
        </View>
      )}
    />
  );

  return (
    <SafeAreaView style={styles.container} edges={['top','bottom']}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <Ionicons name="menu" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.title}>Litro Gas</Text>
        </View>
      </View>
      <Segment value={tab} onChange={setTab} />
      {tab === 'issue' && renderIssueForm()}
      {tab === 'empty' && renderReceiveEmptyForm()}
      {tab === 'outstanding' && renderOutstanding()}
      {tab === 'history' && renderHistory()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  headerRow: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  menuBtn: { padding: 6, marginRight: 8, borderRadius: 8, backgroundColor: '#f3f4f6' },
  title: { fontSize: 20, fontWeight: '700' },
  segment: { flexDirection: 'row', marginHorizontal: 16, marginTop: 8, backgroundColor: '#f3f4f6', borderRadius: 10, padding: 4 },
  segmentBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  segmentBtnActive: { backgroundColor: '#fff' },
  segmentText: { color: '#6b7280', fontWeight: '600' },
  segmentTextActive: { color: '#111827' },
  card: { margin: 16, padding: 16, borderWidth: 1, borderColor: '#f3f4f6', borderRadius: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 12, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pillRow: { flexDirection: 'row' },
  pill: { paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#f3f4f6', borderRadius: 20, marginRight: 8 },
  pillActive: { backgroundColor: '#dbeafe' },
  pillText: { color: '#374151', fontWeight: '600' },
  pillTextActive: { color: '#1e40af' },
  qtyRow: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { backgroundColor: '#f3f4f6', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  qtyBtnText: { fontSize: 16, fontWeight: '700' },
  qtyValue: { marginHorizontal: 10, fontWeight: '700' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  toggleBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6', paddingVertical: 10, borderRadius: 8, marginRight: 8 },
  toggleBtnActive: { backgroundColor: '#111827' },
  toggleText: { marginLeft: 6, color: '#111827', fontWeight: '600' },
  toggleTextActive: { color: '#fff' },
  primaryBtn: { backgroundColor: '#0ea5e9', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontWeight: '700' },
  listHeader: { fontSize: 16, fontWeight: '700', marginTop: 8, marginHorizontal: 16 },
  outRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  smallBtn: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 8 },
  smallBtnText: { color: '#fff', fontWeight: '700' },
  row: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  name: { fontWeight: '700' },
  meta: { color: '#6b7280', marginTop: 2 },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 12 },
});
