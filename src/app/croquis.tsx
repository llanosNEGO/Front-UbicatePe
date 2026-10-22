import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../theme/tailwind';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { BottomNavBar } from '../components/ui/BottomNavBar';
import { InteractiveFloorMap } from '../components/map/InteractiveFloorMap';
import {
  ArrowLeftIcon,
  ChevronDownIcon,
  NavigationIcon,
} from '../components/ui/Icons';

export default function Croquis2DScreen() {
  const router = useRouter();
  const [piso, setPiso] = useState<'1' | '2' | '3'>('2');
  const [filtro, setFiltro] = useState<'todos' | 'labs' | 'aulas'>('todos');
  const [selectedRoom, setSelectedRoom] = useState<{ id: string; name: string }>({
    id: 'A-204',
    name: 'Laboratorio de Redes (A-204)',
  });

  return (
    <View style={tw`flex-1 bg-[#F3F6F9] px-4 pt-10`}>
      {/* Header superior */}
      <View style={tw`flex-row items-center gap-3 mb-3`}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          style={tw`w-11 h-11 rounded-full bg-white items-center justify-center shadow-sm`}
        >
          <ArrowLeftIcon size={20} color="#0E1B2C" />
        </TouchableOpacity>
        <Text style={tw`flex-1 text-[17px] font-semibold text-[#0E1B2C]`}>
          Croquis 2D interactivo
        </Text>
        <View
          style={tw`w-11 h-11 rounded-full bg-[#0E1B2C] items-center justify-center`}
        >
          <Text style={tw`text-[#1FC8B2] font-semibold text-[17px]`}>M</Text>
        </View>
      </View>

      <ScrollView
        style={tw`flex-1`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={tw`pb-4 gap-3`}
      >
        {/* Selector de Campus y Pabellón */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={tw`bg-white rounded-full min-h-[48px] px-4 flex-row items-center justify-between shadow-sm`}
        >
          <Text style={tw`text-[14px] font-medium text-[#0E1B2C]`}>
            Campus Central · Pabellón A
          </Text>
          <ChevronDownIcon size={20} color="#566579" />
        </TouchableOpacity>

        {/* Selector de Pisos */}
        <View style={tw`flex-row gap-2`}>
          <Chip
            label="Piso 1"
            selected={piso === '1'}
            onPress={() => setPiso('1')}
          />
          <Chip
            label="Piso 2"
            selected={piso === '2'}
            onPress={() => setPiso('2')}
          />
          <Chip
            label="Piso 3"
            selected={piso === '3'}
            onPress={() => setPiso('3')}
          />
        </View>

        {/* Filtros de Tipos de Ambiente */}
        <View style={tw`flex-row gap-2`}>
          <Chip
            variant={filtro === 'todos' ? 'tn' : 'default'}
            label="Todos"
            onPress={() => setFiltro('todos')}
          />
          <Chip
            variant={filtro === 'labs' ? 'tn' : 'default'}
            label="Laboratorios (3)"
            onPress={() => setFiltro('labs')}
          />
          <Chip
            variant={filtro === 'aulas' ? 'tn' : 'default'}
            label="Aulas (2)"
            onPress={() => setFiltro('aulas')}
          />
        </View>

        {/* Tarjeta con Croquis 2D SVG Interactivo */}
        <Card variant="white" className="p-3 items-center shadow-sm">
          <InteractiveFloorMap
            selectedRoomId={selectedRoom.id}
            onSelectRoom={(id, name) => setSelectedRoom({ id, name })}
          />
        </Card>

        {/* Tarjeta de Destino Seleccionado */}
        <Card variant="white" className="gap-3 shadow-sm">
          <View style={tw`flex-row items-center justify-between`}>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Destino seleccionado
              </Text>
              <Text style={tw`text-[15px] font-bold text-[#0E1B2C]`}>
                {selectedRoom.name}
              </Text>
            </View>
            <Chip variant="tn" label="45 m" />
          </View>

          <Button
            title="Iniciar navegación guiada"
            variant="dk"
            icon={<NavigationIcon size={18} color="#FFFFFF" />}
            onPress={() => router.push('/guiado')}
          />
        </Card>
      </ScrollView>

      {/* Barra de navegación inferior */}
      <BottomNavBar activeTab="mapa" />
    </View>
  );
}
