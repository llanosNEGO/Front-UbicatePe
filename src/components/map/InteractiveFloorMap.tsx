import React from 'react';
import { View, Dimensions } from 'react-native';
import Svg, {
  G,
  Rect,
  Text as SvgText,
  Path,
  Circle,
} from 'react-native-svg';
import tw from '../../theme/tailwind';

interface InteractiveFloorMapProps {
  selectedRoomId?: string;
  onSelectRoom?: (roomId: string, name: string) => void;
  showRoute?: boolean;
}

const ROOMS = [
  { id: 'A-201', name: 'Aula A-201', x: 4, y: 4, textX: 54, textY: 46 },
  { id: 'A-202', name: 'Aula A-202', x: 4, y: 102, textX: 54, textY: 144 },
  { id: 'A-203', name: 'Aula A-203', x: 4, y: 200, textX: 54, textY: 242 },
  { id: 'A-206', name: 'Aula A-206', x: 250, y: 4, textX: 300, textY: 46 },
  { id: 'A-204', name: 'Laboratorio de Redes (A-204)', x: 250, y: 102, textX: 300, textY: 146 },
  { id: 'A-205', name: 'Aula A-205', x: 250, y: 200, textX: 300, textY: 242 },
];

export const InteractiveFloorMap: React.FC<InteractiveFloorMapProps> = ({
  selectedRoomId = 'A-204',
  onSelectRoom,
  showRoute = true,
}) => {
  const screenWidth = Dimensions.get('window').width;
  const mapWidth = Math.min(screenWidth - 40, 354);
  const scale = mapWidth / 354;
  const mapHeight = 280 * scale;

  return (
    <View style={tw`items-center justify-center w-full py-1`}>
      <Svg
        width={mapWidth}
        height={mapHeight}
        viewBox="0 0 354 280"
      >
        {/* Habitaciones / Aulas del piso */}
        {ROOMS.map((room) => {
          const isSelected = room.id === selectedRoomId;
          return (
            <G
              key={room.id}
              onPress={() => onSelectRoom?.(room.id, room.name)}
            >
              <Rect
                x={room.x}
                y={room.y}
                width={100}
                height={76}
                rx={14}
                fill={isSelected ? '#1FC8B2' : '#E6ECF2'}
              />
              <SvgText
                x={room.textX}
                y={room.textY}
                fontSize={12}
                fontWeight={isSelected ? '700' : '500'}
                fill={isSelected ? '#0E1B2C' : '#0E1B2C'}
                textAnchor="middle"
              >
                {room.id}
              </SvgText>
            </G>
          );
        })}

        {/* Trazado de ruta hacia el aula seleccionada */}
        {showRoute && selectedRoomId === 'A-204' && (
          <G>
            {/* Camino punteado */}
            <Path
              d="M178 250V140H250"
              fill="none"
              stroke="#0E1B2C"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray="1 9"
            />

            {/* Punto de origen (usuario) con halo */}
            <Circle cx={178} cy={250} r={14} fill="#1FC8B2" fillOpacity={0.35} />
            <Circle cx={178} cy={250} r={8} fill="#0E1B2C" />

            {/* Pin de llegada (destino) */}
            <Circle cx={300} cy={122} r={9} fill="#FF6B57" />
            <Circle cx={300} cy={122} r={3} fill="#FFFFFF" />
          </G>
        )}

        {showRoute && selectedRoomId !== 'A-204' && (
          <G>
            <Path
              d="M178 250V60H104"
              fill="none"
              stroke="#0E1B2C"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray="1 9"
            />
            <Circle cx={178} cy={250} r={14} fill="#1FC8B2" fillOpacity={0.35} />
            <Circle cx={178} cy={250} r={8} fill="#0E1B2C" />
          </G>
        )}
      </Svg>
    </View>
  );
};
