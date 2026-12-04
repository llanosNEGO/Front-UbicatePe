import React, { useState, useMemo } from 'react';
import { View, Dimensions, Platform, TouchableOpacity, Text, ScrollView } from 'react-native';
import Svg, {
  G,
  Rect,
  Text as SvgText,
  Path,
  Circle,
  Line,
  Polygon,
} from 'react-native-svg';
import tw from '../../theme/tailwind';
import { getPabellonColors } from '../../theme';
import type { RouteStep } from '../../core/graph/types';

export interface RoomItem {
  id: string;
  name: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  textX: number;
  textY: number;
  pinX: number;
  pinY: number;
  tipo?: 'aula' | 'laboratorio' | 'cafeteria' | 'biblioteca' | 'bano' | 'ascensor' | 'escalera';
  sublabel?: string;
}

interface InteractiveFloorMapProps {
  selectedRoomId?: string;
  floorNumber?: 1 | 2 | 3;
  building?: 'A' | 'B';
  routeSteps?: RouteStep[];
  activeStepIndex?: number;
  isAccessibleRoute?: boolean;
  onSelectRoom?: (roomId: string, name: string) => void;
  showRoute?: boolean;
  enableZoomControls?: boolean;
}

import { PABELLON_B_INDOOR_GEOJSON } from '../../data/pabellon_b_indoor.geojson';
import { globalNavigationEngine } from '../../core/navigation/NavigationEngine';

// Mapeador dinámico desde la fuente única de datos estáticos GeoJSON
function getRoomsFromIndoorGeoJson(level: number): RoomItem[] {
  return PABELLON_B_INDOOR_GEOJSON.features
    .filter((f) => f.properties.level === level && f.properties.indoor !== 'corridor')
    .map((f) => {
      const coords = f.geometry.coordinates[0];
      const minX = Math.min(...coords.map((c) => c[0]));
      const maxX = Math.max(...coords.map((c) => c[0]));
      const minY = Math.min(...coords.map((c) => c[1]));
      const maxY = Math.max(...coords.map((c) => c[1]));
      const w = maxX - minX;
      const h = maxY - minY;
      const isSur = (minY + h / 2) > 180;
      return {
        id: f.properties.id,
        name: f.properties.name,
        x: minX,
        y: minY,
        width: w,
        height: h,
        textX: minX + w / 2,
        textY: minY + h / 2 + 3,
        pinX: minX + w / 2,
        pinY: isSur ? minY - 10 : maxY + 10,
        tipo: f.properties.tipo as any,
        sublabel: f.properties.sublabel,
      };
    });
}

// Mapeador dinámico desde la fuente única de datos del campus (campus_fixture.json)
function getRoomsFromCampusData(buildingCode: string, floorNum: number): RoomItem[] {
  const data = globalNavigationEngine.getData();
  const pab = data.pabellones.find(
    (p) =>
      p.codigo.toLowerCase() === buildingCode.toLowerCase() ||
      p.id.toLowerCase() === `pab-${buildingCode.toLowerCase()}`
  );
  if (!pab) return [];

  const nivel = data.niveles.find((n) => n.pabellon_id === pab.id && n.numero === floorNum);
  if (!nivel) return [];

  const ubicaciones = data.ubicaciones.filter((u) => u.nivel_id === nivel.id);
  const nodesMap = new Map(data.nodos.map((n) => [n.id, n]));

  return ubicaciones.map((u, idx) => {
    const node = u.nodo_acceso_id ? nodesMap.get(u.nodo_acceso_id) : undefined;
    const nx = node?.x ?? (idx % 2 === 0 ? 70 : 330);
    const ny = node?.y ?? (60 + Math.floor(idx / 2) * 100);

    const isLeft = nx < 150;
    const isRight = nx > 250;
    const isCenter = !isLeft && !isRight;

    const w = isCenter ? 104 : 100;
    const h = 76;
    const x = isLeft ? 4 : isRight ? 250 : 125;
    const slot = ny < 140 ? 0 : ny < 260 ? 1 : 2;
    const y = slot * 98 + 4;

    return {
      id: u.codigo,
      name: u.nombre,
      x,
      y,
      width: w,
      height: h,
      textX: x + w / 2,
      textY: y + 42,
      pinX: isCenter ? 177 : isLeft ? 104 : 250,
      pinY: isCenter ? y + 76 : y + 38,
      tipo: u.tipo as any,
    };
  });
}

