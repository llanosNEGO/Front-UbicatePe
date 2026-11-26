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

// -----------------------------------------------------------------------------------
// PABELLÓN B (EDIFICIO B) - NIVEL 2 (Planta de Acceso / Entrada)
// Ascensor y Escaleras Principales van PEGADOS a B-202, seguido de B-203, B-204, B-205.
// Al lado de B-205: SSHH Mujeres, Escalera Caracol, SSHH Hombres al frente.
// Paralelo a B-205: B-206, B-207, B-208, B-209.
// -----------------------------------------------------------------------------------
const PAB_B_NIVEL_2_ROOMS: RoomItem[] = [
  // 1. Ascensor y Escalera principal (a la derecha de la entrada, PEGADOS y contiguos a B-202)
  { id: 'ASC-B2', name: 'Ascensor Principal Nivel 2', x: 78, y: 220, width: 46, height: 52, textX: 101, textY: 246, pinX: 101, pinY: 205, tipo: 'ascensor', sublabel: 'Ascensor' },
  { id: 'ESC-B2', name: 'Escaleras Principales Nivel 2', x: 124, y: 220, width: 46, height: 52, textX: 147, textY: 246, pinX: 147, pinY: 205, tipo: 'escalera', sublabel: 'Escalera' },

  // 2. Aulas pegadas directamente después del ascensor y escalera (B-202 inicia en x:170 contiguo a ESC-B2)
  { id: 'B-202', name: 'Aula B-202', x: 170, y: 220, width: 54, height: 52, textX: 197, textY: 246, pinX: 197, pinY: 205, tipo: 'aula' },
  { id: 'B-203', name: 'Aula B-203', x: 224, y: 220, width: 54, height: 52, textX: 251, textY: 246, pinX: 251, pinY: 205, tipo: 'aula' },
  { id: 'B-204', name: 'Aula B-204', x: 278, y: 220, width: 54, height: 52, textX: 305, textY: 246, pinX: 305, pinY: 205, tipo: 'aula' },
  { id: 'B-205', name: 'Aula B-205', x: 332, y: 220, width: 54, height: 52, textX: 359, textY: 246, pinX: 359, pinY: 205, tipo: 'aula' },

  // 3. Distribuidor de servicios y escalera caracol
  { id: 'SSHH-M', name: 'Servicios Higiénicos Mujeres', x: 388, y: 220, width: 56, height: 52, textX: 416, textY: 246, pinX: 416, pinY: 205, tipo: 'bano', sublabel: 'Mujeres' },
  { id: 'ESC-CARACOL', name: 'Escaleras Estilo Caracol', x: 388, y: 136, width: 56, height: 46, textX: 416, textY: 161, pinX: 416, pinY: 158, tipo: 'escalera', sublabel: 'N1 ⇄ N3' },
  { id: 'SSHH-H', name: 'Servicios Higiénicos Hombres', x: 388, y: 50, width: 56, height: 52, textX: 416, textY: 77, pinX: 416, pinY: 110, tipo: 'bano', sublabel: 'Hombres' },

  // 4. Ala paralela norte (frente a B-205..B-202)
  { id: 'B-206', name: 'Aula B-206', x: 332, y: 50, width: 54, height: 52, textX: 359, textY: 77, pinX: 359, pinY: 110, tipo: 'aula' },
  { id: 'B-207', name: 'Aula B-207', x: 278, y: 50, width: 54, height: 52, textX: 305, textY: 77, pinX: 305, pinY: 110, tipo: 'aula' },
  { id: 'B-208', name: 'Aula B-208', x: 224, y: 50, width: 54, height: 52, textX: 251, textY: 77, pinX: 251, pinY: 110, tipo: 'aula' },
  { id: 'B-209', name: 'Aula B-209', x: 170, y: 50, width: 54, height: 52, textX: 197, textY: 77, pinX: 197, pinY: 110, tipo: 'aula' },
];

