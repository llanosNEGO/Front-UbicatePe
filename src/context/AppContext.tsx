import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { storage, type Preferences, DEFAULT_PREFERENCES, type HistoryEntry } from '../storage/preferences';
import type { UbicacionCard } from '../types/navegacion';
import { syncApi } from '../api/sync';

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
  setIsAuthenticated: (val: boolean) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionId, setSessionId] = useState<string>('');
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [favorites, setFavorites] = useState<UbicacionCard[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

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
    if (!preferences.campusId) return false;
    try {
      setIsSyncing(true);
      const serverVer = await syncApi.getVersion(preferences.campusId);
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
        setIsAuthenticated,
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
