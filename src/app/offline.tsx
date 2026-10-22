import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../theme/tailwind';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { BottomNavBar } from '../components/ui/BottomNavBar';
import {
  ArrowLeftIcon,
  SearchIcon,
  SignalIcon,
} from '../components/ui/Icons';

export default function ModoOfflineScreen() {
  const router = useRouter();
  const [autoUpdate, setAutoUpdate] = useState(true);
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
          Modo offline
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
        {/* Chip de estado de red local */}
        <Chip
          variant="tn"
          icon={<SignalIcon size={16} color="#0B6E62" />}
          label="Sin red celular · Navegación local activa"
        />

        {/* Tarjeta Hero Informativa Oscura */}
        <Card variant="dark" className="gap-2 shadow-sm">
          <Text style={tw`text-[20px] font-bold text-white`}>
            Muévete libre por el campus
          </Text>
          <Text style={tw`text-[14px] leading-5 text-[#D5DEE8]`}>
            Los croquis, números de salón y balizas BLE están guardados en tu
            teléfono, sin consumir datos.
          </Text>
        </Card>

        {/* Buscador Offline */}
        <Input
          icon={<SearchIcon size={20} color="#566579" />}
          placeholder="Buscar aula, pabellón o laboratorio"
          value={search}
          onChangeText={setSearch}
        />

        {/* Última Ubicación Guardada */}
        <Card variant="white" className="shadow-sm">
          <Text style={tw`text-[12px] text-[#566579] mb-1`}>
            Última ubicación guardada
          </Text>
          <View style={tw`flex-row items-center justify-between`}>
            <Text style={tw`text-[15px] font-semibold text-[#0E1B2C]`}>
              Pabellón A · Piso 2
            </Text>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/croquis')}
              style={tw`bg-[#1FC8B2] px-4 py-2 rounded-full`}
            >
              <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
                Abrir
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Pabellones Guardados */}
        <View style={tw`flex-row items-center justify-between mt-1`}>
          <Text style={tw`text-[13px] font-semibold text-[#566579]`}>
            Pabellones guardados
          </Text>
          <Text style={tw`text-[12px] text-[#566579]`}>45.5 MB en uso</Text>
        </View>

        <Card variant="white" className="gap-3.5 shadow-sm">
          {/* Pabellón A */}
          <View style={tw`flex-row items-center justify-between`}>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
                Pabellón A · Aulas y labs
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Pisos 1, 2 y 3 · 14.2 MB
              </Text>
            </View>
            <Chip variant="tn" label="Completo" />
          </View>

          {/* Pabellón B */}
          <View style={tw`flex-row items-center justify-between`}>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
                Pabellón B · Biblioteca
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Pisos subsuelo a 4 · 22.8 MB
              </Text>
            </View>
            <Chip variant="tn" label="Completo" />
          </View>

          {/* Auditorio */}
          <View style={tw`flex-row items-center justify-between`}>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
                Auditorio y zonas deportivas
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Planta baja · 8.5 MB
              </Text>
            </View>
            <Chip variant="tn" label="Completo" />
          </View>

          {/* Pabellón C */}
          <View style={tw`flex-row items-center justify-between`}>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
                Pabellón C · Ciencias
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Pendiente de descarga · 18 MB
              </Text>
            </View>
            <Chip label="En cola" />
          </View>
        </Card>

        {/* Sensores Indoor */}
        <Text style={tw`text-[13px] font-semibold text-[#566579] mt-1`}>
          Sensores indoor activos
        </Text>
        <Card variant="white" className="gap-3 shadow-sm">
          <View style={tw`flex-row items-center justify-between`}>
            <Text style={tw`text-[14px] font-medium text-[#0E1B2C]`}>
              Balizas Bluetooth BLE
            </Text>
            <Chip variant="tn" label="Activo" />
          </View>
          <View style={tw`flex-row items-center justify-between`}>
            <Text style={tw`text-[14px] font-medium text-[#0E1B2C]`}>
              Brújula y giroscopio
            </Text>
            <Chip variant="tn" label="Calibrado" />
          </View>
          <View style={tw`flex-row items-center justify-between`}>
            <Text style={tw`text-[14px] font-medium text-[#0E1B2C]`}>
              Lector QR de puertas
            </Text>
            <Chip label="Listo" />
          </View>
        </Card>

        {/* Switch Auto-actualizar con Wi-Fi */}
        <Card
          variant="white"
          className="flex-row items-center justify-between shadow-sm"
        >
          <View style={tw`flex-1 pr-3`}>
            <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
              Auto-actualizar mapas con Wi-Fi
            </Text>
            <Text style={tw`text-[12px] text-[#566579] mt-0.5`}>
              Sincroniza reformas y cierres temporales
            </Text>
          </View>
          <Switch
            value={autoUpdate}
            onValueChange={setAutoUpdate}
            trackColor={{ false: '#E6ECF2', true: '#1FC8B2' }}
            thumbColor="#FFFFFF"
          />
        </Card>

        {/* Botón continuar */}
        <Button
          title="Continuar al croquis local"
          variant="dk"
          onPress={() => router.push('/croquis')}
        />
      </ScrollView>

      {/* Barra de navegación inferior */}
      <BottomNavBar activeTab="perfil" />
    </View>
  );
}
