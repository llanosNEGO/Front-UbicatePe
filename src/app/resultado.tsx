import React, { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import tw from '../theme/tailwind';
import { getPabellonColors } from '../theme';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { BottomNavBar } from '../components/ui/BottomNavBar';
import { globalNavigationEngine } from '../core/navigation/NavigationEngine';
import { useApp } from '../context/AppContext';
import {
  ArrowLeftIcon,
  MapPinIcon,
  NavigationIcon,
} from '../components/ui/Icons';

export default function ResultadoUbicacionScreen() {
  const router = useRouter();
  const { preferences, currentUser, selectedOrigin, isFavorite, toggleFavorite } = useApp();
  const userInitial = (currentUser?.nombre?.trim().charAt(0) || 'I').toUpperCase();
  const params = useLocalSearchParams<{ destinoId?: string }>();

  // 3. Prevention: Validate and fallback safely if destinoId is missing or invalid
  const { ubicacion, route, nivelNombre, pabellonNombre, pabellonTheme, originNodeId } = useMemo(() => {
    const dest =
      (params.destinoId && globalNavigationEngine.getLocationById(params.destinoId)) ||
      globalNavigationEngine.getLocations()[0];

    const data = globalNavigationEngine.getData();
    const nivel = data.niveles.find((l) => l.id === dest.nivel_id);
    const pabellon = data.pabellones.find((p) => p.id === nivel?.pabellon_id);
    const nombrePab = pabellon?.codigo ? `Pabellón ${pabellon.codigo}` : (pabellon?.nombre.replace(/\s*\(.*\)/, '') || 'Pabellón');
    const pabTheme = getPabellonColors(pabellon);
    const nombreNivel = nivel ? `Piso ${nivel.numero}` : 'Planta General';

    const campusNodes = data.nodos;
    const entranceNode =
      campusNodes.find((n) => n.tipo === 'entrada' && (nivel ? n.nivel_id === nivel.id : false)) ||
      campusNodes.find((n) => n.tipo === 'entrada' && (pabellon ? n.nivel_id.startsWith(pabellon.id) : false)) ||
      campusNodes.find((n) => n.tipo === 'entrada');
    const fallbackOrigin = entranceNode?.id || '';

    const routeOpts = { wheelchair: preferences?.accesible ?? false };
    const preferredOrigin = selectedOrigin?.nodeId;
    const rutaDesdeOrigen = preferredOrigin
      ? globalNavigationEngine.calculateRouteByNodes(preferredOrigin, dest.nodo_acceso_id, routeOpts)
      : null;
    const originNode = rutaDesdeOrigen ? preferredOrigin! : fallbackOrigin;
    const ruta =
      rutaDesdeOrigen ||
      (fallbackOrigin
        ? globalNavigationEngine.calculateRouteByNodes(fallbackOrigin, dest.nodo_acceso_id, routeOpts)
        : null);

    return {
      ubicacion: dest,
      route: ruta,
      nivelNombre: nombreNivel,
      pabellonNombre: nombrePab,
      pabellonTheme: pabTheme,
      originNodeId: originNode,
    };
  }, [params.destinoId, selectedOrigin?.nodeId, preferences?.accesible]);

  const estimatedMeters = route?.distancia_total_m ?? 35;
  const estimatedSeconds = route?.tiempo_total_s ?? 30;
  const estimatedMinutes = Math.max(1, Math.ceil(estimatedSeconds / 60));
  const savedFavorite = isFavorite?.(ubicacion.id) ?? false;

  const handleToggleFavorite = () => {
    toggleFavorite?.({
      id: ubicacion.id,
      nombre: ubicacion.nombre,
      codigo_ambiente: ubicacion.codigo,
      tipo: ubicacion.tipo,
      pabellon: pabellonNombre,
      pabellon_color: pabellonTheme.color,
      nivel: nivelNombre,
      referencias: [],
    });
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
          Resultado de ubicación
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
        {/* Contexto de la consulta */}
        <View
          style={tw`self-end bg-[#0E1B2C] rounded-[22px] rounded-br-[6px] px-4 py-3 max-w-[85%]`}
        >
          <Text style={tw`text-white text-[14px]`}>
            ¿Cómo llego a {ubicacion.nombre}?
          </Text>
        </View>

        <View
          style={tw`self-start bg-white rounded-[22px] rounded-bl-[6px] px-4 py-3 max-w-[85%] shadow-sm`}
        >
          <Text style={tw`text-[14px] text-[#0E1B2C]`}>
            Encontré la ubicación exacta en el sistema de pabellones.
          </Text>
        </View>

        {/* Tarjeta Detallada de la Ubicación */}
        <Card variant="white" className="gap-3 mt-1 shadow-sm">
          <View style={tw`flex-row items-center gap-3`}>
            <View
              style={tw`w-10 h-10 rounded-full bg-[#FFE3DE] items-center justify-center`}
            >
              <MapPinIcon size={20} color="#C2321E" />
            </View>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[16px] font-bold text-[#0E1B2C]`}>
                {ubicacion.nombre}
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Código: {ubicacion.codigo}
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handleToggleFavorite}
              accessibilityLabel={savedFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              style={tw`w-10 h-10 rounded-full items-center justify-center ${
                savedFavorite ? 'bg-[#FEF3C7]' : 'bg-[#F3F6F9]'
              }`}
            >
              <Text style={tw`text-[20px] ${savedFavorite ? 'text-[#D97706]' : 'text-[#566579]'}`}>
                {savedFavorite ? '★' : '☆'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Chips de ubicación */}
          <View style={tw`flex-row gap-2 flex-wrap`}>
            <Chip
              label={pabellonNombre}
              style={{
                backgroundColor: pabellonTheme.fondo,
                borderWidth: 1,
                borderColor: pabellonTheme.borde,
              }}
              textStyle={{ color: pabellonTheme.texto, fontWeight: '700' }}
              icon={<View style={[tw`w-2 h-2 rounded-full`, { backgroundColor: pabellonTheme.color }]} />}
            />
            <Chip label={nivelNombre} />
            <Chip label={`Tipo: ${ubicacion.tipo}`} />
          </View>

          <Text style={tw`text-[13px] text-[#566579]`}>
            Ambiente académico activo · Campus Universitario Central
          </Text>

          {/* Métricas rápidas */}
          <View style={tw`flex-row gap-2`}>
            <View style={tw`flex-1`}>
              <Chip label={`${estimatedMeters} m`} className="w-full" textStyle={tw`w-full text-center`} />
            </View>
            <View style={tw`flex-1`}>
              <Chip label={`~${estimatedMinutes} min`} className="w-full" textStyle={tw`w-full text-center`} />
            </View>
            <View style={tw`flex-1`}>
              <Chip
                variant="tn"
                label={route?.requiere_cambio_piso ? 'Multinivel' : 'Mismo piso'}
                className="w-full"
                textStyle={tw`w-full text-center`}
              />
            </View>
          </View>

          {/* Botones de acción hacia ruta y guiado */}
          <View style={tw`gap-2 mt-2`}>
            <Button
              title="Iniciar guiado en vivo"
              variant="tq"
              icon={<NavigationIcon size={18} color="#0E1B2C" />}
              onPress={() =>
                router.push({
                  pathname: '/guiado',
                  params: {
                    destinoId: ubicacion.id,
                    origenNodeId: originNodeId,
                  },
                })
              }
            />
            <Button
              title="Ver croquis completo de ruta"
              variant="sf"
              onPress={() =>
                router.push({
                  pathname: '/ruta',
                  params: {
                    destinoId: ubicacion.id,
                    destinoNombre: ubicacion.nombre,
                  },
                })
              }
            />
          </View>
        </Card>
      </ScrollView>

      {/* Barra de navegación inferior */}
      <BottomNavBar activeTab="inicio" />
    </View>
  );
}
