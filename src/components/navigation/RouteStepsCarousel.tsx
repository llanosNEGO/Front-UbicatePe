import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Carousel } from 'react-native-reanimated-carousel';
import { colors, radius, spacing } from '../../theme';
import type { PasoRuta } from '../../types/navegacion';

interface RouteStepsCarouselProps {
  pasos: PasoRuta[];
  onStepChange?: (index: number) => void;
}

const { width: screenWidth } = Dimensions.get('window');
const ITEM_WIDTH = screenWidth - 48;

export const RouteStepsCarousel: React.FC<RouteStepsCarouselProps> = ({
  pasos,
  onStepChange,
}) => {
  if (!pasos || pasos.length === 0) return null;

  return (
    <View style={styles.container}>
      <Carousel
        style={{ width: ITEM_WIDTH, height: 130 }}
        data={pasos}
        itemSize={ITEM_WIDTH}
        loop={false}
        onSnapToItem={onStepChange}
        renderItem={({ item, index }) => (
          <View style={styles.stepCard}>
            <View style={styles.header}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Paso {index + 1} de {pasos.length}</Text>
              </View>
              {item.distancia_metros > 0 && (
                <Text style={styles.distancia}>{item.distancia_metros} m</Text>
              )}
            </View>

            <Text style={styles.instruccion} numberOfLines={2}>
              {item.instruccion}
            </Text>

            {item.punto_referencia && (
              <Text style={styles.referencia} numberOfLines={1}>
                🔍 Cerca de: {item.punto_referencia}
              </Text>
            )}

            {item.cambio_nivel && (
              <Text style={styles.cambioNivel}>
                ⚠️ Cambio de nivel por {item.tipo_conexion}
              </Text>
            )}
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
    alignItems: 'center',
  },
  stepCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    height: 125,
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  badgeText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '700',
  },
  distancia: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  instruccion: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginVertical: 4,
  },
  referencia: {
    fontSize: 11,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  cambioNivel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.warning,
  },
});
