import { CampusDataFixture, RouteResult, RouteOptions, Ubicacion, Nivel, Nodo } from '../graph/types';
import { calculateDijkstraRoute } from '../graph/dijkstra';
import { resolveLocationQuery, EntityResolutionResult } from '../nlp/entityResolver';
import defaultCampusFixture from '../../data/campus_fixture.json';

export class NavigationEngine {
  private data: CampusDataFixture;

  constructor(initialData?: CampusDataFixture) {
    this.data = initialData || (defaultCampusFixture as unknown as CampusDataFixture);
  }

  public getData(): CampusDataFixture {
    return this.data;
  }

  public getLevels(): Nivel[] {
    return this.data.niveles;
  }

  public getLocations(): Ubicacion[] {
    return this.data.ubicaciones;
  }

  public getLocationById(id: string): Ubicacion | undefined {
    return this.data.ubicaciones.find((u) => u.id === id);
  }

  public getNodesByLevel(levelId: string): Nodo[] {
    return this.data.nodos.filter((n) => n.nivel_id === levelId);
  }

  public resolve(query: string): EntityResolutionResult {
    return resolveLocationQuery(this.data, query);
  }

  public calculateRouteByNodes(
    originNodeId: string,
    destinationNodeId: string,
    options: RouteOptions = {}
  ): RouteResult | null {
    return calculateDijkstraRoute(this.data, originNodeId, destinationNodeId, options);
  }

  public calculateRouteBetweenLocations(
    originLocationId: string,
    destinationLocationId: string,
    options: RouteOptions = {}
  ): RouteResult | null {
    const origin = this.getLocationById(originLocationId);
    const dest = this.getLocationById(destinationLocationId);
    if (!origin || !dest) return null;

    return this.calculateRouteByNodes(origin.nodo_acceso_id, dest.nodo_acceso_id, options);
  }

  public toggleEdgeBlock(edgeId: string, activo: boolean, motivo = 'Mantenimiento preventivo'): void {
    const existing = this.data.bloqueos_arista.find((b) => b.arista_id === edgeId);
    if (existing) {
      existing.activo = activo;
      existing.motivo = motivo;
    } else if (activo) {
      this.data.bloqueos_arista.push({
        id: `blk-${Date.now()}`,
        arista_id: edgeId,
        motivo,
        activo: true,
      });
    }
  }
}

// Global default instance for easy access across screens
export const globalNavigationEngine = new NavigationEngine();
