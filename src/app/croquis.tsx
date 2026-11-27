import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../theme/tailwind';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { BottomNavBar } from '../components/ui/BottomNavBar';
import { GeoJsonIndoorMap } from '../components/map/GeoJsonIndoorMap';
import { globalNavigationEngine } from '../core/navigation/NavigationEngine';
import { useApp } from '../context/AppContext';
import {
  ArrowLeftIcon,
  ChevronDownIcon,
  NavigationIcon,
} from '../components/ui/Icons';

export default function Croquis2DScreen() {
  const router = useRouter();
  const { preferences, currentUser } = useApp();
  const userInitial = (currentUser?.nombre?.trim().charAt(0) || 'I').toUpperCase();
  const [piso, setPiso] = useState<'1' | '2' | '3'>('2');
  const [filtro, setFiltro] = useState<string>('todos');
  const pabellonesBase = useMemo(() => globalNavigationEngine.getData().pabellones, []);
  const [selectedRoom, setSelectedRoom] = useState<{ id: string; name: string }>({
    id: 'B-202',
    name: 'Aula B-202',
  });

  // Handle floor switch
  const handlePisoChange = (newPiso: '1' | '2' | '3') => {
    setPiso(newPiso);
    if (newPiso === '1') {
      setSelectedRoom({ id: 'B-102', name: 'Aula B-102' });
    } else if (newPiso === '2') {
      setSelectedRoom({ id: 'B-202', name: 'Aula B-202' });
    } else {
      setSelectedRoom({ id: 'B-301', name: 'Nivel 3 - Piso Superior' });
    }
  };

  // Compute real route using NavigationEngine from campus entrance (N-B-ENTRADA)
  const routeCalculation = useMemo(() => {
    // Puerta principal de ingreso fija en el Nivel 2
    const originNodeId = 'N-B-ENTRADA';
    const resolved = globalNavigationEngine.resolve(selectedRoom.id);
    const destNodeId = resolved.ubicacion_resuelta?.nodo_acceso_id || 'N-B202';
    return globalNavigationEngine.calculateRouteByNodes(originNodeId, destNodeId, {
      wheelchair: preferences?.accesible ?? false,
    });
  }, [selectedRoom.id, preferences.accesible]);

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
          <Text style={tw`text-[#1FC8B2] font-semibold text-[17px]`}>
            {userInitial}
          </Text>
        </View>
      </View>

      <ScrollView
        style={tw`flex-1`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={tw`pb-4 gap-3`}
      >
        {/* Selector de Campus y Pabellones B y C */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={tw`bg-white rounded-full min-h-[48px] px-4 flex-row items-center justify-between shadow-sm`}
        >
          <Text style={tw`text-[14px] font-medium text-[#0E1B2C]`}>
            Campus Central · Pabellón B & C (Interconectados)
          </Text>
          <ChevronDownIcon size={20} color="#566579" />
        </TouchableOpacity>

        {/* Selector de Pisos (Nivel 1 abajo, Nivel 2 entrada, Nivel 3 arriba) */}
        <View style={tw`flex-row gap-2`}>
          <Chip
            label="Nivel 1 (Abajo)"
            selected={piso === '1'}
            onPress={() => handlePisoChange('1')}
          />
          <Chip
            label="Nivel 2 (Entrada)"
            selected={piso === '2'}
            onPress={() => handlePisoChange('2')}
          />
          <Chip
            label="Nivel 3 (Arriba)"
            selected={piso === '3'}
            onPress={() => handlePisoChange('3')}
          />
        </View>

        {/* Filtros de Pabellón y Secciones dinámicos desde la base de datos */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={tw`flex-row gap-2`}>
          <Chip
            variant={filtro === 'todos' ? 'tn' : 'default'}
            label="Todos"
            onPress={() => setFiltro('todos')}
          />
          {pabellonesBase.map((p) => (
            <Chip
              key={p.id}
              variant={filtro === p.id ? 'tn' : 'default'}
              label={p.nombre}
              onPress={() => {
                setFiltro(p.id);
                const first = globalNavigationEngine.getLocations().find((u) => {
                  const lvl = globalNavigationEngine.getLevels().find((l) => l.id === u.nivel_id);
                  return (u as any).pabellon_id === p.id || lvl?.pabellon_id === p.id;
                });
                if (first) setSelectedRoom({ id: first.codigo, name: first.nombre });
              }}
            />
          ))}
          <Chip
            variant={filtro === 'puente' ? 'tn' : 'default'}
            label="Puente & Escalera"
            onPress={() => {
              setFiltro('puente');
              setSelectedRoom({ id: 'ESC-CARACOL', name: 'Escalera Puente Interpabellón' });
            }}
          />
        </ScrollView>

        {/* Tarjeta con Croquis Indoor GeoJSON 2.5D conectado al Grafo */}
        <Card variant="white" className="p-3 items-center shadow-sm">
          <GeoJsonIndoorMap
            floorNumber={piso === '1' ? 1 : piso === '3' ? 3 : 2}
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
