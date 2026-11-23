import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import tw from '../theme/tailwind';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { BottomNavBar } from '../components/ui/BottomNavBar';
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
  const { preferences } = useApp();
  const params = useLocalSearchParams<{ destinoId?: string; origenNodeId?: string }>();

  // 2. Prevention: Recover destination and compute real route from NavigationEngine
  const { destination, route, steps } = useMemo(() => {
    const destId = params.destinoId || 'u-a204';
    const dest = globalNavigationEngine.getLocationById(destId) || globalNavigationEngine.getLocationById('u-a204')!;
    const originNode = params.origenNodeId || 'N-ENTRADA';
    const calculatedRoute = globalNavigationEngine.calculateRouteByNodes(originNode, dest.nodo_acceso_id, {
      wheelchair: preferences?.accesible ?? false,
    });
    const calculatedSteps = calculatedRoute?.pasos || [];

    return {
      destination: dest,
      route: calculatedRoute,
      steps: calculatedSteps,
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
          <Text style={tw`text-[#1FC8B2] font-semibold text-[17px]`}>M</Text>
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
              <Text style={tw`text-[12px] text-[#566579]`}>
                Pabellón A · Nivel {activeStep?.nivel_destino_numero || 1}
              </Text>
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
