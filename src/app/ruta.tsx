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
import { campusApi } from '../api/campus';
import { navigationApi } from '../api/navigation';
import type { NodoRuta, PasoRuta } from '../types/navegacion';

export default function RutaScreen() {
  const router = useRouter();
  const { destinoId, destinoNombre } = useLocalSearchParams<{
    destinoId: string;
    destinoNombre: string;
  }>();

  const [loading, setLoading] = useState(true);
  const [pasoActivoIndex, setPasoActivoIndex] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [mapaUrl, setMapaUrl] = useState<string | null>(null);

  // Nodos y pasos simulados o calculados para el croquis interactivo
  const [nodosRuta, setNodosRuta] = useState<NodoRuta[]>([]);
  const [pasos, setPasos] = useState<PasoRuta[]>([]);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        // Si hay nodos registrados en backend para el nivel, los cargamos
        const nodosRes = await navigationApi.listNodos();
        if (nodosRes.results && nodosRes.results.length >= 2) {
          const mapNodos: NodoRuta[] = nodosRes.results.slice(0, 4).map((n) => ({
            id: n.id,
            nivel_id: n.nivel,
            tipo: n.tipo,
            etiqueta: n.etiqueta,
            x: Number(n.coord_x),
            y: Number(n.coord_y),
          }));
          setNodosRuta(mapNodos);

          // Generar pasos basados en nodos
          const stepList: PasoRuta[] = mapNodos.slice(0, -1).map((n, i) => ({
            orden: i + 1,
            instruccion: `Avanza por el ${n.tipo} hacia ${mapNodos[i + 1].etiqueta || 'siguiente intersección'}`,
            tipo_conexion: 'pasillo',
            distancia_metros: 15,
            nivel_id: n.nivel_id,
            nodo_desde: n.id,
            nodo_hasta: mapNodos[i + 1].id,
            punto_referencia: n.etiqueta || null,
          }));
          setPasos(stepList);
        } else {
          // Mock ilustrativo si la base de datos de navegación aún no tiene nodos cargados
          const fallbackNodos: NodoRuta[] = [
            { id: 'n1', nivel_id: 'l1', tipo: 'entrada', etiqueta: 'Puerta Principal', x: 0.15, y: 0.75 },
            { id: 'n2', nivel_id: 'l1', tipo: 'pasillo', etiqueta: 'Hall Central', x: 0.45, y: 0.50 },
            { id: 'n3', nivel_id: 'l1', tipo: 'escalera', etiqueta: 'Escaleras Pabellón A', x: 0.70, y: 0.35 },
            { id: 'n4', nivel_id: 'l1', tipo: 'puerta', etiqueta: destinoNombre || 'Destino', x: 0.85, y: 0.20 },
          ];
          setNodosRuta(fallbackNodos);

          setPasos([
            {
              orden: 1,
              instruccion: 'Ingresa por la entrada principal y avanza 20m recto.',
              tipo_conexion: 'pasillo',
              distancia_metros: 20,
              nivel_id: 'l1',
              nodo_desde: 'n1',
              nodo_hasta: 'n2',
              punto_referencia: 'Recepción Central',
            },
            {
              orden: 2,
              instruccion: 'Gira a la izquierda frente al Hall y camina hacia el Pabellón.',
              tipo_conexion: 'pasillo',
              distancia_metros: 35,
              nivel_id: 'l1',
              nodo_desde: 'n2',
              nodo_hasta: 'n3',
              punto_referencia: 'Mural de Ciencias',
            },
            {
              orden: 3,
              instruccion: `Llegaste a tu destino: ${destinoNombre || 'Ambiente seleccionado'}.`,
              tipo_conexion: 'puerta',
              distancia_metros: 10,
              nivel_id: 'l1',
              nodo_desde: 'n3',
              nodo_hasta: 'n4',
              punto_referencia: 'Puerta derecha',
            },
          ]);
        }
      } catch {
        // Tolerante
      } finally {
        setLoading(false);
      }
    })();
  }, [destinoId, destinoNombre]);

  const nodoActivoId = nodosRuta[pasoActivoIndex]?.id;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.destLabel}>DESTINO SELECCIONADO</Text>
        <Text style={styles.destTitle}>{destinoNombre || 'Ambiente'}</Text>
        <View style={styles.metricsRow}>
          <Text style={styles.metric}>📏 Distancia: ~65 m</Text>
          <Text style={styles.metric}>⏱️ Tiempo: ~1 min</Text>
          <Text style={styles.metric}>♿ Accesible</Text>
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
        <TouchableOpacity style={styles.btnSecondary} onPress={() => router.back()}>
          <Text style={styles.btnSecondaryText}>Finalizar Recorrido</Text>
        </TouchableOpacity>
      </View>

      <ImageViewerModal
        visible={modalVisible}
        imageUrl={mapaUrl || 'https://images.unsplash.com/photo-1524813686514-a57563d77d61?auto=format&fit=crop&w=800&q=80'}
        title={`Croquis - ${destinoNombre || 'Nivel 1'}`}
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
