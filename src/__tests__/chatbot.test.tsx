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
    currentUser: {
      id: 'usr-1',
      nombre: 'Juan Perez',
      correo: 'n00000000@upn.pe',
      password: '123456',
      tipo: 'estudiante',
    },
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

  it('renders chatbot initial state with welcome header, destinations and available routes (no static chat)', async () => {
    await render(<AsistenteInicioScreen />);
    expect(screen.getByText('¡Hola, Juan!')).toBeTruthy();
    expect(screen.getByText('Ubicación inicial fijada')).toBeTruthy();
    expect(screen.getByText('Entrada Principal')).toBeTruthy();
    expect(screen.getByText('Rutas disponibles desde Entrada Principal')).toBeTruthy();
    expect(screen.getAllByText(/Entrada Principal ➔/).length).toBeGreaterThan(0);
    expect(screen.queryByText('¿Cómo llego al Laboratorio de Redes?')).toBeNull();
    expect(screen.queryByText('Destinos frecuentes')).toBeNull();
    expect(screen.queryByText('Tus rutas rápidas')).toBeNull();
  });

  it('filters available routes dynamically by pavilion, level and category', async () => {
    await render(<AsistenteInicioScreen />);
    
    // Filter by Pabellón B
    const pabBFilter = screen.getByText('Pabellón B (Central)');
    await act(async () => {
      fireEvent.press(pabBFilter);
    });
    expect(screen.getByText(/Aula B-202 \(B-202\)/)).toBeTruthy();
    expect(screen.queryByText(/Aula A-101 \(A-101\)/)).toBeNull();

    // Filter by Baños / SSHH
    const banoFilter = screen.getByText('Baños / SSHH');
    await act(async () => {
      fireEvent.press(banoFilter);
    });
    expect(screen.getByText(/Servicios Higiénicos Mujeres \(SSHH-M-2\)/)).toBeTruthy();
    expect(screen.queryByText(/Aula B-202 \(B-202\)/)).toBeNull();

    // Clear filters
    const clearBtn = screen.getByText('Limpiar');
    await act(async () => {
      fireEvent.press(clearBtn);
    });
    expect(screen.getByText(/Aula B-202 \(B-202\)/)).toBeTruthy();
    expect(screen.getByText(/Aula A-101 \(A-101\)/)).toBeTruthy();
  });

  it('processes natural language query and displays calculated route metrics', async () => {
    await render(<AsistenteInicioScreen />);
    const input = screen.getByPlaceholderText('Escribe un aula, laboratorio o servicio...');
    const sendBtn = screen.getByTestId('send-button');

    await act(async () => {
      fireEvent.changeText(input, 'A-101');
    });
    await act(async () => {
      fireEvent.press(sendBtn);
    });

    expect((await screen.findAllByText(/Aula A-101 \(A-101\)/)).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Distancia estimada: 21 m/)).toBeTruthy();
  });

  it('correctly resolves Aula B202 to Pabellón B with summarized steps from Entrada Principal', async () => {
    await render(<AsistenteInicioScreen />);
    const input = screen.getByPlaceholderText('Escribe un aula, laboratorio o servicio...');
    const sendBtn = screen.getByTestId('send-button');

    await act(async () => {
      fireEvent.changeText(input, 'Aula B202');
    });
    await act(async () => {
      fireEvent.press(sendBtn);
    });

    expect(await screen.findByText(/Aula B-202 \(B-202\) · Pabellón B \(Central\) · Nivel 2 \(Entrada\)/)).toBeTruthy();
    expect(screen.getAllByText(/Recorrido resumido desde Entrada Principal:/).length).toBeGreaterThanOrEqual(1);
  });

  it('handles ambiguity by displaying candidate chips for generic queries like "baño"', async () => {
    await render(<AsistenteInicioScreen />);
    const input = screen.getByPlaceholderText('Escribe un aula, laboratorio o servicio...');
    const sendBtn = screen.getByTestId('send-button');

    await act(async () => {
      fireEvent.changeText(input, 'baño');
    });
    await act(async () => {
      fireEvent.press(sendBtn);
    });

    expect(await screen.findByText(/Encontré varias ubicaciones para "baño"/)).toBeTruthy();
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
