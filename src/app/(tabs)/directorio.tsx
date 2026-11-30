import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { campusApi } from '../../api/campus';
import { UbicacionCardView } from '../../components/chat/UbicacionCardView';
import { useApp } from '../../context/AppContext';
import { colors, radius, spacing } from '../../theme';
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
