import React from 'react';
import { Stack } from 'expo-router';
import { AppProvider } from '../context/AppContext';
import { colors } from '../theme';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerTitleStyle: { fontWeight: '700' },
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen
            name="login"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="registro"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="(tabs)"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="resultado"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="croquis"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="offline"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="guiado"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ruta"
            options={{ title: 'Ruta de Navegación', headerBackTitle: 'Atrás' }}
          />
        </Stack>
      </AppProvider>
    </GestureHandlerRootView>
  );
}
