import React, { useState, useMemo, useEffect } from 'react';
import { View, Dimensions, Platform, TouchableOpacity, Text, ScrollView } from 'react-native';
import Svg, {
  G,
  Rect,
  Text as SvgText,
  Path,
  Circle,
  Polygon,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import tw from '../../theme/tailwind';
import { PABELLON_B_INDOOR_GEOJSON, IndoorPolygonFeature } from '../../data/pabellon_b_indoor.geojson';

interface GeoJsonIndoorMapProps {
  floorNumber?: 1 | 2 | 3;
  selectedRoomId?: string;
  onSelectRoom?: (roomId: string, name: string) => void;
  showRoute?: boolean;
  enableZoomControls?: boolean;
}

export const GeoJsonIndoorMap: React.FC<GeoJsonIndoorMapProps> = ({
  floorNumber = 2,
  selectedRoomId = 'B-202',
  onSelectRoom,
  showRoute = true,
  enableZoomControls = true,
}) => {
  const screenWidth = Dimensions.get('window').width;
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [containerWidth, setContainerWidth] = useState<number>(Math.min(screenWidth - 56, 456));
  const [dashOffset, setDashOffset] = useState<number>(0);
  const [radarPulse, setRadarPulse] = useState<number>(8);

  // Animación del pulso de navegación a lo largo de la ruta y radar de baliza
  useEffect(() => {
    const routeInterval = setInterval(() => {
      setDashOffset((prev) => (prev <= -24 ? 0 : prev - 2));
      setRadarPulse((prev) => (prev >= 20 ? 8 : prev + 1.2));
    }, 60);
    return () => clearInterval(routeInterval);
  }, []);

  // Filtrado de polígonos GeoJSON por nivel (Indoor Standard)
  const floorFeatures = useMemo(() => {
    return PABELLON_B_INDOOR_GEOJSON.features.filter(
      (f) => f.properties.level === floorNumber
    );
  }, [floorNumber]);

  // Separar pasillos y habitaciones para renderizar pasillos debajo
  const corridorFeatures = useMemo(() => {
    return floorFeatures.filter((f) => f.properties.indoor === 'corridor');
  }, [floorFeatures]);

  const roomFeatures = useMemo(() => {
    return floorFeatures.filter((f) => f.properties.indoor !== 'corridor');
  }, [floorFeatures]);

  const currentFeature = useMemo(() => {
    return (
      roomFeatures.find((f) => f.properties.id === selectedRoomId) ||
      roomFeatures[0]
    );
  }, [roomFeatures, selectedRoomId]);

  // Dimensiones vectoriales
  const vbWidth = 456;
  const vbHeight = 250;
  const baseWidth = containerWidth > 0 ? containerWidth : Math.min(screenWidth - 56, vbWidth);
  const scaledWidth = baseWidth * zoomScale;
  const scaledHeight = (baseWidth * (vbHeight / vbWidth)) * zoomScale;

  // Origen fijado
  const originX = 35;
  const originY = 195;

  // Cálculo topológico del camino guiado
  const routeGeometry = useMemo(() => {
    if (!currentFeature) return null;
    const coords = currentFeature.geometry.coordinates[0];
    const minX = Math.min(...coords.map((c) => c[0]));
    const maxX = Math.max(...coords.map((c) => c[0]));
    const minY = Math.min(...coords.map((c) => c[1]));
    const maxY = Math.max(...coords.map((c) => c[1]));
    const centerX = minX + (maxX - minX) / 2;
    const centerY = minY + (maxY - minY) / 2;

    let pathD = '';
    const isSur = centerY > 180;
    if (floorNumber === 1) {
      if (isSur) {
        pathD = `M${originX} ${originY} H${centerX} V${minY - 10}`;
      } else if (currentFeature.properties.id === 'REC-1') {
        pathD = `M${originX} ${originY} H90 V${maxY + 10}`;
      } else {
        pathD = `M${originX} ${originY} H416 V113 H${centerX}`;
      }
    } else {
      if (isSur) {
        pathD = `M${originX} ${originY} H${centerX} V${minY - 10}`;
      } else {
        pathD = `M${originX} ${originY} H416 V113 H${centerX}`;
      }
    }

    return { pathD, pinX: centerX, pinY: isSur ? minY - 10 : maxY + 10 };
  }, [currentFeature, floorNumber]);

  return (
    <View
      style={tw`w-full items-center`}
      onLayout={(e) => {
        const measured = e.nativeEvent.layout.width;
        if (measured > 0 && Math.abs(measured - containerWidth) > 4) {
          setContainerWidth(measured);
        }
      }}
    >
      {/* Barra de controles interactivos GeoJSON */}
      {enableZoomControls && (
        <View style={tw`flex-row items-center justify-between w-full px-2 py-1.5 mb-1.5 bg-[#F3F6F9] rounded-xl border border-[#E6ECF2]`}>
          <View style={tw`flex-row items-center gap-1.5`}>
            <View style={tw`w-2 h-2 rounded-full bg-[#1FC8B2]`} />
            <Text style={tw`text-[11px] font-bold text-[#0E1B2C]`}>
              Indoor GeoJSON 2.5D · Nivel {floorNumber} ({zoomScale.toFixed(1)}x)
            </Text>
          </View>
          <View style={tw`flex-row items-center gap-1.5`}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setZoomScale((prev) => Math.max(1, Number((prev - 0.4).toFixed(1))))}
              style={tw`w-7 h-7 bg-white rounded-lg border border-[#D0D8E2] items-center justify-center`}
            >
              <Text style={tw`text-[13px] font-bold text-[#0E1B2C]`}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setZoomScale(1)}
              style={tw`px-2 py-1 bg-${zoomScale === 1 ? '[#0E1B2C]' : 'white'} rounded-lg border border-[#D0D8E2] items-center justify-center`}
            >
              <Text style={tw`text-[10px] font-semibold text-${zoomScale === 1 ? 'white' : '[#566579]'}`}>1x</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setZoomScale(1.6)}
              style={tw`px-2 py-1 bg-${zoomScale === 1.6 ? '[#0E1B2C]' : 'white'} rounded-lg border border-[#D0D8E2] items-center justify-center`}
            >
              <Text style={tw`text-[10px] font-semibold text-${zoomScale === 1.6 ? 'white' : '[#566579]'}`}>1.6x</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setZoomScale(2.2)}
              style={tw`px-2 py-1 bg-${zoomScale === 2.2 ? '[#0E1B2C]' : 'white'} rounded-lg border border-[#D0D8E2] items-center justify-center`}
            >
              <Text style={tw`text-[10px] font-semibold text-${zoomScale === 2.2 ? 'white' : '[#566579]'}`}>2.2x</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setZoomScale((prev) => Math.min(2.8, Number((prev + 0.4).toFixed(1))))}
              style={tw`w-7 h-7 bg-white rounded-lg border border-[#D0D8E2] items-center justify-center`}
            >
              <Text style={tw`text-[13px] font-bold text-[#0E1B2C]`}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Contenedor con soporte de Scroll panorámico para Deep Zoom */}
      <ScrollView
        horizontal={zoomScale > 1}
        showsHorizontalScrollIndicator={zoomScale > 1}
        contentContainerStyle={tw`items-center justify-center`}
      >
        <Svg width={scaledWidth} height={scaledHeight} viewBox="0 35 456 250" testID="Svg">
          <Defs>
            <LinearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#0B6E62" />
              <Stop offset="100%" stopColor="#1FC8B2" />
            </LinearGradient>
          </Defs>

          {/* 1. Capa de Sección de Pabellón GeoJSON (Planta Arquitectónica que Engloba Aulas) */}
          {corridorFeatures.map((f) => {
            const points = f.geometry.coordinates[0].map((c) => `${c[0]},${c[1]}`).join(' ');
            return (
              <Polygon
                key={f.id}
                points={points}
                fill={f.properties.fillColor || '#EDF2F7'}
                stroke={f.properties.strokeColor || '#CBD5E1'}
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
            );
          })}

          {/* Demarcación y Rótulos de Secciones: Pabellón B, Pabellón C, Patio Central y Puente */}
          <G>
            {/* Rótulo Pabellón C (Bloque Norte) */}
            <Rect x={160} y={36} width={68} height={14} rx={4} fill="#0E1B2C" />
            <SvgText x={194} y={46.5} fontSize={7.5} fontWeight="800" fill="#1FC8B2" textAnchor="middle">
              PABELLÓN C
            </SvgText>

            {/* Rótulo Pabellón B (Bloque Sur) */}
            <Rect x={14} y={166} width={68} height={14} rx={4} fill="#0E1B2C" />
            <SvgText x={48} y={176.5} fontSize={7.5} fontWeight="800" fill="#1FC8B2" textAnchor="middle">
              PABELLÓN B
            </SvgText>

            {/* Patio Central - Espacio abierto entre ambos pabellones */}
            <SvgText x={240} y={155} fontSize={8.5} fontWeight="800" fill="#94A3B8" textAnchor="middle">
              · PATIO CENTRAL ·
            </SvgText>

            {/* Indicador de Puente Conector en la sección de escaleras */}
            <Rect x={388} y={128} width={58} height={54} rx={6} fill="none" stroke="#94A3B8" strokeWidth={1} strokeDasharray="3 3" />
            <SvgText x={417} y={133} fontSize={6} fontWeight="800" fill="#475569" textAnchor="middle">
              PUENTE B ⇄ C
            </SvgText>
          </G>

          {/* 2. Capa de Extrusión Isométrica 2.5D (Volumen y Relieve Arquitectónico) */}
          {roomFeatures.map((f) => {
            const coords = f.geometry.coordinates[0];
            const minX = Math.min(...coords.map((c) => c[0]));
            const maxX = Math.max(...coords.map((c) => c[0]));
            const minY = Math.min(...coords.map((c) => c[1]));
            const maxY = Math.max(...coords.map((c) => c[1]));
            const w = maxX - minX;
            const h = maxY - minY;
            const isSelected = f.properties.id === selectedRoomId;

            return (
              <G key={`3d-extrusion-${f.id}`}>
                {/* Sombra base de suelo */}
                <Rect
                  x={minX + 3}
                  y={minY + 4}
                  width={w}
                  height={h}
                  rx={8}
                  fill="#CBD5E1"
                  opacity={0.65}
                />
                {/* Bisel inferior tridimensional */}
                <Polygon
                  points={`${minX},${minY + h} ${minX + w},${minY + h} ${minX + w + 3},${minY + h + 4} ${minX + 3},${minY + h + 4}`}
                  fill={isSelected ? '#0B6E62' : '#94A3B8'}
                  opacity={0.7}
                />
                {/* Bisel lateral derecho de sombra */}
                <Polygon
                  points={`${minX + w},${minY} ${minX + w},${minY + h} ${minX + w + 3},${minY + h + 4} ${minX + w + 3},${minY + 4}`}
                  fill={isSelected ? '#085047' : '#64748B'}
                  opacity={0.6}
                />
              </G>
            );
          })}

          {/* 3. Capa de Ambientes / Aulas GeoJSON */}
          {roomFeatures.map((f) => {
            const isSelected = f.properties.id === selectedRoomId;
            const coords = f.geometry.coordinates[0];
            const minX = Math.min(...coords.map((c) => c[0]));
            const maxX = Math.max(...coords.map((c) => c[0]));
            const minY = Math.min(...coords.map((c) => c[1]));
            const maxY = Math.max(...coords.map((c) => c[1]));
            const w = maxX - minX;
            const h = maxY - minY;
            const centerX = minX + w / 2;
            const centerY = minY + h / 2;

            let fillColor = '#FFFFFF';
            let strokeColor = '#CBD5E1';
            if (isSelected) {
              fillColor = '#1FC8B2';
              strokeColor = '#0B6E62';
            } else if (f.properties.tipo === 'bano') {
              fillColor = '#FFE3DE';
              strokeColor = '#F5B8B0';
            } else if (f.properties.tipo === 'ascensor' || f.properties.tipo === 'escalera') {
              fillColor = '#D5F5F0';
              strokeColor = '#A1E5DB';
            }

            const handleSelect = () => onSelectRoom?.(f.properties.id, f.properties.name);

            return (
              <G
                key={f.id}
                onPress={handleSelect}
                {...(Platform.OS === 'web' ? { onClick: handleSelect, style: { cursor: 'pointer' } } : {})}
              >
                <Rect
                  x={minX}
                  y={minY}
                  width={w}
                  height={h}
                  rx={8}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={isSelected ? 2.5 : 1.2}
                />
                {/* Código de Aula / Ambiente */}
                <SvgText
                  x={centerX}
                  y={centerY - (f.properties.sublabel ? 3 : 0)}
                  fontSize={f.properties.codigo.length > 7 ? 9 : 11.5}
                  fontWeight={isSelected ? '900' : '800'}
                  fill="#0E1B2C"
                  textAnchor="middle"
                >
                  {f.properties.codigo}
                </SvgText>
                {/* Subetiqueta descriptiva */}
                {f.properties.sublabel && (
                  <SvgText
                    x={centerX}
                    y={centerY + 11}
                    fontSize={8}
                    fontWeight="700"
                    fill={isSelected ? '#0E1B2C' : '#566579'}
                    textAnchor="middle"
                  >
                    {f.properties.sublabel}
                  </SvgText>
                )}
              </G>
            );
          })}

          {/* 4. Indicador de Puerta Principal o Acceso General */}
          <G>
            <Rect x={8} y={175} width={26} height={42} rx={6} fill="#0E1B2C" />
            <SvgText x={21} y={200} fontSize={floorNumber === 1 ? 9 : 10} fontWeight="800" fill="#1FC8B2" textAnchor="middle">
              {floorNumber === 1 ? 'ACC' : 'ENT'}
            </SvgText>
          </G>

          {/* 5. Ruta Guiada Dinámica con Flujo de Pulsos Animados (Sin sombra negra tosca) */}
          {showRoute && routeGeometry && (
            <G>
              {/* Halo sutil de fondo de la ruta en color turquesa institucional */}
              <Path
                d={routeGeometry.pathD}
                fill="none"
                stroke="#1FC8B2"
                strokeWidth={6}
                strokeLinecap="round"
                strokeOpacity={0.22}
              />
              {/* Línea animada con pulso dinámico */}
              <Path
                d={routeGeometry.pathD}
                fill="none"
                stroke="url(#routeGradient)"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeDasharray="6 8"
                strokeDashoffset={dashOffset}
              />

              {/* Onda de Radar Baliza Viva en Puerta de Entrada */}
              <Circle
                cx={originX}
                cy={originY}
                r={radarPulse}
                fill="#1FC8B2"
                fillOpacity={Math.max(0, 0.45 - radarPulse * 0.02)}
                stroke="#1FC8B2"
                strokeWidth={1}
              />
              <Circle cx={originX} cy={originY} r={12} fill="#1FC8B2" fillOpacity={0.35} />
              <Circle cx={originX} cy={originY} r={6} fill="#0E1B2C" />

              {/* Pin de llegada con anillo animado en Destino */}
              <Circle cx={routeGeometry.pinX} cy={routeGeometry.pinY} r={11} fill="#FF6B57" fillOpacity={0.25} />
              <Circle cx={routeGeometry.pinX} cy={routeGeometry.pinY} r={7} fill="#FF6B57" />
              <Circle cx={routeGeometry.pinX} cy={routeGeometry.pinY} r={2.5} fill="#FFFFFF" />
            </G>
          )}
        </Svg>
      </ScrollView>
    </View>
  );
};
