import React, { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';

export default function LogoutScreen() {
  const { logout } = useApp();
  useEffect(() => {
    logout();
  }, [logout]);
  return (
    <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }} edges={['top','bottom']}>
      <ActivityIndicator size="large" />
      <Text style={{ marginTop: 12 }}>Logging out...</Text>
    </SafeAreaView>
  );
}

