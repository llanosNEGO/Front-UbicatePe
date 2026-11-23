import { storage, DEFAULT_PREFERENCES } from '../storage/preferences';

describe('Storage & Preferences Module', () => {
  beforeEach(async () => {
    await storage.clearHistory();
  });

  it('generates and persists an anonymous session UUID', async () => {
    const sessionId = await storage.getSessionId();
    expect(sessionId).toBeTruthy();
    expect(typeof sessionId).toBe('string');
  });

  it('reads default preferences when nothing is stored', async () => {
    const prefs = await storage.getPreferences();
    expect(prefs).toEqual(DEFAULT_PREFERENCES);
    expect(prefs.accesible).toBe(false);
    expect(prefs.rutasAlternativas).toBe(true);
  });

  it('updates preferences in storage properly', async () => {
    await storage.setPreferences({
      accesible: true,
      rutasAlternativas: false,
      campusId: 'campus-lima-norte',
    });
    const updated = await storage.getPreferences();
    expect(updated.accesible).toBe(true);
    expect(updated.rutasAlternativas).toBe(false);
    expect(updated.campusId).toBe('campus-lima-norte');
  });

  it('manages navigation history entries', async () => {
    await storage.addHistory({
      id: 'h1',
      texto: '¿Dónde está el pabellón A?',
      fecha: new Date().toISOString(),
      estado: 'completado',
      destino: null,
    });

    const history = await storage.getHistory();
    expect(history.length).toBe(1);
    expect(history[0].texto).toBe('¿Dónde está el pabellón A?');
  });
});
