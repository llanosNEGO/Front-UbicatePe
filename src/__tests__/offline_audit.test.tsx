import React from 'react';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react-native';
import { Alert } from 'react-native';
import HistorialConsultasScreen from '../app/(tabs)/historial';
import ModoOfflineScreen from '../app/offline';

// Mock Alert
jest.spyOn(Alert, 'alert').mockImplementation(() => {});

// Mock expo-router
const mockPush = jest.fn();
const mockBack = jest.fn();
const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
    replace: mockReplace,
  }),
}));

const mockCheckCampusUpdates = jest.fn().mockResolvedValue(false);
const mockClearHistory = jest.fn();
const mockLogoutUser = jest.fn();

jest.mock('../context/AppContext', () => ({
  useApp: () => ({
    history: [
      {
        id: 'hist-1',
        texto: '¿Cómo llego a la biblioteca?',
        fecha: new Date('2026-11-22T10:30:00Z').toISOString(),
        destino: {
          id: 'u-biblio',
          nombre: 'Biblioteca Central UPN',
          codigo_ambiente: 'BIB-1',
          tipo: 'biblioteca',
          pabellon: 'Pabellón A',
          nivel: 'Piso 1',
          referencias: [],
        },
        estado: 'resuelta',
      },
      {
        id: 'hist-2',
        texto: 'Aula A-204',
        fecha: new Date('2026-11-22T11:00:00Z').toISOString(),
        destino: {
          id: 'u-a204',
          nombre: 'Laboratorio de Cómputo 4',
          codigo_ambiente: 'A-204',
          tipo: 'laboratorio',
          pabellon: 'Pabellón A',
          nivel: 'Piso 2',
          referencias: [],
        },
        estado: 'resuelta',
      },
    ],
    clearHistory: mockClearHistory,
    checkCampusUpdates: mockCheckCampusUpdates,
    isSyncing: false,
    currentUser: {
      id: 'usr-est-1',
      nombre: 'Estudiante UPN',
      correo: 'n00000000@upn.pe',
      password: '123456',
      tipo: 'estudiante',
    },
    logoutUser: mockLogoutUser,
  }),
}));

describe('Offline Mode & Consultation Audit History', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  describe('HistorialConsultasScreen', () => {
    it('renders persistent history records with destination names and timestamps', async () => {
      await render(<HistorialConsultasScreen />);
      expect(screen.getByText('Historial de consultas')).toBeTruthy();
      expect(screen.getByText('Biblioteca Central UPN')).toBeTruthy();
      expect(screen.getByText('Laboratorio de Cómputo 4')).toBeTruthy();
      expect(screen.getByText('Todos (2)')).toBeTruthy();
    });

    it('filters history entries by search query', async () => {
      await render(<HistorialConsultasScreen />);
      const searchInput = screen.getByPlaceholderText('Buscar consulta en el historial...');

      await act(async () => {
        fireEvent.changeText(searchInput, 'biblioteca');
      });

      expect(screen.getByText('Biblioteca Central UPN')).toBeTruthy();
      expect(screen.queryByText('Laboratorio de Cómputo 4')).toBeNull();
    });

    it('re-opens route when pressing an audit history card', async () => {
      await render(<HistorialConsultasScreen />);
      const biblioCard = screen.getByText('Biblioteca Central UPN');

      await act(async () => {
        fireEvent.press(biblioCard);
      });

      expect(mockPush).toHaveBeenCalledWith({
        pathname: '/resultado',
        params: { destinoId: 'u-biblio' },
      });
    });
  });

  describe('ModoOfflineScreen', () => {
    it('renders real campus topology metadata from local navigation engine', async () => {
      await render(<ModoOfflineScreen />);
      expect(screen.getByText(/Campus Universitario/)).toBeTruthy();
      expect(screen.getByText(/Topología local activa/)).toBeTruthy();
      expect(screen.getByText(/Pabellón A \(Facultad de Ingeniería\)/)).toBeTruthy();
    });

    it('searches cached locations offline', async () => {
      await render(<ModoOfflineScreen />);
      const searchInput = screen.getByPlaceholderText('Buscar aula o laboratorio offline...');

      await act(async () => {
        fireEvent.changeText(searchInput, 'A-204');
      });

      expect(screen.getByText('Laboratorio de Cómputo 4')).toBeTruthy();
      expect(screen.getByText(/Código: A-204/)).toBeTruthy();
    });

    it('triggers sync update check when pressing sync button', async () => {
      await render(<ModoOfflineScreen />);
      const syncBtn = screen.getByText(/Sincronizar datos del campus ahora/);

      await act(async () => {
        fireEvent.press(syncBtn);
      });

      expect(mockCheckCampusUpdates).toHaveBeenCalled();
      expect(Alert.alert).toHaveBeenCalledWith(
        'Al día',
        expect.stringContaining('Base local al día')
      );
    });

    it('logs out user and redirects to /login when pressing Cerrar sesión', async () => {
      await render(<ModoOfflineScreen />);
      const logoutBtn = screen.getByText('Cerrar sesión');

      await act(async () => {
        fireEvent.press(logoutBtn);
      });

      expect(mockLogoutUser).toHaveBeenCalled();
      expect(mockReplace).toHaveBeenCalledWith('/login');
    });
  });
});
