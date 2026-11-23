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
import { globalNavigationEngine } from '../../core/navigation/NavigationEngine';
import { Ubicacion, RouteResult } from '../../core/graph/types';
import { useApp } from '../../context/AppContext';
import {
  MapPinIcon,
  BookmarkIcon,
  SearchIcon,
  MicIcon,
  SendIcon,
  NavigationIcon,
} from '../../components/ui/Icons';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  status?: 'FOUND' | 'AMBIGUOUS' | 'NOT_FOUND';
  ubicacion?: Ubicacion;
  candidatos?: Array<{ ubicacion: Ubicacion }>;
  ruta?: RouteResult;
}

export default function AsistenteInicioScreen() {
  const router = useRouter();
  const { preferences, addHistoryEntry } = useApp();
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'user',
      text: '¿Cómo llego al Laboratorio de Redes?',
    },
    {
      id: '2',
      sender: 'bot',
      text: 'Ruta óptima calculada:\nLaboratorio de Cómputo 4 (A-204) · Pabellón A, Piso 2.',
      status: 'FOUND',
      ubicacion: globalNavigationEngine.getLocationById('u-a204'),
      ruta: globalNavigationEngine.calculateRouteByNodes('N-ENTRADA', 'N-A204') || undefined,
    },
  ]);

  const handleSend = (textToSend?: string) => {
    const text = (textToSend || query).trim();
    if (!text) return;

    const userMsgId = Date.now().toString();
    setQuery('');

    // 1. Prevention: Real NLP resolution with defensive state branching & global accessibility preference
    const resolution = globalNavigationEngine.resolve(text);
    const botMsgId = (Date.now() + 1).toString();

    let botReply: ChatMessage;
    if (resolution.status === 'FOUND' && resolution.ubicacion_resuelta) {
      const u = resolution.ubicacion_resuelta;
      const ruta = globalNavigationEngine.calculateRouteByNodes('N-ENTRADA', u.nodo_acceso_id, {
        wheelchair: preferences?.accesible ?? false,
      });
      const metros = ruta?.distancia_total_m ?? 35;
      const segundos = ruta?.tiempo_total_s ?? 30;

      // 1. Prevention: Audit query into persistent history
      addHistoryEntry?.({
        texto: text,
        destino: {
          id: u.id,
          nombre: u.nombre,
          codigo_ambiente: u.codigo,
          tipo: u.tipo,
          pabellon: 'Pabellón A',
          nivel: u.nivel_id === 'pab-a-n1' ? 'Piso 1' : 'Piso 2',
          referencias: [],
        },
        estado: 'resuelta',
      });

      botReply = {
        id: botMsgId,
        sender: 'bot',
        status: 'FOUND',
        text: `Ruta óptima calculada:\n${u.nombre} (${u.codigo}) · Pabellón A.\nDistancia estimada: ${metros} m (~${Math.ceil(segundos / 60)} min a pie).`,
        ubicacion: u,
        ruta: ruta || undefined,
      };
    } else if (resolution.status === 'AMBIGUOUS') {
      botReply = {
        id: botMsgId,
        sender: 'bot',
        status: 'AMBIGUOUS',
        text: `Encontré varias ubicaciones para "${text}". ¿A cuál de ellas te diriges?`,
        candidatos: resolution.candidatos,
      };
    } else {
      botReply = {
        id: botMsgId,
        sender: 'bot',
        status: 'NOT_FOUND',
        text: `No pude encontrar "${text}". Puedes intentar buscar por código (ej: A-204, SSHH-1) o seleccionar una opción frecuente:`,
      };
    }

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, sender: 'user', text },
      botReply,
    ]);
  };

  const handleSelectCandidate = (u: Ubicacion) => {
    handleSend(u.codigo);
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
              onPress={() => handleSend('A-204')}
              style={tw`flex-1 bg-white rounded-[22px] p-3.5 flex-col gap-2 shadow-sm`}
            >
              <View
                style={tw`w-10 h-10 rounded-full bg-[#D5F5F0] items-center justify-center`}
              >
                <MapPinIcon size={20} color="#0B6E62" />
              </View>
              <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
                Lab. Cómputo 4
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Pabellón A · Piso 2
              </Text>
            </TouchableOpacity>

            {/* Card 2 */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleSend('biblioteca')}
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
                Edificio principal · Piso 1
              </Text>
            </TouchableOpacity>
          </View>

          {/* Rutas Rápidas */}
          <Text style={tw`text-[13px] font-semibold text-[#566579] mt-1`}>
            Tus rutas rápidas
          </Text>
          <View style={tw`flex-row gap-2`}>
            <Chip
              label="Aula A-101"
              onPress={() => handleSend('A-101')}
            />
            <Chip
              label="Cafetería Central"
              onPress={() => handleSend('cafeteria')}
            />
            <Chip
              label="Baños"
              onPress={() => handleSend('bano')}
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
                    {msg.text}
                  </Text>

                  {/* 1. Prevention: Handle Ambiguity with interactive chips */}
                  {msg.status === 'AMBIGUOUS' && msg.candidatos && (
                    <View style={tw`flex-row flex-wrap gap-2 mt-3`}>
                      {msg.candidatos.map((c) => (
                        <Chip
                          key={c.ubicacion.id}
                          variant="tn"
                          label={`${c.ubicacion.nombre} (${c.ubicacion.codigo})`}
                          onPress={() => handleSelectCandidate(c.ubicacion)}
                        />
                      ))}
                    </View>
                  )}

                  {/* Route action card when destination is resolved */}
                  {msg.status === 'FOUND' && msg.ubicacion && (
                    <View style={tw`mt-3 gap-2`}>
                      {msg.ruta && (
                        <View style={tw`flex-row gap-2 items-center mb-1`}>
                          <Chip
                            variant="tn"
                            label={`${msg.ruta.distancia_total_m} m`}
                          />
                          <Chip
                            variant="default"
                            label={`${msg.ruta.pasos.length} tramos`}
                          />
                          {msg.ruta.requiere_cambio_piso && (
                            <Chip variant="default" label="Cambio de piso" />
                          )}
                        </View>
                      )}

                      <Button
                        title="Iniciar guiado en vivo"
                        variant="tq"
                        icon={<NavigationIcon size={18} color="#0E1B2C" />}
                        onPress={() =>
                          router.push({
                            pathname: '/guiado',
                            params: {
                              destinoId: msg.ubicacion?.id,
                              origenNodeId: 'N-ENTRADA',
                            },
                          })
                        }
                      />
                    </View>
                  )}
                </View>
              )
            )}
          </View>
        </ScrollView>

        {/* Input para consulta en lenguaje natural */}
        <View style={tw`py-2 mb-2`}>
          <Input
            placeholder="Escribe un aula, laboratorio o servicio..."
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => handleSend()}
            icon={<SearchIcon size={18} color="#566579" />}
            rightAction={
              <TouchableOpacity
                testID="send-button"
                activeOpacity={0.7}
                onPress={() => handleSend()}
                style={tw`w-9 h-9 rounded-full bg-[#0E1B2C] items-center justify-center`}
              >
                <SendIcon size={16} color="#1FC8B2" />
              </TouchableOpacity>
            }
          />
        </View>

        {/* Barra de navegación inferior */}
        <BottomNavBar activeTab="inicio" />
      </View>
    </KeyboardAvoidingView>
  );
}
