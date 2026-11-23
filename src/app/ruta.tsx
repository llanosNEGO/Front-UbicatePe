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
  const { preferences } = useApp();
  const { destinoId, destinoNombre } = useLocalSearchParams<{
    destinoId?: string;
    destinoNombre?: string;
  }>();

  const [loading, setLoading] = useState(true);
  const [pasoActivoIndex, setPasoActivoIndex] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [mapaUrl, setMapaUrl] = useState<string | null>(null);

  const [nodosRuta, setNodosRuta] = useState<NodoRuta[]>([]);
  const [pasos, setPasos] = useState<PasoRuta[]>([]);
  const [distanciaTotal, setDistanciaTotal] = useState(0);
  const [tiempoTotal, setTiempoTotal] = useState(0);
  const [esAccesible, setEsAccesible] = useState(true);
  const [nombreDestinoFinal, setNombreDestinoFinal] = useState('');

  useEffect(() => {
    setLoading(true);

    // 3. Prevention: Validate and fallback safely if destination is missing
    const defaultId = 'u-a204';
    let dest = destinoId ? globalNavigationEngine.getLocationById(destinoId) : undefined;
    if (!dest && destinoNombre) {
      const res = globalNavigationEngine.resolve(destinoNombre);
      dest = res.ubicacion_resuelta;
    }
    if (!dest) {
      dest = globalNavigationEngine.getLocationById(defaultId)!;
    }

    setNombreDestinoFinal(dest.nombre);

    const calculatedRoute = globalNavigationEngine.calculateRouteByNodes('N-ENTRADA', dest.nodo_acceso_id, {
      wheelchair: preferences?.accesible ?? false,
    });

    if (calculatedRoute) {
      setDistanciaTotal(calculatedRoute.distancia_total_m);
      setTiempoTotal(calculatedRoute.tiempo_total_s);
      setEsAccesible(calculatedRoute.accesible_silla_ruedas);

      const allNodesMap = new Map(globalNavigationEngine.getData().nodos.map((n) => [n.id, n]));

      // 2. Prevention: Normalize node coordinates (0.0 to 1.0) for CroquisMap
      const mappedNodes: NodoRuta[] = calculatedRoute.nodos_ruta.map((nodeId) => {
        const node = allNodesMap.get(nodeId);
        const rawX = node?.x ?? 177;
        const rawY = node?.y ?? 140;

        return {
          id: nodeId,
          nivel_id: node?.nivel_id || 'pab-a-n1',
          tipo: node?.tipo || 'pasillo',
          etiqueta: node?.etiqueta || null,
          x: rawX > 1 ? Math.min(1, Math.max(0, rawX / 354)) : rawX,
          y: rawY > 1 ? Math.min(1, Math.max(0, rawY / 280)) : rawY,
        };
      });

      setNodosRuta(mappedNodes);

      const mappedPasos: PasoRuta[] = calculatedRoute.pasos.map((p) => ({
        orden: p.paso_numero,
        instruccion: p.instruccion,
        tipo_conexion: (p.tipo === 'plano' ? 'pasillo' : p.tipo) as TipoConexion,
        distancia_metros: p.distancia_m,
        nivel_id: p.nivel_destino_numero === 1 ? 'pab-a-n1' : 'pab-a-n2',
        cambio_nivel: p.nivel_origen_numero !== p.nivel_destino_numero,
        punto_referencia: p.punto_referencia || null,
        nodo_desde: p.nodo_origen_id,
        nodo_hasta: p.nodo_destino_id,
      }));

      setPasos(mappedPasos);
    }

    setLoading(false);
  }, [destinoId, destinoNombre]);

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
          <TouchableOpacity onPress={() => setModalVisible(true)}>
            <Text style={styles.zoomText}>🔍 Ampliar</Text>
          </TouchableOpacity>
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
                destinoId: destinoId || 'u-a204',
                origenNodeId: 'N-ENTRADA',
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

      <ImageViewerModal
        visible={modalVisible}
        imageUrl={mapaUrl || 'https://images.unsplash.com/photo-1524813686514-a57563d77d61?auto=format&fit=crop&w=800&q=80'}
        title={`Croquis - ${nombreDestinoFinal}`}
        onClose={() => setModalVisible(false)}
      />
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
