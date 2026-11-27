import React, { useState } from 'react';
import { View, Dimensions, Platform, TouchableOpacity, Text, ScrollView } from 'react-native';
import Svg, {
  G,
  Rect,
  Text as SvgText,
  Path,
  Circle,
} from 'react-native-svg';
import tw from '../../theme/tailwind';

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
  onSelectRoom?: (roomId: string, name: string) => void;
  showRoute?: boolean;
  enableZoomControls?: boolean;
}

import { PABELLON_B_INDOOR_GEOJSON } from '../../data/pabellon_b_indoor.geojson';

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

// PABELLÓN A (Legacy para pruebas)
const FLOOR_2_ROOMS_A: RoomItem[] = [
  { id: 'A-201', name: 'Aula A-201', x: 4, y: 4, textX: 54, textY: 46, pinX: 104, pinY: 42, tipo: 'aula' },
  { id: 'A-202', name: 'Aula A-202', x: 4, y: 102, textX: 54, textY: 144, pinX: 104, pinY: 140, tipo: 'aula' },
  { id: 'A-203', name: 'Aula A-203', x: 4, y: 200, textX: 54, textY: 242, pinX: 104, pinY: 238, tipo: 'aula' },
  { id: 'A-206', name: 'Aula A-206', x: 250, y: 4, textX: 300, textY: 46, pinX: 250, pinY: 42, tipo: 'aula' },
  { id: 'A-204', name: 'Laboratorio de Redes (A-204)', x: 250, y: 102, textX: 300, textY: 146, pinX: 250, pinY: 140, tipo: 'laboratorio' },
  { id: 'A-205', name: 'Aula A-205', x: 250, y: 200, textX: 300, textY: 242, pinX: 250, pinY: 238, tipo: 'aula' },
];

const FLOOR_1_ROOMS_A: RoomItem[] = [
  { id: 'CAF-1', name: 'Cafetería Central', x: 4, y: 4, textX: 54, textY: 46, pinX: 104, pinY: 42, tipo: 'cafeteria' },
  { id: 'A-101', name: 'Aula A-101', x: 4, y: 102, textX: 54, textY: 144, pinX: 104, pinY: 140, tipo: 'aula' },
  { id: 'BIB-1', name: 'Biblioteca Central UPN', x: 125, y: 4, textX: 177, textY: 46, pinX: 177, pinY: 80, tipo: 'biblioteca' },
  { id: 'SSHH-1', name: 'Servicios Higiénicos P1', x: 250, y: 4, textX: 300, textY: 46, pinX: 250, pinY: 42, tipo: 'bano' },
  { id: 'A-102', name: 'Aula A-102', x: 250, y: 102, textX: 300, textY: 146, pinX: 250, pinY: 140, tipo: 'aula' },
];

export const InteractiveFloorMap: React.FC<InteractiveFloorMapProps> = ({
  selectedRoomId = 'B-202',
  floorNumber = 2,
  building,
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

  // Determinar habitaciones según pabellón y nivel mapeadas desde la fuente única de datos estáticos
  let currentRooms: RoomItem[];
  if (isA) {
    currentRooms = floorNumber === 1 ? FLOOR_1_ROOMS_A : FLOOR_2_ROOMS_A;
  } else {
    currentRooms = getRoomsFromIndoorGeoJson(floorNumber);
  }

  const currentRoom = currentRooms.find((r) => r.id === selectedRoomId) || currentRooms[0];

  if (isA) {
    // Pabellón A (compatible con tests legacy)
    const mapWidth = Math.min(screenWidth - 40, 354);
    const scale = mapWidth / 354;
    const mapHeight = 280 * scale;
    const originX = 178;
    const originY = 250;
    const isRightSide = currentRoom ? currentRoom.pinX >= 200 : false;
    const isCenter = currentRoom ? currentRoom.pinX > 120 && currentRoom.pinX < 240 : false;

    let routePath = '';
    if (currentRoom) {
      if (isCenter) {
        routePath = `M${originX} ${originY}V${currentRoom.pinY}`;
      } else {
        routePath = `M${originX} ${originY}V${currentRoom.pinY}H${currentRoom.pinX}`;
      }
    }

    return (
      <View style={tw`items-center justify-center w-full py-1`}>
        <Svg width={mapWidth} height={mapHeight} viewBox="0 0 354 280" testID="Svg">
          <Rect x={140} y={10} width={74} height={260} rx={12} fill="#F0F4F8" />
          {currentRooms.map((room) => {
            const isSelected = room.id === selectedRoomId;
            const handleSelect = () => onSelectRoom?.(room.id, room.name);
            return (
              <G
                key={room.id}
                onPress={handleSelect}
                {...(Platform.OS === 'web' ? { onClick: handleSelect, style: { cursor: 'pointer' } } : {})}
              >
                <Rect
                  x={room.x}
                  y={room.y}
                  width={room.tipo === 'biblioteca' ? 104 : 100}
                  height={76}
                  rx={14}
                  fill={isSelected ? '#1FC8B2' : '#E6ECF2'}
                  stroke={isSelected ? '#0B6E62' : '#D0D8E2'}
                  strokeWidth={isSelected ? 2 : 1}
                />
                <SvgText
                  x={room.textX}
                  y={room.textY}
                  fontSize={11}
                  fontWeight={isSelected ? '700' : '600'}
                  fill="#0E1B2C"
                  textAnchor="middle"
                >
                  {room.id}
                </SvgText>
              </G>
            );
          })}
          {showRoute && currentRoom && (
            <G>
              <Path
                d={routePath}
                fill="none"
                stroke="#0E1B2C"
                strokeWidth={4}
                strokeLinecap="round"
                strokeDasharray="1 9"
              />
              <Circle cx={originX} cy={originY} r={14} fill="#1FC8B2" fillOpacity={0.35} />
              <Circle cx={originX} cy={originY} r={7} fill="#0E1B2C" />
              <Circle
                cx={currentRoom.pinX + (isCenter ? 0 : isRightSide ? 50 : -50)}
                cy={currentRoom.pinY}
                r={9}
                fill="#FF6B57"
              />
              <Circle
                cx={currentRoom.pinX + (isCenter ? 0 : isRightSide ? 50 : -50)}
                cy={currentRoom.pinY}
                r={3}
                fill="#FFFFFF"
              />
            </G>
          )}
        </Svg>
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
          <Rect x={14} y={floorNumber === 1 ? 166 : 178} width={436} height={floorNumber === 1 ? 112 : 100} rx={10} fill="#EDF2F7" stroke="#CBD5E1" strokeWidth={1.5} />

          {/* Puente Conector: Sección de la escalera caracol interpabellón */}
          <Rect x={388} y={128} width={58} height={54} rx={6} fill="#E2E8F0" stroke="#94A3B8" strokeWidth={1} strokeDasharray="3 3" />

          {/* Bloque 2: Pabellón C · Ala Norte (Engloba pasillo norte y aulas C-206 a C-209) */}
          <Rect x={floorNumber === 1 ? 36 : 160} y={44} width={floorNumber === 1 ? 414 : 290} height={86} rx={10} fill="#EDF2F7" stroke="#CBD5E1" strokeWidth={1.5} />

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
