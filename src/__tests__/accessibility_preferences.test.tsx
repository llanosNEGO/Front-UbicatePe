import React from 'react';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AjustesScreen from '../app/(tabs)/ajustes';
import FavoritosScreen from '../app/(tabs)/favoritos';
import RutaScreen from '../app/ruta';
import { globalNavigationEngine } from '../core/navigation/NavigationEngine';

// Mock Alert
jest.spyOn(Alert, 'alert').mockImplementation(() => {});

// Mock AppContext with dynamic preferences
const mockUpdatePreferences = jest.fn();
let mockAccesible = false;

jest.mock('../context/AppContext', () => ({
  useApp: () => ({
    preferences: {
      campusId: 'campus-upn-central',
      accesible: mockAccesible,
      rutasAlternativas: false,
    },
    updatePreferences: mockUpdatePreferences,
    clearHistory: jest.fn(),
    checkCampusUpdates: jest.fn().mockResolvedValue(true),
    isSyncing: false,
    favorites: [
      {
        id: 'u-a102',
        nombre: 'Aula A-102',
        codigo_ambiente: 'A-102',
        tipo: 'aula',
        pabellon: 'Pabellón A',
        nivel: 'Piso 1',
        referencias: [],
      },
    ],
    toggleFavorite: jest.fn(),
    isFavorite: jest.fn(() => true),
  }),
}));

// Mock expo-router
const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
  }),
  useLocalSearchParams: () => ({
    destinoId: 'u-a204',
    destinoNombre: 'Laboratorio de Cómputo 4',
  }),
}));

describe('Accessibility Preferences & Edge Blocking Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAccesible = false;
    globalNavigationEngine.toggleEdgeBlock('e_esc1_esc2', false);
  });

  afterEach(() => {
    cleanup();
  });

  describe('AjustesScreen', () => {
    it('renders navigation preferences and restriction simulation switches', async () => {
      await render(<AjustesScreen />);
      expect(screen.getByText('Ruta Accesible (Silla de Ruedas)')).toBeTruthy();
      expect(screen.getByText('Simular Mantenimiento de Escaleras')).toBeTruthy();
      expect(screen.getByText('DATOS Y MODO OFFLINE')).toBeTruthy();
    });

    it('toggles wheelchair accessibility preference', async () => {
      await render(<AjustesScreen />);
      const switchAccesible = screen.getByTestId('switch-accesible');

      await act(async () => {
        fireEvent(switchAccesible, 'valueChange', true);
      });

      expect(mockUpdatePreferences).toHaveBeenCalledWith({ accesible: true });
    });

    it('toggles stairs edge block in NavigationEngine and displays alert', async () => {
      await render(<AjustesScreen />);
      const switchBloqueo = screen.getByTestId('switch-bloqueo');

      await act(async () => {
        fireEvent(switchBloqueo, 'valueChange', true);
      });

      expect(Alert.alert).toHaveBeenCalledWith(
        'Simulación de Restricción',
        expect.stringContaining('Escaleras principales bloqueadas')
      );

      // Verify the edge is blocked in the global engine
      const blockedEdge = globalNavigationEngine.getData().bloqueos_arista.find((b) => b.arista_id === 'e_esc1_esc2');
      expect(blockedEdge?.activo).toBe(true);
    });
  });

  describe('FavoritosScreen', () => {
    it('renders saved favorite locations and routes with exact destinoId', async () => {
      await render(<FavoritosScreen />);
      expect(screen.getByText('Aula A-102')).toBeTruthy();
      const trazarBtn = screen.getByText('Trazar ruta');

      await act(async () => {
        fireEvent.press(trazarBtn);
      });

      expect(mockPush).toHaveBeenCalledWith({
        pathname: '/guiado',
        params: { destinoId: 'u-a102', origenNodeId: 'N-ENTRADA' },
      });
    });
  });

  describe('Global Wheelchair Rerouting', () => {
    it('routes via elevator when wheelchair preference is true', async () => {
      mockAccesible = true;
      await render(<RutaScreen />);
      expect(screen.getByText('♿ Accesible')).toBeTruthy();
    });
  });
});
