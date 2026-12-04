import React from 'react';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react-native';
import AsistenteInicioScreen from '../app/(tabs)/index';
import Croquis2DScreen from '../app/croquis';
import IndicacionesGuiadoScreen from '../app/guiado';
import { globalNavigationEngine } from '../core/navigation/NavigationEngine';
import { PABELLON_B_INDOOR_GEOJSON } from '../data/pabellon_b_indoor.geojson';
import { getPabellonColors } from '../theme';

const mockPush = jest.fn();
const mockBack = jest.fn();
const mockReplace = jest.fn();
let mockParams: Record<string, string | undefined> = {};

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
    replace: mockReplace,
  }),
  useLocalSearchParams: () => mockParams,
}));

let mockAccesible = false;
jest.mock('../context/AppContext', () => ({
  useApp: () => ({
    preferences: {
      campusId: 'campus-upn-cajamarca',
      accesible: mockAccesible,
      rutasAlternativas: true,
    },
    updatePreferences: jest.fn(),
    addHistoryEntry: jest.fn(),
    favorites: [],
    toggleFavorite: jest.fn(),
    isFavorite: jest.fn(() => false),
    currentUser: {
      id: 'usr-est-1',
      nombre: 'Ana Torres',
      correo: 'n00000000@upn.pe',
      password: '123456',
      tipo: 'estudiante',
    },
  }),
}));

