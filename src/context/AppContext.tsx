import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { storage, type Preferences, DEFAULT_PREFERENCES, type HistoryEntry } from '../storage/preferences';
import type { UbicacionCard } from '../types/navegacion';
import { syncApi } from '../api/sync';
import { ENV } from '../config/env';
import usersFixture from '../data/users_fixture.json';
import {
  type OriginPoint,
  getDefaultOriginPoint,
} from '../components/navigation/OriginPickerModal';
import {
  type AuthTabRole,
  type UserAccount,
  normalizeEmail,
  validateEmailByRole,
} from '../core/auth/authValidation';

export type { OriginPoint };
export { getDefaultOriginPoint };

interface AuthResult {
  ok: boolean;
  error?: string;
  user?: UserAccount;
}

interface RegisterParams {
  nombre: string;
  correo: string;
  password: string;
  role: AuthTabRole;
}

interface AppContextType {
  sessionId: string;
  preferences: Preferences;
  updatePreferences: (p: Partial<Preferences>) => Promise<void>;
  favorites: UbicacionCard[];
  toggleFavorite: (u: UbicacionCard) => Promise<void>;
  isFavorite: (id: string) => boolean;
  history: HistoryEntry[];
  addHistoryEntry: (entry: Omit<HistoryEntry, 'id' | 'fecha'>) => Promise<void>;
  clearHistory: () => Promise<void>;
  isSyncing: boolean;
  checkCampusUpdates: () => Promise<boolean>;
  isAuthenticated: boolean;
  isAuthHydrated: boolean;
  setIsAuthenticated: (val: boolean) => void;
  currentUser: UserAccount | null;
  loginUser: (email: string, password: string, role: AuthTabRole) => AuthResult;
  registerUser: (params: RegisterParams) => Promise<AuthResult>;
  logoutUser: () => void;
  selectedOrigin: OriginPoint;
  setSelectedOrigin: (origin: OriginPoint) => void;
}

const SEED_USERS: UserAccount[] = (usersFixture as UserAccount[]).map((u) => ({
  ...u,
  correo: normalizeEmail(u.correo),
}));

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionId, setSessionId] = useState<string>('');
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [favorites, setFavorites] = useState<UbicacionCard[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthHydrated, setIsAuthHydrated] = useState<boolean>(false);
  const [users, setUsers] = useState<UserAccount[]>(SEED_USERS);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [selectedOrigin, setSelectedOrigin] = useState<OriginPoint>(() => getDefaultOriginPoint());

  useEffect(() => {
    (async () => {
      const sId = await storage.getSessionId();
      setSessionId(sId);
      const prefs = await storage.getPreferences();
      setPreferences(prefs);
      const favs = await storage.getFavorites();
      setFavorites(favs);
      const hist = await storage.getHistory();
      setHistory(hist);
      const savedUsers = await storage.getUsers();
      if (savedUsers.length > 0) {
        const merged = [...SEED_USERS];
        for (const saved of savedUsers) {
          const email = normalizeEmail(saved.correo);
          if (!merged.some((u) => normalizeEmail(u.correo) === email)) {
            merged.push({ ...saved, correo: email });
          }
        }
        setUsers(merged);
      }
      const savedUser = await storage.getCurrentUser();
      if (savedUser) {
        setCurrentUser(savedUser);
        setIsAuthenticated(true);
      }
      setIsAuthHydrated(true);
    })();
  }, []);

  const updatePreferences = async (p: Partial<Preferences>) => {
    const updated = { ...preferences, ...p };
    setPreferences(updated);
    await storage.setPreferences(updated);
  };

  const isFavorite = useCallback(
    (id: string) => favorites.some((f) => f.id === id),
    [favorites]
  );

  const toggleFavorite = async (u: UbicacionCard) => {
    let next: UbicacionCard[];
    if (isFavorite(u.id)) {
      next = favorites.filter((f) => f.id !== u.id);
    } else {
      next = [...favorites, u];
    }
    setFavorites(next);
    await storage.setFavorites(next);
  };

  const addHistoryEntry = async (entry: Omit<HistoryEntry, 'id' | 'fecha'>) => {
    const fullEntry: HistoryEntry = {
      ...entry,
      id: Math.random().toString(36).substring(2, 9),
      fecha: new Date().toISOString(),
    };
    await storage.addHistory(fullEntry);
    setHistory((prev) => [fullEntry, ...prev]);
  };

  const clearHistory = async () => {
    await storage.clearHistory();
    setHistory([]);
  };

  const checkCampusUpdates = async (): Promise<boolean> => {
    const campusId = preferences.campusId || ENV.CAMPUS_ID;
    if (!campusId) return false;
    try {
      setIsSyncing(true);
      const serverVer = await syncApi.getVersion(campusId);
      const localVer = await storage.getCampusVersion();
      if (localVer === null || serverVer.version_global > localVer) {
        await storage.setCampusVersion(serverVer.version_global);
        return true; // Requiere o aplicó actualización
      }
      return false;
    } catch {
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  const loginUser = useCallback(
    (email: string, password: string, role: AuthTabRole): AuthResult => {
      const check = validateEmailByRole(email, role);
      if (!check.valid) {
        return { ok: false, error: check.error };
      }
      if (!password.trim()) {
        return { ok: false, error: 'Ingresa tu contraseña.' };
      }
      const normalized = normalizeEmail(email);
      const found = users.find(
        (u) => normalizeEmail(u.correo) === normalized && u.password === password
      );
      if (!found) {
        return { ok: false, error: 'Correo o contraseña incorrectos.' };
      }
      setCurrentUser(found);
      setIsAuthenticated(true);
      void storage.setCurrentUser(found);
      return { ok: true, user: found };
    },
    [users]
  );

  const registerUser = useCallback(
    async ({ nombre, correo, password, role }: RegisterParams): Promise<AuthResult> => {
      const cleanName = nombre.trim();
      if (!cleanName) {
        return { ok: false, error: 'Ingresa tu nombre completo.' };
      }
      const check = validateEmailByRole(correo, role);
      if (!check.valid || !check.tipo) {
        return { ok: false, error: check.error };
      }
      if (password.length < 6) {
        return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
      }
      const normalized = normalizeEmail(correo);
      if (users.some((u) => normalizeEmail(u.correo) === normalized)) {
        return { ok: false, error: 'Este correo ya está registrado.' };
      }
      const newUser: UserAccount = {
        id: `usr-${Date.now()}`,
        nombre: cleanName,
        correo: normalized,
        password,
        tipo: check.tipo,
      };
      const nextUsers = [...users, newUser];
      setUsers(nextUsers);
      await storage.setUsers(nextUsers);
      await storage.setCurrentUser(newUser);
      setCurrentUser(newUser);
      setIsAuthenticated(true);
      return { ok: true, user: newUser };
    },
    [users]
  );

  const logoutUser = useCallback(() => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    void storage.clearCurrentUser();
  }, []);

  return (
    <AppContext.Provider
      value={{
        sessionId,
        preferences,
        updatePreferences,
        favorites,
        toggleFavorite,
        isFavorite,
        history,
        addHistoryEntry,
        clearHistory,
        isSyncing,
        checkCampusUpdates,
        isAuthenticated,
        isAuthHydrated,
        setIsAuthenticated,
        currentUser,
        loginUser,
        registerUser,
        logoutUser,
        selectedOrigin,
        setSelectedOrigin,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
