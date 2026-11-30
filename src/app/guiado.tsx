import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import tw from '../theme/tailwind';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { BottomNavBar } from '../components/ui/BottomNavBar';
import { GeoJsonIndoorMap } from '../components/map/GeoJsonIndoorMap';
import { InteractiveFloorMap } from '../components/map/InteractiveFloorMap';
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
  const params = useLocalSearchParams<{ destinoId?: string; origenNodeId?: string }>();

  // 2. Prevention: Recover destination and compute real route from NavigationEngine
  const { destination, route, steps, isEdificioB, pabellonNombre, floorNumber, buildingCode, pabellonColor } = useMemo(() => {
    const destId = params.destinoId || 'u-a204';
    const dest = globalNavigationEngine.getLocationById(destId) || globalNavigationEngine.getLocations()[0];

    const data = globalNavigationEngine.getData();
    const nivel = data.niveles.find((l) => l.id === dest.nivel_id);
    const pabellon = data.pabellones.find((p) => p.id === nivel?.pabellon_id);
    const building = pabellon?.codigo || 'B';
    const floorNum = (nivel?.numero ?? 2) as 1 | 2 | 3;
    const nombrePab = pabellon ? pabellon.nombre : 'Campus Central';

    // Determinar si cuenta con capa arquitectónica GeoJSON dedicada
    const hasGeoJson = building === 'B' || building === 'C';

    // Resolver dinámicamente el nodo de entrada más cercano al pabellón o general
    const campusNodes = data.nodos;
    const entranceNode =
      campusNodes.find((n) => n.tipo === 'entrada' && (nivel ? n.nivel_id === nivel.id : false)) ||
      campusNodes.find((n) => n.tipo === 'entrada' && (pabellon ? n.nivel_id.startsWith(pabellon.id) : false)) ||
      campusNodes.find((n) => n.tipo === 'entrada');
    const originNode = params.origenNodeId || entranceNode?.id || 'N-B-ENTRADA';

    const calculatedRoute = globalNavigationEngine.calculateRouteByNodes(originNode, dest.nodo_acceso_id, {
      wheelchair: preferences?.accesible ?? false,
    });
    const calculatedSteps = calculatedRoute?.pasos || [];

    const pabellonColor = {
      fondo: pabellon?.color_fondo || '#EDF2F7',
      borde: pabellon?.color_borde || '#CBD5E1',
      texto: pabellon?.color_texto || '#0E1B2C',
      acento: pabellon?.color_borde || '#1FC8B2',
    };

    return {
      destination: dest,
      route: calculatedRoute,
      steps: calculatedSteps,
      isEdificioB: hasGeoJson,
      pabellonNombre: nombrePab,
      floorNumber: floorNum,
      buildingCode: building,
      pabellonColor,
    };
  }, [params.destinoId, params.origenNodeId, preferences.accesible]);

  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const activeStep = steps[currentStepIndex];
  const totalSteps = steps.length || 1;
  const progressPercent = Math.round(((currentStepIndex + 1) / totalSteps) * 100);

  const handleNext = () => {
    if (currentStepIndex < totalSteps - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      router.push('/croquis');
    }
  };

  const handlePrev = () => {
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
                  <View style={[tw`w-2 h-2 rounded-full`, { backgroundColor: pabellonColor.texto }]} />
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
              label={`${route?.distancia_total_m ?? 35} m`}
            />
          </View>

          {/* Barra de progreso redondeada */}
          <View style={tw`h-2.5 rounded-full bg-[#E6ECF2] w-full overflow-hidden`}>
            <View
              style={[
                tw`h-2.5 rounded-full bg-[#1FC8B2]`,
                { width: `${progressPercent}%` },
              ]}
            />
          </View>

          <Text style={tw`text-[12px] text-[#566579]`}>
            Paso {currentStepIndex + 1} de {totalSteps}
          </Text>
        </Card>

        {/* Mapa Recortado y Enfocado en la Ubicación Solicitada */}
        <Card variant="white" className="p-2.5 items-center shadow-sm">
          <View style={tw`flex-row items-center justify-between w-full px-1.5 mb-2`}>
            <View style={tw`flex-row items-center gap-1.5`}>
              <View style={[tw`w-2 h-2 rounded-full`, { backgroundColor: pabellonColor.texto }]} />
              <Text style={tw`text-[11px] font-bold text-[#0E1B2C]`}>
                Mapa recortado a la ubicación ({destination.codigo})
              </Text>
            </View>
            <Chip variant="tn" label={`Nivel ${floorNumber}`} />
          </View>
          <View style={[tw`w-full overflow-hidden rounded-xl border border-[#E6ECF2] bg-[#F8FAFC]`, { height: 175 }]}>
            {isEdificioB ? (
              <GeoJsonIndoorMap
                floorNumber={floorNumber}
                selectedRoomId={destination.codigo}
                enableZoomControls={false}
              />
            ) : (
              <InteractiveFloorMap
                building={buildingCode as any}
                floorNumber={floorNumber}
                selectedRoomId={destination.codigo}
                enableZoomControls={false}
              />
            )}
          </View>
        </Card>

        {/* Tarjeta de Maniobra Principal (Dark Card) */}
        {activeStep && (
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
                onPress={() => setCurrentStepIndex(idx)}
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

        {/* Botones Anterior / Siguiente */}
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
      </ScrollView>

      {/* Barra de navegación inferior */}
      <BottomNavBar activeTab="mapa" />
    </View>
  );
}
