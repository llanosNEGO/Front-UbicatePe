import React from 'react';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react-native';
import AsistenteInicioScreen from '../app/(tabs)/index';
import IndicacionesGuiadoScreen from '../app/guiado';

// Mock AppContext
jest.mock('../context/AppContext', () => ({
  useApp: () => ({
    preferences: {
      campusId: 'campus-upn-central',
      accesible: false,
      rutasAlternativas: false,
    },
    updatePreferences: jest.fn(),
    clearHistory: jest.fn(),
    checkCampusUpdates: jest.fn().mockResolvedValue(true),
    isSyncing: false,
    favorites: [],
    toggleFavorite: jest.fn(),
    isFavorite: jest.fn(() => false),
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
    origenNodeId: 'N-ENTRADA',
  }),
}));

describe('Chatbot & Guided Navigation Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders chatbot initial state with welcome header and destinations', async () => {
    await render(<AsistenteInicioScreen />);
    expect(screen.getByText('¡Hola, Mateo!')).toBeTruthy();
    expect(screen.getByText('Destinos frecuentes')).toBeTruthy();
    expect(screen.getByText('Tus rutas rápidas')).toBeTruthy();
  });

  it('processes natural language query and displays calculated route metrics', async () => {
    await render(<AsistenteInicioScreen />);
    const quickChip = screen.getByText('Aula A-101');
    await act(async () => {
      fireEvent.press(quickChip);
    });

    expect(await screen.findByText(/Aula A-101 \(A-101\)/)).toBeTruthy();
    expect(screen.getByText(/Distancia estimada: 21 m/)).toBeTruthy();
  });

  it('handles ambiguity by displaying candidate chips for generic queries like "baño"', async () => {
    await render(<AsistenteInicioScreen />);
    const banoChip = screen.getByText('Baños');
    await act(async () => {
      fireEvent.press(banoChip);
    });

    expect(await screen.findByText(/Encontré varias ubicaciones para "bano"/)).toBeTruthy();
    expect(screen.getByText(/Servicios Higiénicos Piso 1/)).toBeTruthy();
    expect(screen.getByText(/Servicios Higiénicos Piso 2/)).toBeTruthy();
  });

  it('renders guided turn-by-turn screen with real calculated steps from NavigationEngine', async () => {
    await render(<IndicacionesGuiadoScreen />);
    expect(screen.getByText('Indicaciones paso a paso')).toBeTruthy();
    expect(screen.getAllByText(/Laboratorio de Cómputo 4/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Paso 1 de 6')).toBeTruthy();

    // Advance step
    const nextBtn = screen.getByText('Siguiente');
    await act(async () => {
      fireEvent.press(nextBtn);
    });

    expect(await screen.findByText('Paso 2 de 6')).toBeTruthy();
  });
});
