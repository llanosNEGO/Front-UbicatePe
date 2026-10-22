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
import type { UbicacionCard } from '../../types/navegacion';

export default function DirectorioScreen() {
  const router = useRouter();
  const { isFavorite, toggleFavorite } = useApp();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [ubicaciones, setUbicaciones] = useState<UbicacionCard[]>([]);

  const cargarUbicaciones = async (busqueda = '') => {
    setLoading(true);
    try {
      const res = await campusApi.searchUbicaciones(busqueda);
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
    } catch {
      // Manejo silencioso en carga inicial si backend está apagado
    } finally {
      setLoading(false);
    }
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
                  pathname: '/ruta',
                  params: { destinoId: u.id, destinoNombre: u.nombre },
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
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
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
    fontSize: 14,
    textAlign: 'center',
  },
});
