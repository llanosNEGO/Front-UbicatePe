import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../../theme/tailwind';
import { useApp } from '../../context/AppContext';
import { UbicacionCardView } from '../../components/chat/UbicacionCardView';
import { BottomNavBar } from '../../components/ui/BottomNavBar';
import { ArrowLeftIcon } from '../../components/ui/Icons';
import { globalNavigationEngine } from '../../core/navigation/NavigationEngine';

export default function FavoritosScreen() {
  const router = useRouter();
  const { favorites, toggleFavorite, isFavorite, currentUser, selectedOrigin } = useApp();
  const userInitial = (currentUser?.nombre?.trim().charAt(0) || 'I').toUpperCase();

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
          Lugares guardados
        </Text>
        <View
          style={tw`w-11 h-11 rounded-full bg-[#0E1B2C] items-center justify-center`}
        >
          <Text style={tw`text-[#1FC8B2] font-semibold text-[17px]`}>
            {userInitial}
          </Text>
        </View>
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={tw`pb-4 gap-3`}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={tw`items-center justify-center py-16 px-6`}>
            <Text style={tw`text-[48px] mb-3`}>⭐</Text>
            <Text style={tw`text-[18px] font-bold text-[#0E1B2C] mb-1.5`}>
              Aún no tienes favoritos
            </Text>
            <Text style={tw`text-[14px] text-[#566579] text-center leading-5`}>
              Guarda tus aulas, laboratorios u oficinas más frecuentadas tocando la
              estrella para acceder rápidamente.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <UbicacionCardView
            item={item}
            isFavorite={isFavorite(item.id)}
            onToggleFavorite={toggleFavorite}
            actionLabel="Trazar ruta"
            onSelect={() => {
              const loc = globalNavigationEngine.getLocationById(item.id);
              const data = globalNavigationEngine.getData();
              const nivel = loc ? data.niveles.find((l) => l.id === loc.nivel_id) : undefined;
              const pabellon = nivel ? data.pabellones.find((p) => p.id === nivel.pabellon_id) : undefined;
              const entranceNode =
                data.nodos.find((n) => n.tipo === 'entrada' && (nivel ? n.nivel_id === nivel.id : false)) ||
                data.nodos.find((n) => n.tipo === 'entrada' && (pabellon ? n.nivel_id.startsWith(pabellon.id) : false)) ||
                data.nodos.find((n) => n.tipo === 'entrada');

              router.push({
                pathname: '/guiado',
                params: {
                  destinoId: item.id,
                  origenNodeId: selectedOrigin?.nodeId || entranceNode?.id || 'N-ENTRADA',
                },
              });
            }}
          />
        )}
      />

      <BottomNavBar activeTab="guardados" />
    </View>
  );
}
