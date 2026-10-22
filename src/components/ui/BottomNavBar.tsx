import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../../theme/tailwind';
import {
  HomeIcon,
  MapIcon,
  HistoryIcon,
  BookmarkIcon,
  UserIcon,
} from './Icons';

export type TabKey = 'inicio' | 'mapa' | 'historial' | 'guardados' | 'perfil';

interface BottomNavBarProps {
  activeTab: TabKey;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab }) => {
  const router = useRouter();

  const handleTabPress = (key: TabKey) => {
    switch (key) {
      case 'inicio':
        router.push('/(tabs)');
        break;
      case 'mapa':
        router.push('/croquis');
        break;
      case 'historial':
        router.push('/(tabs)/historial');
        break;
      case 'guardados':
        router.push('/(tabs)/favoritos');
        break;
      case 'perfil':
        router.push('/offline');
        break;
    }
  };

  const tabs: Array<{ key: TabKey; label: string; icon: (color: string) => React.ReactNode }> = [
    {
      key: 'inicio',
      label: 'Inicio',
      icon: (color) => <HomeIcon size={20} color={color} />,
    },
    {
      key: 'mapa',
      label: 'Mapa',
      icon: (color) => <MapIcon size={20} color={color} />,
    },
    {
      key: 'historial',
      label: 'Historial',
      icon: (color) => <HistoryIcon size={20} color={color} />,
    },
    {
      key: 'guardados',
      label: 'Guardados',
      icon: (color) => <BookmarkIcon size={20} color={color} />,
    },
    {
      key: 'perfil',
      label: 'Perfil',
      icon: (color) => <UserIcon size={20} color={color} />,
    },
  ];

  return (
    <View style={tw`w-full pb-2 pt-1`}>
      <View
        style={tw`bg-[#0E1B2C] rounded-full p-2 flex-row justify-around items-center shadow-lg`}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.85}
              onPress={() => handleTabPress(tab.key)}
              style={
                isActive
                  ? tw`bg-[#1FC8B2] px-4 py-2 rounded-full flex-row items-center gap-1.5`
                  : tw`min-w-[44px] min-h-[44px] items-center justify-center rounded-full`
              }
            >
              {tab.icon(isActive ? '#0E1B2C' : '#B4C0CE')}
              {isActive && (
                <Text style={tw`text-[#0E1B2C] text-[13px] font-semibold ml-1`}>
                  {tab.label}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};
