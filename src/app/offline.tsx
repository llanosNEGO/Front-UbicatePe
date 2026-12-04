import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import tw from '../theme/tailwind';
import { getPabellonColors } from '../theme';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { BottomNavBar } from '../components/ui/BottomNavBar';
import { useApp } from '../context/AppContext';
import { globalNavigationEngine } from '../core/navigation/NavigationEngine';
import { normalizeText } from '../core/nlp/entityResolver';
import {
  ArrowLeftIcon,
  SearchIcon,
  SignalIcon,
} from '../components/ui/Icons';

export default function ModoOfflineScreen() {
  const router = useRouter();
  const { checkCampusUpdates, isSyncing, currentUser, logoutUser, preferences, updatePreferences } = useApp();
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [search, setSearch] = useState('');

  const handleLogout = () => {
    logoutUser?.();
    router.replace('/login');
  };

  // 3. Prevention: Read canonical metadata from local navigation engine
  const campusData = useMemo(() => globalNavigationEngine.getData(), []);

  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    const norm = normalizeText(search);
    return campusData.ubicaciones.filter(
      (u) =>
        normalizeText(u.nombre).includes(norm) ||
        normalizeText(u.codigo).includes(norm) ||
        normalizeText(u.tipo).includes(norm)
    );
  }, [search, campusData]);

  const handleSync = async () => {
    const updated = await checkCampusUpdates();
    if (updated) {
      Alert.alert('Sincronización', 'Se descargaron los datos más recientes del campus.');
    } else {
      Alert.alert('Al día', `Base local al día (Versión global v${campusData.campus.version}).`);
    }
  };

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
          Modo offline y sincronización
        </Text>
        <View
          style={tw`w-11 h-11 rounded-full bg-[#0E1B2C] items-center justify-center`}
        >
          <Text style={tw`text-[#1FC8B2] font-semibold text-[17px]`}>
            {(currentUser?.nombre?.trim().charAt(0) || 'I').toUpperCase()}
          </Text>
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
          label={`Topología local activa · v${campusData.campus.version}`}
        />

        {/* Tarjeta Hero Informativa Oscura */}
        <Card variant="dark" className="gap-2 shadow-sm">
          <Text style={tw`text-[20px] font-bold text-white`}>
            {campusData.campus.nombre}
          </Text>
          <Text style={tw`text-[14px] leading-5 text-[#D5DEE8]`}>
            {campusData.ubicaciones.length} ambientes, {campusData.nodos.length} nodos y{' '}
            {campusData.aristas.length} conexiones guardados localmente para navegación 100% autónoma sin internet.
          </Text>
        </Card>

        {/* Buscador Offline */}
        <Input
          icon={<SearchIcon size={20} color="#566579" />}
          placeholder="Buscar aula o laboratorio offline..."
          value={search}
          onChangeText={setSearch}
        />

        {/* Resultados de búsqueda local si hay texto */}
        {searchResults.length > 0 && (
          <Card variant="white" className="gap-2 shadow-sm">
            <Text style={tw`text-[12px] font-semibold text-[#566579]`}>
              Resultados en caché ({searchResults.length})
            </Text>
            {searchResults.map((u) => (
              <TouchableOpacity
                key={u.id}
                onPress={() =>
                  router.push({
                    pathname: '/resultado',
                    params: { destinoId: u.id },
                  })
                }
                style={tw`flex-row items-center justify-between py-1.5 border-b border-[#F0F4F8]`}
              >
                <View>
                  <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
                    {u.nombre}
                  </Text>
                  <Text style={tw`text-[11px] text-[#566579]`}>
                    Código: {u.codigo} · {u.tipo}
                  </Text>
                </View>
                <Chip variant="tn" label="Ver ruta" />
              </TouchableOpacity>
            ))}
          </Card>
        )}

        {/* Resumen de Pabellones y Almacenamiento Local */}
        <View style={tw`flex-row items-center justify-between mt-1`}>
          <Text style={tw`text-[13px] font-semibold text-[#566579]`}>
            Pabellones en almacenamiento local
          </Text>
          <Text style={tw`text-[12px] text-[#566579]`}>Catálogo JSON local</Text>
        </View>

        <Card variant="white" className="gap-2.5 shadow-sm">
          {campusData.pabellones.map((pab) => {
            const pTheme = getPabellonColors(pab);
            const nivelesPab = campusData.niveles.filter((n) => n.pabellon_id === pab.id);
            const nivelIds = new Set(nivelesPab.map((n) => n.id));
            const pisos = Array.from(new Set(nivelesPab.map((n) => n.numero))).sort((a, b) => a - b);
            const ubicacionesCount = campusData.ubicaciones.filter((u) => nivelIds.has(u.nivel_id)).length;
            const pisosLabel =
              pisos.length > 1
                ? `Niveles ${pisos.join(', ')}`
                : pisos.length === 1
                  ? `Nivel ${pisos[0]}`
                  : 'Sin niveles';

            return (
              <View
                key={pab.id}
                style={[
                  tw`flex-row items-center justify-between rounded-2xl px-3 py-2.5 border`,
                  {
                    backgroundColor: pTheme.fondo,
                    borderColor: pTheme.borde,
                    borderLeftWidth: 4,
                    borderLeftColor: pTheme.color,
                  },
                ]}
              >
                <View style={tw`flex-1 mr-2`}>
                  <View style={tw`flex-row items-center gap-1.5`}>
                    <View style={[tw`w-2.5 h-2.5 rounded-full`, { backgroundColor: pTheme.color }]} />
                    <Text style={[tw`text-[14px] font-bold`, { color: pTheme.texto }]}>
                      {pab.nombre}
                    </Text>
                  </View>
                  <Text style={tw`text-[12px] text-[#566579] mt-0.5`}>
                    {pisosLabel} · {ubicacionesCount} ambientes sincronizados
                  </Text>
                </View>
                <Chip variant="tn" label="Sincronizado" />
              </View>
            );
          })}
        </Card>

        {/* Switch Ruta Accesible (Silla de ruedas / sin escaleras) */}
        <Card
          variant="white"
          className="flex-row items-center justify-between shadow-sm"
        >
          <View style={tw`flex-1 pr-3`}>
            <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
              ♿ Ruta accesible (sin escaleras)
            </Text>
            <Text style={tw`text-[12px] text-[#566579] mt-0.5`}>
              Prioriza rampas y ascensores en el cálculo de rutas
            </Text>
          </View>
          <Switch
            value={preferences?.accesible ?? false}
            onValueChange={(val) => updatePreferences?.({ accesible: val })}
            trackColor={{ false: '#E6ECF2', true: '#1FC8B2' }}
            thumbColor="#FFFFFF"
          />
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

        {/* Botones de acción */}
        <Button
          title={isSyncing ? 'Verificando versión...' : '🔄 Sincronizar datos del campus ahora'}
          variant="sf"
          onPress={handleSync}
          disabled={isSyncing}
        />

        <Button
          title="Abrir croquis arquitectónico"
          variant="dk"
          onPress={() => router.push('/croquis')}
        />

        <View style={tw`flex-row gap-2`}>
          <View style={tw`flex-1`}>
            <Button
              title="Directorio"
              variant="tn"
              onPress={() => router.push('/(tabs)/directorio')}
            />
          </View>
          <View style={tw`flex-1`}>
            <Button
              title="Ajustes avanzados"
              variant="sf"
              onPress={() => router.push('/(tabs)/ajustes')}
            />
          </View>
        </View>

        {/* Sesión de usuario y Cerrar sesión */}
        <Card variant="white" className="gap-3 shadow-sm">
          <View style={tw`flex-row items-center justify-between`}>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
                {currentUser ? currentUser.nombre : 'Modo invitado'}
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                {currentUser ? currentUser.correo : 'Sesión temporal sin cuenta'}
              </Text>
            </View>
            {currentUser ? <Chip variant="tn" label={currentUser.tipo} /> : null}
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleLogout}
            style={tw`min-h-[48px] rounded-full px-5 bg-[#FFE3DE] items-center justify-center`}
          >
            <Text style={tw`text-[15px] font-semibold text-[#C2321E]`}>
              Cerrar sesión
            </Text>
          </TouchableOpacity>
        </Card>
      </ScrollView>

      {/* Barra de navegación inferior */}
      <BottomNavBar activeTab="perfil" />
    </View>
  );
}
