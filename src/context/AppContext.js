import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'SHS_APP_STATE_V1';

// Helpers
const todayKey = (d = new Date()) => d.toISOString().slice(0, 10); // YYYY-MM-DD

// Initial State
const initialState = {
  auth: { user: null },
  employees: {}, // id -> employee
  attendance: {}, // dateKey -> employeeId -> { sessions: [{ in: number, out?: number }] }
  litro: {
    transactions: [], // [{ id, type: 'issue'|'empty_return', date: ms, customerName, mobile?, cylinderType?, qty, paid?, amount?, emptyReceived?, note? }]
  }
};

// Reducer
function reducer(state, action) {
  switch (action.type) {
    case 'HYDRATE': {
      const incoming = action.payload || {};
      // Merge with defaults to avoid undefined branches after upgrades
      return {
        ...initialState,
        ...incoming,
        litro: {
          transactions: [],
          ...(incoming.litro || {}),
        },
      };
    }
    case 'LOGIN':
      return { ...state, auth: { user: { email: action.email } } };
    case 'LOGOUT':
      return { ...state, auth: { user: null } };
    case 'ADD_EMP': {
      const id = action.id;
      return { ...state, employees: { ...state.employees, [id]: { id, ...action.data } } };
    }
    case 'UPDATE_EMP': {
      const { id, data } = action;
      return { ...state, employees: { ...state.employees, [id]: { ...state.employees[id], ...data } } };
    }
    case 'DELETE_EMP': {
      const { id } = action;
      const { [id]: _, ...rest } = state.employees;
      // Also remove attendance entries for that employee
      const att = { ...state.attendance };
      Object.keys(att).forEach((date) => {
        if (att[date]?.[id]) {
          const { [id]: __, ...others } = att[date];
          att[date] = others;
        }
      });
      return { ...state, employees: rest, attendance: att };
    }
    case 'CLOCK_IN': {
      const { employeeId, ts, dateKey } = action;
      const dKey = dateKey || todayKey(new Date(ts));
      const day = state.attendance[dKey] || {};
      const emp = day[employeeId] || { sessions: [] };
      // If last session is open, ignore duplicate clock in
      const last = emp.sessions[emp.sessions.length - 1];
      if (last && !last.out) {
        return state;
      }
      const updated = {
        ...state,
        attendance: {
          ...state.attendance,
          [dKey]: {
            ...day,
            [employeeId]: { sessions: [...emp.sessions, { in: ts }] }
          }
        }
      };
      return updated;
    }
    case 'CLOCK_OUT': {
      const { employeeId, ts, dateKey } = action;
      const dKey = dateKey || todayKey(new Date(ts));
      const day = state.attendance[dKey] || {};
      const emp = day[employeeId] || { sessions: [] };
      const sessions = [...emp.sessions];
      // Close the last open session if any
      for (let i = sessions.length - 1; i >= 0; i--) {
        if (!sessions[i].out) {
          sessions[i] = { ...sessions[i], out: ts };
          break;
        }
      }
      const updated = {
        ...state,
        attendance: {
          ...state.attendance,
          [dKey]: {
            ...day,
            [employeeId]: { sessions }
          }
        }
      };
      return updated;
    }
    case 'EDIT_SESSION': {
      const { employeeId, dateKey, index, field, ts } = action;
      const day = state.attendance[dateKey] || {};
      const emp = day[employeeId];
      if (!emp) return state;
      const sessions = emp.sessions.map((s, i) => (i === index ? { ...s, [field]: ts } : s));
      return {
        ...state,
        attendance: {
          ...state.attendance,
          [dateKey]: {
            ...day,
            [employeeId]: { sessions }
          }
        }
      };
    }
    case 'RESET_DATA': {
      return { ...state, employees: {}, attendance: {}, litro: { transactions: [] } };
    }
    case 'LITRO_ADD_ISSUE': {
      const id = action.id;
      const tx = { id, type: 'issue', date: action.date || Date.now(), ...action.data };
      const prev = (state.litro && state.litro.transactions) ? state.litro.transactions : [];
      return { ...state, litro: { ...state.litro, transactions: [tx, ...prev] } };
    }
    case 'LITRO_ADD_EMPTY_RETURN': {
      const id = action.id;
      const tx = { id, type: 'empty_return', date: action.date || Date.now(), ...action.data };
      const prev = (state.litro && state.litro.transactions) ? state.litro.transactions : [];
      return { ...state, litro: { ...state.litro, transactions: [tx, ...prev] } };
    }
    case 'LITRO_MARK_PAID_BULK': {
      const ids = new Set(action.ids);
      const prev = (state.litro && state.litro.transactions) ? state.litro.transactions : [];
      const txs = prev.map((t) => (ids.has(t.id) ? { ...t, paid: true } : t));
      return { ...state, litro: { ...state.litro, transactions: txs } };
    }
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const hydratedRef = useRef(false);

  // Hydrate from storage
  React.useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          dispatch({ type: 'HYDRATE', payload: parsed });
        }
      } catch (e) {
        console.warn('Failed to load storage', e);
      } finally {
        hydratedRef.current = true;
      }
    })();
  }, []);

  // Persist on changes (after initial hydrate)
  useEffect(() => {
    if (!hydratedRef.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const actions = useMemo(() => ({
    login: async (email, password) => {
      // Frontend-only: accept any signup'ed credentials; store one user in storage
      // For demo, we'll allow login if a user exists or we create one on signup
      dispatch({ type: 'LOGIN', email });
    },
    signup: async (email, password) => {
      dispatch({ type: 'LOGIN', email });
    },
    logout: () => dispatch({ type: 'LOGOUT' }),
    addEmployee: (data) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      dispatch({ type: 'ADD_EMP', id, data });
    },
    updateEmployee: (id, data) => dispatch({ type: 'UPDATE_EMP', id, data }),
    deleteEmployee: (id) => dispatch({ type: 'DELETE_EMP', id }),
    clockIn: (employeeId, ts = Date.now()) => dispatch({ type: 'CLOCK_IN', employeeId, ts }),
    clockOut: (employeeId, ts = Date.now()) => dispatch({ type: 'CLOCK_OUT', employeeId, ts }),
    editSessionTime: (employeeId, dateKey, index, field, ts) =>
      dispatch({ type: 'EDIT_SESSION', employeeId, dateKey, index, field, ts }),
    resetData: () => dispatch({ type: 'RESET_DATA' }),
    addLitroIssue: (data) => {
      const id = `lit_${Date.now()}_${Math.random().toString(36).slice(2,6)}`;
      dispatch({ type: 'LITRO_ADD_ISSUE', id, data });
    },
    addLitroEmptyReturn: (data) => {
      const id = `lit_${Date.now()}_${Math.random().toString(36).slice(2,6)}`;
      dispatch({ type: 'LITRO_ADD_EMPTY_RETURN', id, data });
    },
    markLitroPaidBulk: (ids) => dispatch({ type: 'LITRO_MARK_PAID_BULK', ids }),
  }), []);

  const value = useMemo(() => ({ state, dispatch, ...actions }), [state, actions]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

// Selectors & utils
export function useEmployeesArray() {
  const { state } = useApp();
  return useMemo(() => Object.values(state.employees).sort((a, b) => a.name.localeCompare(b.name)), [state.employees]);
}

export function getEmployeeStatusForDate(state, employeeId, dateKey = todayKey()) {
  const day = state.attendance[dateKey];
  if (!day) return { status: 'out' };
  const emp = day[employeeId];
  if (!emp) return { status: 'out' };
  const last = emp.sessions[emp.sessions.length - 1];
  if (last && !last.out) return { status: 'in', since: last.in };
  return { status: 'out' };
}

export function getDailyAttendance(state, dateKey = todayKey()) {
  const day = state.attendance[dateKey] || {};
  const result = [];
  Object.keys(day).forEach((empId) => {
    result.push({ employeeId: empId, sessions: day[empId].sessions });
  });
  return result;
}

export function eachDateRange(startKey, endKey) {
  const out = [];
  const start = new Date(startKey);
  const end = new Date(endKey);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

export function msToTimeStr(ms) {
  const d = new Date(ms);
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

// Litro selectors
export function getLitroMoneyOwedGroups(state) {
  const groups = new Map();
  (state.litro?.transactions || []).forEach((t) => {
    if (t.type !== 'issue') return;
    if (t.paid) return;
    const key = `${(t.customerName || '').trim().toLowerCase()}|${t.mobile || ''}`;
    const g = groups.get(key) || { customerName: t.customerName || 'Unknown', mobile: t.mobile || '', qty: 0, amount: 0, ids: [] };
    g.qty += t.qty || 1;
    g.amount += Number(t.amount || 0);
    g.ids.push(t.id);
    groups.set(key, g);
  });
  return Array.from(groups.values());
}

export function getLitroEmptyOwedGroups(state) {
  const counts = new Map();
  (state.litro?.transactions || []).forEach((t) => {
    const key = `${(t.customerName || '').trim().toLowerCase()}|${t.mobile || ''}`;
    const name = t.customerName || 'Unknown';
    const mobile = t.mobile || '';
    const curr = counts.get(key) || { customerName: name, mobile, oweQty: 0 };
    if (t.type === 'issue') {
      const emptyReceived = !!t.emptyReceived; // if false, they owe an empty
      if (!emptyReceived) curr.oweQty += (t.qty || 1);
    } else if (t.type === 'empty_return') {
      curr.oweQty -= (t.qty || 1);
    }
    counts.set(key, curr);
  });
  // Only positive owes
  return Array.from(counts.values()).filter((g) => g.oweQty > 0);
}

export function getLitroHistoryByDate(state) {
  const byDate = new Map();
  (state.litro?.transactions || []).forEach((t) => {
    const dk = new Date(t.date || Date.now()).toISOString().slice(0, 10);
    const arr = byDate.get(dk) || [];
    arr.push(t);
    byDate.set(dk, arr);
  });
  // Sort each day's tx by time desc
  const sections = Array.from(byDate.entries())
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([title, data]) => ({ title, data: data.sort((a, b) => (b.date || 0) - (a.date || 0)) }));
  return sections;
}
