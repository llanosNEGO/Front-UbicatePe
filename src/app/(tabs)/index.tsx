import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, radius, spacing } from '../../theme';
import { useApp } from '../../context/AppContext';
import { UbicacionCardView } from '../../components/chat/UbicacionCardView';
import { campusApi } from '../../api/campus';
import { chatApi } from '../../api/chat';
import type { UbicacionCard, RespuestaConsulta } from '../../types/navegacion';

interface MensajeChat {
  id: string;
  remitente: 'usuario' | 'bot';
  texto: string;
  candidatos?: UbicacionCard[];
  respuestaRuta?: RespuestaConsulta;
}

export default function ChatScreen() {
  const router = useRouter();
  const { sessionId, preferences, toggleFavorite, isFavorite, addHistoryEntry } = useApp();
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [mensajes, setMensajes] = useState<MensajeChat[]>([
    {
      id: '1',
      remitente: 'bot',
      texto: '¡Hola! Soy tu asistente de Brújula Universitaria. ¿A qué aula, laboratorio o servicio deseas llegar hoy?',
    },
  ]);

  const handleEnviar = async (overrideText?: string) => {
    const texto = (overrideText || inputText).trim();
    if (!texto || loading) return;

    const userMsgId = Math.random().toString();
    setMensajes((prev) => [
      ...prev,
      { id: userMsgId, remitente: 'usuario', texto },
    ]);
    if (!overrideText) setInputText('');
    setLoading(true);

    try {
      // 1. Intento de consulta al pipeline conversacional del backend
      let respuesta: RespuestaConsulta | null = null;
      try {
        respuesta = await chatApi.enviarConsulta({
          sesion_uuid: sessionId,
          texto,
          campus_id: preferences.campusId,
          preferencias: {
            accesible: preferences.accesible,
            rutas_alternativas: preferences.rutasAlternativas,
          },
        });
      } catch {
        // Fallback: Si el backend aún no activa el pipeline /chat/consultar/,
        // consultamos el catálogo de ubicaciones con búsqueda tolerante (trigram/search)
        const ubicResults = await campusApi.searchUbicaciones(texto);
        if (ubicResults.results.length > 0) {
          const cards: UbicacionCard[] = ubicResults.results.map((u) => ({
            id: u.id,
            nombre: u.nombre_oficial,
            codigo_ambiente: u.codigo_ambiente,
            tipo: u.tipo,
            pabellon: null,
            nivel: null,
            referencias: [],
            imagen_url: u.multimedia?.[0]?.url_imagen || null,
          }));

          respuesta = {
            consulta_id: null,
            estado: cards.length === 1 ? 'resuelto' : 'ambiguo',
            intencion: 'buscar_ubicacion',
            mensaje:
              cards.length === 1
                ? `Encontré "${cards[0].nombre}". Selecciona cómo deseas llegar:`
                : `Encontré varios lugares coincidentes con "${texto}":`,
            destino: cards.length === 1 ? cards[0] : undefined,
            candidatos: cards.length > 1 ? cards : undefined,
          };
        } else {
          respuesta = {
            consulta_id: null,
            estado: 'no_encontrado',
            intencion: null,
            mensaje: `No pude encontrar ningún ambiente llamado "${texto}". Intenta con el código (ej. A-204) o nombre descriptivo.`,
          };
        }
      }

      await addHistoryEntry({
        texto,
        estado: respuesta.estado,
        destino: respuesta.destino,
      });

      setMensajes((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          remitente: 'bot',
          texto: respuesta?.mensaje || 'Aquí tienes la información:',
          candidatos: respuesta?.candidatos,
          respuestaRuta: respuesta || undefined,
        },
      ]);
    } catch {
      setMensajes((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          remitente: 'bot',
          texto: 'Hubo un inconveniente conectando con el servidor. Por favor revisa tu conexión.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSeleccionarCandidato = (item: UbicacionCard) => {
    // Abrir la pantalla de visualización de croquis y cálculo de ruta
    router.push({
      pathname: '/ruta',
      params: {
        destinoId: item.id,
        destinoNombre: item.nombre,
      },
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <FlatList
        data={mensajes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.chatList}
        renderItem={({ item }) => {
          const isUser = item.remitente === 'usuario';
          return (
            <View
              style={[
                styles.bubbleWrapper,
                isUser ? styles.userBubbleWrapper : styles.botBubbleWrapper,
              ]}
            >
              <View
                style={[
                  styles.bubble,
                  isUser ? styles.userBubble : styles.botBubble,
                ]}
              >
                <Text
                  style={[
                    styles.bubbleText,
                    isUser ? styles.userBubbleText : styles.botBubbleText,
                  ]}
                >
                  {item.texto}
                </Text>
              </View>

              {item.candidatos && (
                <View style={styles.cardsWrapper}>
                  {item.candidatos.map((cand) => (
                    <UbicacionCardView
                      key={cand.id}
                      item={cand}
                      actionLabel="Ver ruta y croquis"
                      onSelect={handleSeleccionarCandidato}
                      isFavorite={isFavorite(cand.id)}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </View>
              )}
            </View>
          );
        }}
      />

      {loading && (
        <View style={styles.loadingBar}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.loadingText}>Buscando ruta en el campus...</Text>
        </View>
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Escribe un destino (ej. Lab 3, Aula 102)..."
          placeholderTextColor={colors.textMuted}
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={() => handleEnviar()}
          returnKeyType="send"
        />
        <TouchableOpacity
          style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
          onPress={() => handleEnviar()}
          disabled={!inputText.trim() || loading}
        >
          <Text style={styles.sendIcon}>➔</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  chatList: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  bubbleWrapper: {
    marginVertical: spacing.xs,
    maxWidth: '85%',
  },
  userBubbleWrapper: {
    alignSelf: 'flex-end',
  },
  botBubbleWrapper: {
    alignSelf: 'flex-start',
    maxWidth: '92%',
  },
  bubble: {
    borderRadius: radius.md,
    padding: spacing.md,
    elevation: 1,
  },
  userBubble: {
    backgroundColor: colors.userBubble,
    borderBottomRightRadius: 2,
  },
  botBubble: {
    backgroundColor: colors.botBubble,
    borderBottomLeftRadius: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 20,
  },
  userBubbleText: {
    color: '#FFFFFF',
  },
  botBubbleText: {
    color: colors.text,
  },
  cardsWrapper: {
    marginTop: spacing.sm,
    width: '100%',
  },
  loadingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  loadingText: {
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: spacing.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    fontSize: 15,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendBtn: {
    backgroundColor: colors.primary,
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  sendBtnDisabled: {
    backgroundColor: colors.border,
  },
  sendIcon: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
