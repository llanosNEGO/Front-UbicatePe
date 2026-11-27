import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../../theme/tailwind';
import { Chip } from '../../components/ui/Chip';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { BottomNavBar } from '../../components/ui/BottomNavBar';
import { useApp } from '../../context/AppContext';
import { normalizeText } from '../../core/nlp/entityResolver';
import {
  ArrowLeftIcon,
  SearchIcon,
  MapPinIcon,
} from '../../components/ui/Icons';

export default function HistorialConsultasScreen() {
  const router = useRouter();
  const { history, clearHistory, currentUser } = useApp();
  const userInitial = (currentUser?.nombre?.trim().charAt(0) || 'I').toUpperCase();
  const [filter, setFilter] = useState<'todos' | 'resueltas'>('todos');
  const [search, setSearch] = useState('');

  // 1. Prevention: Dynamically filter history entries
  const filteredHistory = useMemo(() => {
    const norm = normalizeText(search);
    return history.filter((item) => {
      const matchText =
        !norm ||
        normalizeText(item.texto).includes(norm) ||
        (item.destino && normalizeText(item.destino.nombre).includes(norm));

      if (!matchText) return false;
      if (filter === 'resueltas') {
        return item.estado === 'resuelta';
      }
      return true;
    });
  }, [history, search, filter]);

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
        {/* Buscador */}
        <Input
          icon={<SearchIcon size={20} color="#566579" />}
          placeholder="Buscar consulta en el historial..."
          value={search}
          onChangeText={setSearch}
        />

        {/* Filtros */}
        <View style={tw`flex-row items-center justify-between`}>
          <View style={tw`flex-row gap-2`}>
            <Chip
              selected={filter === 'todos'}
              label={`Todos (${history.length})`}
              onPress={() => setFilter('todos')}
            />
            <Chip
              selected={filter === 'resueltas'}
              label="Resueltas"
              onPress={() => setFilter('resueltas')}
            />
          </View>
          {history.length > 0 && (
            <TouchableOpacity onPress={clearHistory} activeOpacity={0.7}>
              <Text style={tw`text-[12px] text-[#C2321E] font-medium`}>Limpiar</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Lista de Registros de Historial */}
        {filteredHistory.length === 0 ? (
          <View style={tw`items-center justify-center py-16 px-6`}>
            <Text style={tw`text-[48px] mb-3`}>🕒</Text>
            <Text style={tw`text-[18px] font-bold text-[#0E1B2C] mb-1.5`}>
              Sin consultas registradas
            </Text>
            <Text style={tw`text-[14px] text-[#566579] text-center leading-5`}>
              Tus búsquedas y consultas al asistente conversacional se registrarán aquí
              para que puedas repetir cualquier ruta en un solo toque.
            </Text>
          </View>
        ) : (
          filteredHistory.map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              // 2. Prevention: Link to exact destination
              onPress={() => {
                if (item.destino?.id) {
                  router.push({
                    pathname: '/resultado',
                    params: { destinoId: item.destino.id },
                  });
                }
              }}
            >
              <Card variant="white" className="gap-3 shadow-sm">
                <View style={tw`flex-row items-center gap-3`}>
                  <View
                    style={tw`w-10 h-10 rounded-full bg-[#D5F5F0] items-center justify-center`}
                  >
                    <MapPinIcon size={20} color="#0B6E62" />
                  </View>
                  <View style={tw`flex-1`}>
                    <Text style={tw`text-[15px] font-bold text-[#0E1B2C]`}>
                      {item.destino?.nombre || item.texto}
                    </Text>
                    <Text style={tw`text-[12px] text-[#566579]`}>
                      Consulta: "{item.texto}"
                    </Text>
                  </View>
                  <Text style={tw`text-[11px] text-[#8C9AA8]`}>
                    {new Date(item.fecha).toLocaleDateString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>

                <View style={tw`flex-row items-center justify-between pt-1`}>
                  <Chip
                    variant="tn"
                    label={item.estado === 'resuelta' ? 'Completada' : 'Pendiente'}
                  />
                  <Text style={tw`text-[12px] text-[#1FC8B2] font-semibold`}>
                    Repetir ruta →
                  </Text>
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Barra de navegación inferior */}
      <BottomNavBar activeTab="historial" />
    </View>
  );
}
