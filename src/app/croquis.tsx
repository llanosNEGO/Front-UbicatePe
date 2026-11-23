import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../theme/tailwind';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { BottomNavBar } from '../components/ui/BottomNavBar';
import { InteractiveFloorMap } from '../components/map/InteractiveFloorMap';
import { globalNavigationEngine } from '../core/navigation/NavigationEngine';
import { useApp } from '../context/AppContext';
import {
  ArrowLeftIcon,
  ChevronDownIcon,
  NavigationIcon,
} from '../components/ui/Icons';

export default function Croquis2DScreen() {
  const router = useRouter();
  const { preferences } = useApp();
  const [piso, setPiso] = useState<'1' | '2' | '3'>('2');
  const [filtro, setFiltro] = useState<'todos' | 'labs' | 'aulas'>('todos');
  const [selectedRoom, setSelectedRoom] = useState<{ id: string; name: string }>({
    id: 'A-204',
    name: 'Laboratorio de Redes (A-204)',
  });

  // Handle floor switch
  const handlePisoChange = (newPiso: '1' | '2' | '3') => {
    setPiso(newPiso);
    if (newPiso === '1') {
      setSelectedRoom({ id: 'A-101', name: 'Aula A-101' });
    } else if (newPiso === '2') {
      setSelectedRoom({ id: 'A-204', name: 'Laboratorio de Redes (A-204)' });
    }
  };

  // Compute real route using NavigationEngine from campus entrance / floor access
  const routeCalculation = useMemo(() => {
    const originNodeId = piso === '1' ? 'N-ENTRADA' : 'N-HALL-2';
    // Resolve location access node
    const resolved = globalNavigationEngine.resolve(selectedRoom.id);
    const destNodeId = resolved.ubicacion_resuelta?.nodo_acceso_id || 'N-A204';
    return globalNavigationEngine.calculateRouteByNodes(originNodeId, destNodeId, {
      wheelchair: preferences?.accesible ?? false,
    });
  }, [piso, selectedRoom.id, preferences.accesible]);

  const estimatedMeters = routeCalculation?.distancia_total_m ?? 28;
  const estimatedSeconds = routeCalculation?.tiempo_total_s ?? 24;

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
            onPress={() => handlePisoChange('1')}
          />
          <Chip
            label="Piso 2"
            selected={piso === '2'}
            onPress={() => handlePisoChange('2')}
          />
          <Chip
            label="Piso 3"
            selected={piso === '3'}
            onPress={() => handlePisoChange('3')}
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
            label={piso === '1' ? 'Servicios' : 'Laboratorios (3)'}
            onPress={() => setFiltro('labs')}
          />
          <Chip
            variant={filtro === 'aulas' ? 'tn' : 'default'}
            label="Aulas"
            onPress={() => setFiltro('aulas')}
          />
        </View>

        {/* Tarjeta con Croquis 2D SVG Interactivo conectado al Grafo */}
        <Card variant="white" className="p-3 items-center shadow-sm">
          <InteractiveFloorMap
            floorNumber={piso === '1' ? 1 : 2}
            selectedRoomId={selectedRoom.id}
            onSelectRoom={(id, name) => setSelectedRoom({ id, name })}
          />
        </Card>

        {/* Tarjeta de Destino Seleccionado con Métricas Reales del Grafo */}
        <Card variant="white" className="gap-3 shadow-sm">
          <View style={tw`flex-row items-center justify-between`}>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Destino seleccionado ({routeCalculation?.pasos.length || 0} tramos)
              </Text>
              <Text style={tw`text-[15px] font-bold text-[#0E1B2C]`}>
                {selectedRoom.name}
              </Text>
            </View>
            <View style={tw`flex-row gap-1 items-center`}>
              <Chip variant="tn" label={`${estimatedMeters} m`} />
              <Chip variant="default" label={`${estimatedSeconds} s`} />
            </View>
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
