import React from 'react';
import { Tabs } from 'expo-router';

export default function TabLayout() {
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