// -----------------------------------------------------------------------------------
// PABELLÓN B (EDIFICIO B) - NIVEL 1 (Primer Nivel / Piso Inferior)
// - Espacio grande de entrada que conecta: ascensor, escalera, aula B-102, pasadizo
//   principal y puerta de acceso general de la universidad.
// - Siguiendo a la derecha: Pasadizo 1 con Consultorio 1 en la puerta de entrada -> Aula B-103.
// - Siguiendo a la derecha: Pasadizo 2 con Consultorio 2 -> Aula B-104.
// - Al frente del pasadizo 1 (ala norte): Salón Recreativo Universitario.
// - Siguiendo después de B-104: Escalera a la derecha que conecta con Nivel 2.
// - Al lado de la escalera: Servicio de hombres y pegado a su derecha servicio de mujeres.
// - A la derecha de mujeres y antes del salón recreativo: Auditorio Universitario.
// -----------------------------------------------------------------------------------
const PAB_B_NIVEL_1_ROOMS: RoomItem[] = [
  // 1. Núcleo Vertical y Hall de Entrada (Ala Sur)
  { id: 'ASC-B1', name: 'Ascensor Principal Nivel 1', x: 68, y: 220, width: 44, height: 52, textX: 90, textY: 246, pinX: 90, pinY: 205, tipo: 'ascensor', sublabel: 'Ascensor' },
  { id: 'ESC-B1', name: 'Escaleras Principales Nivel 1', x: 114, y: 220, width: 44, height: 52, textX: 136, textY: 246, pinX: 136, pinY: 205, tipo: 'escalera', sublabel: 'Escalera' },
  { id: 'B-102', name: 'Aula B-102', x: 160, y: 220, width: 52, height: 52, textX: 186, textY: 246, pinX: 186, pinY: 205, tipo: 'aula' },

  // 2. Pasadizo pequeño 1: Consultorio 1 y Aula B-103
  { id: 'CONS-1', name: 'Consultorio Médico 1 (Tópico)', x: 216, y: 220, width: 48, height: 52, textX: 240, textY: 246, pinX: 240, pinY: 205, tipo: 'laboratorio', sublabel: 'Tópico' },
  { id: 'B-103', name: 'Aula B-103', x: 268, y: 220, width: 52, height: 52, textX: 294, textY: 246, pinX: 294, pinY: 205, tipo: 'aula' },

  // 3. Pasadizo pequeño 2: Consultorio 2 y Aula B-104
  { id: 'CONS-2', name: 'Consultorio Académico 2', x: 324, y: 220, width: 48, height: 52, textX: 348, textY: 246, pinX: 348, pinY: 205, tipo: 'laboratorio', sublabel: 'Psicología' },
  { id: 'B-104', name: 'Aula B-104', x: 376, y: 220, width: 52, height: 52, textX: 402, textY: 246, pinX: 402, pinY: 205, tipo: 'aula' },

  // 4. Escalera derecha conectora con Nivel 2
  { id: 'ESC-CARACOL-1', name: 'Escaleras a Nivel 2', x: 396, y: 136, width: 48, height: 46, textX: 420, textY: 161, pinX: 420, pinY: 158, tipo: 'escalera', sublabel: 'Sube N2' },

  // 5. Ala Norte: Salón Recreativo, Auditorio, SSHH Hombres, SSHH Mujeres
  { id: 'REC-1', name: 'Salón Recreativo Universitario', x: 44, y: 50, width: 92, height: 52, textX: 90, textY: 77, pinX: 90, pinY: 110, tipo: 'laboratorio', sublabel: 'Recreativo' },
  { id: 'AUD-1', name: 'Auditorio Universitario Pabellón B', x: 142, y: 50, width: 104, height: 52, textX: 194, textY: 77, pinX: 194, pinY: 110, tipo: 'laboratorio', sublabel: 'Auditorio' },
  { id: 'SSHH-H-1', name: 'Servicios Higiénicos Hombres N1', x: 254, y: 50, width: 62, height: 52, textX: 285, textY: 77, pinX: 285, pinY: 110, tipo: 'bano', sublabel: 'Hombres' },
  { id: 'SSHH-M-1', name: 'Servicios Higiénicos Mujeres N1', x: 320, y: 50, width: 62, height: 52, textX: 351, textY: 77, pinX: 351, pinY: 110, tipo: 'bano', sublabel: 'Mujeres' },
];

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

  // Determinar habitaciones según pabellón y nivel
  let currentRooms: RoomItem[];
  if (isA) {
    currentRooms = floorNumber === 1 ? FLOOR_1_ROOMS_A : FLOOR_2_ROOMS_A;
  } else {
    currentRooms = floorNumber === 1 ? PAB_B_NIVEL_1_ROOMS : PAB_B_NIVEL_2_ROOMS;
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
        // Ala paralela norte: B-206, B-207, B-208, B-209, SSHH-H (vía caracol)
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
          {/* Pasillo Principal de Ingreso y Ala Sur (y: 185..211) */}
          <Rect x={20} y={185} width={400} height={26} rx={8} fill="#F0F4F8" />

          {/* Espacio amplio de entrada Nivel 1 (conecta ascensor, escalera, B-102 y acceso general) */}
          {floorNumber === 1 && (
            <Rect x={20} y={166} width={194} height={46} rx={10} fill="#E9EFF5" />
          )}

          {/* Pasillo Vertical de Servicios y Escalera Caracol (x: 404..430) */}
          <Rect x={404} y={100} width={26} height={110} rx={8} fill="#F0F4F8" />

          {/* Pasillo Ala Paralela Norte (y: 100..126) */}
          <Rect x={floorNumber === 1 ? 50 : 160} y={100} width={floorNumber === 1 ? 380 : 270} height={26} rx={8} fill="#F0F4F8" />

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
                stroke="#0E1B2C"
                strokeWidth={4}
                strokeLinecap="round"
                strokeDasharray="2 7"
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
