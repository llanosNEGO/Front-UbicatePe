import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react-native';
import LoginScreen from '../app/login';
import RegistroScreen from '../app/registro';
import { validateEmailByRole } from '../core/auth/authValidation';

// Mock expo-router
const mockReplace = jest.fn();
const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: mockPush,
    back: mockBack,
  }),
}));

const mockSetIsAuthenticated = jest.fn();
const mockLoginUser = jest.fn();
const mockRegisterUser = jest.fn();

jest.mock('../context/AppContext', () => ({
  useApp: () => ({
    isAuthenticated: false,
    setIsAuthenticated: mockSetIsAuthenticated,
    loginUser: mockLoginUser,
    registerUser: mockRegisterUser,
  }),
}));

describe('Auth Validation Rules (UPN Estudiante, Docente y Visitante)', () => {
  it('accepts valid UPN student email N00000000@upn.pe', () => {
    const res = validateEmailByRole('N00000000@upn.pe', 'estudiante');
    expect(res.valid).toBe(true);
    expect(res.tipo).toBe('estudiante');
  });

  it('accepts valid UPN teacher email nombre.apellido@upn.edu.pe', () => {
    const res = validateEmailByRole('carlos.mendoza@upn.edu.pe', 'estudiante');
    expect(res.valid).toBe(true);
    expect(res.tipo).toBe('docente');
  });

  it('rejects generic email or wrong code in Estudiante / Docente role', () => {
    expect(validateEmailByRole('juan@gmail.com', 'estudiante').valid).toBe(false);
    expect(validateEmailByRole('N12345@upn.pe', 'estudiante').valid).toBe(false);
    expect(validateEmailByRole('carlos@upn.edu.pe', 'estudiante').valid).toBe(false);
  });

  it('accepts any valid email in Visitante / Externo role', () => {
    const res = validateEmailByRole('persona@gmail.com', 'visitante');
    expect(res.valid).toBe(true);
    expect(res.tipo).toBe('visitante');
    expect(validateEmailByRole('invalido', 'visitante').valid).toBe(false);
  });
});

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
    expect(screen.getByText(/Crear cuenta/)).toBeTruthy();
  }, 15000);

  it('allows switching between student/teacher and visitor roles', async () => {
    await render(<LoginScreen />);
    await fireEvent.press(screen.getByText('Visitante / Externo'));
    expect(screen.getByPlaceholderText('correo@ejemplo.com')).toBeTruthy();

    await fireEvent.press(screen.getByText('Estudiante / Docente'));
    expect(
      screen.getByPlaceholderText('N00000000@upn.pe o nombre.apellido@upn.edu.pe')
    ).toBeTruthy();
  });

  it('navigates to tabs and sets authenticated state when continuing as guest', async () => {
    await render(<LoginScreen />);
    await fireEvent.press(screen.getByText('Continuar como invitado'));

    expect(mockSetIsAuthenticated).toHaveBeenCalledWith(true);
    expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
  });

  it('navigates to tabs on valid login submit and shows error on failure', async () => {
    mockLoginUser.mockReturnValueOnce({
      ok: false,
      error: 'Correo o contraseña incorrectos.',
    });

    await render(<LoginScreen />);
    const emailInput = screen.getByPlaceholderText(
      'N00000000@upn.pe o nombre.apellido@upn.edu.pe'
    );
    const passInput = screen.getByPlaceholderText('Contraseña de red del campus');
    const loginBtn = screen.getByText('Iniciar sesión');

    await fireEvent.changeText(emailInput, 'N00000000@upn.pe');
    await fireEvent.changeText(passInput, 'wrong');
    await fireEvent.press(loginBtn);

    expect(screen.getByText('Correo o contraseña incorrectos.')).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();

    mockLoginUser.mockReturnValueOnce({ ok: true });
    await fireEvent.changeText(passInput, '123456');
    await fireEvent.press(loginBtn);

    expect(mockLoginUser).toHaveBeenLastCalledWith('N00000000@upn.pe', '123456', 'estudiante');
    expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
  });

  it('navigates to /registro when pressing Crear cuenta', async () => {
    await render(<LoginScreen />);
    await fireEvent.press(screen.getByText(/Crear cuenta/));
    expect(mockPush).toHaveBeenCalledWith('/registro');
  });
});

describe('RegistroScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('validates password match and calls registerUser on submit', async () => {
    mockRegisterUser.mockResolvedValueOnce({ ok: true });

    await render(<RegistroScreen />);
    const nameInput = screen.getByPlaceholderText('Nombre completo');
    const emailInput = screen.getByPlaceholderText(
      'N00000000@upn.pe o nombre.apellido@upn.edu.pe'
    );
    const passInput = screen.getByPlaceholderText('Contraseña (mín. 6 caracteres)');
    const confirmInput = screen.getByPlaceholderText('Confirmar contraseña');
    const submitBtn = screen.getByText('Registrarse');

    await fireEvent.changeText(nameInput, 'Juan Perez');
    await fireEvent.changeText(emailInput, 'N00000000@upn.pe');
    await fireEvent.changeText(passInput, '123456');
    await fireEvent.changeText(confirmInput, '999999');
    await fireEvent.press(submitBtn);

    expect(screen.getByText('Las contraseñas no coinciden.')).toBeTruthy();
    expect(mockRegisterUser).not.toHaveBeenCalled();

    await fireEvent.changeText(confirmInput, '123456');
    await fireEvent.press(submitBtn);

    expect(mockRegisterUser).toHaveBeenCalledWith({
      nombre: 'Juan Perez',
      correo: 'N00000000@upn.pe',
      password: '123456',
      role: 'estudiante',
    });
    expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
  });
});
