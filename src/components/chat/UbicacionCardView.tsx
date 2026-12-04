import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import type { UbicacionCard } from '../../types/navegacion';

interface UbicacionCardProps {
  item: UbicacionCard;
  onSelect?: (item: UbicacionCard) => void;
  actionLabel?: string;
  isFavorite?: boolean;
  onToggleFavorite?: (item: UbicacionCard) => void;
}

export const UbicacionCardView: React.FC<UbicacionCardProps> = ({
  item,
  onSelect,
  actionLabel = 'Ir aquí',
  isFavorite,
  onToggleFavorite,
}) => {
  const accentColor = item.pabellon_color || undefined;

  return (
    <View
      style={[
        styles.card,
        accentColor ? { borderLeftWidth: 4, borderLeftColor: accentColor } : null,
      ]}
    >
      {item.imagen_url ? (
        <Image source={{ uri: item.imagen_url }} style={styles.image} resizeMode="cover" />
      ) : null}
      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Text style={styles.tipoBadge}>{item.tipo.toUpperCase()}</Text>
          {onToggleFavorite && (
            <TouchableOpacity onPress={() => onToggleFavorite(item)} hitSlop={10}>
              <Text style={styles.favIcon}>{isFavorite ? '★' : '☆'}</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.title}>{item.nombre}</Text>

        {item.codigo_ambiente && (
          <Text style={styles.codigo}>Código: {item.codigo_ambiente}</Text>
        )}

        <View style={styles.infoRow}>
          <Text style={styles.locationText}>
            📍 {item.pabellon || 'Campus'} - {item.nivel || 'Nivel'}
          </Text>
        </View>

        {item.referencias && item.referencias.length > 0 && (
          <Text style={styles.referencias}>
            Ref: {item.referencias.join(', ')}
          </Text>
        )}

        {onSelect && (
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => onSelect(item)}
            activeOpacity={0.8}
          >
            <Text style={styles.actionText}>{actionLabel}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginVertical: spacing.xs,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    height: 120,
  },
  body: {
    padding: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  tipoBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  favIcon: {
    fontSize: 18,
    color: colors.accent,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 2,
  },
  codigo: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 4,
  },
  infoRow: {
    marginVertical: 4,
  },
  locationText: {
    fontSize: 13,
    color: colors.text,
  },
  referencias: {
    fontSize: 12,
    fontStyle: 'italic',
    color: colors.textMuted,
    marginTop: 4,
  },
  actionBtn: {
    backgroundColor: colors.primary,
    marginTop: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  actionText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 13,
  },
});
