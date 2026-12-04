import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../theme/tailwind';
import { getPabellonColors } from '../theme';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { BottomNavBar } from '../components/ui/BottomNavBar';
import { GeoJsonIndoorMap } from '../components/map/GeoJsonIndoorMap';
import { InteractiveFloorMap } from '../components/map/InteractiveFloorMap';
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

  const [filtro, setFiltro] = useState<string>('todos');

  const selectedPabellon = useMemo(
    () => pabellonesBase.find((p) => p.id === filtro),
    [pabellonesBase, filtro]
  );

  // Extraer niveles disponibles dinámicamente según el pabellón filtrado (o todo el campus)
  const availableLevels = useMemo(() => {
    const levelsSource = selectedPabellon
      ? campusData.niveles.filter((l) => l.pabellon_id === selectedPabellon.id)
      : campusData.niveles;
    const nums = Array.from(new Set(levelsSource.map((l) => l.numero))).sort((a, b) => a - b) as (1 | 2 | 3)[];
    return nums.length > 0 ? nums : ([1, 2] as (1 | 2 | 3)[]);
  }, [campusData.niveles, selectedPabellon]);

  const [piso, setPiso] = useState<1 | 2 | 3>(() => (availableLevels.includes(2) ? 2 : availableLevels[0] || 1));

  // Inicializar destino dinámicamente con el primer ambiente del nivel por defecto
  const initialRoom = useMemo(() => {
    const defaultLevel = availableLevels.includes(2) ? 2 : availableLevels[0] || 1;
    const feat = PABELLON_B_INDOOR_GEOJSON.features.find(
      (f) => f.properties.level === defaultLevel && f.properties.indoor !== 'corridor'
    );
    if (feat) return { id: feat.properties.id, name: feat.properties.name };
    const firstLoc = campusData.ubicaciones[0];
    return firstLoc
      ? { id: firstLoc.codigo, name: firstLoc.nombre }
      : { id: '', name: 'Sin ambientes' };
  }, [availableLevels, campusData.ubicaciones]);

  const [selectedRoom, setSelectedRoom] = useState<{ id: string; name: string }>(initialRoom);

  // Determinar dinámicamente si el pabellón/ambiente seleccionado tiene capa GeoJSON
  const useGeoJsonMap = useMemo(() => {
    if (selectedPabellon) {
      return PABELLON_B_INDOOR_GEOJSON.features.some(
        (f) => f.properties.pabellon_id === selectedPabellon.id
      );
    }
    return PABELLON_B_INDOOR_GEOJSON.features.some(
      (f) => f.properties.id === selectedRoom.id || f.properties.codigo === selectedRoom.id
    );
  }, [selectedPabellon, selectedRoom.id]);

  // Resolver ambiente o conector seleccionado 1:1 desde GeoJSON -> NavigationEngine
  const resolvedGeoFeature = useMemo(
    () =>
      PABELLON_B_INDOOR_GEOJSON.features.find(
        (f) => f.properties.id === selectedRoom.id || f.properties.codigo === selectedRoom.id
      ),
    [selectedRoom.id]
  );

  const resolvedSelectedLocation = useMemo(() => {
    if (resolvedGeoFeature?.properties.ubicacion_id) {
      const byId = globalNavigationEngine.getLocationById(resolvedGeoFeature.properties.ubicacion_id);
      if (byId) return byId;
    }
    return globalNavigationEngine.resolve(selectedRoom.id).ubicacion_resuelta;
  }, [resolvedGeoFeature, selectedRoom.id]);

  const resolvedDestNodeId = useMemo(
    () => resolvedSelectedLocation?.nodo_acceso_id || resolvedGeoFeature?.properties.nodo_id || '',
    [resolvedSelectedLocation, resolvedGeoFeature]
  );

  // Conmutador de piso dinámico: selecciona automáticamente el primer ambiente válido del nivel y pabellón
  const handlePisoChange = (newPiso: 1 | 2 | 3) => {
    setPiso(newPiso);
    if (useGeoJsonMap) {
      const roomInFloor = PABELLON_B_INDOOR_GEOJSON.features.find(
        (f) =>
          f.properties.level === newPiso &&
          f.properties.indoor !== 'corridor' &&
          (!selectedPabellon || f.properties.pabellon_id === selectedPabellon.id)
      );
      if (roomInFloor) {
        setSelectedRoom({ id: roomInFloor.properties.id, name: roomInFloor.properties.name });
        return;
      }
    }
    const loc = globalNavigationEngine.getLocations().find((u) => {
      const lvl = globalNavigationEngine.getLevels().find((l) => l.id === u.nivel_id);
      const matchesPab = !selectedPabellon || lvl?.pabellon_id === selectedPabellon.id;
      return matchesPab && lvl?.numero === newPiso;
    });
    if (loc) setSelectedRoom({ id: loc.codigo, name: loc.nombre });
  };

  // Compute real route using NavigationEngine from selected origin
  const routeCalculation = useMemo(() => {
    if (!resolvedDestNodeId) return null;
    const destNode = campusData.nodos.find((n) => n.id === resolvedDestNodeId);
    const nivelDest = destNode ? campusData.niveles.find((l) => l.id === destNode.nivel_id) : undefined;
    const fallbackEntrance =
      campusData.nodos.find((n) => n.tipo === 'entrada' && nivelDest && n.nivel_id === nivelDest.id) ||
      campusData.nodos.find((n) => n.tipo === 'entrada' && nivelDest && n.nivel_id.startsWith(nivelDest.pabellon_id)) ||
      campusData.nodos.find((n) => n.tipo === 'entrada');

    const routeOpts = { wheelchair: preferences?.accesible ?? false };
    return (
      globalNavigationEngine.calculateRouteByNodes(origenUsuario.nodeId, resolvedDestNodeId, routeOpts) ||
      (fallbackEntrance
        ? globalNavigationEngine.calculateRouteByNodes(fallbackEntrance.id, resolvedDestNodeId, routeOpts)
        : null)
    );
  }, [resolvedDestNodeId, preferences.accesible, origenUsuario.nodeId, campusData]);

  const estimatedMeters = routeCalculation?.distancia_total_m ?? null;
  const estimatedSeconds = routeCalculation?.tiempo_total_s ?? null;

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
      pabellon_color: pab ? getPabellonColors(pab).color : null,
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
            onPress={() => {
              setFiltro('todos');
              const geoFeat =
                PABELLON_B_INDOOR_GEOJSON.features.find(
                  (f) => f.properties.level === piso && f.properties.indoor !== 'corridor'
                ) ||
                PABELLON_B_INDOOR_GEOJSON.features.find((f) => f.properties.indoor !== 'corridor');
              if (geoFeat) {
                setPiso(geoFeat.properties.level);
                setSelectedRoom({ id: geoFeat.properties.id, name: geoFeat.properties.name });
              }
            }}
          />
          {pabellonesBase.map((p) => {
            const pTheme = getPabellonColors(p);
            const isActive = filtro === p.id;
            return (
              <Chip
                key={p.id}
                label={p.nombre}
                style={{
                  backgroundColor: isActive ? pTheme.color : pTheme.fondo,
                  borderWidth: 1,
                  borderColor: isActive ? pTheme.color : pTheme.borde,
                }}
                textStyle={{ color: isActive ? '#FFFFFF' : pTheme.texto, fontWeight: '600' }}
                icon={
                  <View
                    style={[
                      tw`w-2.5 h-2.5 rounded-full`,
                      { backgroundColor: isActive ? '#FFFFFF' : pTheme.color },
                    ]}
                  />
                }
                onPress={() => {
                  setFiltro(p.id);
                  const pabLevels = campusData.niveles
                    .filter((l) => l.pabellon_id === p.id)
                    .map((l) => l.numero)
                    .sort((a, b) => a - b) as (1 | 2 | 3)[];
                  const targetPiso = pabLevels.includes(piso) ? piso : (pabLevels[0] || 1);
                  setPiso(targetPiso);

                  const geoRoom = PABELLON_B_INDOOR_GEOJSON.features.find(
                    (f) =>
                      f.properties.pabellon_id === p.id &&
                      f.properties.level === targetPiso &&
                      f.properties.indoor !== 'corridor'
                  );
                  if (geoRoom) {
                    setSelectedRoom({ id: geoRoom.properties.id, name: geoRoom.properties.name });
                    return;
                  }
                  const first = globalNavigationEngine.getLocations().find((u) => {
                    const lvl = globalNavigationEngine.getLevels().find((l) => l.id === u.nivel_id);
                    return lvl?.pabellon_id === p.id && lvl?.numero === targetPiso;
                  });
                  if (first) setSelectedRoom({ id: first.codigo, name: first.nombre });
                }}
              />
            );
          })}
          {(() => {
            const connector =
              PABELLON_B_INDOOR_GEOJSON.features.find(
                (f) => f.properties.level === piso && (f.properties.tipo === 'escalera' || f.properties.tipo === 'ascensor')
              ) ||
              PABELLON_B_INDOOR_GEOJSON.features.find(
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
                  setPiso(connector.properties.level);
                  setSelectedRoom({ id: connector.properties.id, name: connector.properties.name });
                }}
              />
            );
          })()}
        </ScrollView>

        {/* Tarjeta con Croquis Indoor conectado dinámicamente al Grafo y GeoJSON */}
        <Card variant="white" className="p-3 items-center shadow-sm">
          {useGeoJsonMap ? (
            <GeoJsonIndoorMap
              floorNumber={piso}
              selectedRoomId={selectedRoom.id}
              filterPabellonId={selectedPabellon?.id}
              originNodeId={origenUsuario.nodeId}
              routeSteps={routeCalculation?.pasos}
              isAccessibleRoute={preferences?.accesible ?? false}
              onSelectRoom={(id, name) => setSelectedRoom({ id, name })}
            />
          ) : (
            <InteractiveFloorMap
              building={(selectedPabellon?.codigo || 'A') as 'A' | 'B'}
              floorNumber={piso}
              selectedRoomId={selectedRoom.id}
              routeSteps={routeCalculation?.pasos}
              isAccessibleRoute={preferences?.accesible ?? false}
              onSelectRoom={(id, name) => setSelectedRoom({ id, name })}
            />
          )}
          {/* Leyenda cromática de distinción de pabellones */}
          <View style={tw`flex-row items-center justify-center gap-2.5 pt-2.5 mt-1 border-t border-[#F1F5F9] w-full flex-wrap`}>
            {pabellonesBase.map((p) => {
              const pTheme = getPabellonColors(p);
              return (
                <View
                  key={`leg-${p.id}`}
                  style={[
                    tw`flex-row items-center gap-1.5 px-2.5 py-1 rounded-full border`,
                    { backgroundColor: pTheme.fondo, borderColor: pTheme.borde },
                  ]}
                >
                  <View style={[tw`w-2.5 h-2.5 rounded-full`, { backgroundColor: pTheme.color }]} />
                  <Text style={[tw`text-[10px] font-bold`, { color: pTheme.texto }]}>
                    {p.codigo ? `Pab. ${p.codigo}` : p.nombre}
                  </Text>
                </View>
              );
            })}
            <View style={[tw`flex-row items-center gap-1.5 px-2.5 py-1 rounded-full border`, { backgroundColor: '#FFF7ED', borderColor: '#FDBA74' }]}>
              <View style={[tw`w-2.5 h-2.5 rounded-full`, { backgroundColor: '#EA580C' }]} />
              <Text style={tw`text-[10px] font-bold text-[#9A3412]`}>Puente</Text>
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
              <Chip
                variant="tn"
                label={estimatedMeters !== null ? `${estimatedMeters} m` : 'Sin ruta'}
              />
              {estimatedSeconds !== null && (
                <Chip variant="default" label={`${estimatedSeconds} s`} />
              )}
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
            title={
              estimatedMeters === 0
                ? 'Ya te encuentras aquí'
                : 'Iniciar navegación guiada'
            }
            variant="dk"
            disabled={estimatedMeters === null}
            icon={<NavigationIcon size={18} color="#FFFFFF" />}
            onPress={() => {
              router.push({
                pathname: '/guiado',
                params: {
                  destinoId: resolvedSelectedLocation?.id || undefined,
                  destinoNodeId: resolvedDestNodeId || undefined,
                  destinoNombre: selectedRoom.name,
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
