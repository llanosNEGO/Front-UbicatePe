import { CampusDataFixture, RouteStep, Arista } from './types';

export function generateRouteSteps(
  data: CampusDataFixture,
  pathNodes: string[],
  pathEdges: Arista[]
): RouteStep[] {
  const steps: RouteStep[] = [];
  const nodesMap = new Map(data.nodos.map((n) => [n.id, n]));
  const levelsMap = new Map(data.niveles.map((lvl) => [lvl.id, lvl]));
  const landmarksMap = new Map(data.puntos_referencia.map((pr) => [pr.nodo_id, pr.descripcion]));
  const destinationMap = new Map(data.ubicaciones.map((u) => [u.nodo_acceso_id, u]));

  for (let i = 0; i < pathEdges.length; i++) {
    const edge = pathEdges[i];
    const fromNode = nodesMap.get(edge.origen_id);
    const toNode = nodesMap.get(edge.destino_id);

    if (!fromNode || !toNode) continue;

    const fromLevel = levelsMap.get(fromNode.nivel_id);
    const toLevel = levelsMap.get(toNode.nivel_id);
    const fromLevelNum = fromLevel ? fromLevel.numero : 1;
    const toLevelNum = toLevel ? toLevel.numero : 1;

    let instruction = '';
    const landmarkDesc = landmarksMap.get(toNode.id);

    // 2. Prevention: identify transition type and floor change
    if (edge.tipo === 'escalera') {
      const direccion = toLevelNum > fromLevelNum ? 'Sube' : 'Baja';
      instruction = `${direccion} por las escaleras hacia el ${toLevel?.nombre || `Nivel ${toLevelNum}`}.`;
    } else if (edge.tipo === 'ascensor') {
      instruction = `Ingresa al ascensor y dirígete al ${toLevel?.nombre || `Nivel ${toLevelNum}`}.`;
    } else if (edge.tipo === 'rampa') {
      instruction = `Avanza por la rampa de acceso ${edge.distancia_m} m.`;
    } else {
      // Plano / Pasillo
      if (i === 0) {
        instruction = `Inicia en ${fromNode.etiqueta || 'el punto de partida'} y avanza ${edge.distancia_m} m hacia ${toNode.etiqueta || 'el pasillo'}.`;
      } else {
        instruction = `Avanza ${edge.distancia_m} m recto por el pasillo hacia ${toNode.etiqueta || 'el siguiente punto'}.`;
      }
    }

    if (landmarkDesc) {
      instruction += ` Punto de referencia: ${landmarkDesc}.`;
    }

    // Check if this edge reaches the final destination
    if (i === pathEdges.length - 1) {
      const destUbicacion = destinationMap.get(toNode.id);
      if (destUbicacion) {
        instruction += ` Has llegado a tu destino: ${destUbicacion.nombre} (${destUbicacion.codigo}).`;
      }
    }

    steps.push({
      paso_numero: i + 1,
      instruccion: instruction,
      distancia_m: edge.distancia_m,
      tiempo_s: edge.tiempo_s,
      tipo: edge.tipo,
      nodo_origen_id: edge.origen_id,
      nodo_destino_id: edge.destino_id,
      nivel_origen_numero: fromLevelNum,
      nivel_destino_numero: toLevelNum,
      punto_referencia: landmarkDesc,
    });
  }

  return steps;
}
