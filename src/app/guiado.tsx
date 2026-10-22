import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../theme/tailwind';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { BottomNavBar } from '../components/ui/BottomNavBar';
import {
  ArrowLeftIcon,
  CheckIcon,
  TurnRightIcon,
  ArrowUpIcon,
} from '../components/ui/Icons';

interface Step {
  id: number;
  instruction: string;
  detail: string;
  distance: string;
  isTurn?: boolean;
}

const STEPS: Step[] = [
  {
    id: 1,
    instruction: 'Sal del Hall Central por la puerta este',
    detail: 'Hacia el patio interior',
    distance: '20 m',
  },
  {
    id: 2,
    instruction: 'Gira a la derecha',
    detail: 'Por el pasillo central, 15 m',
    distance: '15 m',
    isTurn: true,
  },
  {
    id: 3,
    instruction: 'Sube por la escalera principal al piso 2',
    detail: 'Usa las escaleras al final del corredor',
    distance: '10 m',
  },
  {
    id: 4,
    instruction: 'Sigue el pasillo norte 20 m',
    detail: 'Pasa las aulas A-201 y A-202',
    distance: '20 m',
  },
  {
    id: 5,
    instruction: 'El A-204 está a tu izquierda',
    detail: 'Llegada: Laboratorio de Redes',
    distance: '5 m',
  },
];

export default function IndicacionesGuiadoScreen() {
  const router = useRouter();
  const [currentStepIndex, setCurrentStepIndex] = useState(1); // 0-indexed, so 1 = Step 2

  const activeStep = STEPS[currentStepIndex];
  const progressPercent = Math.round(((currentStepIndex + 1) / STEPS.length) * 100);

  const handleNext = () => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      alert('¡Has llegado a tu destino!');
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
                Laboratorio de Redes
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Pabellón A · Piso 2
              </Text>
            </View>
            <Chip variant="tn" label="45 m" />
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
            Paso {currentStepIndex + 1} de {STEPS.length}
          </Text>
        </Card>

        {/* Tarjeta de Maniobra Principal (Dark Card) */}
        <Card variant="dark" className="shadow-md">
          <View style={tw`flex-row items-center gap-3.5`}>
            <View
              style={tw`w-14 h-14 rounded-full bg-[#1FC8B2] items-center justify-center`}
            >
              {activeStep.isTurn ? (
                <TurnRightIcon size={28} color="#0E1B2C" />
              ) : (
                <ArrowUpIcon size={28} color="#0E1B2C" />
              )}
            </View>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[20px] font-bold text-white leading-6`}>
                {activeStep.instruction}
              </Text>
              <Text style={tw`text-[14px] text-[#D5DEE8] mt-1`}>
                {activeStep.detail}
              </Text>
            </View>
          </View>
        </Card>

        {/* Lista de Pasos: "Tu ruta" */}
        <Text style={tw`text-[13px] font-semibold text-[#566579] mt-1`}>
          Tu ruta
        </Text>
        <Card variant="white" className="gap-3.5 shadow-sm">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;

            return (
              <TouchableOpacity
                key={step.id}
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
                      {step.id}
                    </Text>
                  </View>
                ) : (
                  <View
                    style={tw`w-8 h-8 rounded-full bg-[#E6ECF2] items-center justify-center`}
                  >
                    <Text style={tw`text-[#566579] font-medium text-[13px]`}>
                      {step.id}
                    </Text>
                  </View>
                )}

                <Text
                  style={[
                    tw`flex-1 text-[14px]`,
                    isCurrent
                      ? tw`font-bold text-[#0E1B2C]`
                      : tw`font-normal text-[#566579]`,
                  ]}
                >
                  {step.instruction}
                </Text>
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
                currentStepIndex === STEPS.length - 1 ? 'Finalizar' : 'Siguiente'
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