describe('Prototype Full Validation: Graph Integrity, Filters, Croquis & Guided Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAccesible = false;
    mockParams = {};
  });

  afterEach(() => {
    cleanup();
  });

  describe('1. Data & Graph Integrity (JSON + GeoJSON 1:1)', () => {
    it('ensures every location is mutually reachable in normal and wheelchair modes', () => {
      const data = globalNavigationEngine.getData();
      const nodeIds = new Set(data.nodos.map((n) => n.id));
      const levelIds = new Set(data.niveles.map((l) => l.id));
      const locIds = new Set(data.ubicaciones.map((u) => u.id));

      // All foreign keys valid and every pavilion defines a distinct color
      expect(data.pabellones.every((p) => Boolean(p.color))).toBe(true);
      expect(new Set(data.pabellones.map((p) => p.color)).size).toBe(data.pabellones.length);
      const dynamicPabD = getPabellonColors({ color: '#E11D48' });
      expect(dynamicPabD).toEqual({
        color: '#E11D48',
        fondo: '#E11D4822',
        borde: '#E11D4866',
        texto: '#E11D48',
      });
      expect(data.ubicaciones.every((u) => levelIds.has(u.nivel_id) && nodeIds.has(u.nodo_acceso_id))).toBe(true);
      expect(data.alias.every((a) => locIds.has(a.ubicacion_id))).toBe(true);
      expect(data.puntos_referencia.every((r) => nodeIds.has(r.nodo_id))).toBe(true);
      expect(data.nodos.every((n) => typeof n.x === 'number' && typeof n.y === 'number' && Boolean(n.etiqueta))).toBe(true);

      // Every non-corridor GeoJSON feature links to a valid node in the graph
      const nonCorridors = PABELLON_B_INDOOR_GEOJSON.features.filter((f) => f.properties.indoor !== 'corridor');
      expect(nonCorridors.every((f) => Boolean(f.properties.nodo_id && nodeIds.has(f.properties.nodo_id)))).toBe(true);

      // All-pairs reachability across all 40 locations
      for (const orig of data.ubicaciones) {
        for (const dest of data.ubicaciones) {
          const rNormal = globalNavigationEngine.calculateRouteByNodes(orig.nodo_acceso_id, dest.nodo_acceso_id);
          expect(rNormal).not.toBeNull();

          const rWheel = globalNavigationEngine.calculateRouteByNodes(orig.nodo_acceso_id, dest.nodo_acceso_id, {
            wheelchair: true,
          });
          expect(rWheel).not.toBeNull();
          expect(rWheel!.accesible_silla_ruedas).toBe(true);
        }
      }
    });
  });

  describe('2. Multidimensional Filters & Chatbot (Pabellón C + Nivel 3)', () => {
    it('filters dynamically by Pabellón C and Nivel 3 and resolves Level 3 in chat', async () => {
      await render(<AsistenteInicioScreen />);

      // Filter by Pabellón C
      await act(async () => {
        fireEvent.press(screen.getByText('Pabellón C'));
      });
      expect(screen.getByText(/Aula C-206 \(C-206\)/)).toBeTruthy();
      expect(screen.getByText(/Aula C-301 \(C-301\)/)).toBeTruthy();
      expect(screen.getByText(/Aula C-302 \(C-302\)/)).toBeTruthy();
      expect(screen.getByText(/Aula C-303 \(C-303\)/)).toBeTruthy();
      expect(screen.queryByText(/Aula B-202 \(B-202\)/)).toBeNull();

      // Combine with Nivel 3 (Arriba)
      await act(async () => {
        fireEvent.press(screen.getByText('Nivel 3 (Arriba)'));
      });
      expect(screen.getByText(/Aula C-301 \(C-301\)/)).toBeTruthy();
      expect(screen.queryByText(/Aula C-206 \(C-206\)/)).toBeNull();

      // Query Level 3 room via chatbot
      const input = screen.getByPlaceholderText('Escribe un aula, laboratorio o servicio...');
      await act(async () => {
        fireEvent.changeText(input, 'C-301');
      });
      await act(async () => {
        fireEvent.press(screen.getByTestId('send-button'));
      });

      expect(await screen.findByText(/Aula C-301 \(C-301\) · Pabellón C · Nivel 3 \(Arriba\)/)).toBeTruthy();
    });
  });

  describe('3. Interactive Croquis Filters, Level 3 & GeoJSON 1:1 Resolution', () => {
    it('switches to Level 3 with real metrics, resolves SSHH-M without ambiguity, and adapts levels for Pabellón A', async () => {
      await render(<Croquis2DScreen />);

      // Tap SSHH-M in Level 2 GeoJSON -> must resolve to u-b-sshh-m with real steps
      await act(async () => {
        fireEvent.press(screen.getByText('SSHH-M'));
      });
      expect(screen.queryByText('Sin ruta')).toBeNull();
      expect(screen.queryByText(/0 tramos/)).toBeNull();

      await act(async () => {
        fireEvent.press(screen.getByText('Iniciar navegación guiada'));
      });
      expect(mockPush).toHaveBeenCalledWith(
        expect.objectContaining({
          pathname: '/guiado',
          params: expect.objectContaining({
            destinoId: 'u-b-sshh-m',
          }),
        })
      );

      // Switch to Nivel 3 -> selects real Level 3 room with real route
      await act(async () => {
        fireEvent.press(screen.getByText('Nivel 3'));
      });
      expect(screen.getByText('B-301')).toBeTruthy();
      expect(screen.queryByText('Sin ruta')).toBeNull();

      // Switch to Pabellón A -> hides non-existent Nivel 3 and shows Pabellón A rooms
      await act(async () => {
        fireEvent.press(screen.getByText('Pabellón A (Facultad de Ingeniería)'));
      });
      expect(screen.queryByText('Nivel 3')).toBeNull();
      expect(screen.getByText('A-101')).toBeTruthy();
    });
  });

  describe('4. Guided Turn-by-Turn Edge Cases & Completion', () => {
    it('completes a multi-floor route to Level 3 (u-c301) with interactive floor pills, expand toggle, and arrival confirmation', async () => {
      mockParams = { destinoId: 'u-c301', origenNodeId: 'N-B-ENTRADA' };
      await render(<IndicacionesGuiadoScreen />);

      expect(screen.getByText('Aula C-301 (C-301)')).toBeTruthy();
      expect(screen.getByText('Pabellón C')).toBeTruthy();
      expect(screen.getByText('Pisos de tu ruta:')).toBeTruthy();
      expect(screen.getByText('Tu posición')).toBeTruthy();
      expect(screen.getByText('Paso activo')).toBeTruthy();
      expect(screen.getByText('· PATIO CENTRAL ·')).toBeTruthy();

      // Expand and collapse guided 2D map
      await act(async () => {
        fireEvent.press(screen.getByText('Ampliar'));
      });
      expect(screen.getByText('Compactar')).toBeTruthy();

      // Step through until Finalizar
      while (screen.queryByText('Siguiente')) {
        await act(async () => {
          fireEvent.press(screen.getByText('Siguiente'));
        });
      }

      const finishBtn = screen.getByText('Finalizar');
      await act(async () => {
        fireEvent.press(finishBtn);
      });

      expect(await screen.findByText('¡Llegaste a tu destino!')).toBeTruthy();
    });

    it('displays clear message when origin equals destination (0 m)', async () => {
      mockParams = { destinoId: 'u-b202', origenNodeId: 'N-B202' };
      await render(<IndicacionesGuiadoScreen />);

      expect(screen.getByText('0 m')).toBeTruthy();
      expect(screen.getByText('¡Ya te encuentras aquí!')).toBeTruthy();
    });

    it('displays clear unavailable state when destination node is unreachable', async () => {
      mockParams = { destinoId: 'u-a204', origenNodeId: 'N-INEXISTENTE' };
      await render(<IndicacionesGuiadoScreen />);

      expect(screen.getByText('Sin ruta')).toBeTruthy();
      expect(screen.getByText('Ruta no disponible temporalmente')).toBeTruthy();
    });
  });
});
