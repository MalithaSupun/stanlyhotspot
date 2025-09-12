import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import LoginScreen from '../screens/Auth/LoginScreen';
import SignupScreen from '../screens/Auth/SignupScreen';
import LogoutScreen from '../screens/Auth/LogoutScreen';
import AttendanceScreen from '../screens/Attendance/AttendanceScreen';
import DayViewScreen from '../screens/Attendance/DayViewScreen';
import MonthViewScreen from '../screens/Attendance/MonthViewScreen';
import EmployeeListScreen from '../screens/Employees/EmployeeListScreen';
import EmployeeFormScreen from '../screens/Employees/EmployeeFormScreen';
import ExportScreen from '../screens/Reports/ExportScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';
import LitroGasScreen from '../screens/Litro/LitroGasScreen';
import { useApp } from '../context/AppContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();
const EmployeesStack = createNativeStackNavigator();
const AttendanceStack = createNativeStackNavigator();

function EmployeesNavigator() {
  return (
    <EmployeesStack.Navigator screenOptions={{ headerShown: false }}>
      <EmployeesStack.Screen name="Employees" component={EmployeeListScreen} options={{ title: "Employees" }} />
      <EmployeesStack.Screen name="EmployeeForm" component={EmployeeFormScreen} options={{ title: "Employee" }} />
    </EmployeesStack.Navigator>
  );
}

function AttendanceNavigator() {
  return (
    <AttendanceStack.Navigator screenOptions={{ headerShown: false }}>
      <AttendanceStack.Screen name="AttendanceHome" component={AttendanceScreen} options={{ title: "Attendance" }} />
      <AttendanceStack.Screen name="DayView" component={DayViewScreen} options={{ title: "Day View" }} />
    </AttendanceStack.Navigator>
  );
}

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#0ea5e9',
        tabBarInactiveTintColor: '#6b7280',
        tabBarIcon: ({ color, size, focused }) => {
          let icon = 'ellipse-outline';
          switch (route.name) {
            case 'AttendanceTab':
              icon = focused ? 'time' : 'time-outline';
              break;
            case 'MonthTab':
              icon = focused ? 'calendar' : 'calendar-outline';
              break;
            case 'EmployeesTab':
              icon = focused ? 'people' : 'people-outline';
              break;
            case 'Reports':
              icon = focused ? 'document-text' : 'document-text-outline';
              break;
            default:
              break;
          }
          return <Ionicons name={icon} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="AttendanceTab" component={AttendanceNavigator} options={{ title: 'Attendance' }} />
      <Tab.Screen name="MonthTab" component={MonthViewScreen} options={{ title: 'Monthly' }} />
      <Tab.Screen name="EmployeesTab" component={EmployeesNavigator} options={{ title: 'Employees' }} />
      <Tab.Screen name="Reports" component={ExportScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { state } = useApp();
  const isAuthed = !!state?.auth?.user;
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthed ? (
        <Stack.Screen name="Main" component={DrawerNav} />
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

function DrawerNav() {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: '#0ea5e9',
      }}
    >
      <Drawer.Screen
        name="Home"
        component={Tabs}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
        }}
      />
      <Drawer.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
        }}
      />
      <Drawer.Screen
        name="Litro Gas"
        component={LitroGasScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="flame-outline" size={size} color={color} />,
        }}
      />
      <Drawer.Screen
        name="Logout"
        component={LogoutScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="log-out-outline" size={size} color={color} />,
        }}
      />
    </Drawer.Navigator>
  );
}
