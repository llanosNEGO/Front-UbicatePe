import React from 'react';
import { View, StyleSheet, Dimensions, Image } from 'react-native';
import Svg, { Line, Circle } from 'react-native-svg';
import { colors } from '../../theme';
import type { NodoRuta } from '../../types/navegacion';

interface CroquisMapProps {
  mapaUrl?: string | null;
  anchoOriginal?: number;
  altoOriginal?: number;
  nodos: NodoRuta[];
  nodoOrigenId?: string | null;
  nodoDestinoId?: string | null;
  nodoActivoId?: string | null;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MAP_WIDTH = SCREEN_WIDTH - 32;
const MAP_HEIGHT = 260;

export const CroquisMap: React.FC<CroquisMapProps> = ({
  mapaUrl,
  nodos,
  nodoOrigenId,
  nodoDestinoId,
  nodoActivoId,
}) => {
  // Proyección de coordenadas normalizadas (0..1) al lienzo en pantalla
  const getCoords = (nodo: NodoRuta) => ({
    x: Number(nodo.x) * MAP_WIDTH,
    y: Number(nodo.y) * MAP_HEIGHT,
  });

  return (
    <View style={styles.container}>
      {mapaUrl ? (
        <Image
          source={{ uri: mapaUrl }}
          style={styles.mapImage}
          resizeMode="contain"
        />
      ) : (
        <View style={styles.placeholder}>
          {/* Fondo cuadriculado representativo de croquis */}
        </View>
      )}

      {/* Capa de trazado de aristas y nodos vectoriales */}
      <Svg style={StyleSheet.absoluteFill}>
        {/* Líneas de conexión entre nodos de la ruta */}
        {nodos.map((nodo, i) => {
          if (i === 0) return null;
          const prev = getCoords(nodos[i - 1]);
          const curr = getCoords(nodo);
          return (
            <Line
              key={`edge-${i}`}
              x1={prev.x}
              y1={prev.y}
              x2={curr.x}
              y2={curr.y}
              stroke={colors.routeLine}
              strokeWidth={4}
              strokeDasharray="6, 4"
            />
          );
        })}

        {/* Nodos interactivos */}
        {nodos.map((nodo) => {
          const { x, y } = getCoords(nodo);
          const isOrigin = nodo.id === nodoOrigenId;
          const isDestination = nodo.id === nodoDestinoId;
          const isActive = nodo.id === nodoActivoId;

          let fillColor: string = colors.primary;
          let radiusSize = 5;

          if (isOrigin) {
            fillColor = colors.origin;
          } else if (isDestination) {
            fillColor = colors.destination;
          } else if (isActive) {
            fillColor = colors.accent;
          }

          return (
            <Circle
              key={`node-${nodo.id}`}
              cx={x}
              cy={y}
              r={radiusSize}
              fill={fillColor}
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          );
        })}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    backgroundColor: '#EAEFF5',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    alignSelf: 'center',
    marginVertical: 8,
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#E6ECF2',
  },
});
