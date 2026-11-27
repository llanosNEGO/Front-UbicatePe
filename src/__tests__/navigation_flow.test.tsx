import React from 'react';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react-native';
import DirectorioScreen from '../app/(tabs)/directorio';
import ResultadoUbicacionScreen from '../app/resultado';
import RutaScreen from '../app/ruta';

// Mock AppContext
jest.mock('../context/AppContext', () => ({
  useApp: () => ({
    preferences: {
      campusId: 'campus-upn-central',
      accesible: false,
      rutasAlternativas: false,
    },
    isFavorite: jest.fn(() => false),
    toggleFavorite: jest.fn(),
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

describe('Complete Navigation Flow & Resilient Directory', () => {
  jest.setTimeout(25000);
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  describe('DirectorioScreen Offline-First', () => {
    it('renders campus directory locations with offline fallback', async () => {
      await render(<DirectorioScreen />);
      expect(await screen.findByText('Aula A-101')).toBeTruthy();
      expect(screen.getByText('Biblioteca Central UPN')).toBeTruthy();
      expect(screen.getByText('Cafetería Central')).toBeTruthy();
    });

    it('filters locations by search input', async () => {
      await render(<DirectorioScreen />);
      const searchInput = screen.getByPlaceholderText('Buscar aula, laboratorio, cafetería...');

      await act(async () => {
        fireEvent.changeText(searchInput, 'A-102');
      });

      expect(await screen.findByText('Aula A-102')).toBeTruthy();
      expect(screen.queryByText('Cafetería Central')).toBeNull();
    });

    it('navigates to resultado screen when selecting a card', async () => {
      await render(<DirectorioScreen />);
      const irAquiBtns = await screen.findAllByText('Ir aquí');

      await act(async () => {
        fireEvent.press(irAquiBtns[0]);
      });

      expect(mockPush).toHaveBeenCalledWith({
        pathname: '/resultado',
        params: { destinoId: 'u-a101' },
      });
    });
  });

  describe('ResultadoUbicacionScreen', () => {
    it('renders destination details and calculated distance', async () => {
      await render(<ResultadoUbicacionScreen />);
      expect(screen.getByText('Laboratorio de Cómputo 4')).toBeTruthy();
      expect(screen.getByText('Código: A-204')).toBeTruthy();
      expect(screen.getByText('Pabellón A')).toBeTruthy();
      expect(screen.getByText('Piso 2')).toBeTruthy();
      expect(screen.getByText(/49 m/)).toBeTruthy();
    });
  });

  describe('RutaScreen', () => {
    it('renders topological route overview with croquis and steps carousel', async () => {
      await render(<RutaScreen />);
      expect(screen.getByText('DESTINO SELECCIONADO')).toBeTruthy();
      expect(screen.getByText('Laboratorio de Cómputo 4')).toBeTruthy();
      expect(screen.getByText(/Distancia: ~49 m/)).toBeTruthy();
      expect(screen.getByText('Croquis 2D de Nivel')).toBeTruthy();
      expect(screen.getByText('Indicaciones Paso a Paso')).toBeTruthy();
      expect(screen.getByText('Iniciar Guiado en Vivo')).toBeTruthy();
    });
  });
});
