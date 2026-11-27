import { CampusDataFixture, RouteResult, RouteOptions, Arista } from './types';
import { generateRouteSteps } from './instructionGenerator';

export function calculateDijkstraRoute(
  data: CampusDataFixture,
  originNodeId: string,
  destinationNodeId: string,
  options: RouteOptions = {}
): RouteResult | null {
  if (originNodeId === destinationNodeId) {
    return {
      origen_id: originNodeId,
      destino_id: destinationNodeId,
      distancia_total_m: 0,
      tiempo_total_s: 0,
      nodos_ruta: [originNodeId],
      aristas_ruta: [],
      pasos: [],
      requiere_cambio_piso: false,
      accesible_silla_ruedas: true,
    };
  }

  // Pre-index nodes and active edges
  const nodesMap = new Map(data.nodos.map((n) => [n.id, n]));
  if (!nodesMap.has(originNodeId) || !nodesMap.has(destinationNodeId)) {
    return null;
  }

  // Adjacency map: nodeId -> Arista[]
  const adjacency = new Map<string, Arista[]>();
  for (const edge of data.aristas) {
    // 3. Preventions: filter out blocked edges
    if (options.blockedEdgeIds && options.blockedEdgeIds.includes(edge.id)) {
      continue;
    }
    // Filter out active global blocks in data
    const isGloballyBlocked = data.bloqueos_arista.some((b) => b.arista_id === edge.id && b.activo);
    if (isGloballyBlocked) {
      continue;
    }
    // Filter out non-accessible edges when wheelchair option is requested
    if (options.wheelchair && !edge.accesible) {
      continue;
    }

    if (!adjacency.has(edge.origen_id)) {
      adjacency.set(edge.origen_id, []);
    }
    adjacency.get(edge.origen_id)!.push(edge);
  }

  // Dijkstra structures
  const distances = new Map<string, number>();
  const previous = new Map<string, { nodeId: string; edge: Arista }>();
  const unvisited = new Set<string>();

  for (const node of data.nodos) {
    distances.set(node.id, Infinity);
    unvisited.add(node.id);
  }
  distances.set(originNodeId, 0);

  // 1. Prevention: Dijkstra main loop with visited tracking and priority search
  while (unvisited.size > 0) {
    // Find unvisited node with smallest distance
    let currentId: string | null = null;
    let smallestDist = Infinity;

    for (const nodeId of unvisited) {
      const dist = distances.get(nodeId)!;
      if (dist < smallestDist) {
        smallestDist = dist;
        currentId = nodeId;
      }
    }

    if (!currentId || smallestDist === Infinity) {
      break; // Unreachable destination
    }

    if (currentId === destinationNodeId) {
      break; // Reached target
    }

    unvisited.delete(currentId);

    const neighbors = adjacency.get(currentId) || [];
    for (const edge of neighbors) {
      if (!unvisited.has(edge.destino_id)) {
        continue;
      }
      // Weight is based on edge distance (in meters)
      const alt = smallestDist + edge.distancia_m;
      if (alt < distances.get(edge.destino_id)!) {
        distances.set(edge.destino_id, alt);
        previous.set(edge.destino_id, { nodeId: currentId, edge });
      }
    }
  }

  // Check if destination was reached
  if (!previous.has(destinationNodeId)) {
    return null;
  }

  // Reconstruct path
  const pathNodes: string[] = [];
  const pathEdges: Arista[] = [];
  let curr: string | undefined = destinationNodeId;

  while (curr && curr !== originNodeId) {
    pathNodes.unshift(curr);
    const prevEntry = previous.get(curr);
    if (!prevEntry) break;
    pathEdges.unshift(prevEntry.edge);
    curr = prevEntry.nodeId;
  }
  pathNodes.unshift(originNodeId);

  const totalDistance = pathEdges.reduce((acc, e) => acc + e.distancia_m, 0);
  const totalTime = pathEdges.reduce((acc, e) => acc + e.tiempo_s, 0);

  // Check if multiple physical floor levels are involved
  const originNode = nodesMap.get(originNodeId)!;
  const destNode = nodesMap.get(destinationNodeId)!;
  const originLevel = data.niveles.find((l) => l.id === originNode.nivel_id);
  const destLevel = data.niveles.find((l) => l.id === destNode.nivel_id);
  const requiresFloorChange = (originLevel?.numero ?? 1) !== (destLevel?.numero ?? 1);

  // Generate turn-by-turn human readable steps
  const steps = generateRouteSteps(data, pathNodes, pathEdges);

  return {
    origen_id: originNodeId,
    destino_id: destinationNodeId,
    distancia_total_m: Math.round(totalDistance * 10) / 10,
    tiempo_total_s: Math.round(totalTime),
    nodos_ruta: pathNodes,
    aristas_ruta: pathEdges.map((e) => e.id),
    pasos: steps,
    requiere_cambio_piso: requiresFloorChange,
    accesible_silla_ruedas: pathEdges.every((e) => e.accesible),
  };
}
