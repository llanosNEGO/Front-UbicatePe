import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, radius, spacing } from '../theme';
import { CroquisMap } from '../components/navigation/CroquisMap';
import { RouteStepsCarousel } from '../components/navigation/RouteStepsCarousel';
import { ImageViewerModal } from '../components/navigation/ImageViewerModal';
import { globalNavigationEngine } from '../core/navigation/NavigationEngine';
import { useApp } from '../context/AppContext';
import type { NodoRuta, PasoRuta } from '../types/navegacion';
import type { TipoConexion } from '../types/models';

export default function RutaScreen() {
  const router = useRouter();
  const { preferences, selectedOrigin } = useApp();
  const { destinoId, destinoNombre } = useLocalSearchParams<{
    destinoId?: string;
    destinoNombre?: string;
  }>();

  const [loading, setLoading] = useState(true);
  const [pasoActivoIndex, setPasoActivoIndex] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [mapaUrl] = useState<string | null>(null);

  const [nodosRuta, setNodosRuta] = useState<NodoRuta[]>([]);
  const [pasos, setPasos] = useState<PasoRuta[]>([]);
  const [distanciaTotal, setDistanciaTotal] = useState(0);
  const [tiempoTotal, setTiempoTotal] = useState(0);
  const [esAccesible, setEsAccesible] = useState(true);
  const [nombreDestinoFinal, setNombreDestinoFinal] = useState('');
  const [destIdFinal, setDestIdFinal] = useState<string>('');
  const [origenIdFinal, setOrigenIdFinal] = useState<string>('');

  useEffect(() => {
    setLoading(true);

    // 2. Prevention: Validate and fallback dynamically from NavigationEngine
    let dest = destinoId ? globalNavigationEngine.getLocationById(destinoId) : undefined;
    if (!dest && destinoNombre) {
      const res = globalNavigationEngine.resolve(destinoNombre);
      dest = res.ubicacion_resuelta;
    }
    if (!dest) {
      dest = globalNavigationEngine.getLocations()[0];
    }

    setNombreDestinoFinal(dest.nombre);
    setDestIdFinal(dest.id);

    const data = globalNavigationEngine.getData();
    const nivelDest = data.niveles.find((l) => l.id === dest.nivel_id);
    const pabellonDest = data.pabellones.find((p) => p.id === nivelDest?.pabellon_id);

    // Resolver dinámicamente el nodo de entrada adecuado para el destino
    const campusNodes = data.nodos;
    const entranceNode =
      campusNodes.find((n) => n.tipo === 'entrada' && (nivelDest ? n.nivel_id === nivelDest.id : false)) ||
      campusNodes.find((n) => n.tipo === 'entrada' && (pabellonDest ? n.nivel_id.startsWith(pabellonDest.id) : false)) ||
      campusNodes.find((n) => n.tipo === 'entrada');
    const fallbackOrigin = entranceNode?.id || '';
    const routeOpts = { wheelchair: preferences?.accesible ?? false };

    const preferredOrigin = selectedOrigin?.nodeId;
    const routeFromPreferred = preferredOrigin
      ? globalNavigationEngine.calculateRouteByNodes(preferredOrigin, dest.nodo_acceso_id, routeOpts)
      : null;
    const originNode = routeFromPreferred ? preferredOrigin! : fallbackOrigin;
    setOrigenIdFinal(originNode);

    const calculatedRoute =
      routeFromPreferred ||
      (fallbackOrigin
        ? globalNavigationEngine.calculateRouteByNodes(fallbackOrigin, dest.nodo_acceso_id, routeOpts)
        : null);

    if (calculatedRoute) {
      setDistanciaTotal(calculatedRoute.distancia_total_m);
      setTiempoTotal(calculatedRoute.tiempo_total_s);
      setEsAccesible(calculatedRoute.accesible_silla_ruedas);

      const allNodesMap = new Map(data.nodos.map((n) => [n.id, n]));

      // Determinar dimensiones del plano del nivel dinámicamente
      const defaultLevelId = dest.nivel_id || data.niveles[0]?.id || '';
      const levelNodes = data.nodos.filter((n) => n.nivel_id === defaultLevelId);
      const maxX = Math.max(354, ...levelNodes.map((n) => n.x));
      const maxY = Math.max(280, ...levelNodes.map((n) => n.y));

      // 2. Prevention: Normalize node coordinates (0.0 to 1.0) for CroquisMap
      const mappedNodes: NodoRuta[] = calculatedRoute.nodos_ruta.map((nodeId) => {
        const node = allNodesMap.get(nodeId);
        const rawX = node?.x ?? 177;
        const rawY = node?.y ?? 140;

        return {
          id: nodeId,
          nivel_id: node?.nivel_id || defaultLevelId,
          tipo: node?.tipo || 'pasillo',
          etiqueta: node?.etiqueta || null,
          x: rawX > 1 ? Math.min(1, Math.max(0, rawX / maxX)) : rawX,
          y: rawY > 1 ? Math.min(1, Math.max(0, rawY / maxY)) : rawY,
        };
      });

      setNodosRuta(mappedNodes);

      const mappedPasos: PasoRuta[] = calculatedRoute.pasos.map((p) => {
        const targetLevel = data.niveles.find(
          (l) => l.numero === p.nivel_destino_numero && (pabellonDest ? l.pabellon_id === pabellonDest.id : true)
        );

        return {
          orden: p.paso_numero,
          instruccion: p.instruccion,
          tipo_conexion: (p.tipo === 'plano' ? 'pasillo' : p.tipo) as TipoConexion,
          distancia_metros: p.distancia_m,
          nivel_id: targetLevel?.id || dest.nivel_id,
          cambio_nivel: p.nivel_origen_numero !== p.nivel_destino_numero,
          punto_referencia: p.punto_referencia || null,
          nodo_desde: p.nodo_origen_id,
          nodo_hasta: p.nodo_destino_id,
        };
      });

      setPasos(mappedPasos);
    }

    setLoading(false);
  }, [destinoId, destinoNombre, preferences?.accesible, selectedOrigin?.nodeId]);

  const nodoActivoId = nodosRuta[pasoActivoIndex]?.id;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.destLabel}>DESTINO SELECCIONADO</Text>
        <Text style={styles.destTitle}>{nombreDestinoFinal || 'Ambiente Seleccionado'}</Text>
        <View style={styles.metricsRow}>
          <Text style={styles.metric}>📏 Distancia: ~{distanciaTotal} m</Text>
          <Text style={styles.metric}>⏱️ Tiempo: ~{Math.max(1, Math.ceil(tiempoTotal / 60))} min</Text>
          <Text style={styles.metric}>{esAccesible ? '♿ Accesible' : '⚠️ Con escaleras'}</Text>
        </View>
      </View>

      <View style={styles.croquisSection}>
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Croquis 2D de Nivel</Text>
          {mapaUrl ? (
            <TouchableOpacity onPress={() => setModalVisible(true)}>
              <Text style={styles.zoomText}>🔍 Ampliar</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 30 }} />
        ) : (
          <CroquisMap
            mapaUrl={mapaUrl}
            nodos={nodosRuta}
            nodoOrigenId={nodosRuta[0]?.id}
            nodoDestinoId={nodosRuta[nodosRuta.length - 1]?.id}
            nodoActivoId={nodoActivoId}
          />
        )}
      </View>

      <View style={styles.stepsSection}>
        <Text style={styles.sectionTitle}>Indicaciones Paso a Paso</Text>
        <RouteStepsCarousel
          pasos={pasos}
          onStepChange={(idx) => setPasoActivoIndex(idx)}
        />
      </View>

      <View style={styles.footerBtns}>
        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={() =>
            router.push({
              pathname: '/guiado',
              params: {
                destinoId: destinoId || destIdFinal,
                origenNodeId: origenIdFinal,
              },
            })
          }
        >
          <Text style={styles.btnPrimaryText}>Iniciar Guiado en Vivo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btnSecondary} onPress={() => router.back()}>
          <Text style={styles.btnSecondaryText}>Finalizar Recorrido</Text>
        </TouchableOpacity>
      </View>

      {mapaUrl ? (
        <ImageViewerModal
          visible={modalVisible}
          imageUrl={mapaUrl}
          title={`Croquis - ${nombreDestinoFinal}`}
          onClose={() => setModalVisible(false)}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    margin: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  destLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.5,
  },
  destTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginVertical: 4,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  metric: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  croquisSection: {
    paddingHorizontal: spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  zoomText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
  },
  stepsSection: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  footerBtns: {
    padding: spacing.md,
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  btnPrimary: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  btnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  btnSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  btnSecondaryText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
});
