import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../../theme/tailwind';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { Input } from '../../components/ui/Input';
import { BottomNavBar } from '../../components/ui/BottomNavBar';
import {
  MapPinIcon,
  BookmarkIcon,
  SearchIcon,
  MicIcon,
  SendIcon,
  NavigationIcon,
} from '../../components/ui/Icons';

export default function AsistenteInicioScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Array<{ id: string; sender: 'user' | 'bot'; text: string; hasRoute?: boolean }>>([
    {
      id: '1',
      sender: 'user',
      text: '¿Cómo llego al Laboratorio de Redes?',
    },
    {
      id: '2',
      sender: 'bot',
      text: 'Ruta óptima calculada:\nLaboratorio de Redes y Conectividad · Pabellón A, piso 2.',
      hasRoute: true,
    },
  ]);

  const handleSend = (textToSend?: string) => {
    const text = (textToSend || query).trim();
    if (!text) return;

    const newMsgId = Date.now().toString();
    setMessages((prev) => [
      ...prev,
      { id: newMsgId, sender: 'user', text },
    ]);
    setQuery('');

    // Respuesta simulada inteligente
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: `Encontré "${text}". Se encuentra en el Pabellón A, Nivel 2.`,
          hasRoute: true,
        },
      ]);
    }, 600);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={tw`flex-1 bg-[#F3F6F9]`}
    >
      <View style={tw`flex-1 px-4 pt-10`}>
        {/* Header superior de bienvenida */}
        <View style={tw`flex-row items-center gap-3 mb-3`}>
          <View
            style={tw`w-11 h-11 rounded-full bg-[#0E1B2C] items-center justify-center`}
          >
            <Text style={tw`text-[#1FC8B2] font-semibold text-[17px]`}>M</Text>
          </View>
          <View style={tw`flex-1`}>
            <Text style={tw`text-[20px] font-bold text-[#0E1B2C]`}>
              ¡Hola, Mateo!
            </Text>
            <Text style={tw`text-[13px] text-[#566579]`}>
              ¿A dónde necesitas ir hoy?
            </Text>
          </View>
          <Chip
            variant="tn"
            label="Campus Central"
            onPress={() => router.push('/croquis')}
          />
        </View>

        {/* Contenido principal con scroll */}
        <ScrollView
          style={tw`flex-1`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={tw`pb-4 gap-3`}
        >
          {/* Destinos Frecuentes */}
          <Text style={tw`text-[13px] font-semibold text-[#566579] mt-2`}>
            Destinos frecuentes
          </Text>
          <View style={tw`flex-row gap-3`}>
            {/* Card 1 */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push('/resultado')}
              style={tw`flex-1 bg-white rounded-[22px] p-3.5 flex-col gap-2 shadow-sm`}
            >
              <View
                style={tw`w-10 h-10 rounded-full bg-[#D5F5F0] items-center justify-center`}
              >
                <MapPinIcon size={20} color="#0B6E62" />
              </View>
              <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
                Lab. de Redes
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Pabellón A · Piso 2
              </Text>
            </TouchableOpacity>

            {/* Card 2 */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push('/resultado')}
              style={tw`flex-1 bg-white rounded-[22px] p-3.5 flex-col gap-2 shadow-sm`}
            >
              <View
                style={tw`w-10 h-10 rounded-full bg-[#D5F5F0] items-center justify-center`}
              >
                <BookmarkIcon size={20} color="#0B6E62" />
              </View>
              <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
                Biblioteca Central
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Edificio principal
              </Text>
            </TouchableOpacity>
          </View>

          {/* Rutas Rápidas */}
          <Text style={tw`text-[13px] font-semibold text-[#566579] mt-1`}>
            Tus rutas rápidas
          </Text>
          <View style={tw`flex-row gap-2`}>
            <Chip
              label="Aula A-204"
              onPress={() => handleSend('¿Cómo llego al Aula A-204?')}
            />
            <Chip
              label="Auditorio Central · 120 m"
              onPress={() => handleSend('Ruta al Auditorio Central')}
            />
          </View>

          {/* Flujo Conversacional */}
          <View style={tw`gap-3 my-2`}>
            {messages.map((msg) =>
              msg.sender === 'user' ? (
                <View
                  key={msg.id}
                  style={tw`self-end bg-[#0E1B2C] rounded-[22px] rounded-br-[6px] px-4 py-3 max-w-[85%]`}
                >
                  <Text style={tw`text-white text-[14px]`}>{msg.text}</Text>
                </View>
              ) : (
                <View
                  key={msg.id}
                  style={tw`self-start bg-white rounded-[22px] rounded-bl-[6px] p-4 max-w-[90%] shadow-sm`}
                >
                  <Text
                    style={tw`text-[14px] text-[#0E1B2C] leading-5 font-normal`}
                  >
                    <Text style={tw`font-semibold`}>Ruta óptima calculada</Text>
                    {'\n'}
                    Laboratorio de Redes y Conectividad · Pabellón A, piso 2.
                  </Text>

                  <View style={tw`my-2.5`}>
                    <Chip
                      variant="tn"
                      label="2 min a pie · 85 m"
                    />
                  </View>

                  <Button
                    title="Iniciar guiado en vivo"
                    variant="tq"
                    icon={<NavigationIcon size={18} color="#0E1B2C" />}
                    onPress={() => router.push('/guiado')}
                  />
                </View>
              )
            )}
          </View>
        </ScrollView>

        {/* Input Bar con opciones de voz y enviar */}
        <View style={tw`flex-row items-center gap-2 mb-2`}>
          <View style={tw`flex-1`}>
            <Input
              icon={<SearchIcon size={20} color="#566579" />}
              placeholder="¿A dónde quieres ir?"
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => handleSend()}
            />
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleSend('¿Dónde queda la cafetería?')}
            style={tw`w-11 h-11 rounded-full bg-white items-center justify-center shadow-sm`}
          >
            <MicIcon size={20} color="#0E1B2C" />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleSend()}
            style={tw`w-11 h-11 rounded-full bg-[#1FC8B2] items-center justify-center shadow-sm`}
          >
            <SendIcon size={20} color="#0E1B2C" />
          </TouchableOpacity>
        </View>

        {/* Bottom Navigation Bar */}
        <BottomNavBar activeTab="inicio" />
      </View>
    </KeyboardAvoidingView>
  );
}
