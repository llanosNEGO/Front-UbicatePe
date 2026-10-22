/**
 * Base local SQLite para el modo offline completo (Ficha técnica §6).
 * Replica un subconjunto del catálogo + grafo necesario para buscar
 * ubicaciones y (en una fase posterior) calcular rutas sin conexión.
 */
import * as SQLite from 'expo-sqlite';
import type { Arista, Nivel, Nodo, Pabellon, Ubicacion } from '../types/models';

const DB_NAME = 'brujula.db';
const SCHEMA_VERSION = 1;

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await migrate(db);
      return db;
    })();
  }
  return dbPromise;
}

async function migrate(db: SQLite.SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  if (current >= SCHEMA_VERSION) return;

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS pabellones (
      id TEXT PRIMARY KEY NOT NULL,
      zona_id TEXT,
      nombre TEXT NOT NULL,
      codigo TEXT
    );
    CREATE TABLE IF NOT EXISTS niveles (
      id TEXT PRIMARY KEY NOT NULL,
      pabellon_id TEXT,
      numero INTEGER,
      nombre TEXT
    );
    CREATE TABLE IF NOT EXISTS ubicaciones (
      id TEXT PRIMARY KEY NOT NULL,
      nivel_id TEXT,
      codigo_ambiente TEXT,
      nombre_oficial TEXT NOT NULL,
      tipo TEXT,
      descripcion TEXT,
      alias_texto TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_ubic_nombre ON ubicaciones(nombre_oficial);
    CREATE TABLE IF NOT EXISTS nodos (
      id TEXT PRIMARY KEY NOT NULL,
      nivel_id TEXT,
      tipo TEXT,
      etiqueta TEXT,
      coord_x REAL,
      coord_y REAL,
      accesible INTEGER
    );
    CREATE TABLE IF NOT EXISTS aristas (
      id TEXT PRIMARY KEY NOT NULL,
      nodo_origen_id TEXT,
      nodo_destino_id TEXT,
      tipo_conexion TEXT,
      distancia_metros REAL,
      tiempo_estimado_seg INTEGER,
      accesible INTEGER,
      requiere_autorizacion INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_aristas_origen ON aristas(nodo_origen_id);
    PRAGMA user_version = ${SCHEMA_VERSION};
  `);
}

export const localDb = {
  async replaceCatalog(data: {
    pabellones: Pabellon[];
    niveles: Nivel[];
    ubicaciones: Ubicacion[];
    nodos: Nodo[];
    aristas: Arista[];
  }) {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await db.execAsync(
        'DELETE FROM pabellones; DELETE FROM niveles; DELETE FROM ubicaciones; DELETE FROM nodos; DELETE FROM aristas;',
      );
      for (const p of data.pabellones) {
        await db.runAsync('INSERT INTO pabellones VALUES (?,?,?,?)', p.id, p.zona, p.nombre, p.codigo);
      }
      for (const n of data.niveles) {
        await db.runAsync('INSERT INTO niveles VALUES (?,?,?,?)', n.id, n.pabellon, n.numero, n.nombre);
      }
      for (const u of data.ubicaciones) {
        const alias = (u.aliases ?? []).map((a) => a.termino_normalizado).join(' ');
        await db.runAsync(
          'INSERT INTO ubicaciones VALUES (?,?,?,?,?,?,?)',
          u.id, u.nivel, u.codigo_ambiente, u.nombre_oficial, u.tipo, u.descripcion, alias,
        );
      }
      for (const n of data.nodos) {
        await db.runAsync(
          'INSERT INTO nodos VALUES (?,?,?,?,?,?,?)',
          n.id, n.nivel, n.tipo, n.etiqueta, Number(n.coord_x), Number(n.coord_y),
          n.accesible_silla_ruedas ? 1 : 0,
        );
      }
      for (const a of data.aristas) {
        await db.runAsync(
          'INSERT INTO aristas VALUES (?,?,?,?,?,?,?,?)',
          a.id, a.nodo_origen, a.nodo_destino, a.tipo_conexion, Number(a.distancia_metros),
          a.tiempo_estimado_seg, a.accesible_silla_ruedas ? 1 : 0, a.requiere_autorizacion ? 1 : 0,
        );
      }
    });
  },

  /** Búsqueda local simple (fallback offline). */
  async searchUbicaciones(term: string, limit = 10) {
    const db = await getDb();
    const like = `%${term}%`;
    return db.getAllAsync<{
      id: string;
      nombre_oficial: string;
      codigo_ambiente: string | null;
      tipo: string;
      nivel_nombre: string | null;
      pabellon_nombre: string | null;
    }>(
      `SELECT u.id, u.nombre_oficial, u.codigo_ambiente, u.tipo,
              n.nombre AS nivel_nombre, p.nombre AS pabellon_nombre
         FROM ubicaciones u
         LEFT JOIN niveles n ON n.id = u.nivel_id
         LEFT JOIN pabellones p ON p.id = n.pabellon_id
        WHERE u.nombre_oficial LIKE ? OR u.codigo_ambiente LIKE ? OR u.alias_texto LIKE ?
        LIMIT ?`,
      like, like, like, limit,
    );
  },
};
