import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { UbicacionCardView } from '../../components/chat/UbicacionCardView';
import { colors, spacing } from '../../theme';

export default function FavoritosScreen() {
  const router = useRouter();
  const { favorites, toggleFavorite, isFavorite } = useApp();

  return (
    <View style={styles.container}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>⭐</Text>
            <Text style={styles.emptyTitle}>Aún no tienes favoritos</Text>
            <Text style={styles.emptySubtitle}>
              Guarda tus aulas, laboratorios u oficinas más frecuentadas tocando la estrella para acceder rápidamente.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <UbicacionCardView
            item={item}
            isFavorite={isFavorite(item.id)}
            onToggleFavorite={toggleFavorite}
            actionLabel="Trazar ruta"
            onSelect={(u) => {
              router.push({
                pathname: '/ruta',
                params: { destinoId: u.id, destinoNombre: u.nombre },
              });
            }}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.md,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    marginTop: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
