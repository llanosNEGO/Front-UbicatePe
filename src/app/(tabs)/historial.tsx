import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../../theme/tailwind';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { BottomNavBar } from '../../components/ui/BottomNavBar';
import {
  ArrowLeftIcon,
  SearchIcon,
  MapPinIcon,
} from '../../components/ui/Icons';

export default function HistorialConsultasScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<'todos' | 'hoy' | 'semana'>('todos');
  const [search, setSearch] = useState('');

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
          Historial de consultas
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
        {/* Buscador */}
        <Input
          icon={<SearchIcon size={20} color="#566579" />}
          placeholder="Buscar aula, pabellón o laboratorio"
          value={search}
          onChangeText={setSearch}
        />

        {/* Filtros temporales */}
        <View style={tw`flex-row gap-2`}>
          <Chip
            selected={filter === 'todos'}
            label="Todos (8)"
            onPress={() => setFilter('todos')}
          />
          <Chip
            selected={filter === 'hoy'}
            label="Hoy (2)"
            onPress={() => setFilter('hoy')}
          />
          <Chip
            selected={filter === 'semana'}
            label="Esta semana"
            onPress={() => setFilter('semana')}
          />
        </View>

        {/* Sección Hoy */}
        <Text style={tw`text-[13px] font-semibold text-[#566579] mt-1`}>
          Hoy
        </Text>

        {/* Tarjeta 1 Hoy */}
        <Card variant="white" className="gap-3 shadow-sm">
          <View style={tw`flex-row items-center gap-3`}>
            <View
              style={tw`w-10 h-10 rounded-full bg-[#D5F5F0] items-center justify-center`}
            >
              <MapPinIcon size={20} color="#0B6E62" />
            </View>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[14px] font-bold text-[#0E1B2C]`}>
                Laboratorio de Redes y Telecom.
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Hall Central → Aula A-204
              </Text>
            </View>
            <Text style={tw`text-[12px] text-[#566579]`}>10:32</Text>
          </View>

          <View style={tw`flex-row items-center gap-2`}>
            <Chip variant="tn" label="Completado" />
            <Text style={tw`text-[12px] text-[#566579]`}>
              160 m · 2 min a pie
            </Text>
          </View>

          <View style={tw`flex-row gap-2 mt-1`}>
            <View style={tw`flex-1`}>
              <Button
                title="Ver croquis"
                variant="sf"
                onPress={() => router.push('/croquis')}
              />
            </View>
            <View style={tw`flex-1`}>
              <Button
                title="Repetir ruta"
                variant="dk"
                onPress={() => router.push('/guiado')}
              />
            </View>
          </View>
        </Card>

        {/* Tarjeta 2 Hoy: Consulta Rápida con IA */}
        <Card variant="white" className="gap-2 shadow-sm">
          <Text style={tw`text-[12px] text-[#566579]`}>
            Consulta rápida con IA
          </Text>
          <Text style={tw`text-[14px] font-bold text-[#0E1B2C]`}>
            ¿Dónde están los baños accesibles en el Pabellón B?
          </Text>
          <Text style={tw`text-[13px] text-[#566579] leading-5`}>
            Planta baja, corredor oeste, a 15 metros del ascensor principal.
          </Text>
          <Button
            title="Calcular ruta"
            variant="tq"
            onPress={() => router.push('/guiado')}
            className="mt-1"
          />
        </Card>

        {/* Sección Ayer */}
        <Text style={tw`text-[13px] font-semibold text-[#566579] mt-2`}>
          Ayer
        </Text>

        {/* Tarjeta 3 Ayer */}
        <Card variant="white" className="gap-3 shadow-sm">
          <View style={tw`flex-row items-center gap-3`}>
            <View
              style={tw`w-10 h-10 rounded-full bg-[#D5F5F0] items-center justify-center`}
            >
              <MapPinIcon size={20} color="#0B6E62" />
            </View>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[14px] font-bold text-[#0E1B2C]`}>
                Biblioteca Central · Sala Silencio
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Sector 9-12 · piso 3
              </Text>
            </View>
            <Text style={tw`text-[12px] text-[#566579]`}>14:05</Text>
          </View>

          <View style={tw`flex-row items-center gap-2`}>
            <Chip variant="tn" label="Modo ahorro" />
            <Text style={tw`text-[12px] text-[#566579]`}>250 m · 3 min</Text>
          </View>

          <View style={tw`flex-row gap-2 mt-1`}>
            <View style={tw`flex-1`}>
              <Button
                title="Ver croquis"
                variant="sf"
                onPress={() => router.push('/croquis')}
              />
            </View>
            <View style={tw`flex-1`}>
              <Button
                title="Repetir ruta"
                variant="dk"
                onPress={() => router.push('/guiado')}
              />
            </View>
          </View>
        </Card>

        {/* Tarjeta 4 Ayer: Auditorio Mayor */}
        <Card
          variant="white"
          className="flex-row items-center justify-between shadow-sm"
        >
          <View style={tw`flex-1`}>
            <Text style={tw`text-[14px] font-bold text-[#0E1B2C]`}>
              Auditorio Mayor
            </Text>
            <Text style={tw`text-[12px] text-[#566579] mt-0.5`}>
              210 m · Completado
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/guiado')}
            style={tw`bg-[#E6ECF2] px-4 py-2 rounded-full min-h-[44px] items-center justify-center`}
          >
            <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
              Repetir
            </Text>
          </TouchableOpacity>
        </Card>

        {/* Banner de Privacidad */}
        <Card variant="tealSoft" className="gap-1 mt-1 shadow-sm">
          <Text style={tw`text-[14px] font-bold text-[#0B6E62]`}>
            Privacidad en campus
          </Text>
          <Text style={tw`text-[13px] text-[#0B6E62] leading-5`}>
            Tus desplazamientos se procesan solo en tu dispositivo. No se
            transmiten datos de ubicación a servidores externos.
          </Text>
        </Card>
      </ScrollView>

      {/* Barra de navegación inferior */}
      <BottomNavBar activeTab="historial" />
    </View>
  );
}
