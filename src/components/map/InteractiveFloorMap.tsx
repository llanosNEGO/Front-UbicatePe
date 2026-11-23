import React from 'react';
import { View, Dimensions, Platform } from 'react-native';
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
  textX: number;
  textY: number;
  pinX: number;
  pinY: number;
  tipo?: 'aula' | 'laboratorio' | 'cafeteria' | 'biblioteca' | 'bano';
}

interface InteractiveFloorMapProps {
  selectedRoomId?: string;
  floorNumber?: 1 | 2 | 3;
  onSelectRoom?: (roomId: string, name: string) => void;
  showRoute?: boolean;
}

const FLOOR_2_ROOMS: RoomItem[] = [
  { id: 'A-201', name: 'Aula A-201', x: 4, y: 4, textX: 54, textY: 46, pinX: 104, pinY: 42, tipo: 'aula' },
  { id: 'A-202', name: 'Aula A-202', x: 4, y: 102, textX: 54, textY: 144, pinX: 104, pinY: 140, tipo: 'aula' },
  { id: 'A-203', name: 'Aula A-203', x: 4, y: 200, textX: 54, textY: 242, pinX: 104, pinY: 238, tipo: 'aula' },
  { id: 'A-206', name: 'Aula A-206', x: 250, y: 4, textX: 300, textY: 46, pinX: 250, pinY: 42, tipo: 'aula' },
  { id: 'A-204', name: 'Laboratorio de Redes (A-204)', x: 250, y: 102, textX: 300, textY: 146, pinX: 250, pinY: 140, tipo: 'laboratorio' },
  { id: 'A-205', name: 'Aula A-205', x: 250, y: 200, textX: 300, textY: 242, pinX: 250, pinY: 238, tipo: 'aula' },
];

const FLOOR_1_ROOMS: RoomItem[] = [
  { id: 'CAF-1', name: 'Cafetería Central', x: 4, y: 4, textX: 54, textY: 46, pinX: 104, pinY: 42, tipo: 'cafeteria' },
  { id: 'A-101', name: 'Aula A-101', x: 4, y: 102, textX: 54, textY: 144, pinX: 104, pinY: 140, tipo: 'aula' },
  { id: 'BIB-1', name: 'Biblioteca Central UPN', x: 125, y: 4, textX: 177, textY: 46, pinX: 177, pinY: 80, tipo: 'biblioteca' },
  { id: 'SSHH-1', name: 'Servicios Higiénicos P1', x: 250, y: 4, textX: 300, textY: 46, pinX: 250, pinY: 42, tipo: 'bano' },
  { id: 'A-102', name: 'Aula A-102', x: 250, y: 102, textX: 300, textY: 146, pinX: 250, pinY: 140, tipo: 'aula' },
];

export const InteractiveFloorMap: React.FC<InteractiveFloorMapProps> = ({
  selectedRoomId = 'A-204',
  floorNumber = 2,
  onSelectRoom,
  showRoute = true,
}) => {
  const screenWidth = Dimensions.get('window').width;
  const mapWidth = Math.min(screenWidth - 40, 354);
  const scale = mapWidth / 354;
  const mapHeight = 280 * scale;

  const currentRooms = floorNumber === 1 ? FLOOR_1_ROOMS : FLOOR_2_ROOMS;
  const currentRoom = currentRooms.find((r) => r.id === selectedRoomId) || currentRooms[0];

  const originX = 178;
  const originY = 250;

  // Calculo de ruta SVG vectorial hacia el aula seleccionada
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
      <Svg
        width={mapWidth}
        height={mapHeight}
        viewBox="0 0 354 280"
        testID="Svg"
      >
        {/* Fondo del pasillo central arquitectónico */}
        <Rect x={140} y={10} width={74} height={260} rx={12} fill="#F0F4F8" />

        {/* Habitaciones / Aulas del piso */}
        {currentRooms.map((room) => {
          const isSelected = room.id === selectedRoomId;
          const handleSelect = () => onSelectRoom?.(room.id, room.name);

          return (
            <G
              key={room.id}
              onPress={handleSelect}
              {...(Platform.OS === 'web'
                ? {
                    onClick: handleSelect,
                    style: { cursor: 'pointer' },
                  }
                : {})}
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

        {/* Trazado de ruta vectorial hacia el aula activa */}
        {showRoute && currentRoom && (
          <G>
            {/* Camino punteado hacia el aula activa */}
            <Path
              d={routePath}
              fill="none"
              stroke="#0E1B2C"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray="1 9"
            />

            {/* Punto de origen (usuario / acceso al piso) con halo visual */}
            <Circle cx={originX} cy={originY} r={14} fill="#1FC8B2" fillOpacity={0.35} />
            <Circle cx={originX} cy={originY} r={7} fill="#0E1B2C" />

            {/* Pin de llegada (destino dinámico) */}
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
};
