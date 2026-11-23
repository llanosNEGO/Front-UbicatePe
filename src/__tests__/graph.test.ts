import { NavigationEngine } from '../core/navigation/NavigationEngine';
import campusFixture from '../data/campus_fixture.json';
import { CampusDataFixture } from '../core/graph/types';

describe('Graph Navigation Engine & Topological Routing', () => {
  let engine: NavigationEngine;

  beforeEach(() => {
    // Clone fixture to isolate mutations
    const dataClone = JSON.parse(JSON.stringify(campusFixture)) as CampusDataFixture;
    engine = new NavigationEngine(dataClone);
  });

  describe('Dijkstra Shortest Path - Same Level', () => {
    it('calculates the shortest path from entrance to cafeteria on level 1', () => {
      // N-ENTRADA -> N-HALL-1 -> N-CAFE
      const route = engine.calculateRouteByNodes('N-ENTRADA', 'N-CAFE');
      expect(route).not.toBeNull();
      expect(route!.nodos_ruta).toEqual(['N-ENTRADA', 'N-HALL-1', 'N-CAFE']);
      expect(route!.distancia_total_m).toBe(26.0); // 12 + 14
      expect(route!.requiere_cambio_piso).toBe(false);
      expect(route!.pasos.length).toBe(2);
      expect(route!.pasos[0].instruccion).toContain('Inicia en Entrada Principal');
    });

    it('returns zero distance when origin and destination are the same node', () => {
      const route = engine.calculateRouteByNodes('N-HALL-1', 'N-HALL-1');
      expect(route).not.toBeNull();
      expect(route!.distancia_total_m).toBe(0);
      expect(route!.nodos_ruta).toEqual(['N-HALL-1']);
      expect(route!.pasos.length).toBe(0);
    });
  });

  describe('Multi-level Routing & Accessibility Prevention', () => {
    it('uses stairs by default when shortest from level 1 to level 2', () => {
      // From N-ENTRADA to N-A204
      const route = engine.calculateRouteByNodes('N-ENTRADA', 'N-A204');
      expect(route).not.toBeNull();
      expect(route!.requiere_cambio_piso).toBe(true);
      // Default path should include stairs (N-ESC-1 -> N-ESC-2)
      expect(route!.nodos_ruta).toContain('N-ESC-1');
      expect(route!.nodos_ruta).toContain('N-ESC-2');
      expect(route!.accesible_silla_ruedas).toBe(false);

      // Verify instruction mentions stairs
      const stairStep = route!.pasos.find((p) => p.tipo === 'escalera');
      expect(stairStep).toBeDefined();
      expect(stairStep!.instruccion).toContain('Sube por las escaleras');
    });

    it('bypasses stairs and uses elevator when wheelchair mode is enabled', () => {
      // Prevention 3: Wheelchair mode MUST not use stairs
      const route = engine.calculateRouteByNodes('N-ENTRADA', 'N-A204', { wheelchair: true });
      expect(route).not.toBeNull();
      expect(route!.accesible_silla_ruedas).toBe(true);
      expect(route!.nodos_ruta).toContain('N-ASC-1');
      expect(route!.nodos_ruta).toContain('N-ASC-2');
      expect(route!.nodos_ruta).not.toContain('N-ESC-1');
      expect(route!.nodos_ruta).not.toContain('N-ESC-2');

      // Verify instruction mentions elevator
      const elevatorStep = route!.pasos.find((p) => p.tipo === 'ascensor');
      expect(elevatorStep).toBeDefined();
      expect(elevatorStep!.instruccion).toContain('Ingresa al ascensor');
    });
  });

  describe('Edge Blocking & Rerouting', () => {
    it('reroutes through elevator when stairs edge is blocked', () => {
      // Block stair edge e_esc1_esc2
      const route = engine.calculateRouteByNodes('N-ENTRADA', 'N-A204', {
        blockedEdgeIds: ['e_esc1_esc2'],
      });
      expect(route).not.toBeNull();
      // Should divert through elevator
      expect(route!.nodos_ruta).toContain('N-ASC-1');
      expect(route!.nodos_ruta).toContain('N-ASC-2');
      expect(route!.nodos_ruta).not.toContain('N-ESC-2');
    });

    it('returns null when all access edges between floors are blocked', () => {
      // Block both stairs and elevator
      const route = engine.calculateRouteByNodes('N-ENTRADA', 'N-A204', {
        blockedEdgeIds: ['e_esc1_esc2', 'e_asc1_asc2'],
      });
      expect(route).toBeNull();
    });
  });

  describe('NLP & Entity Resolution (Enterprise Input Handling)', () => {
    it('resolves exact classroom code regardless of case or hyphen', () => {
      const res1 = engine.resolve('A-204');
      expect(res1.status).toBe('FOUND');
      expect(res1.ubicacion_resuelta?.codigo).toBe('A-204');

      const res2 = engine.resolve('a204');
      expect(res2.status).toBe('FOUND');
      expect(res2.ubicacion_resuelta?.codigo).toBe('A-204');
    });

    it('resolves colloquial aliases', () => {
      const res = engine.resolve('lab de computo');
      expect(res.status).toBe('FOUND');
      expect(res.ubicacion_resuelta?.codigo).toBe('A-204');
    });

    it('detects ambiguity and returns candidates for generic terms like "baño"', () => {
      const res = engine.resolve('baño');
      expect(res.status).toBe('AMBIGUOUS');
      expect(res.candidatos.length).toBeGreaterThanOrEqual(2);
      const codes = res.candidatos.map((c) => c.ubicacion.codigo);
      expect(codes).toContain('SSHH-1');
      expect(codes).toContain('SSHH-2');
    });

    it('safely handles non-existent or malicious input strings', () => {
      const res = engine.resolve('DROP TABLE ubicaciones; SELECT * FROM *');
      expect(res.status).toBe('NOT_FOUND');
      expect(res.candidatos).toHaveLength(0);
    });
  });
});
