import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { campusApi } from '../../api/campus';
import { UbicacionCardView } from '../../components/chat/UbicacionCardView';
import { BottomNavBar } from '../../components/ui/BottomNavBar';
import { ArrowLeftIcon } from '../../components/ui/Icons';
import { useApp } from '../../context/AppContext';
import { colors, radius, spacing, getPabellonColors } from '../../theme';
import { globalNavigationEngine } from '../../core/navigation/NavigationEngine';
import { normalizeText } from '../../core/nlp/entityResolver';
import type { UbicacionCard } from '../../types/navegacion';

export default function DirectorioScreen() {
  const router = useRouter();
  const { isFavorite, toggleFavorite } = useApp();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [ubicaciones, setUbicaciones] = useState<UbicacionCard[]>([]);

  // 1. Prevention: Resilient loading with offline-first fallback
  const cargarUbicaciones = async (busqueda = '') => {
    setLoading(true);
    const norm = normalizeText(busqueda);

    try {
      const res = await campusApi.searchUbicaciones(busqueda);
      if (res && res.results && res.results.length > 0) {
        const items: UbicacionCard[] = res.results.map((u) => ({
          id: u.id,
          nombre: u.nombre_oficial,
          codigo_ambiente: u.codigo_ambiente,
          tipo: u.tipo,
          pabellon: null,
          nivel: null,
          referencias: [],
          imagen_url: u.multimedia?.[0]?.url_imagen || null,
        }));
        setUbicaciones(items);
        setLoading(false);
        return;
      }
    } catch {
      // Backend offline or error: gracefully fall back to local dataset
    }

    // Fallback directly to canonical dataset in NavigationEngine
    const localData = globalNavigationEngine.getLocations();
    const levelsMap = new Map(globalNavigationEngine.getLevels().map((l) => [l.id, l]));
    const pabellonesMap = new Map(globalNavigationEngine.getData().pabellones.map((p) => [p.id, p]));

    const filtered = norm
      ? localData.filter(
          (u) =>
            normalizeText(u.nombre).includes(norm) ||
            normalizeText(u.codigo).includes(norm) ||
            normalizeText(u.tipo).includes(norm)
        )
      : localData;

    const cards: UbicacionCard[] = filtered.map((u) => {
      const level = levelsMap.get(u.nivel_id);
      const pabellonId = (u as any).pabellon_id || level?.pabellon_id;
      const pabellon = pabellonId ? pabellonesMap.get(pabellonId) : undefined;
      const nombrePab = pabellon ? pabellon.nombre.replace(/\s*\(.*\)/, '') : 'Campus';
      const nombreNivel = level ? `Piso ${level.numero}` : 'Planta General';

      return {
        id: u.id,
        nombre: u.nombre,
        codigo_ambiente: u.codigo,
        tipo: u.tipo,
        pabellon: nombrePab,
        pabellon_color: pabellon ? getPabellonColors(pabellon).color : null,
        nivel: nombreNivel,
        referencias: [],
        imagen_url: null,
      };
    });

    setUbicaciones(cards);
    setLoading(false);
  };

  useEffect(() => {
    cargarUbicaciones();
  }, []);

  const handleSearch = (text: string) => {
    setQuery(text);
    cargarUbicaciones(text);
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
        <Text style={styles.headerTitle}>Directorio del campus</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.input}
          placeholder="Buscar aula, laboratorio, cafetería..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={handleSearch}
          clearButtonMode="while-editing"
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={ubicaciones}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>No se encontraron ambientes registrados.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <UbicacionCardView
              item={item}
              isFavorite={isFavorite(item.id)}
              onToggleFavorite={toggleFavorite}
              onSelect={(u) => {
                router.push({
                  pathname: '/resultado',
                  params: { destinoId: u.id },
                });
              }}
            />
          )}
        />
      )}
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
  navWrapper: {
    paddingHorizontal: spacing.md,
  },
  searchContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 15,
    color: colors.text,
  },
  list: {
    padding: spacing.md,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 15,
  },
});