export const InteractiveFloorMap: React.FC<InteractiveFloorMapProps> = ({
  selectedRoomId = 'B-202',
  floorNumber = 2,
  building,
  routeSteps,
  activeStepIndex,
  isAccessibleRoute = false,
  onSelectRoom,
  showRoute = true,
  enableZoomControls = true,
}) => {
  const screenWidth = Dimensions.get('window').width;
  const isA = building === 'A' || selectedRoomId.startsWith('A-');
  const [zoomScale, setZoomScale] = useState<number>(1);
  // Ancho base del contenedor adaptado al ancho real disponible (restando padding de pantalla y tarjeta)
  const [containerWidth, setContainerWidth] = useState<number>(
    Math.min(screenWidth - 56, 456)
  );

  // Metadatos del pabellón A desde la fuente única de datos JSON
  const pabellonAData = useMemo(() => {
    const data = globalNavigationEngine.getData();
    const pab = data.pabellones.find((p) => p.codigo.toUpperCase() === 'A');
    const lvl = pab ? data.niveles.find((l) => l.pabellon_id === pab.id && l.numero === floorNumber) : undefined;
    const transitNodes = lvl
      ? data.nodos.filter((n) => n.nivel_id === lvl.id && (n.tipo === 'escalera' || n.tipo === 'ascensor'))
      : [];
    return { pab, lvl, transitNodes };
  }, [floorNumber]);

  // Determinar habitaciones según pabellón y nivel mapeadas desde la fuente única de datos estáticos
  let currentRooms: RoomItem[];
  if (isA) {
    currentRooms = getRoomsFromCampusData('A', floorNumber);
  } else {
    currentRooms = getRoomsFromIndoorGeoJson(floorNumber);
  }

  const currentRoom = currentRooms.find((r) => r.id === selectedRoomId) || currentRooms[0];

  if (isA) {
    // Pabellón A — Renderizado arquitectónico 2.5D alineado al diseño institucional
    const vbW = 374;
    const vbH = 316;
    const baseW = Math.min(screenWidth - 44, vbW);
    const mapWidth = baseW * zoomScale;
    const mapHeight = (baseW * (vbH / vbW)) * zoomScale;
    const originX = 187;
    const originY = 278;
    const isRightSide = currentRoom ? currentRoom.pinX >= 200 : false;
    const isCenter = currentRoom ? currentRoom.pinX > 120 && currentRoom.pinX < 240 : false;
    const offsetX = 10;
    const offsetY = 22;

    let routePath = '';
    if (currentRoom) {
      const targetPinX = currentRoom.pinX + offsetX;
      const targetPinY = currentRoom.pinY + offsetY;
      if (isCenter) {
        routePath = `M${originX} ${originY} V${targetPinY}`;
      } else {
        routePath = `M${originX} ${originY} V${targetPinY} H${targetPinX}`;
      }
    }

    const activeStep =
      routeSteps && activeStepIndex !== undefined ? routeSteps[activeStepIndex] : undefined;
    const isFloorTransition =
      Boolean(activeStep && activeStep.nivel_origen_numero !== activeStep.nivel_destino_numero);

    const pabTheme = getPabellonColors(pabellonAData.pab);
    const pabTitle = pabellonAData.pab?.codigo ? `PABELLÓN ${pabellonAData.pab.codigo}` : 'PABELLÓN A';

    return (
      <View style={tw`items-center justify-center w-full py-1`}>
        {enableZoomControls && (
          <View style={tw`flex-row items-center justify-between w-full px-2.5 py-1.5 mb-2 bg-[#F3F6F9] rounded-xl border border-[#E6ECF2]`}>
            <View style={tw`flex-row items-center gap-1.5`}>
              <View style={[tw`w-2 h-2 rounded-full`, { backgroundColor: pabTheme.color }]} />
              <Text style={tw`text-[11px] font-bold text-[#0E1B2C]`}>
                Plano 2.5D · Nivel {floorNumber} {isAccessibleRoute ? '· ♿' : ''} ({zoomScale.toFixed(1)}x)
              </Text>
            </View>
            <View style={tw`flex-row items-center gap-1`}>
              {[1, 1.5, 2].map((lvl) => (
                <TouchableOpacity
                  key={`za-${lvl}`}
                  activeOpacity={0.7}
                  onPress={() => setZoomScale(lvl)}
                  style={tw`px-2 py-1 ${zoomScale === lvl ? 'bg-[#0E1B2C]' : 'bg-white'} rounded-lg border border-[#D0D8E2]`}
                >
                  <Text style={tw`text-[10px] font-semibold ${zoomScale === lvl ? 'text-white' : 'text-[#566579]'}`}>
                    {lvl}x
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <ScrollView horizontal={zoomScale > 1} showsHorizontalScrollIndicator={zoomScale > 1}>
          <Svg width={mapWidth} height={mapHeight} viewBox={`0 0 ${vbW} ${vbH}`} testID="Svg">
            {/* Fondo exterior del campus con retícula técnica */}
            <Rect x={2} y={2} width={vbW - 4} height={vbH - 4} rx={14} fill="#EDF3F9" stroke="#D4E0EC" strokeWidth={1.2} />
            {[70, 140, 210, 280, 340].map((gx) => (
              <Line key={`agx-${gx}`} x1={gx} y1={8} x2={gx} y2={vbH - 8} stroke="#D9E4F0" strokeWidth={0.6} strokeDasharray="2 4" />
            ))}

            {/* Halo suave envolvente + Sombra 2.5D + Huella del pabellón desde color JSON */}
            <Rect x={4} y={12} width={364} height={292} rx={18} fill={pabTheme.color} fillOpacity={0.1} />
            <Rect x={11} y={21} width={356} height={284} rx={14} fill="#0F172A" fillOpacity={0.09} />
            <Rect x={8} y={16} width={356} height={284} rx={14} fill={pabTheme.fondo} stroke={pabTheme.color} strokeWidth={2.3} />

            {/* Etiqueta de Pabellón con color institucional dinámico */}
            <Rect x={16} y={7} width={86} height={17} rx={8.5} fill={pabTheme.color} stroke="#FFFFFF" strokeWidth={1.2} />
            <Circle cx={26} cy={15.5} r={2.8} fill="#FFFFFF" />
            <SvgText x={62} y={18.3} fontSize={7.8} fontWeight="800" fill="#FFFFFF" textAnchor="middle">
              {pabTitle}
            </SvgText>

            {/* Pasillo central iluminado con eje peatonal */}
            <Rect x={150} y={28} width={74} height={260} rx={12} fill="#FFFFFF" fillOpacity={0.78} stroke="#E2E8F0" strokeWidth={1} />
            <Line x1={187} y1={38} x2={187} y2={278} stroke="#CBD5E1" strokeWidth={1} strokeDasharray="4 5" />

            {/* Nodos de tránsito vertical del piso (Escalera y Ascensor desde JSON) */}
            {pabellonAData.transitNodes.map((tn) => {
              const isEsc = tn.tipo === 'escalera';
              const bx = isEsc ? 124 : 226;
              const by = 248;
              return (
                <G key={tn.id}>
                  <Rect
                    x={bx}
                    y={by}
                    width={24}
                    height={22}
                    rx={5}
                    fill={isEsc ? '#FEF3C7' : '#D5F5F0'}
                    stroke={isEsc ? '#F59E0B' : '#14B8A6'}
                    strokeWidth={1.2}
                  />
                  <SvgText x={bx + 12} y={by + 14} fontSize={6.5} fontWeight="800" fill="#0E1B2C" textAnchor="middle">
                    {isEsc ? 'ESC' : 'ASC'}
                  </SvgText>
                </G>
              );
            })}

            {/* Aulas y ambientes 2.5D con puertas orientadas al pasillo central */}
            {currentRooms.map((room) => {
              const isSelected = room.id === selectedRoomId;
              const handleSelect = () => onSelectRoom?.(room.id, room.name);
              const rx = room.x + offsetX;
              const ry = room.y + offsetY;
              const rw = room.tipo === 'biblioteca' ? 104 : 100;
              const rh = 76;

              let fillColor = '#FFFFFF';
              let strokeColor = '#CBD5E1';
              let accentColor = pabTheme.color;
              if (isSelected) {
                fillColor = '#1FC8B2';
                strokeColor = '#0B6E62';
                accentColor = '#0E1B2C';
              } else if (room.tipo === 'bano') {
                fillColor = '#FFF1F0';
                strokeColor = '#F5A5A0';
                accentColor = '#E11D48';
              } else if (room.tipo === 'laboratorio' || room.tipo === 'biblioteca') {
                fillColor = '#EFF6FF';
                strokeColor = '#93C5FD';
                accentColor = '#2563EB';
              } else if (room.tipo === 'cafeteria') {
                fillColor = '#ECFDF5';
                strokeColor = '#6EE7B7';
                accentColor = '#059669';
              }

              const isLeftRoom = room.x < 100;
              const isRightRoom = room.x > 200;
              const doorX = isLeftRoom ? rx + rw : isRightRoom ? rx : rx + rw / 2;
              const doorY = isLeftRoom || isRightRoom ? ry + rh / 2 : ry + rh;

              return (
                <G
                  key={room.id}
                  onPress={handleSelect}
                  {...(Platform.OS === 'web' ? { onClick: handleSelect, style: { cursor: 'pointer' } } : {})}
                >
                  {/* Extrusión 2.5D */}
                  <Rect x={rx + 3} y={ry + 4} width={rw} height={rh} rx={12} fill="#0F172A" fillOpacity={0.1} />
                  <Polygon
                    points={`${rx + 3},${ry + rh} ${rx + rw - 3},${ry + rh} ${rx + rw + 1},${ry + rh + 4} ${rx + 5},${ry + rh + 4}`}
                    fill={isSelected ? '#0B6E62' : '#94A3B8'}
                    opacity={0.7}
                  />
                  {isSelected && (
                    <Rect x={rx - 2.5} y={ry - 2.5} width={rw + 5} height={rh + 5} rx={14} fill="none" stroke="#1FC8B2" strokeWidth={2} strokeOpacity={0.55} />
                  )}
                  <Rect
                    x={rx}
                    y={ry}
                    width={rw}
                    height={rh}
                    rx={12}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 2.4 : 1.2}
                  />
                  {/* Franja de acento superior */}
                  <Rect x={rx + 2} y={ry + 2} width={rw - 4} height={4.5} rx={2.5} fill={accentColor} opacity={0.85} />
                  {/* Abertura de puerta hacia el pasillo */}
                  <Circle cx={doorX} cy={doorY} r={3.5} fill={accentColor} fillOpacity={0.22} />
                  <SvgText
                    x={room.textX + offsetX}
                    y={room.textY + offsetY - 2}
                    fontSize={11.5}
                    fontWeight={isSelected ? '900' : '800'}
                    fill="#0E1B2C"
                    textAnchor="middle"
                  >
                    {room.id}
                  </SvgText>
                  <SvgText
                    x={room.textX + offsetX}
                    y={room.textY + offsetY + 12}
                    fontSize={7.8}
                    fontWeight="600"
                    fill={isSelected ? '#083B35' : '#566579'}
                    textAnchor="middle"
                  >
                    {room.tipo ? room.tipo.toUpperCase() : 'AULA'}
                  </SvgText>
                </G>
              );
            })}

            {/* Ruta guiada con halo turquesa y marcadores de origen/destino */}
            {showRoute && currentRoom && (
              <G>
                <Path
                  d={routePath}
                  fill="none"
                  stroke="#1FC8B2"
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity={0.28}
                />
                <Path
                  d={routePath}
                  fill="none"
                  stroke="#0E1B2C"
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="5 6"
                />
                <Circle cx={originX} cy={originY} r={13} fill="#1FC8B2" fillOpacity={0.32} />
                <Circle cx={originX} cy={originY} r={6} fill="#0E1B2C" stroke="#FFFFFF" strokeWidth={1.8} />
                <Circle
                  cx={currentRoom.pinX + offsetX + (isCenter ? 0 : isRightSide ? 40 : -40)}
                  cy={currentRoom.pinY + offsetY}
                  r={11}
                  fill="#FF6B57"
                  fillOpacity={0.25}
                />
                <Circle
                  cx={currentRoom.pinX + offsetX + (isCenter ? 0 : isRightSide ? 40 : -40)}
                  cy={currentRoom.pinY + offsetY}
                  r={6.5}
                  fill="#FF6B57"
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />
                {isFloorTransition && (
                  <G>
                    <Rect x={148} y={248} width={78} height={16} rx={8} fill="#0E1B2C" stroke="#F59E0B" strokeWidth={1.2} />
                    <SvgText x={187} y={258.5} fontSize={7.2} fontWeight="800" fill="#FCD34D" textAnchor="middle">
                      Cambio de piso
                    </SvgText>
                  </G>
                )}
              </G>
            )}
          </Svg>
        </ScrollView>
      </View>
    );
  }

  // -------------------------------------------------------------
  // Renderizado Vectorial Escalable: PABELLÓN B - NIVELES 1 y 2
  // Geometría ajustada a viewBox "0 35 456 250" para ajuste 100% visible en 1x
  // -------------------------------------------------------------
  const vbWidth = 456;
  const vbHeight = 250;
  const baseWidth = containerWidth > 0 ? containerWidth : Math.min(screenWidth - 56, vbWidth);
  const scaledWidth = baseWidth * zoomScale;
  const scaledHeight = (baseWidth * (vbHeight / vbWidth)) * zoomScale;

  // Origen fijado: Puerta Principal del Nivel 2 o Acceso General del Nivel 1
  const originX = 35;
  const originY = 195;

  // Trazado de ruta topológica según piso activo
  let routePath = '';
  if (currentRoom) {
    if (floorNumber === 1) {
      if (currentRoom.id === 'ASC-B1' || currentRoom.id === 'ESC-B1') {
        routePath = `M${originX} ${originY}H${currentRoom.pinX}V${currentRoom.pinY}`;
      } else if (currentRoom.pinY > 180) {
        // Ala sur (B-102, CONS-1, B-103, CONS-2, B-104)
        routePath = `M${originX} ${originY}H${currentRoom.pinX}V${currentRoom.pinY}`;
      } else if (currentRoom.id === 'REC-1') {
        routePath = `M${originX} ${originY}H90V110`;
      } else if (currentRoom.id === 'ESC-CARACOL-1') {
        routePath = `M${originX} ${originY}H420V158`;
      } else {
        // Ala norte (Auditorio, SSHH-H-1, SSHH-M-1)
        routePath = `M${originX} ${originY}H420V110H${currentRoom.pinX}`;
      }
    } else {
      if (currentRoom.id === 'ASC-B2' || currentRoom.id === 'ESC-B2') {
        routePath = `M${originX} ${originY}H${currentRoom.pinX}V${currentRoom.pinY}`;
      } else if (currentRoom.pinY > 180) {
        // Ala sur (pegada al ascensor/escalera: B-202, B-203, B-204, B-205, SSHH-M)
        routePath = `M${originX} ${originY}H${currentRoom.pinX}V${currentRoom.pinY}`;
      } else if (currentRoom.id === 'ESC-CARACOL') {
        routePath = `M${originX} ${originY}H416V158`;
      } else {
        // Ala paralela norte (Pabellón C): C-206, C-207, C-208, C-209, SSHH-H (vía puente conector)
        routePath = `M${originX} ${originY}H416V110H${currentRoom.pinX}`;
      }
    }
  }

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
      {/* Barra de controles de zoom interactivo para visualización detallada */}
      {enableZoomControls && (
        <View style={tw`flex-row items-center justify-between w-full px-2 py-1.5 mb-1.5 bg-[#F3F6F9] rounded-xl border border-[#E6ECF2]`}>
          <Text style={tw`text-[11px] font-bold text-[#0E1B2C]`}>
            Zoom ({zoomScale.toFixed(1)}x)
          </Text>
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

      {/* Contenedor con scroll horizontal para permitir ampliación sin pérdida */}
      <ScrollView
        horizontal={zoomScale > 1}
        showsHorizontalScrollIndicator={zoomScale > 1}
        contentContainerStyle={tw`items-center justify-center`}
      >
        <Svg width={scaledWidth} height={scaledHeight} viewBox="0 35 456 250" testID="Svg">
          {/* Bloque 1: Pabellón B · Ala Sur (Engloba pasillo y aulas sur) */}
          <Rect x={14} y={floorNumber === 1 ? 166 : 178} width={436} height={floorNumber === 1 ? 112 : 100} rx={10} fill="#E6F7F5" stroke="#A1E5DB" strokeWidth={1.5} />

          {/* Puente Conector: Sección de la escalera caracol interpabellón */}
          <Rect x={388} y={128} width={58} height={54} rx={6} fill="#FFF7ED" stroke="#FDBA74" strokeWidth={1} strokeDasharray="3 3" />

          {/* Bloque 2: Pabellón C · Ala Norte (Engloba pasillo norte y aulas C-206 a C-209) */}
          <Rect x={floorNumber === 1 ? 36 : 160} y={44} width={floorNumber === 1 ? 414 : 290} height={86} rx={10} fill="#EEF2FF" stroke="#C7D2FE" strokeWidth={1.5} />

          {/* Rótulos y Demarcación de Secciones: Pabellón B, Pabellón C y Patio Central */}
          <G>
            <Rect x={160} y={36} width={68} height={14} rx={4} fill="#0E1B2C" />
            <SvgText x={194} y={46.5} fontSize={7.5} fontWeight="800" fill="#1FC8B2" textAnchor="middle">
              PABELLÓN C
            </SvgText>

            <Rect x={14} y={166} width={68} height={14} rx={4} fill="#0E1B2C" />
            <SvgText x={48} y={176.5} fontSize={7.5} fontWeight="800" fill="#1FC8B2" textAnchor="middle">
              PABELLÓN B
            </SvgText>

            <SvgText x={240} y={155} fontSize={8.5} fontWeight="800" fill="#94A3B8" textAnchor="middle">
              · PATIO CENTRAL ·
            </SvgText>

            <SvgText x={417} y={133} fontSize={6} fontWeight="800" fill="#475569" textAnchor="middle">
              PUENTE B ⇄ C
            </SvgText>
          </G>

          {/* Indicador de Puerta Principal (Nivel 2) o Acceso General (Nivel 1) */}
          <G>
            <Rect x={8} y={175} width={26} height={42} rx={6} fill="#0E1B2C" />
            <SvgText x={21} y={200} fontSize={floorNumber === 1 ? 9 : 10} fontWeight="800" fill="#1FC8B2" textAnchor="middle">
              {floorNumber === 1 ? 'ACC' : 'ENT'}
            </SvgText>
          </G>

          {/* Renderizado de Habitaciones, Aulas y Servicios */}
          {currentRooms.map((room) => {
            const isSelected = room.id === selectedRoomId;
            const handleSelect = () => onSelectRoom?.(room.id, room.name);
            const w = room.width || 54;
            const h = room.height || 52;

            // Color por tipo de ambiente
            let fillColor = '#FFFFFF';
            let strokeColor = '#D0D8E2';
            if (isSelected) {
              fillColor = '#1FC8B2';
              strokeColor = '#0B6E62';
            } else if (room.tipo === 'bano') {
              fillColor = '#FFE3DE';
              strokeColor = '#F5B8B0';
            } else if (room.tipo === 'ascensor' || room.tipo === 'escalera') {
              fillColor = '#D5F5F0';
              strokeColor = '#A1E5DB';
            }

            return (
              <G
                key={room.id}
                onPress={handleSelect}
                {...(Platform.OS === 'web' ? { onClick: handleSelect, style: { cursor: 'pointer' } } : {})}
              >
                <Rect
                  x={room.x}
                  y={room.y}
                  width={w}
                  height={h}
                  rx={8}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={isSelected ? 2.5 : 1.2}
                />
                {/* Texto del Código con mayor tamaño y legibilidad para visualización clara */}
                <SvgText
                  x={room.textX}
                  y={room.textY}
                  fontSize={room.id.length > 7 ? 9.5 : 12}
                  fontWeight={isSelected ? '900' : '800'}
                  fill="#0E1B2C"
                  textAnchor="middle"
                >
                  {room.id}
                </SvgText>
                {room.sublabel && (
                  <SvgText
                    x={room.textX}
                    y={room.textY + 12}
                    fontSize={8.5}
                    fontWeight="700"
                    fill={isSelected ? '#0E1B2C' : '#566579'}
                    textAnchor="middle"
                  >
                    {room.sublabel}
                  </SvgText>
                )}
              </G>
            );
          })}

          {/* Trazado de Ruta Dinámica desde Entrada Principal hacia la Ubicación */}
          {showRoute && currentRoom && (
            <G>
              <Path
                d={routePath}
                fill="none"
                stroke="#1FC8B2"
                strokeWidth={5}
                strokeLinecap="round"
                strokeOpacity={0.25}
              />
              <Path
                d={routePath}
                fill="none"
                stroke="#0B6E62"
                strokeWidth={3}
                strokeLinecap="round"
                strokeDasharray="4 6"
              />
              {/* Halo visual en Puerta Principal */}
              <Circle cx={originX} cy={originY} r={12} fill="#1FC8B2" fillOpacity={0.35} />
              <Circle cx={originX} cy={originY} r={6} fill="#0E1B2C" />

              {/* Pin de Destino */}
              <Circle cx={currentRoom.pinX} cy={currentRoom.pinY} r={8} fill="#FF6B57" />
              <Circle cx={currentRoom.pinX} cy={currentRoom.pinY} r={3} fill="#FFFFFF" />
            </G>
          )}
        </Svg>
      </ScrollView>
    </View>
  );
};
