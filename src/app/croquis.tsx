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
import { PABELLON_B_INDOOR_GEOJSON } from '../data/pabellon_b_indoor.geojson';
import { useApp } from '../context/AppContext';
import { OriginPickerModal, getDefaultOriginPoint } from '../components/navigation/OriginPickerModal';
import {
  ArrowLeftIcon,
  ChevronDownIcon,
  NavigationIcon,
  MapPinIcon,
} from '../components/ui/Icons';

export default function Croquis2DScreen() {
  const router = useRouter();
  const { preferences, updatePreferences, currentUser, selectedOrigin, setSelectedOrigin, isFavorite, toggleFavorite } = useApp();
  const userInitial = (currentUser?.nombre?.trim().charAt(0) || 'I').toUpperCase();
  const defaultOrigin = useMemo(() => getDefaultOriginPoint(), []);
  const origenUsuario = selectedOrigin || defaultOrigin;
  const [originModalVisible, setOriginModalVisible] = useState(false);

  const campusData = useMemo(() => globalNavigationEngine.getData(), []);
  const pabellonesBase = useMemo(() => campusData.pabellones, [campusData]);

  // Extraer niveles disponibles dinámicamente desde el motor de navegación / GeoJSON
  const availableLevels = useMemo(() => {
    const geoLevels = Array.from(
      new Set(PABELLON_B_INDOOR_GEOJSON.features.map((f) => f.properties.level).filter(Boolean))
    ).sort((a, b) => a - b) as (1 | 2 | 3)[];
    return geoLevels.length > 0 ? geoLevels : ([1, 2, 3] as (1 | 2 | 3)[]);
  }, []);

  const [piso, setPiso] = useState<1 | 2 | 3>(() => (availableLevels.includes(2) ? 2 : availableLevels[0] || 1));
  const [filtro, setFiltro] = useState<string>('todos');

  // Inicializar destino dinámicamente con el primer ambiente del nivel por defecto
  const initialRoom = useMemo(() => {
    const defaultLevel = availableLevels.includes(2) ? 2 : availableLevels[0] || 1;
    const feat = PABELLON_B_INDOOR_GEOJSON.features.find(
      (f) => f.properties.level === defaultLevel && f.properties.indoor !== 'corridor'
    );
    return feat
      ? { id: feat.properties.id, name: feat.properties.name }
      : { id: 'B-202', name: 'Aula B-202' };
  }, [availableLevels]);

  const [selectedRoom, setSelectedRoom] = useState<{ id: string; name: string }>(initialRoom);

  // Conmutador de piso dinámico: selecciona automáticamente el primer ambiente del nivel
  const handlePisoChange = (newPiso: 1 | 2 | 3) => {
    setPiso(newPiso);
    const roomInFloor = PABELLON_B_INDOOR_GEOJSON.features.find(
      (f) => f.properties.level === newPiso && f.properties.indoor !== 'corridor'
    );
    if (roomInFloor) {
      setSelectedRoom({ id: roomInFloor.properties.id, name: roomInFloor.properties.name });
    } else {
      const loc = globalNavigationEngine.getLocations().find((u) => {
        const lvl = globalNavigationEngine.getLevels().find((l) => l.id === u.nivel_id);
        return lvl?.numero === newPiso;
      });
      if (loc) setSelectedRoom({ id: loc.codigo, name: loc.nombre });
    }
  };

  // Compute real route using NavigationEngine from selected origin
  const routeCalculation = useMemo(() => {
    const resolved = globalNavigationEngine.resolve(selectedRoom.id);
    const destNodeId = resolved.ubicacion_resuelta?.nodo_acceso_id || 'N-B202';
    return (
      globalNavigationEngine.calculateRouteByNodes(origenUsuario.nodeId, destNodeId, {
        wheelchair: preferences?.accesible ?? false,
      }) ||
      globalNavigationEngine.calculateRouteByNodes(defaultOrigin.nodeId, destNodeId, {
        wheelchair: preferences?.accesible ?? false,
      })
    );
  }, [selectedRoom.id, preferences.accesible, origenUsuario.nodeId, defaultOrigin.nodeId]);

  const estimatedMeters = routeCalculation?.distancia_total_m ?? 28;
  const estimatedSeconds = routeCalculation?.tiempo_total_s ?? 24;

  const resolvedSelectedLocation = useMemo(
    () => globalNavigationEngine.resolve(selectedRoom.id).ubicacion_resuelta,
    [selectedRoom.id]
  );
  const selectedFavId = resolvedSelectedLocation?.id || selectedRoom.id;
  const isSelectedFavorite = isFavorite?.(selectedFavId) ?? false;

  const handleToggleSelectedFavorite = () => {
    const lvl = resolvedSelectedLocation
      ? campusData.niveles.find((l) => l.id === resolvedSelectedLocation.nivel_id)
      : undefined;
    const pab = lvl ? campusData.pabellones.find((p) => p.id === lvl.pabellon_id) : undefined;
    toggleFavorite?.({
      id: selectedFavId,
      nombre: resolvedSelectedLocation?.nombre || selectedRoom.name,
      codigo_ambiente: resolvedSelectedLocation?.codigo || selectedRoom.id,
      tipo: resolvedSelectedLocation?.tipo || 'aula',
      pabellon: pab?.nombre || 'Campus',
      nivel: lvl ? `Nivel ${lvl.numero}` : `Nivel ${piso}`,
      referencias: [],
    });
  };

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
        {/* Selector de Punto de Origen (¿Dónde estoy?) */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setOriginModalVisible(true)}
          style={tw`bg-white rounded-full min-h-[48px] px-4 flex-row items-center justify-between shadow-sm`}
        >
          <View style={tw`flex-row items-center gap-2 flex-1 mr-2`}>
            <MapPinIcon size={18} color="#0B6E62" />
            <Text style={tw`text-[13px] font-medium text-[#0E1B2C] flex-1`} numberOfLines={1}>
              Desde: <Text style={tw`font-bold`}>{origenUsuario.nombre}</Text>
            </Text>
          </View>
          <View style={tw`flex-row items-center gap-1`}>
            <Text style={tw`text-[12px] font-semibold text-[#0B6E62]`}>Cambiar</Text>
            <ChevronDownIcon size={18} color="#0B6E62" />
          </View>
        </TouchableOpacity>

        {/* Selector de Pisos dinámico + Acceso rápido Ruta Accesible */}
        <View style={tw`flex-row gap-2 flex-wrap items-center justify-between`}>
          <View style={tw`flex-row gap-2`}>
            {availableLevels.map((lvl) => {
              const levelObj = globalNavigationEngine.getLevels().find((l) => l.numero === lvl);
              const label = levelObj ? `Nivel ${lvl}` : `Nivel ${lvl}`;
              return (
                <Chip
                  key={`piso-chip-${lvl}`}
                  label={label}
                  selected={piso === lvl}
                  onPress={() => handlePisoChange(lvl)}
                />
              );
            })}
          </View>
          <Chip
            variant={preferences?.accesible ? 'dk' : 'default'}
            label="♿ Accesible"
            onPress={() => updatePreferences?.({ accesible: !(preferences?.accesible ?? false) })}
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
              icon={
                p.color_borde ? (
                  <View style={[tw`w-2 h-2 rounded-full mr-1.5`, { backgroundColor: p.color_texto || p.color_borde }]} />
                ) : undefined
              }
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
          {(() => {
            const connector = PABELLON_B_INDOOR_GEOJSON.features.find(
              (f) => f.properties.tipo === 'escalera' || f.properties.tipo === 'ascensor'
            );
            if (!connector) return null;
            return (
              <Chip
                key="filtro-conectores"
                variant={filtro === 'conectores' ? 'tn' : 'default'}
                label={connector.properties.name}
                icon={<View style={tw`w-2 h-2 rounded-full bg-[#EA580C] mr-1.5`} />}
                onPress={() => {
                  setFiltro('conectores');
                  setSelectedRoom({ id: connector.properties.id, name: connector.properties.name });
                }}
              />
            );
          })()}
        </ScrollView>

        {/* Tarjeta con Croquis Indoor GeoJSON 2.5D conectado al Grafo */}
        <Card variant="white" className="p-3 items-center shadow-sm">
          <GeoJsonIndoorMap
            floorNumber={piso}
            selectedRoomId={selectedRoom.id}
            onSelectRoom={(id, name) => setSelectedRoom({ id, name })}
          />
          {/* Leyenda cromática de distinción de pabellones */}
          <View style={tw`flex-row items-center justify-center gap-3 pt-2 mt-1 border-t border-[#F1F5F9] w-full flex-wrap`}>
            {pabellonesBase.map((p) => (
              <View key={`leg-${p.id}`} style={tw`flex-row items-center gap-1.5`}>
                <View style={[tw`w-2.5 h-2.5 rounded-full border`, { backgroundColor: p.color_fondo || '#EDF2F7', borderColor: p.color_borde || '#CBD5E1' }]} />
                <Text style={tw`text-[10px] font-semibold text-[#566579]`}>
                  {p.codigo ? `Pab. ${p.codigo}` : p.nombre}
                </Text>
              </View>
            ))}
            <View style={tw`flex-row items-center gap-1.5`}>
              <View style={[tw`w-2.5 h-2.5 rounded-full border`, { backgroundColor: '#FFF7ED', borderColor: '#FDBA74' }]} />
              <Text style={tw`text-[10px] font-semibold text-[#566579]`}>Puente</Text>
            </View>
          </View>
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
            <View style={tw`flex-row gap-1.5 items-center`}>
              <Chip variant="tn" label={`${estimatedMeters} m`} />
              <Chip variant="default" label={`${estimatedSeconds} s`} />
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={handleToggleSelectedFavorite}
                accessibilityLabel={isSelectedFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                style={tw`w-9 h-9 rounded-full items-center justify-center ${
                  isSelectedFavorite ? 'bg-[#FEF3C7]' : 'bg-[#F3F6F9]'
                }`}
              >
                <Text style={tw`text-[18px] ${isSelectedFavorite ? 'text-[#D97706]' : 'text-[#566579]'}`}>
                  {isSelectedFavorite ? '★' : '☆'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Button
            title="Iniciar navegación guiada"
            variant="dk"
            icon={<NavigationIcon size={18} color="#FFFFFF" />}
            onPress={() => {
              const resolved = globalNavigationEngine.resolve(selectedRoom.id);
              router.push({
                pathname: '/guiado',
                params: {
                  destinoId: resolved.ubicacion_resuelta?.id || selectedRoom.id,
                  origenNodeId: origenUsuario.nodeId,
                },
              });
            }}
          />
        </Card>
      </ScrollView>

      {/* Barra de navegación inferior */}
      <BottomNavBar activeTab="mapa" />

      <OriginPickerModal
        visible={originModalVisible}
        currentOriginId={origenUsuario.nodeId}
        onSelect={(origin) => setSelectedOrigin?.(origin)}
        onClose={() => setOriginModalVisible(false)}
      />
    </View>
  );
}
