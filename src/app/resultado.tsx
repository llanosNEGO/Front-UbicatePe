import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../theme/tailwind';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { BottomNavBar } from '../components/ui/BottomNavBar';
import {
  ArrowLeftIcon,
  MapPinIcon,
  NavigationIcon,
} from '../components/ui/Icons';

export default function ResultadoUbicacionScreen() {
  const router = useRouter();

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
          Resultado de ubicación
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
        {/* Contexto de la consulta */}
        <View
          style={tw`self-end bg-[#0E1B2C] rounded-[22px] rounded-br-[6px] px-4 py-3 max-w-[85%]`}
        >
          <Text style={tw`text-white text-[14px]`}>
            ¿Cómo llego al Laboratorio de Redes?
          </Text>
        </View>

        <View
          style={tw`self-start bg-white rounded-[22px] rounded-bl-[6px] px-4 py-3 max-w-[85%] shadow-sm`}
        >
          <Text style={tw`text-[14px] text-[#0E1B2C]`}>
            Encontré la ubicación exacta en el sistema de pabellones.
          </Text>
        </View>

        {/* Tarjeta Detallada de la Ubicación */}
        <Card variant="white" className="gap-3 mt-1 shadow-sm">
          <View style={tw`flex-row items-center gap-3`}>
            <View
              style={tw`w-10 h-10 rounded-full bg-[#FFE3DE] items-center justify-center`}
            >
              <MapPinIcon size={20} color="#C2321E" />
            </View>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[15px] font-bold text-[#0E1B2C]`}>
                Laboratorio de Redes y Telecom.
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Código: LAB TEL 204
              </Text>
            </View>
          </View>

          {/* Chips de ubicación */}
          <View style={tw`flex-row gap-2`}>
            <Chip variant="tn" label="Pabellón A" />
            <Chip label="Piso 2" />
            <Chip label="Aula A-204" />
          </View>

          <Text style={tw`text-[13px] text-[#566579]`}>
            Capacidad: 35 puestos · Aire acondicionado
          </Text>

          {/* Métricas rápidas */}
          <View style={tw`flex-row gap-2`}>
            <View style={tw`flex-1`}>
              <Chip label="45 m" className="w-full" textStyle={tw`w-full text-center`} />
            </View>
            <View style={tw`flex-1`}>
              <Chip label="~1 min" className="w-full" textStyle={tw`w-full text-center`} />
            </View>
            <View style={tw`flex-1`}>
              <Chip variant="tn" label="Plano" className="w-full" textStyle={tw`w-full text-center`} />
            </View>
          </View>

          {/* Acciones principales */}
          <Button
            title="Iniciar navegación"
            variant="tq"
            icon={<NavigationIcon size={18} color="#0E1B2C" />}
            onPress={() => router.push('/guiado')}
            className="mt-1"
          />

          <View style={tw`flex-row gap-2`}>
            <View style={tw`flex-1`}>
              <Button
                title="Ver croquis"
                variant="sf"
                onPress={() => router.push('/croquis')}
              />
            </View>
            <View style={tw`flex-1`}>
              <Button
                title="Horarios"
                variant="sf"
                onPress={() => alert('Horarios: Lun-Vie 07:00 a 22:00')}
              />
            </View>
          </View>
        </Card>

        {/* Lugares similares */}
        <Text style={tw`text-[13px] font-semibold text-[#566579] mt-2`}>
          Lugares similares en el Pabellón A
        </Text>
        <View style={tw`flex-row gap-3`}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/croquis')}
            style={tw`flex-1 bg-white rounded-[22px] p-3.5 shadow-sm`}
          >
            <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
              Lab. Sistemas
            </Text>
            <Text style={tw`text-[12px] text-[#566579] mt-1`}>
              Frente al A-204
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/croquis')}
            style={tw`flex-1 bg-white rounded-[22px] p-3.5 shadow-sm`}
          >
            <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
              Sala Docentes
            </Text>
            <Text style={tw`text-[12px] text-[#566579] mt-1`}>
              Junto a escalera norte
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Barra de navegación inferior */}
      <BottomNavBar activeTab="mapa" />
    </View>
  );
}
