/**
 * AsyncStorage: configuración, preferencias y datos pequeños de sesión
 * (Ficha técnica §3 y §6).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import type { UbicacionCard } from '../types/navegacion';
import type { UserAccount } from '../core/auth/authValidation';

const KEYS = {
  sessionId: 'brujula:session_id',
  preferences: 'brujula:preferences',
  favorites: 'brujula:favorites',
  history: 'brujula:history',
  campusVersion: 'brujula:campus_version',
  users: 'brujula:users',
  currentUser: 'brujula:current_user',
} as const;

export interface Preferences {
  accesible: boolean;
  rutasAlternativas: boolean;
  campusId: string | null;
}

export const DEFAULT_PREFERENCES: Preferences = {
  accesible: false,
  rutasAlternativas: true,
  campusId: null,
};

export interface HistoryEntry {
  id: string;
  texto: string;
  fecha: string;
  destino?: UbicacionCard | null;
  estado: string;
}

const MAX_HISTORY = 50;

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJSON(key: string, value: unknown) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  /** UUID de sesión anónima, enviado como `sesion_uuid` en consultas. */
  async getSessionId(): Promise<string> {
    let id = await AsyncStorage.getItem(KEYS.sessionId);
    if (!id) {
      id = randomUUID();
      await AsyncStorage.setItem(KEYS.sessionId, id);
    }
    return id;
  },

  getPreferences: () => readJSON<Preferences>(KEYS.preferences, DEFAULT_PREFERENCES),
  setPreferences: (p: Preferences) => writeJSON(KEYS.preferences, p),

  getFavorites: () => readJSON<UbicacionCard[]>(KEYS.favorites, []),
  setFavorites: (f: UbicacionCard[]) => writeJSON(KEYS.favorites, f),

  getHistory: () => readJSON<HistoryEntry[]>(KEYS.history, []),
  async addHistory(entry: HistoryEntry) {
    const list = await storage.getHistory();
    await writeJSON(KEYS.history, [entry, ...list].slice(0, MAX_HISTORY));
  },
  clearHistory: () => AsyncStorage.removeItem(KEYS.history),

  async getCampusVersion(): Promise<number | null> {
    const raw = await AsyncStorage.getItem(KEYS.campusVersion);
    return raw ? Number(raw) : null;
  },
  setCampusVersion: (v: number) => AsyncStorage.setItem(KEYS.campusVersion, String(v)),

  getUsers: () => readJSON<UserAccount[]>(KEYS.users, []),
  setUsers: (u: UserAccount[]) => writeJSON(KEYS.users, u),

  getCurrentUser: () => readJSON<UserAccount | null>(KEYS.currentUser, null),
  setCurrentUser: (u: UserAccount) => writeJSON(KEYS.currentUser, u),
  clearCurrentUser: () => AsyncStorage.removeItem(KEYS.currentUser),
};
