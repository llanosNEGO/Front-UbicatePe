import React from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useApp } from '../../context/AppContext';
import { colors, radius, spacing } from '../../theme';
import { ENV } from '../../config/env';

export default function AjustesScreen() {
  const { preferences, updatePreferences, clearHistory, checkCampusUpdates, isSyncing } = useApp();

  const handleVerificarActualizaciones = async () => {
    const hayCambios = await checkCampusUpdates();
    if (hayCambios) {
      Alert.alert('Sincronización', 'Se han descargado los datos más recientes del campus.');
    } else {
      Alert.alert('Al día', 'El contenido de navegación y croquis ya está actualizado.');
    }
  };

  const handleBorrarHistorial = () => {
    Alert.alert(
      'Borrar Historial',
      '¿Deseas eliminar el registro local de consultas de navegación?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: clearHistory },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>PREFERENCIAS DE NAVEGACIÓN</Text>

        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Ruta Accesible</Text>
            <Text style={styles.rowSubtitle}>
              Priorizar rampas y ascensores, evitando escaleras no aptas para silla de ruedas.
            </Text>
          </View>
          <Switch
            value={preferences.accesible}
            onValueChange={(val) => updatePreferences({ accesible: val })}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>

        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Rutas Alternativas</Text>
            <Text style={styles.rowSubtitle}>
              Mostrar caminos alternativos si existen opciones disponibles.
            </Text>
          </View>
          <Switch
            value={preferences.rutasAlternativas}
            onValueChange={(val) => updatePreferences({ rutasAlternativas: val })}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>DATOS Y MODO OFFLINE</Text>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={handleVerificarActualizaciones}
          disabled={isSyncing}
        >
          <Text style={styles.actionBtnText}>
            {isSyncing ? 'Sincronizando...' : '🔄 Sincronizar croquis y datos del campus'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.dangerBtn} onPress={handleBorrarHistorial}>
          <Text style={styles.dangerBtnText}>🗑️ Borrar historial de navegación</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>INFORMACIÓN TÉCNICA</Text>
        <Text style={styles.infoText}>Backend API: {ENV.API_URL}</Text>
        <Text style={styles.infoText}>Versión de App: 1.0.0 (Expo SDK 58)</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  section: {
    backgroundColor: colors.surface,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: {
    flex: 1,
    marginRight: spacing.md,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  rowSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  actionBtn: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionBtnText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  dangerBtn: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  dangerBtnText: {
    fontSize: 14,
    color: colors.danger,
    fontWeight: '600',
  },
  infoText: {
    fontSize: 12,
    color: colors.textMuted,
    paddingVertical: 6,
  },
});
