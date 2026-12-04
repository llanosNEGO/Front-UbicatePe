import React, { useState, useMemo, useEffect } from 'react';
import { View, Dimensions, Platform, TouchableOpacity, Text, ScrollView } from 'react-native';
import Svg, {
  G,
  Rect,
  Text as SvgText,
  Path,
  Circle,
  Polygon,
  Line,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import tw from '../../theme/tailwind';
import { getPabellonColors } from '../../theme';
import { PABELLON_B_INDOOR_GEOJSON, IndoorPolygonFeature } from '../../data/pabellon_b_indoor.geojson';
import { globalNavigationEngine } from '../../core/navigation/NavigationEngine';
import type { RouteStep } from '../../core/graph/types';

interface GeoJsonIndoorMapProps {
  floorNumber?: 1 | 2 | 3;
  selectedRoomId?: string;
  filterPabellonId?: string;
  originNodeId?: string;
  routeSteps?: RouteStep[];
  activeStepIndex?: number;
  isAccessibleRoute?: boolean;
  onSelectRoom?: (roomId: string, name: string) => void;
  showRoute?: boolean;
  enableZoomControls?: boolean;
}

interface Point2D {
  x: number;
  y: number;
}

function getFeatureBounds(f: IndoorPolygonFeature) {
  const coords = f.geometry.coordinates[0];
  const minX = Math.min(...coords.map((c) => c[0]));
  const maxX = Math.max(...coords.map((c) => c[0]));
  const minY = Math.min(...coords.map((c) => c[1]));
  const maxY = Math.max(...coords.map((c) => c[1]));
  const w = maxX - minX;
  const h = maxY - minY;
  const cx = minX + w / 2;
  const cy = minY + h / 2;
  const isSur = cy > 180;
  return { minX, maxX, minY, maxY, w, h, cx, cy, isSur };
}

function getRoomPalette(tipo: string, isSelected: boolean, pabBorder?: string) {
  if (isSelected) {
    return {
      fill: '#1FC8B2',
      stroke: '#0B6E62',
      accent: '#0E1B2C',
      extrudeBottom: '#0B6E62',
      extrudeRight: '#085047',
      text: '#0E1B2C',
      subtext: '#083B35',
    };
  }
  switch (tipo) {
    case 'bano':
      return {
        fill: '#FFF1F0',
        stroke: '#F5A5A0',
        accent: '#E11D48',
        extrudeBottom: '#F5B8B0',
        extrudeRight: '#E5948B',
        text: '#0E1B2C',
        subtext: '#9F1239',
      };
    case 'escalera':
      return {
        fill: '#FEF3C7',
        stroke: '#F59E0B',
        accent: '#D97706',
        extrudeBottom: '#FCD34D',
        extrudeRight: '#D97706',
        text: '#0E1B2C',
        subtext: '#92400E',
      };
    case 'ascensor':
      return {
        fill: '#D5F5F0',
        stroke: '#14B8A6',
        accent: '#0B6E62',
        extrudeBottom: '#5EEAD4',
        extrudeRight: '#0D9488',
        text: '#0E1B2C',
        subtext: '#0B6E62',
      };
    case 'servicio':
      return {
        fill: '#ECFDF5',
        stroke: '#6EE7B7',
        accent: '#059669',
        extrudeBottom: '#A7F3D0',
        extrudeRight: '#34D399',
        text: '#0E1B2C',
        subtext: '#065F46',
      };
    case 'laboratorio':
      return {
        fill: '#EFF6FF',
        stroke: '#93C5FD',
        accent: '#2563EB',
        extrudeBottom: '#BFDBFE',
        extrudeRight: '#60A5FA',
        text: '#0E1B2C',
        subtext: '#1E40AF',
      };
    default:
      return {
        fill: '#FFFFFF',
        stroke: '#CBD5E1',
        accent: pabBorder || '#1FC8B2',
        extrudeBottom: '#94A3B8',
        extrudeRight: '#64748B',
        text: '#0E1B2C',
        subtext: '#566579',
      };
  }
}

export const GeoJsonIndoorMap: React.FC<GeoJsonIndoorMapProps> = ({
  floorNumber = 2,
  selectedRoomId,
  filterPabellonId,
  originNodeId,
  routeSteps,
  activeStepIndex,
  isAccessibleRoute = false,
  onSelectRoom,
  showRoute = true,
  enableZoomControls = true,
}) => {
  const screenWidth = Dimensions.get('window').width;
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [containerWidth, setContainerWidth] = useState<number>(Math.min(screenWidth - 48, 468));
  const [dashOffset, setDashOffset] = useState<number>(0);
  const [radarPulse, setRadarPulse] = useState<number>(8);

  const campusData = useMemo(() => globalNavigationEngine.getData(), []);
  const pabellonesMap = useMemo(
    () => new Map(campusData.pabellones.map((p) => [p.id, p])),
    [campusData.pabellones]
  );

  // Animación fluida del pulso de navegación y radar de posición viva
  useEffect(() => {
    const routeInterval = setInterval(() => {
      setDashOffset((prev) => (prev <= -24 ? 0 : prev - 2));
      setRadarPulse((prev) => (prev >= 20 ? 8 : prev + 1.1));
    }, 65);
    return () => clearInterval(routeInterval);
  }, []);

  // Filtrado dinámico de polígonos GeoJSON por nivel
  const floorFeatures = useMemo(
    () => PABELLON_B_INDOOR_GEOJSON.features.filter((f) => f.properties.level === floorNumber),
    [floorNumber]
  );

  const corridorFeatures = useMemo(
    () => floorFeatures.filter((f) => f.properties.indoor === 'corridor'),
    [floorFeatures]
  );

  const roomFeatures = useMemo(
    () => floorFeatures.filter((f) => f.properties.indoor !== 'corridor'),
    [floorFeatures]
  );

  const pabellonCorridors = useMemo(
    () => corridorFeatures.filter((f) => Boolean(f.properties.pabellon_id)),
    [corridorFeatures]
  );

  const connectorCorridors = useMemo(
    () => corridorFeatures.filter((f) => !f.properties.pabellon_id),
    [corridorFeatures]
  );

  // Calcular geometría del Patio Central dinámicamente entre los bloques norte y sur
  const courtyardBox = useMemo(() => {
    if (pabellonCorridors.length < 2) return null;
    const boxes = pabellonCorridors.map(getFeatureBounds);
    const north = boxes.filter((b) => b.cy < 150);
    const south = boxes.filter((b) => b.cy >= 150);
    if (north.length === 0 || south.length === 0) return null;

    const topY = Math.max(...north.map((b) => b.maxY)) + 4;
    const bottomY = Math.min(...south.map((b) => b.minY)) - 4;
    if (bottomY - topY < 20) return null;

    const bridgeMinX =
      connectorCorridors.length > 0
        ? Math.min(...connectorCorridors.map((c) => getFeatureBounds(c).minX)) - 8
        : 382;

    return {
      x: 20,
      y: topY,
      w: Math.max(120, bridgeMinX - 20),
      h: bottomY - topY,
    };
  }, [pabellonCorridors, connectorCorridors]);

  const currentFeature = useMemo(
    () =>
      roomFeatures.find((f) => f.properties.id === selectedRoomId || f.properties.codigo === selectedRoomId) ||
      roomFeatures[0],
    [roomFeatures, selectedRoomId]
  );

  // Dimensiones vectoriales con margen limpio para muros, etiquetas y brújula
  const vbX = 0;
  const vbY = 18;
  const vbWidth = 468;
  const vbHeight = 274;
  const baseWidth = containerWidth > 0 ? containerWidth : Math.min(screenWidth - 48, vbWidth);
  const scaledWidth = baseWidth * zoomScale;
  const scaledHeight = baseWidth * (vbHeight / vbWidth) * zoomScale;

  // Mapeo dinámico nodo_id -> Punto (x, y) sobre el plano GeoJSON del piso activo
  const nodePointMap = useMemo(() => {
    const map = new Map<string, Point2D>();
    const roomByNode = new Map<string, IndoorPolygonFeature>();
    for (const f of roomFeatures) {
      if (f.properties.nodo_id) {
        roomByNode.set(f.properties.nodo_id, f);
        const b = getFeatureBounds(f);
        if (f.properties.indoor === 'vertical_transit' && !f.properties.pabellon_id) {
          map.set(f.properties.nodo_id, { x: b.cx, y: b.cy });
        } else {
          map.set(f.properties.nodo_id, { x: b.cx, y: b.isSur ? b.minY - 12 : b.maxY + 12 });
        }
      }
    }

    const levelIdsForFloor = new Set(
      campusData.niveles.filter((l) => l.numero === floorNumber).map((l) => l.id)
    );
    const floorNodes = campusData.nodos.filter((n) => levelIdsForFloor.has(n.nivel_id));
    const bridgeX =
      connectorCorridors.length > 0 ? getFeatureBounds(connectorCorridors[0]).cx : 416;

    // Resolver nodos de pasillo/entrada dinámicamente a partir de sus vecinos en el grafo
    for (const node of floorNodes) {
      if (map.has(node.id)) continue;
      if (node.tipo === 'entrada' || node.tipo === 'acceso') {
        map.set(node.id, { x: 35, y: 198 });
        continue;
      }

      const neighborPoints: Array<{ pt: Point2D; isSur: boolean }> = [];
      for (const edge of campusData.aristas) {
        const neighborId =
          edge.origen_id === node.id
            ? edge.destino_id
            : edge.destino_id === node.id
              ? edge.origen_id
              : null;
        if (!neighborId) continue;
        const feat = roomByNode.get(neighborId);
        if (feat) {
          const b = getFeatureBounds(feat);
          neighborPoints.push({
            pt: { x: b.cx, y: b.isSur ? 198 : 114 },
            isSur: b.isSur,
          });
        }
      }

      if (neighborPoints.length > 0) {
        const avgX =
          neighborPoints.reduce((acc, item) => acc + item.pt.x, 0) / neighborPoints.length;
        const hasSur = neighborPoints.some((i) => i.isSur);
        const hasNorte = neighborPoints.some((i) => !i.isSur);
        const y = hasSur && hasNorte ? 198 : neighborPoints[0].pt.y;
        map.set(node.id, { x: hasSur && hasNorte ? bridgeX : avgX, y });
      } else {
        const lvl = campusData.niveles.find((l) => l.id === node.nivel_id);
        const matchingCorridor = pabellonCorridors.find(
          (c) => c.properties.pabellon_id === lvl?.pabellon_id
        );
        if (matchingCorridor) {
          const cb = getFeatureBounds(matchingCorridor);
          map.set(node.id, { x: Math.min(cb.maxX - 24, Math.max(cb.minX + 24, 92)), y: cb.isSur ? 198 : 114 });
        } else {
          map.set(node.id, { x: 92, y: 198 });
        }
      }
    }

    return map;
  }, [roomFeatures, campusData.niveles, campusData.nodos, campusData.aristas, floorNumber, connectorCorridors, pabellonCorridors]);

  // Origen visual dinámico (si está en el piso activo)
  const originPoint = useMemo(() => {
    if (originNodeId && nodePointMap.has(originNodeId)) {
      const pt = nodePointMap.get(originNodeId)!;
      return { x: pt.x, y: pt.y, isSur: pt.y > 155 };
    }
    return { x: 35, y: 198, isSur: true };
  }, [originNodeId, nodePointMap]);

  // Construcción de segmentos paso a paso reales desde Dijkstra (cuando routeSteps existe)
  const guidedSegments = useMemo(() => {
    if (!routeSteps || routeSteps.length === 0) return null;

    const segments: Array<{
      stepIdx: number;
      from: Point2D;
      to: Point2D;
      pathD: string;
      status: 'completed' | 'active' | 'upcoming';
      isVerticalTransition: boolean;
      transitionLabel?: string;
    }> = [];

    const bridgeX =
      connectorCorridors.length > 0 ? getFeatureBounds(connectorCorridors[0]).cx : 416;

    routeSteps.forEach((step, idx) => {
      const involvesFloor =
        step.nivel_origen_numero === floorNumber || step.nivel_destino_numero === floorNumber;
      if (!involvesFloor) return;

      const isVertical = step.nivel_origen_numero !== step.nivel_destino_numero;
      const fromPt = nodePointMap.get(step.nodo_origen_id);
      const toPt = nodePointMap.get(step.nodo_destino_id);

      const status: 'completed' | 'active' | 'upcoming' =
        activeStepIndex === undefined
          ? 'upcoming'
          : idx < activeStepIndex
            ? 'completed'
            : idx === activeStepIndex
              ? 'active'
              : 'upcoming';

      if (isVertical) {
        const anchor =
          step.nivel_origen_numero === floorNumber ? fromPt : toPt;
        if (anchor) {
          const dir = step.nivel_destino_numero > step.nivel_origen_numero ? '▲' : '▼';
          segments.push({
            stepIdx: idx,
            from: anchor,
            to: anchor,
            pathD: '',
            status,
            isVerticalTransition: true,
            transitionLabel: `${dir} N${step.nivel_destino_numero}`,
          });
        }
        return;
      }

      if (!fromPt || !toPt) return;

      const sameWing = (fromPt.y > 155) === (toPt.y > 155);
      let pathD = '';
      if (sameWing) {
        const laneY = fromPt.y > 155 ? 198 : 114;
        pathD = `M${fromPt.x} ${fromPt.y} L${fromPt.x} ${laneY} L${toPt.x} ${laneY} L${toPt.x} ${toPt.y}`;
      } else {
        const fromLane = fromPt.y > 155 ? 198 : 114;
        const toLane = toPt.y > 155 ? 198 : 114;
        pathD = `M${fromPt.x} ${fromPt.y} L${fromPt.x} ${fromLane} L${bridgeX} ${fromLane} L${bridgeX} ${toLane} L${toPt.x} ${toLane} L${toPt.x} ${toPt.y}`;
      }

      segments.push({
        stepIdx: idx,
        from: fromPt,
        to: toPt,
        pathD,
        status,
        isVerticalTransition: false,
      });
    });

    return segments.length > 0 ? segments : null;
  }, [routeSteps, floorNumber, nodePointMap, activeStepIndex, connectorCorridors]);

  // Fallback geométrico directo cuando el mapa se usa en modo explorador sin routeSteps
  const fallbackRoute = useMemo(() => {
    if (!currentFeature) return null;
    const b = getFeatureBounds(currentFeature);
    const pinY = b.isSur ? b.minY - 12 : b.maxY + 12;
    const bridgeX =
      connectorCorridors.length > 0 ? getFeatureBounds(connectorCorridors[0]).cx : 416;

    let pathD = '';
    if (originPoint.isSur === b.isSur) {
      const laneY = b.isSur ? 198 : 114;
      pathD = `M${originPoint.x} ${originPoint.y} V${laneY} H${b.cx} V${pinY}`;
    } else if (floorNumber === 1 && b.minX < 140 && !b.isSur) {
      pathD = `M${originPoint.x} ${originPoint.y} H${b.cx} V${pinY}`;
    } else {
      const origLane = originPoint.isSur ? 198 : 114;
      const destLane = b.isSur ? 198 : 114;
      pathD = `M${originPoint.x} ${originPoint.y} V${origLane} H${bridgeX} V${destLane} H${b.cx} V${pinY}`;
    }
    return { pathD, pinX: b.cx, pinY };
  }, [currentFeature, floorNumber, originPoint, connectorCorridors]);

  const activeGuidedSegment = guidedSegments?.find((s) => s.status === 'active');
  const destinationPin = useMemo(() => {
    if (guidedSegments && guidedSegments.length > 0) {
      const last = guidedSegments[guidedSegments.length - 1];
      return last.to;
    }
    if (fallbackRoute) return { x: fallbackRoute.pinX, y: fallbackRoute.pinY };
    return null;
  }, [guidedSegments, fallbackRoute]);

  // Renderizado de micro-detalles arquitectónicos por tipo de recinto
  const renderRoomMicroDetail = (
    f: IndoorPolygonFeature,
    b: ReturnType<typeof getFeatureBounds>,
    palette: ReturnType<typeof getRoomPalette>
  ) => {
    const tipo = f.properties.tipo;
    const doorX = b.cx;
    const doorY = b.isSur ? b.minY : b.maxY;
    const swingDir = b.isSur ? 1 : -1;

    return (
      <G>
        {/* Franja superior arquitectónica del color del pabellón o categoría */}
        <Rect
          x={b.minX + 1.5}
          y={b.minY + 1.5}
          width={Math.max(4, b.w - 3)}
          height={4}
          rx={2}
          fill={palette.accent}
          opacity={0.85}
        />

        {/* Abertura de puerta orientada al pasillo + arco arquitectónico */}
        {f.properties.indoor === 'room' && (
          <G>
            <Line
              x1={doorX - 7}
              y1={doorY}
              x2={doorX + 7}
              y2={doorY}
              stroke={palette.fill}
              strokeWidth={3}
            />
            <Path
              d={`M${doorX - 6} ${doorY} Q${doorX} ${doorY + swingDir * 8} ${doorX + 6} ${doorY}`}
              fill="none"
              stroke={palette.accent}
              strokeWidth={1}
              strokeOpacity={0.7}
            />
          </G>
        )}

        {/* Peldaños vectoriales en escaleras */}
        {tipo === 'escalera' && (
          <G opacity={0.45}>
            {[0, 1, 2, 3].map((step) => (
              <Line
                key={`step-${f.id}-${step}`}
                x1={b.minX + 6}
                y1={b.maxY - 12 + step * 2.5}
                x2={b.minX + 18}
                y2={b.maxY - 12 + step * 2.5}
                stroke={palette.accent}
                strokeWidth={1.1}
              />
            ))}
          </G>
        )}

        {/* Puertas dobles de ascensor */}
        {tipo === 'ascensor' && (
          <G opacity={0.65}>
            <Rect
              x={b.minX + 5}
              y={b.minY + 7}
              width={10}
              height={8}
              rx={1.5}
              fill="none"
              stroke={palette.accent}
              strokeWidth={1}
            />
            <Line
              x1={b.minX + 10}
              y1={b.minY + 7}
              x2={b.minX + 10}
              y2={b.minY + 15}
              stroke={palette.accent}
              strokeWidth={0.9}
            />
          </G>
        )}

        {/* Cruz de tópico / servicio */}
        {tipo === 'servicio' && (
          <G opacity={0.75}>
            <Line
              x1={b.maxX - 9}
              y1={b.minY + 9}
              x2={b.maxX - 9}
              y2={b.minY + 15}
              stroke={palette.accent}
              strokeWidth={1.6}
            />
            <Line
              x1={b.maxX - 12}
              y1={b.minY + 12}
              x2={b.maxX - 6}
              y2={b.minY + 12}
              stroke={palette.accent}
              strokeWidth={1.6}
            />
          </G>
        )}

        {/* Indicador WC en baños */}
        {tipo === 'bano' && (
          <SvgText
            x={b.maxX - 11}
            y={b.minY + 13}
            fontSize={5.5}
            fontWeight="800"
            fill={palette.accent}
            textAnchor="middle"
          >
            WC
          </SvgText>
        )}
      </G>
    );
  };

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
      {/* Barra de controles interactivos del Plano 2.5D */}
      {enableZoomControls && (
        <View style={tw`flex-row items-center justify-between w-full px-2.5 py-1.5 mb-2 bg-[#F3F6F9] rounded-xl border border-[#E6ECF2]`}>
          <View style={tw`flex-row items-center gap-1.5 flex-1 mr-2`}>
            <View style={tw`w-2 h-2 rounded-full bg-[#1FC8B2]`} />
            <Text style={tw`text-[11px] font-bold text-[#0E1B2C]`} numberOfLines={1}>
              Plano 2.5D · Nivel {floorNumber} {isAccessibleRoute ? '· ♿' : ''} ({zoomScale.toFixed(1)}x)
            </Text>
          </View>
          <View style={tw`flex-row items-center gap-1`}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setZoomScale((prev) => Math.max(1, Number((prev - 0.4).toFixed(1))))}
              style={tw`w-7 h-7 bg-white rounded-lg border border-[#D0D8E2] items-center justify-center`}
            >
              <Text style={tw`text-[13px] font-bold text-[#0E1B2C]`}>−</Text>
            </TouchableOpacity>
            {[1, 1.6, 2.2].map((level) => (
              <TouchableOpacity
                key={`z-${level}`}
                activeOpacity={0.7}
                onPress={() => setZoomScale(level)}
                style={tw`px-2 py-1 ${zoomScale === level ? 'bg-[#0E1B2C]' : 'bg-white'} rounded-lg border border-[#D0D8E2] items-center justify-center`}
              >
                <Text style={tw`text-[10px] font-semibold ${zoomScale === level ? 'text-white' : 'text-[#566579]'}`}>
                  {level}x
                </Text>
              </TouchableOpacity>
            ))}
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

      {/* Contenedor con Scroll panorámico para Deep Zoom */}
      <ScrollView
        horizontal={zoomScale > 1}
        showsHorizontalScrollIndicator={zoomScale > 1}
        contentContainerStyle={tw`items-center justify-center`}
      >
        <Svg
          width={scaledWidth}
          height={scaledHeight}
          viewBox={`${vbX} ${vbY} ${vbWidth} ${vbHeight}`}
          testID="Svg"
        >
          <Defs>
            <LinearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#0B6E62" />
              <Stop offset="100%" stopColor="#1FC8B2" />
            </LinearGradient>
            <LinearGradient id="campusBg" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#EDF3F9" />
              <Stop offset="100%" stopColor="#E3ECF5" />
            </LinearGradient>
            <LinearGradient id="patioGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#E6F4EC" />
              <Stop offset="50%" stopColor="#F0F9F4" />
              <Stop offset="100%" stopColor="#E6F4EC" />
            </LinearGradient>
          </Defs>

          {/* 0. Lienzo Exterior del Campus con Cuadrícula Arquitectónica */}
          <Rect x={vbX + 2} y={vbY + 2} width={vbWidth - 4} height={vbHeight - 4} rx={14} fill="url(#campusBg)" stroke="#D4E0EC" strokeWidth={1.2} />
          {[60, 120, 180, 240, 300, 360, 420].map((gx) => (
            <Line key={`gx-${gx}`} x1={gx} y1={vbY + 8} x2={gx} y2={vbY + vbHeight - 8} stroke="#D9E4F0" strokeWidth={0.6} strokeDasharray="2 4" />
          ))}
          {[70, 130, 190, 250].map((gy) => (
            <Line key={`gy-${gy}`} x1={10} y1={gy} x2={vbWidth - 10} y2={gy} stroke="#D9E4F0" strokeWidth={0.6} strokeDasharray="2 4" />
          ))}

          {/* Brújula Cardinal Discreta (Esquina Superior Izquierda) */}
          <G>
            <Circle cx={28} cy={44} r={12} fill="#FFFFFF" fillOpacity={0.92} stroke="#CBD5E1" strokeWidth={1} />
            <Polygon points="28,35 31,44 28,42 25,44" fill="#0E1B2C" />
            <Polygon points="28,53 31,44 28,46 25,44" fill="#CBD5E1" />
            <SvgText x={28} y={32} fontSize={5.5} fontWeight="800" fill="#566579" textAnchor="middle">
              N
            </SvgText>
          </G>

          {/* 0.5 Patio Central Paisajístico (Separación Arquitectónica entre Pabellones) */}
          {courtyardBox && (
            <G>
              <Rect
                x={courtyardBox.x}
                y={courtyardBox.y}
                width={courtyardBox.w}
                height={courtyardBox.h}
                rx={10}
                fill="url(#patioGrad)"
                stroke="#B8DFCA"
                strokeWidth={1}
                strokeDasharray="4 3"
              />
              {/* Sendero peatonal del patio */}
              <Line
                x1={courtyardBox.x + 14}
                y1={courtyardBox.y + courtyardBox.h / 2}
                x2={courtyardBox.x + courtyardBox.w - 14}
                y2={courtyardBox.y + courtyardBox.h / 2}
                stroke="#FFFFFF"
                strokeWidth={8}
                strokeOpacity={0.7}
                strokeLinecap="round"
              />
              {/* Árboles estilizados vista aérea en jardineras */}
              {[
                { cx: courtyardBox.x + 34, cy: courtyardBox.y + courtyardBox.h / 2 },
                { cx: courtyardBox.x + 110, cy: courtyardBox.y + courtyardBox.h / 2 },
                { cx: courtyardBox.x + courtyardBox.w - 36, cy: courtyardBox.y + courtyardBox.h / 2 },
              ].map((tree, idx) => (
                <G key={`tree-${idx}`}>
                  <Circle cx={tree.cx + 2} cy={tree.cy + 2} r={8.5} fill="#0F172A" fillOpacity={0.08} />
                  <Circle cx={tree.cx} cy={tree.cy} r={8} fill="#A7F3D0" stroke="#34D399" strokeWidth={1} />
                  <Circle cx={tree.cx - 1.5} cy={tree.cy - 1.5} r={4.5} fill="#6EE7B7" />
                </G>
              ))}
              {/* Rótulo de Patio Central */}
              <Rect
                x={courtyardBox.x + courtyardBox.w / 2 - 48}
                y={courtyardBox.y + courtyardBox.h / 2 - 7}
                width={96}
                height={14}
                rx={7}
                fill="#FFFFFF"
                fillOpacity={0.92}
                stroke="#B8DFCA"
                strokeWidth={0.8}
              />
              <SvgText
                x={courtyardBox.x + courtyardBox.w / 2}
                y={courtyardBox.y + courtyardBox.h / 2 + 2.5}
                fontSize={7}
                fontWeight="800"
                fill="#0B6E62"
                textAnchor="middle"
              >
                · PATIO CENTRAL ·
              </SvgText>
            </G>
          )}

          {/* 1. Capa de Huellas de Pabellón (Fondo Suave Envolvente + Sombra 2.5D + Muro Perimetral + Pasillo) */}
          {corridorFeatures.map((f) => {
            const b = getFeatureBounds(f);
            const pab = f.properties.pabellon_id ? pabellonesMap.get(f.properties.pabellon_id) : undefined;
            const isConnector = !f.properties.pabellon_id;
            const isDimmed = Boolean(
              filterPabellonId && f.properties.pabellon_id && f.properties.pabellon_id !== filterPabellonId
            );

            const pabTheme = pab ? getPabellonColors(pab) : null;
            const fillColor = pabTheme?.fondo || f.properties.fillColor || '#EDF2F7';
            const borderSoft = pabTheme?.borde || f.properties.strokeColor || '#CBD5E1';
            const borderStrong = pabTheme?.color || f.properties.strokeColor || '#CBD5E1';

            return (
              <G key={f.id} opacity={isDimmed ? 0.28 : 1}>
                {/* Halo suave envolvente del pabellón para separar visualmente cada edificio */}
                {!isConnector && (
                  <Rect
                    x={b.minX - 4}
                    y={b.minY - 4}
                    width={b.w + 8}
                    height={b.h + 8}
                    rx={16}
                    fill={borderStrong}
                    fillOpacity={0.1}
                  />
                )}
                {/* Sombra elevada de edificio */}
                <Rect
                  x={b.minX + 4}
                  y={b.minY + 5}
                  width={b.w}
                  height={b.h}
                  rx={isConnector ? 8 : 12}
                  fill="#0F172A"
                  fillOpacity={0.1}
                />
                {/* Bloque principal con bg suave distintivo del pabellón */}
                <Rect
                  x={b.minX}
                  y={b.minY}
                  width={b.w}
                  height={b.h}
                  rx={isConnector ? 8 : 12}
                  fill={fillColor}
                  stroke={isConnector ? borderSoft : borderStrong}
                  strokeWidth={isConnector ? 1.5 : 2.3}
                  strokeDasharray={isConnector ? '4 3' : undefined}
                />
                {/* Carril interior de pasillo iluminado para distinguir circulación de aulas */}
                {!isConnector ? (
                  <G>
                    <Rect
                      x={b.minX + 6}
                      y={b.isSur ? b.minY + 10 : b.maxY - 26}
                      width={b.w - 12}
                      height={18}
                      rx={6}
                      fill="#FFFFFF"
                      fillOpacity={0.68}
                    />
                    <Line
                      x1={b.minX + 16}
                      y1={b.isSur ? b.minY + 19 : b.maxY - 17}
                      x2={b.maxX - 16}
                      y2={b.isSur ? b.minY + 19 : b.maxY - 17}
                      stroke={borderStrong}
                      strokeWidth={0.9}
                      strokeDasharray="4 5"
                      strokeOpacity={0.55}
                    />
                  </G>
                ) : (
                  /* Detalle de barandas y cubierta del puente conector */
                  <G opacity={0.55}>
                    <Line x1={b.minX + 4} y1={b.minY + 10} x2={b.minX + 4} y2={b.maxY - 6} stroke="#EA580C" strokeWidth={1.6} />
                    <Line x1={b.maxX - 4} y1={b.minY + 10} x2={b.maxX - 4} y2={b.maxY - 6} stroke="#EA580C" strokeWidth={1.6} />
                  </G>
                )}
              </G>
            );
          })}

          {/* Etiquetas Dinámicas de Pabellones y Puente desde GeoJSON + color JSON */}
          <G>
            {corridorFeatures
              .filter((f) => Boolean(f.properties.label))
              .map((f) => {
                const b = getFeatureBounds(f);
                const pab = f.properties.pabellon_id ? pabellonesMap.get(f.properties.pabellon_id) : undefined;
                const isConnector = !f.properties.pabellon_id;

                if (isConnector) {
                  return (
                    <G key={`label-${f.id}`}>
                      <Rect
                        x={b.cx - 28}
                        y={b.minY - 5}
                        width={56}
                        height={12}
                        rx={6}
                        fill="#FFF7ED"
                        stroke="#FB923C"
                        strokeWidth={1}
                      />
                      <SvgText
                        x={b.cx}
                        y={b.minY + 3.2}
                        fontSize={5.8}
                        fontWeight="800"
                        fill="#C2410C"
                        textAnchor="middle"
                      >
                        {f.properties.label}
                      </SvgText>
                    </G>
                  );
                }

                const badgeY = b.minY > 150 ? b.minY - 9 : b.minY - 10;
                const pabTheme = getPabellonColors(pab);
                return (
                  <G key={`label-${f.id}`}>
                    <Rect
                      x={b.minX + 2}
                      y={badgeY}
                      width={78}
                      height={16}
                      rx={8}
                      fill={pabTheme.color}
                      stroke="#FFFFFF"
                      strokeWidth={1.2}
                    />
                    <Circle cx={b.minX + 11} cy={badgeY + 8} r={2.8} fill="#FFFFFF" />
                    <SvgText
                      x={b.minX + 46}
                      y={badgeY + 10.8}
                      fontSize={7.4}
                      fontWeight="800"
                      fill="#FFFFFF"
                      textAnchor="middle"
                    >
                      {f.properties.label}
                    </SvgText>
                  </G>
                );
              })}
          </G>

          {/* 2. Capa de Extrusión Isométrica 2.5D de Aulas y Recintos */}
          {roomFeatures.map((f) => {
            const b = getFeatureBounds(f);
            const isSelected = f.properties.id === selectedRoomId || f.properties.codigo === selectedRoomId;
            const pab = f.properties.pabellon_id ? pabellonesMap.get(f.properties.pabellon_id) : undefined;
            const pabAccent = pab ? getPabellonColors(pab).color : undefined;
            const palette = getRoomPalette(f.properties.tipo, isSelected, pabAccent);
            const isDimmed = Boolean(
              filterPabellonId && f.properties.pabellon_id && f.properties.pabellon_id !== filterPabellonId
            );

            return (
              <G key={`3d-extrusion-${f.id}`} opacity={isDimmed ? 0.25 : 1}>
                <Rect
                  x={b.minX + 3}
                  y={b.minY + 4}
                  width={b.w}
                  height={b.h}
                  rx={8}
                  fill="#0F172A"
                  fillOpacity={isSelected ? 0.18 : 0.1}
                />
                <Polygon
                  points={`${b.minX + 2},${b.minY + b.h} ${b.minX + b.w - 2},${b.minY + b.h} ${b.minX + b.w + 2},${b.minY + b.h + 4} ${b.minX + 4},${b.minY + b.h + 4}`}
                  fill={palette.extrudeBottom}
                  opacity={0.75}
                />
                <Polygon
                  points={`${b.minX + b.w},${b.minY + 2} ${b.minX + b.w},${b.minY + b.h - 2} ${b.minX + b.w + 3},${b.minY + b.h + 3} ${b.minX + b.w + 3},${b.minY + 5}`}
                  fill={palette.extrudeRight}
                  opacity={0.65}
                />
              </G>
            );
          })}

          {/* 3. Capa de Ambientes / Aulas Arquitectónicas Interactivas */}
          {roomFeatures.map((f) => {
            const b = getFeatureBounds(f);
            const isSelected = f.properties.id === selectedRoomId || f.properties.codigo === selectedRoomId;
            const pab = f.properties.pabellon_id ? pabellonesMap.get(f.properties.pabellon_id) : undefined;
            const pabAccent = pab ? getPabellonColors(pab).color : undefined;
            const palette = getRoomPalette(f.properties.tipo, isSelected, pabAccent);
            const handleSelect = () => onSelectRoom?.(f.properties.id, f.properties.name);
            const isDimmed = Boolean(
              filterPabellonId && f.properties.pabellon_id && f.properties.pabellon_id !== filterPabellonId
            );

            return (
              <G
                key={f.id}
                opacity={isDimmed ? 0.35 : 1}
                onPress={handleSelect}
                {...(Platform.OS === 'web' ? { onClick: handleSelect, style: { cursor: 'pointer' } } : {})}
              >
                {/* Halo exterior si es el ambiente seleccionado */}
                {isSelected && (
                  <Rect
                    x={b.minX - 2.5}
                    y={b.minY - 2.5}
                    width={b.w + 5}
                    height={b.h + 5}
                    rx={10}
                    fill="none"
                    stroke="#1FC8B2"
                    strokeWidth={2}
                    strokeOpacity={0.55}
                  />
                )}

                <Rect
                  x={b.minX}
                  y={b.minY}
                  width={b.w}
                  height={b.h}
                  rx={8}
                  fill={palette.fill}
                  stroke={palette.stroke}
                  strokeWidth={isSelected ? 2.4 : 1.2}
                />

                {/* Micro-detalles arquitectónicos: puerta, peldaños, ascensor, WC, + */}
                {renderRoomMicroDetail(f, b, palette)}

                {/* Código de Aula / Ambiente */}
                <SvgText
                  x={b.cx}
                  y={b.cy + (f.properties.sublabel ? -1 : 3)}
                  fontSize={f.properties.codigo.length > 7 ? 8.5 : 11}
                  fontWeight={isSelected ? '900' : '800'}
                  fill={palette.text}
                  textAnchor="middle"
                >
                  {f.properties.codigo}
                </SvgText>

                {/* Subetiqueta descriptiva */}
                {f.properties.sublabel && (
                  <SvgText
                    x={b.cx}
                    y={b.cy + 11}
                    fontSize={7.6}
                    fontWeight="700"
                    fill={palette.subtext}
                    textAnchor="middle"
                  >
                    {f.properties.sublabel}
                  </SvgText>
                )}
              </G>
            );
          })}

          {/* 4. Indicador Arquitectónico de Acceso / Puerta Principal */}
          <G>
            <Rect x={6} y={176} width={28} height={44} rx={8} fill="#0E1B2C" stroke="#1FC8B2" strokeWidth={1.4} />
            <SvgText x={20} y={201} fontSize={floorNumber === 1 ? 8.5 : 9.5} fontWeight="800" fill="#1FC8B2" textAnchor="middle">
              {floorNumber === 1 ? 'ACC' : 'ENT'}
            </SvgText>
          </G>

          {/* 5. Capa de Ruta Guiada 2D en Vivo (Sincronizada con Dijkstra o Explorador) */}
          {showRoute && (
            <G>
              {guidedSegments ? (
                <>
                  {/* Tramos completados (verde/turquesa sólido) */}
                  {guidedSegments
                    .filter((s) => s.status === 'completed' && s.pathD)
                    .map((s) => (
                      <G key={`seg-done-${s.stepIdx}`}>
                        <Path
                          d={s.pathD}
                          fill="none"
                          stroke="#10B981"
                          strokeWidth={4}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeOpacity={0.75}
                        />
                        <Circle cx={s.to.x} cy={s.to.y} r={3.5} fill="#059669" stroke="#FFFFFF" strokeWidth={1.2} />
                      </G>
                    ))}

                  {/* Tramos pendientes (guía navy punteada elegante) */}
                  {guidedSegments
                    .filter((s) => s.status === 'upcoming' && s.pathD)
                    .map((s) => (
                      <G key={`seg-next-${s.stepIdx}`}>
                        <Path
                          d={s.pathD}
                          fill="none"
                          stroke="#1FC8B2"
                          strokeWidth={5.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeOpacity={0.18}
                        />
                        <Path
                          d={s.pathD}
                          fill="none"
                          stroke="#0E1B2C"
                          strokeWidth={2.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="4 6"
                          strokeOpacity={0.7}
                        />
                      </G>
                    ))}

                  {/* Tramo ACTIVO (halo turquesa animado + puntero vivo) */}
                  {activeGuidedSegment && activeGuidedSegment.pathD ? (
                    <G>
                      <Path
                        d={activeGuidedSegment.pathD}
                        fill="none"
                        stroke="#1FC8B2"
                        strokeWidth={8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity={0.32}
                      />
                      <Path
                        d={activeGuidedSegment.pathD}
                        fill="none"
                        stroke="url(#routeGradient)"
                        strokeWidth={4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="7 7"
                        strokeDashoffset={dashOffset}
                      />
                    </G>
                  ) : null}

                  {/* Badges de transición vertical (escalera / ascensor) en el mapa */}
                  {guidedSegments
                    .filter((s) => s.isVerticalTransition && s.transitionLabel)
                    .map((s) => (
                      <G key={`vert-${s.stepIdx}`}>
                        <Circle
                          cx={s.from.x}
                          cy={s.from.y}
                          r={s.status === 'active' ? radarPulse * 0.85 : 11}
                          fill="#F59E0B"
                          fillOpacity={0.28}
                        />
                        <Rect
                          x={s.from.x - 18}
                          y={s.from.y - 22}
                          width={36}
                          height={14}
                          rx={7}
                          fill="#0E1B2C"
                          stroke="#F59E0B"
                          strokeWidth={1.2}
                        />
                        <SvgText
                          x={s.from.x}
                          y={s.from.y - 12.5}
                          fontSize={7.2}
                          fontWeight="800"
                          fill="#FCD34D"
                          textAnchor="middle"
                        >
                          {s.transitionLabel}
                        </SvgText>
                      </G>
                    ))}
                </>
              ) : (
                fallbackRoute && (
                  <G>
                    <Path
                      d={fallbackRoute.pathD}
                      fill="none"
                      stroke="#1FC8B2"
                      strokeWidth={7}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeOpacity={0.24}
                    />
                    <Path
                      d={fallbackRoute.pathD}
                      fill="none"
                      stroke="url(#routeGradient)"
                      strokeWidth={3.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="6 7"
                      strokeDashoffset={dashOffset}
                    />
                  </G>
                )
              )}

              {/* Baliza Viva del Usuario (Posición actual del paso activo u origen) */}
              {(() => {
                const livePos = activeGuidedSegment ? activeGuidedSegment.from : originPoint;
                return (
                  <G>
                    <Circle
                      cx={livePos.x}
                      cy={livePos.y}
                      r={radarPulse}
                      fill="#1FC8B2"
                      fillOpacity={Math.max(0, 0.45 - radarPulse * 0.02)}
                      stroke="#1FC8B2"
                      strokeWidth={1}
                    />
                    <Circle cx={livePos.x} cy={livePos.y} r={10} fill="#1FC8B2" fillOpacity={0.35} />
                    <Circle cx={livePos.x} cy={livePos.y} r={5.5} fill="#0E1B2C" stroke="#FFFFFF" strokeWidth={1.8} />
                  </G>
                );
              })()}

              {/* Pin de Destino Pulsante (Coral) */}
              {destinationPin && (
                <G>
                  <Circle cx={destinationPin.x} cy={destinationPin.y} r={12} fill="#FF6B57" fillOpacity={0.24} />
                  <Circle cx={destinationPin.x} cy={destinationPin.y} r={7} fill="#FF6B57" stroke="#FFFFFF" strokeWidth={1.6} />
                  <Circle cx={destinationPin.x} cy={destinationPin.y} r={2.4} fill="#FFFFFF" />
                </G>
              )}
            </G>
          )}
        </Svg>
      </ScrollView>
    </View>
  );
};
