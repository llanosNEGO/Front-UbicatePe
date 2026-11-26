import React from 'react';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react-native';
import LoginScreen from '../app/login';

// Mock expo-router
const mockReplace = jest.fn();
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: mockPush,
  }),
}));

const mockSetIsAuthenticated = jest.fn();
jest.mock('../context/AppContext', () => ({
  useApp: () => ({
    isAuthenticated: false,
    setIsAuthenticated: mockSetIsAuthenticated,
  }),
}));

describe('Auth & Initial Route (Login / Bienvenida)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders Bienvenida y Login screen with all essential elements', async () => {
    await render(<LoginScreen />);
    expect(screen.getByText('Brújula Universitaria')).toBeTruthy();
    expect(
      screen.getByText('Encuentra tu camino dentro del campus, sin depender del GPS.')
    ).toBeTruthy();
    expect(screen.getByText('Estudiante / Docente')).toBeTruthy();
    expect(screen.getByText('Visitante / Externo')).toBeTruthy();
    expect(screen.getByText('Iniciar sesión')).toBeTruthy();
    expect(screen.getByText('Continuar como invitado')).toBeTruthy();
    expect(screen.getByText(/Modo offline activo/)).toBeTruthy();
  });

  it('allows switching between student and visitor roles', async () => {
    await render(<LoginScreen />);
    const visitorTab = screen.getByText('Visitante / Externo');
    await act(async () => {
      fireEvent.press(visitorTab);
    });
    expect(screen.getByPlaceholderText('correo@ejemplo.com')).toBeTruthy();

    const studentTab = screen.getByText('Estudiante / Docente');
    await act(async () => {
      fireEvent.press(studentTab);
    });
    expect(screen.getByPlaceholderText('usuario@universidad.edu')).toBeTruthy();
  });

  it('navigates to tabs and sets authenticated state when continuing as guest', async () => {
    await render(<LoginScreen />);
    const guestBtn = screen.getByText('Continuar como invitado');
    await act(async () => {
      fireEvent.press(guestBtn);
    });

    expect(mockSetIsAuthenticated).toHaveBeenCalledWith(true);
    expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
  });

  it('navigates to tabs and sets authenticated state on login submit', async () => {
    jest.useFakeTimers();
    await render(<LoginScreen />);
    const loginBtn = screen.getByText('Iniciar sesión');

    fireEvent.press(loginBtn);
    jest.advanceTimersByTime(500);

    expect(mockSetIsAuthenticated).toHaveBeenCalledWith(true);
    expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
    jest.useRealTimers();
  });
});
