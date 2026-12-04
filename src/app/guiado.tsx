import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import tw from '../theme/tailwind';
import { getPabellonColors } from '../theme';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { BottomNavBar } from '../components/ui/BottomNavBar';
import { GeoJsonIndoorMap } from '../components/map/GeoJsonIndoorMap';
import { InteractiveFloorMap } from '../components/map/InteractiveFloorMap';
import { PABELLON_B_INDOOR_GEOJSON } from '../data/pabellon_b_indoor.geojson';
import { globalNavigationEngine } from '../core/navigation/NavigationEngine';
import { useApp } from '../context/AppContext';
import {
  ArrowLeftIcon,
  CheckIcon,
  TurnRightIcon,
  ArrowUpIcon,
} from '../components/ui/Icons';

export default function IndicacionesGuiadoScreen() {
  const router = useRouter();
  const { preferences, currentUser } = useApp();
  const userInitial = (currentUser?.nombre?.trim().charAt(0) || 'I').toUpperCase();
  const params = useLocalSearchParams<{
    destinoId?: string;
    destinoNodeId?: string;
    destinoNombre?: string;
    origenNodeId?: string;
  }>();

  // 2. Prevention: Recover destination (location or connector node) and compute real route
  const {
    destination,
    route,
    steps,
    hasGeoJsonLayer,
    pabellonNombre,
    floorNumber,
    buildingCode,
    pabellonColor,
    originNodeUsed,
  } = useMemo(() => {
    const data = globalNavigationEngine.getData();
    const locDest = params.destinoId
      ? globalNavigationEngine.getLocationById(params.destinoId)
      : undefined;

    const targetNode =
      (params.destinoNodeId && data.nodos.find((n) => n.id === params.destinoNodeId)) ||
      undefined;

    const fallbackLoc = globalNavigationEngine.getLocations()[0];
    const dest = locDest
      ? locDest
      : targetNode
        ? {
            id: targetNode.id,
            nivel_id: targetNode.nivel_id,
            codigo: targetNode.id,
            nombre: params.destinoNombre || targetNode.etiqueta || targetNode.id,
            tipo: 'servicio' as const,
            nodo_acceso_id: targetNode.id,
          }
        : fallbackLoc;

    const nivel = data.niveles.find((l) => l.id === dest.nivel_id);
    const pabellon = data.pabellones.find((p) => p.id === nivel?.pabellon_id);
    const building = pabellon?.codigo || '';
    const floorNum = (nivel?.numero ?? 1) as 1 | 2 | 3;
    const nombrePab = pabellon ? pabellon.nombre : 'Campus Central';

    // Determinar dinámicamente si el ambiente/pabellón cuenta con capa arquitectónica GeoJSON
    const hasGeoJson = PABELLON_B_INDOOR_GEOJSON.features.some(
      (f) =>
        f.properties.codigo === dest.codigo ||
        f.properties.id === dest.codigo ||
        f.properties.nodo_id === dest.nodo_acceso_id ||
        (pabellon ? f.properties.pabellon_id === pabellon.id : false)
    );

    // Resolver dinámicamente el nodo de entrada más cercano al pabellón o general
    const campusNodes = data.nodos;
    const entranceNode =
      campusNodes.find((n) => n.tipo === 'entrada' && (nivel ? n.nivel_id === nivel.id : false)) ||
      campusNodes.find((n) => n.tipo === 'entrada' && (pabellon ? n.nivel_id.startsWith(pabellon.id) : false)) ||
      campusNodes.find((n) => n.tipo === 'entrada');
    const originNode = params.origenNodeId || entranceNode?.id || '';

    const calculatedRoute = originNode
      ? globalNavigationEngine.calculateRouteByNodes(originNode, dest.nodo_acceso_id, {
          wheelchair: preferences?.accesible ?? false,
        })
      : null;
    const calculatedSteps = calculatedRoute?.pasos || [];

    const pabTheme = getPabellonColors(pabellon);
    const pabellonColor = {
      fondo: pabTheme.fondo,
      borde: pabTheme.borde,
      texto: pabTheme.texto,
      acento: pabTheme.color,
    };

    return {
      destination: dest,
      route: calculatedRoute,
      steps: calculatedSteps,
      hasGeoJsonLayer: hasGeoJson,
      pabellonNombre: nombrePab,
      floorNumber: floorNum,
      buildingCode: building,
      pabellonColor,
      originNodeUsed: originNode,
    };
  }, [params.destinoId, params.destinoNodeId, params.destinoNombre, params.origenNodeId, preferences.accesible]);

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [previewFloor, setPreviewFloor] = useState<1 | 2 | 3 | null>(null);

  useEffect(() => {
    setCurrentStepIndex(0);
    setArrived(false);
    setPreviewFloor(null);
  }, [params.destinoId, params.destinoNodeId, params.origenNodeId]);

  const activeStep = steps[currentStepIndex];
  const totalSteps = steps.length || 1;
  const progressPercent = arrived ? 100 : Math.round(((currentStepIndex + 1) / totalSteps) * 100);
  const stepFloor = ((activeStep?.nivel_destino_numero ?? floorNumber) as 1 | 2 | 3);
  const activeMapFloor = previewFloor ?? stepFloor;

  // Pisos involucrados en la ruta (calculados dinámicamente desde los pasos reales)
  const routeFloors = useMemo(() => {
    const set = new Set<number>();
    for (const s of steps) {
      set.add(s.nivel_origen_numero);
      set.add(s.nivel_destino_numero);
    }
    if (set.size === 0) set.add(floorNumber);
    return Array.from(set).sort((a, b) => a - b) as (1 | 2 | 3)[];
  }, [steps, floorNumber]);

  const handleNext = () => {
    setPreviewFloor(null);
    if (currentStepIndex < totalSteps - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      setArrived(true);
    }
  };

  const handlePrev = () => {
    setPreviewFloor(null);
    if (arrived) {
      setArrived(false);
      return;
    }
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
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
          Indicaciones paso a paso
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
        {/* Tarjeta de Progreso General */}
        <Card variant="white" className="gap-2.5 shadow-sm">
          <View style={tw`flex-row items-center justify-between`}>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[15px] font-bold text-[#0E1B2C]`}>
                {destination.nombre} ({destination.codigo})
              </Text>
              <View style={tw`flex-row items-center gap-1.5 mt-0.5`}>
                <View
                  style={[
                    tw`px-2 py-0.5 rounded-full border flex-row items-center gap-1`,
                    {
                      backgroundColor: pabellonColor.fondo,
                      borderColor: pabellonColor.borde,
                    },
                  ]}
                >
                  <View style={[tw`w-2 h-2 rounded-full`, { backgroundColor: pabellonColor.acento }]} />
                  <Text style={[tw`text-[11px] font-bold`, { color: pabellonColor.texto }]}>
                    {pabellonNombre}
                  </Text>
                </View>
                <Text style={tw`text-[12px] text-[#566579]`}>
                  · Nivel {floorNumber}
                </Text>
              </View>
            </View>
            <Chip
              variant="tn"
              label={route ? `${route.distancia_total_m} m` : 'Sin ruta'}
            />
          </View>

          {/* Barra de progreso redondeada */}
          <View style={tw`h-2.5 rounded-full bg-[#E6ECF2] w-full overflow-hidden`}>
            <View
              style={[
                tw`h-2.5 rounded-full bg-[#1FC8B2]`,
                { width: `${route ? progressPercent : 0}%` },
              ]}
            />
          </View>

          <Text style={tw`text-[12px] text-[#566579]`}>
            {!route
              ? 'No se encontró una ruta disponible con las restricciones actuales'
              : route.distancia_total_m === 0
                ? 'Ya te encuentras en tu destino'
                : arrived
                  ? 'Recorrido completado · Has llegado a tu destino'
                  : `Paso ${currentStepIndex + 1} de ${totalSteps}`}
          </Text>
        </Card>

        {/* Mapa Guiado 2.5D Protagonista con Seguimiento Paso a Paso */}
        <Card variant="white" className="p-3 items-center shadow-sm gap-2">
          <View style={tw`flex-row items-center justify-between w-full px-0.5`}>
            <View style={tw`flex-row items-center gap-1.5 flex-1 mr-2`}>
              <View style={[tw`w-2.5 h-2.5 rounded-full`, { backgroundColor: pabellonColor.acento }]} />
              <Text style={tw`text-[12px] font-bold text-[#0E1B2C]`} numberOfLines={1}>
                Mapa guiado 2D · {destination.codigo}
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setMapExpanded((prev) => !prev)}
              style={tw`px-2.5 py-1 rounded-full bg-[#E6ECF2]`}
            >
              <Text style={tw`text-[11px] font-semibold text-[#0E1B2C]`}>
                {mapExpanded ? 'Compactar' : 'Ampliar'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Selector dinámico de pisos involucrados en el recorrido */}
          {routeFloors.length > 1 && (
            <View style={tw`flex-row items-center gap-1.5 w-full flex-wrap`}>
              <Text style={tw`text-[11px] font-semibold text-[#566579] mr-1`}>
                Pisos de tu ruta:
              </Text>
              {routeFloors.map((fl) => (
                <Chip
                  key={`route-floor-${fl}`}
                  variant={activeMapFloor === fl ? 'dk' : 'default'}
                  label={`Nivel ${fl}${stepFloor === fl ? ' · Actual' : ''}`}
                  onPress={() => setPreviewFloor(fl === stepFloor ? null : fl)}
                />
              ))}
            </View>
          )}

          <View
            style={[
              tw`w-full overflow-hidden rounded-2xl border border-[#D4E0EC] bg-[#EDF3F9] p-1`,
              { minHeight: mapExpanded ? 340 : 245 },
            ]}
          >
            {hasGeoJsonLayer ? (
              <GeoJsonIndoorMap
                floorNumber={activeMapFloor}
                selectedRoomId={destination.codigo}
                originNodeId={originNodeUsed}
                routeSteps={steps}
                activeStepIndex={arrived ? steps.length : currentStepIndex}
                isAccessibleRoute={preferences?.accesible ?? false}
                enableZoomControls={true}
              />
            ) : (
              <InteractiveFloorMap
                building={buildingCode as any}
                floorNumber={activeMapFloor}
                selectedRoomId={destination.codigo}
                routeSteps={steps}
                activeStepIndex={arrived ? steps.length : currentStepIndex}
                isAccessibleRoute={preferences?.accesible ?? false}
                enableZoomControls={true}
              />
            )}
          </View>

          {/* Leyenda visual del guiado en vivo */}
          <View style={tw`flex-row items-center justify-center gap-3 pt-1 w-full flex-wrap`}>
            <View style={tw`flex-row items-center gap-1`}>
              <View style={tw`w-2.5 h-2.5 rounded-full bg-[#0E1B2C] border border-[#1FC8B2]`} />
              <Text style={tw`text-[10px] font-semibold text-[#566579]`}>Tu posición</Text>
            </View>
            <View style={tw`flex-row items-center gap-1`}>
              <View style={tw`w-3 h-1 rounded-full bg-[#1FC8B2]`} />
              <Text style={tw`text-[10px] font-semibold text-[#566579]`}>Paso activo</Text>
            </View>
            <View style={tw`flex-row items-center gap-1`}>
              <View style={tw`w-3 h-1 rounded-full bg-[#10B981]`} />
              <Text style={tw`text-[10px] font-semibold text-[#566579]`}>Recorrido</Text>
            </View>
            <View style={tw`flex-row items-center gap-1`}>
              <View style={tw`w-2.5 h-2.5 rounded-full bg-[#FF6B57]`} />
              <Text style={tw`text-[10px] font-semibold text-[#566579]`}>Destino</Text>
            </View>
          </View>
        </Card>

        {/* Estados explícitos: Sin ruta / Ya estás aquí / Llegada confirmada / Maniobra activa */}
        {!route ? (
          <Card variant="white" className="gap-3 shadow-sm border border-[#F5B8B0]">
            <Text style={tw`text-[16px] font-bold text-[#C2321E]`}>
              Ruta no disponible temporalmente
            </Text>
            <Text style={tw`text-[13px] text-[#566579] leading-5`}>
              No existe un camino habilitado desde el punto de origen seleccionado con las restricciones actuales (accesibilidad o bloqueos activos).
            </Text>
            <Button
              title="Volver al croquis"
              variant="dk"
              onPress={() => router.replace('/croquis')}
            />
          </Card>
        ) : route.distancia_total_m === 0 || arrived ? (
          <Card variant="tealSoft" className="gap-3 shadow-sm">
            <View style={tw`flex-row items-center gap-3`}>
              <View style={tw`w-12 h-12 rounded-full bg-[#0E1B2C] items-center justify-center`}>
                <CheckIcon size={24} color="#1FC8B2" />
              </View>
              <View style={tw`flex-1`}>
                <Text style={tw`text-[17px] font-bold text-[#0E1B2C]`}>
                  {route.distancia_total_m === 0
                    ? '¡Ya te encuentras aquí!'
                    : '¡Llegaste a tu destino!'}
                </Text>
                <Text style={tw`text-[13px] text-[#0B6E62]`}>
                  {destination.nombre} ({destination.codigo}) · {pabellonNombre}
                </Text>
              </View>
            </View>
            <View style={tw`flex-row gap-2`}>
              <View style={tw`flex-1`}>
                <Button title="Ir al inicio" variant="dk" onPress={() => router.replace('/(tabs)')} />
              </View>
              <View style={tw`flex-1`}>
                <Button title="Ver croquis" variant="sf" onPress={() => router.replace('/croquis')} />
              </View>
            </View>
          </Card>
        ) : (
          activeStep && (
            <Card variant="dark" className="shadow-md">
              <View style={tw`flex-row items-center gap-3.5`}>
                <View
                  style={tw`w-14 h-14 rounded-full bg-[#1FC8B2] items-center justify-center`}
                >
                  {activeStep.tipo === 'escalera' || activeStep.tipo === 'ascensor' ? (
                    <ArrowUpIcon size={28} color="#0E1B2C" />
                  ) : (
                    <TurnRightIcon size={28} color="#0E1B2C" />
                  )}
                </View>
                <View style={tw`flex-1`}>
                  <Text style={tw`text-[18px] font-bold text-white leading-6`}>
                    {activeStep.instruccion}
                  </Text>
                  <Text style={tw`text-[13px] text-[#D5DEE8] mt-1`}>
                    Tramo: {activeStep.distancia_m} m (~{activeStep.tiempo_s} s)
                    {activeStep.punto_referencia ? ` · ${activeStep.punto_referencia}` : ''}
                  </Text>
                </View>
              </View>
            </Card>
          )
        )}

        {/* Lista de Pasos: "Tu ruta" */}
        <Text style={tw`text-[13px] font-semibold text-[#566579] mt-1`}>
          Tu ruta ({steps.length} tramos calculados)
        </Text>
        <Card variant="white" className="gap-3.5 shadow-sm">
          {steps.map((step, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;

            return (
              <TouchableOpacity
                key={step.paso_numero}
                activeOpacity={0.8}
                onPress={() => {
                  setPreviewFloor(null);
                  setArrived(false);
                  setCurrentStepIndex(idx);
                }}
                style={tw`flex-row items-center gap-3`}
              >
                {/* Indicador circular de estado */}
                {isCompleted ? (
                  <View
                    style={tw`w-8 h-8 rounded-full bg-[#1FC8B2] items-center justify-center`}
                  >
                    <CheckIcon size={16} color="#0E1B2C" />
                  </View>
                ) : isCurrent ? (
                  <View
                    style={tw`w-8 h-8 rounded-full bg-[#0E1B2C] items-center justify-center`}
                  >
                    <Text style={tw`text-white font-bold text-[13px]`}>
                      {step.paso_numero}
                    </Text>
                  </View>
                ) : (
                  <View
                    style={tw`w-8 h-8 rounded-full bg-[#E6ECF2] items-center justify-center`}
                  >
                    <Text style={tw`text-[#566579] font-medium text-[13px]`}>
                      {step.paso_numero}
                    </Text>
                  </View>
                )}

                <View style={tw`flex-1`}>
                  <Text
                    style={[
                      tw`text-[14px]`,
                      isCurrent
                        ? tw`font-bold text-[#0E1B2C]`
                        : tw`font-normal text-[#566579]`,
                    ]}
                  >
                    {step.instruccion}
                  </Text>
                  <Text style={tw`text-[11px] text-[#8C9AA8]`}>
                    {step.distancia_m} m
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </Card>

        {/* Botones Anterior / Siguiente (solo cuando hay tramos activos) */}
        {steps.length > 0 && !arrived && (
          <View style={tw`flex-row gap-3 mt-1`}>
            <View style={tw`flex-1`}>
              <Button
                title="Anterior"
                variant="sf"
                disabled={currentStepIndex === 0}
                onPress={handlePrev}
              />
            </View>
            <View style={tw`flex-1`}>
              <Button
                title={
                  currentStepIndex === totalSteps - 1 ? 'Finalizar' : 'Siguiente'
                }
                variant="tq"
                onPress={handleNext}
              />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Barra de navegación inferior */}
      <BottomNavBar activeTab="mapa" />
    </View>
  );
}
