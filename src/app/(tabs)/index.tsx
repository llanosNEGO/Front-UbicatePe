import React, { useState, useMemo } from 'react';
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
import { OriginPickerModal, getDefaultOriginPoint } from '../../components/navigation/OriginPickerModal';
import {
  MapPinIcon,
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
  const { preferences, addHistoryEntry, currentUser, selectedOrigin, setSelectedOrigin } = useApp();
  const displayName = currentUser?.nombre?.trim().split(/\s+/)[0] || 'Invitado';
  const userInitial = (currentUser?.nombre?.trim().charAt(0) || 'I').toUpperCase();
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [originModalVisible, setOriginModalVisible] = useState(false);

  // Pabellones base leídos dinámicamente desde el dataset canónico
  const pabellonesBase = useMemo(() => globalNavigationEngine.getData().pabellones, []);

  // Filtros de navegación dinámicos para escalar a decenas/cientos de ambientes sin colapso
  const [filtroPabellon, setFiltroPabellon] = useState<string>('todos');
  const [filtroNivel, setFiltroNivel] = useState<'todos' | '1' | '2' | '3'>('todos');
  const [filtroTipo, setFiltroTipo] = useState<'todos' | 'aula' | 'bano' | 'otros'>('todos');
  const [busquedaLista, setBusquedaLista] = useState<string>('');

  // Ubicación de origen dinámica seleccionada por el usuario
  const defaultOrigin = useMemo(() => getDefaultOriginPoint(), []);
  const origenUsuario = selectedOrigin || defaultOrigin;

  // Rutas reales disponibles calculadas dinámicamente desde el origen seleccionado
  const allRoutes = useMemo(() => {
    const ubicaciones = globalNavigationEngine.getLocations();
    const levelsMap = new Map(globalNavigationEngine.getLevels().map((l) => [l.id, l]));
    const pabellonesMap = new Map(pabellonesBase.map((p) => [p.id, p]));

    return ubicaciones
      .filter((u) => u.nodo_acceso_id !== origenUsuario.nodeId)
      .map((u) => {
        const ruta =
          globalNavigationEngine.calculateRouteByNodes(origenUsuario.nodeId, u.nodo_acceso_id, {
            wheelchair: preferences?.accesible ?? false,
          }) ||
          globalNavigationEngine.calculateRouteByNodes('N-ENTRADA', u.nodo_acceso_id, {
            wheelchair: preferences?.accesible ?? false,
          });
        if (!ruta) return null;

        const level = levelsMap.get(u.nivel_id);
        const pabellonId = (u as any).pabellon_id || level?.pabellon_id || 'pab-b';
        const pabellon = pabellonesMap.get(pabellonId);
        const pabellonNombre = pabellon?.nombre || 'Pabellón';
        const nivelNumero: '1' | '2' | '3' = String(level?.numero ?? 1) as '1' | '2' | '3';
        const nivelNombre = level?.nombre || `Piso ${nivelNumero}`;
        const isEdificioB = pabellonId === 'pab-b' || pabellonId === 'pab-c';

        return {
          id: u.id,
          codigo: u.codigo,
          nombre: u.nombre,
          pabellonId,
          pabellonNombre,
          nivelNumero,
          nivelNombre,
          tipo: u.tipo,
          isEdificioB,
          ruta,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => (b.isEdificioB ? 1 : 0) - (a.isEdificioB ? 1 : 0));
  }, [preferences?.accesible, pabellonesBase, origenUsuario.nodeId]);

  // Filtro reactivo multidimensional para evitar colapso de información
  const filteredRoutes = useMemo(() => {
    return allRoutes.filter((item) => {
      // 1. Filtro por Pabellón
      if (filtroPabellon !== 'todos' && item.pabellonId !== filtroPabellon) {
        return false;
      }
      // 2. Filtro por Nivel
      if (filtroNivel !== 'todos' && item.nivelNumero !== filtroNivel) {
        return false;
      }
      // 3. Filtro por Tipo de Ambiente
      if (filtroTipo !== 'todos') {
        if (filtroTipo === 'aula' && item.tipo !== 'aula') return false;
        if (filtroTipo === 'bano' && item.tipo !== 'bano') return false;
        if (filtroTipo === 'otros' && (item.tipo === 'aula' || item.tipo === 'bano')) return false;
      }
      // 4. Búsqueda instantánea en la lista
      if (busquedaLista.trim()) {
        const q = busquedaLista.toLowerCase().trim();
        const matches =
          item.nombre.toLowerCase().includes(q) ||
          item.codigo.toLowerCase().includes(q) ||
          item.nivelNombre.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [allRoutes, filtroPabellon, filtroNivel, filtroTipo, busquedaLista]);

  const hasActiveFilters =
    filtroPabellon !== 'todos' ||
    filtroNivel !== 'todos' ||
    filtroTipo !== 'todos' ||
    busquedaLista.trim().length > 0;

  const resetFilters = () => {
    setFiltroPabellon('todos');
    setFiltroNivel('todos');
    setFiltroTipo('todos');
    setBusquedaLista('');
  };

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
      const isEdificioB =
        u.codigo.startsWith('B-') ||
        u.codigo.startsWith('SSHH-M') ||
        u.codigo.startsWith('SSHH-H') ||
        u.codigo.startsWith('CONS-') ||
        u.codigo.startsWith('REC-') ||
        u.codigo.startsWith('AUD-') ||
        u.nivel_id?.startsWith('pab-b');

      const fallbackOriginId = isEdificioB ? 'N-B-ENTRADA' : 'N-ENTRADA';
      const customOriginId =
        selectedOrigin && selectedOrigin.nodeId !== defaultOrigin.nodeId
          ? selectedOrigin.nodeId
          : null;
      const ruta =
        (customOriginId &&
          globalNavigationEngine.calculateRouteByNodes(customOriginId, u.nodo_acceso_id, {
            wheelchair: preferences?.accesible ?? false,
          })) ||
        globalNavigationEngine.calculateRouteByNodes(fallbackOriginId, u.nodo_acceso_id, {
          wheelchair: preferences?.accesible ?? false,
        });
      const metros = ruta?.distancia_total_m ?? 35;
      const segundos = ruta?.tiempo_total_s ?? 30;

      const pabellonNombre = isEdificioB ? 'Pabellón B (Central)' : 'Pabellón A';
      let nivelNombre = 'Nivel 2 (Entrada)';
      if (u.nivel_id === 'pab-b-n1') nivelNombre = 'Nivel 1 (Abajo)';
      else if (u.nivel_id === 'pab-b-n3') nivelNombre = 'Nivel 3 (Arriba)';
      else if (u.nivel_id === 'pab-a-n1') nivelNombre = 'Piso 1';
      else if (u.nivel_id === 'pab-a-n2') nivelNombre = 'Piso 2';

      // 1. Prevention: Audit query into persistent history
      addHistoryEntry?.({
        texto: text,
        destino: {
          id: u.id,
          nombre: u.nombre,
          codigo_ambiente: u.codigo,
          tipo: u.tipo,
          pabellon: pabellonNombre,
          nivel: nivelNombre,
          referencias: [],
        },
        estado: 'resuelta',
      });

      const pasosResumen =
        ruta?.pasos && ruta.pasos.length > 0
          ? ruta.pasos.map((p, i) => `${i + 1}. ${p.instruccion} (${p.distancia_m} m)`).join('\n')
          : '• Avanza desde la Entrada Principal siguiendo las indicaciones.';

      botReply = {
        id: botMsgId,
        sender: 'bot',
        status: 'FOUND',
        text: `Ruta óptima calculada:\n${u.nombre} (${u.codigo}) · ${pabellonNombre} · ${nivelNombre}.\nDistancia estimada: ${metros} m (~${Math.ceil(segundos / 60)} min a pie).\n\nRecorrido resumido desde Entrada Principal:\n${pasosResumen}`,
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
            <Text style={tw`text-[#1FC8B2] font-semibold text-[17px]`}>
              {userInitial}
            </Text>
          </View>
          <View style={tw`flex-1`}>
            <Text style={tw`text-[20px] font-bold text-[#0E1B2C]`}>
              ¡Hola, {displayName}!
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
          {/* Ubicación de Origen Seleccionable del Usuario */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setOriginModalVisible(true)}
            style={tw`bg-white rounded-[22px] p-4 flex-row items-center gap-3.5 shadow-sm border border-[#E6ECF2]`}
          >
            <View
              style={tw`w-11 h-11 rounded-full bg-[#0E1B2C] items-center justify-center`}
            >
              <MapPinIcon size={22} color="#1FC8B2" />
            </View>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[11px] font-bold text-[#0B6E62] uppercase tracking-wider`}>
                Ubicación inicial fijada
              </Text>
              <Text style={tw`text-[16px] font-bold text-[#0E1B2C]`}>
                {origenUsuario.nombre}
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                {origenUsuario.nivel} · {origenUsuario.referencia}
              </Text>
            </View>
            <Chip variant="tn" label="Cambiar" />
          </TouchableOpacity>

          {/* Rutas Disponibles iniciales con Filtros de Pabellón y Nivel */}
          {messages.length === 0 && (
            <View style={tw`gap-3 mt-2`}>
              {/* Encabezado y Contador */}
              <View style={tw`flex-row items-center justify-between`}>
                <Text style={tw`text-[13px] font-semibold text-[#566579]`}>
                  Rutas disponibles desde {origenUsuario.nombre}
                </Text>
                <View style={tw`flex-row items-center gap-1.5`}>
                  <Text style={tw`text-[11px] text-[#0B6E62] font-bold`}>
                    {filteredRoutes.length} de {allRoutes.length} destinos
                  </Text>
                  {hasActiveFilters && (
                    <TouchableOpacity activeOpacity={0.7} onPress={resetFilters}>
                      <Text style={tw`text-[11px] text-[#C2321E] underline font-medium ml-1`}>
                        Limpiar
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* Panel de Filtros para evitar sobrecarga de información al escalar el campus */}
              <View style={tw`bg-white rounded-[18px] p-3 gap-2.5 shadow-sm border border-[#E6ECF2]`}>
                {/* 1. Selector de Pabellón */}
                <View style={tw`gap-1`}>
                  <Text style={tw`text-[10px] font-bold text-[#566579] uppercase tracking-wider`}>
                    Pabellón / Edificio
                  </Text>
                  <View style={tw`flex-row gap-1.5 flex-wrap`}>
                    <Chip
                      variant={filtroPabellon === 'todos' ? 'tn' : 'default'}
                      label="Todos"
                      onPress={() => setFiltroPabellon('todos')}
                    />
                    {pabellonesBase.map((p) => (
                      <Chip
                        key={p.id}
                        variant={filtroPabellon === p.id ? 'tn' : 'default'}
                        label={p.nombre}
                        onPress={() => setFiltroPabellon(p.id)}
                      />
                    ))}
                  </View>
                </View>

                {/* 2. Selector de Nivel / Piso */}
                <View style={tw`gap-1`}>
                  <Text style={tw`text-[10px] font-bold text-[#566579] uppercase tracking-wider`}>
                    Nivel / Piso
                  </Text>
                  <View style={tw`flex-row gap-1.5 flex-wrap`}>
                    <Chip
                      variant={filtroNivel === 'todos' ? 'tn' : 'default'}
                      label="Todos los pisos"
                      onPress={() => setFiltroNivel('todos')}
                    />
                    <Chip
                      variant={filtroNivel === '2' ? 'tn' : 'default'}
                      label="Nivel 2 (Entrada)"
                      onPress={() => setFiltroNivel('2')}
                    />
                    <Chip
                      variant={filtroNivel === '1' ? 'tn' : 'default'}
                      label="Nivel 1 (Abajo)"
                      onPress={() => setFiltroNivel('1')}
                    />
                    <Chip
                      variant={filtroNivel === '3' ? 'tn' : 'default'}
                      label="Nivel 3 (Arriba)"
                      onPress={() => setFiltroNivel('3')}
                    />
                  </View>
                </View>

                {/* 3. Selector de Categoría */}
                <View style={tw`gap-1`}>
                  <Text style={tw`text-[10px] font-bold text-[#566579] uppercase tracking-wider`}>
                    Tipo de ambiente
                  </Text>
                  <View style={tw`flex-row gap-1.5 flex-wrap`}>
                    <Chip
                      variant={filtroTipo === 'todos' ? 'tn' : 'default'}
                      label="Todos"
                      onPress={() => setFiltroTipo('todos')}
                    />
                    <Chip
                      variant={filtroTipo === 'aula' ? 'tn' : 'default'}
                      label="Aulas"
                      onPress={() => setFiltroTipo('aula')}
                    />
                    <Chip
                      variant={filtroTipo === 'bano' ? 'tn' : 'default'}
                      label="Baños / SSHH"
                      onPress={() => setFiltroTipo('bano')}
                    />
                    <Chip
                      variant={filtroTipo === 'otros' ? 'tn' : 'default'}
                      label="Otros"
                      onPress={() => setFiltroTipo('otros')}
                    />
                  </View>
                </View>
              </View>

              {/* Lista de Rutas Filtradas */}
              {filteredRoutes.length === 0 ? (
                <View style={tw`bg-white rounded-[20px] p-5 items-center justify-center gap-2 shadow-sm`}>
                  <Text style={tw`text-[14px] font-semibold text-[#0E1B2C] text-center`}>
                    No se encontraron rutas con los filtros seleccionados
                  </Text>
                  <Text style={tw`text-[12px] text-[#566579] text-center mb-1`}>
                    Prueba cambiando el pabellón, nivel o categoría.
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={resetFilters}
                    style={tw`px-4 py-2 bg-[#0E1B2C] rounded-full`}
                  >
                    <Text style={tw`text-[12px] font-bold text-[#1FC8B2]`}>
                      Restablecer filtros
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                filteredRoutes.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.8}
                    onPress={() =>
                      router.push({
                        pathname: '/guiado',
                        params: {
                          destinoId: item.id,
                          origenNodeId: origenUsuario.nodeId,
                        },
                      })
                    }
                    style={tw`bg-white rounded-[20px] p-3.5 flex-row items-center justify-between shadow-sm`}
                  >
                    <View style={tw`flex-row items-center gap-3 flex-1 mr-2`}>
                      <View
                        style={tw`w-10 h-10 rounded-full bg-[#D5F5F0] items-center justify-center`}
                      >
                        <NavigationIcon size={18} color="#0B6E62" />
                      </View>
                      <View style={tw`flex-1`}>
                        <View style={tw`flex-row items-center gap-1 flex-wrap`}>
                          <Text style={tw`text-[11px] font-bold text-[#566579]`}>
                            {origenUsuario.nombre} ➔
                          </Text>
                          <Text style={tw`text-[14px] font-bold text-[#0E1B2C]`}>
                            {item.nombre} ({item.codigo})
                          </Text>
                        </View>
                        <Text style={tw`text-[12px] text-[#566579] mt-0.5`}>
                          {item.nivelNombre} · {item.ruta.pasos.length} tramos
                        </Text>
                      </View>
                    </View>
                    <View style={tw`items-end gap-1`}>
                      <Chip
                        variant="tn"
                        label={`${item.ruta.distancia_total_m} m · ~${Math.ceil(item.ruta.tiempo_total_s / 60)} min`}
                      />
                      {item.ruta.requiere_cambio_piso && (
                        <Text style={tw`text-[10px] text-[#C2321E] font-medium`}>
                          Cambio de piso
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}

          {/* Flujo Conversacional Dinámico (solo visible al realizar una consulta) */}
          {messages.length > 0 && (
            <View style={tw`gap-3 my-2`}>
              <View style={tw`flex-row justify-between items-center mb-1`}>
                <Text style={tw`text-[13px] font-semibold text-[#566579]`}>
                  Consulta en curso
                </Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setMessages([])}
                >
                  <Text style={tw`text-[12px] text-[#0B6E62] font-medium`}>
                    Limpiar y ver rutas
                  </Text>
                </TouchableOpacity>
              </View>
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
                      <View style={tw`mt-3 gap-2.5`}>
                        {msg.ruta && (
                          <View style={tw`bg-[#F8FAFC] rounded-2xl p-3 border border-[#E2E8F0] gap-2`}>
                            <View style={tw`flex-row items-center justify-between`}>
                              <Text style={tw`text-[11px] font-bold text-[#0E1B2C] uppercase tracking-wider`}>
                                Resumen paso a paso:
                              </Text>
                              <Chip
                                variant="tn"
                                label={`${msg.ruta.distancia_total_m} m · ~${Math.ceil(msg.ruta.tiempo_total_s / 60)} min`}
                              />
                            </View>
                            {msg.ruta.pasos.map((p, pIdx) => (
                              <View key={pIdx} style={tw`flex-row items-start gap-2`}>
                                <View style={tw`w-5 h-5 rounded-full bg-[#0E1B2C] items-center justify-center mt-0.5`}>
                                  <Text style={tw`text-[10px] font-bold text-[#1FC8B2]`}>{pIdx + 1}</Text>
                                </View>
                                <View style={tw`flex-1`}>
                                  <Text style={tw`text-[12px] font-medium text-[#0E1B2C]`}>
                                    {p.instruccion}
                                  </Text>
                                  <Text style={tw`text-[10px] text-[#64748B]`}>
                                    {p.distancia_m} m {p.punto_referencia ? `· ${p.punto_referencia}` : ''}
                                  </Text>
                                </View>
                              </View>
                            ))}
                          </View>
                        )}

                        <Button
                          title="Iniciar guiado con mapa recortado"
                          variant="tq"
                          icon={<NavigationIcon size={18} color="#0E1B2C" />}
                          onPress={() =>
                            router.push({
                              pathname: '/guiado',
                              params: {
                                destinoId: msg.ubicacion?.id,
                                origenNodeId:
                                  msg.ubicacion?.codigo.startsWith('B-') ||
                                  msg.ubicacion?.codigo.startsWith('SSHH-M') ||
                                  msg.ubicacion?.codigo.startsWith('SSHH-H') ||
                                  msg.ubicacion?.codigo.startsWith('CONS-') ||
                                  msg.ubicacion?.codigo.startsWith('REC-') ||
                                  msg.ubicacion?.codigo.startsWith('AUD-') ||
                                  msg.ubicacion?.nivel_id?.startsWith('pab-b')
                                    ? 'N-B-ENTRADA'
                                    : 'N-ENTRADA',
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
          )}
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

      <OriginPickerModal
        visible={originModalVisible}
        currentOriginId={origenUsuario.nodeId}
        onSelect={(origin) => setSelectedOrigin?.(origin)}
        onClose={() => setOriginModalVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}
