import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { colors, radius, spacing } from '../../theme';
import { ENV } from '../../config/env';
import { globalNavigationEngine } from '../../core/navigation/NavigationEngine';
import { BottomNavBar } from '../../components/ui/BottomNavBar';
import { ArrowLeftIcon } from '../../components/ui/Icons';

export default function AjustesScreen() {
  const router = useRouter();
  const { preferences, updatePreferences, clearHistory, checkCampusUpdates, isSyncing, logoutUser } = useApp();
  const [escalerasBloqueadas, setEscalerasBloqueadas] = useState(false);

  const handleLogout = () => {
    logoutUser?.();
    router.replace('/login');
  };

  const handleToggleBloqueo = (val: boolean) => {
    setEscalerasBloqueadas(val);
    // 3. Prevention: Toggle edge block in the NavigationEngine
    globalNavigationEngine.toggleEdgeBlock('e_esc1_esc2', val, 'Mantenimiento de escaleras');
    Alert.alert(
      'Simulación de Restricción',
      val
        ? 'Escaleras principales bloqueadas. Las rutas se desviarán automáticamente por ascensor o vías alternas.'
        : 'Escaleras principales habilitadas nuevamente.'
    );
  };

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
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          accessibilityLabel="Volver"
          style={styles.backBtn}
        >
          <ArrowLeftIcon size={20} color="#0E1B2C" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ajustes avanzados</Text>
      </View>

      <ScrollView style={styles.scrollContent}>
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>PREFERENCIAS DE NAVEGACIÓN</Text>

        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Ruta Accesible (Silla de Ruedas)</Text>
            <Text style={styles.rowSubtitle}>
              Priorizar rampas y ascensores, excluyendo escaleras no aptas para personas con movilidad reducida.
            </Text>
          </View>
          <Switch
            testID="switch-accesible"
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
        <Text style={styles.sectionHeader}>SIMULACIÓN DE RESTRICCIONES (FICHA TÉCNICA §1 y §4)</Text>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Simular Mantenimiento de Escaleras</Text>
            <Text style={styles.rowSubtitle}>
              Bloquea temporalmente la arista de escaleras (e_esc1_esc2) para forzar el recálculo dinámico.
            </Text>
          </View>
          <Switch
            testID="switch-bloqueo"
            value={escalerasBloqueadas}
            onValueChange={handleToggleBloqueo}
            trackColor={{ false: colors.border, true: colors.destination }}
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

        <TouchableOpacity style={styles.dangerBtn} onPress={handleLogout}>
          <Text style={styles.dangerBtnText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>INFORMACIÓN TÉCNICA</Text>
        <Text style={styles.infoText}>Backend API: {ENV.API_URL}</Text>
        <Text style={styles.infoText}>Versión de App: 1.1.0 (Grafo Topológico Activo)</Text>
      </View>
      </ScrollView>

      <View style={styles.navWrapper}>
        <BottomNavBar activeTab="perfil" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.md,
    paddingTop: 40,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  scrollContent: {
    flex: 1,
  },
  navWrapper: {
    paddingHorizontal: spacing.md,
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
    color: colors.primary,
    letterSpacing: 0.5,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: {
    flex: 1,
    paddingRight: spacing.md,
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
    lineHeight: 16,
  },
  actionBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  actionBtnText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  dangerBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#FFD2CC',
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  dangerBtnText: {
    color: '#D32F2F',
    fontSize: 14,
    fontWeight: '600',
  },
  infoText: {
    fontSize: 13,
    color: colors.textMuted,
    paddingVertical: 4,
  },
});
