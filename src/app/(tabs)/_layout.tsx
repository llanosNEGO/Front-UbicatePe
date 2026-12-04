import React from 'react';
import { Tabs, Redirect } from 'expo-router';
import { useApp } from '../../context/AppContext';

export default function TabLayout() {
  const { isAuthenticated, isAuthHydrated } = useApp() || {};

  if (isAuthHydrated !== false && isAuthenticated === false) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' },
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="mapa" />
      <Tabs.Screen name="historial" />
      <Tabs.Screen name="favoritos" />
      <Tabs.Screen name="directorio" />
      <Tabs.Screen name="ajustes" />
    </Tabs>
  );
}
