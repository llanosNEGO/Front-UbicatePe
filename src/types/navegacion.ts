/**
 * Contrato JSON estándar de navegación entre Django y React Native.
 *
 * NOTA: el backend aún no expone el endpoint del pipeline conversacional
 * (normalización → intención → candidatos → resolución → ruta). Este archivo
 * define la PROPUESTA de formato (Ficha técnica §10: "Definir el formato JSON
 * estándar de respuesta de navegación para React Native"). El backend deberá
 * implementar `POST /api/v1/chat/consultar/` devolviendo `RespuestaConsulta`.
 */
import type { EstadoResultado, TipoConexion, UUID } from './models';

/** Petición enviada por la app al backend. */
export interface ConsultaRequest {
  sesion_uuid: UUID;
  texto: string;
  campus_id?: UUID | null;
  /** Nodo de origen si ya se conoce (manual, QR, NFC). */
  origen_nodo_id?: UUID | null;
  /** Código físico escaneado (QR/NFC) para resolver el origen. */
  origen_codigo_fisico?: string | null;
  /** Si el usuario eligió un candidato en una respuesta ambigua. */
  destino_ubicacion_id?: UUID | null;
  preferencias: {
    accesible: boolean;
    rutas_alternativas: boolean;
  };
}

/** Tarjeta de ubicación (Rich Card). */
export interface UbicacionCard {
  id: UUID;
  nombre: string;
  codigo_ambiente: string | null;
  tipo: string;
  pabellon: string | null;
  pabellon_color?: string | null;
  nivel: string | null;
  referencias: string[];
  imagen_url?: string | null;
  score?: number;
}

export interface NodoRuta {
  id: UUID;
  nivel_id: UUID;
  tipo: string;
  etiqueta: string | null;
  x: number; // normalizado 0..1
  y: number; // normalizado 0..1
}

export interface PasoRuta {
  orden: number;
  instruccion: string;
  tipo_conexion: TipoConexion;
  distancia_metros: number;
  nivel_id: UUID;
  /** Indica que este paso implica un cambio de nivel. */
  cambio_nivel?: boolean;
  punto_referencia?: string | null;
  nodo_desde: UUID;
  nodo_hasta: UUID;
}

export interface TramoNivel {
  nivel_id: UUID;
  nivel_nombre: string;
  pabellon_nombre: string | null;
  mapa: {
    url_imagen: string;
    ancho_px: number;
    alto_px: number;
  } | null;
  /** IDs de nodos de este tramo, en orden. */
  nodos: UUID[];
}

export interface Ruta {
  id?: UUID;
  es_principal: boolean;
  distancia_total_metros: number;
  tiempo_estimado_seg: number;
  cantidad_pasos: number;
  accesible: boolean;
  nodos: NodoRuta[];
  pasos: PasoRuta[];
  tramos: TramoNivel[];
  advertencias: string[];
}

/** Respuesta estándar del backend para una consulta del chat. */
export interface RespuestaConsulta {
  consulta_id: UUID | null;
  estado: EstadoResultado | 'requiere_origen';
  intencion: string | null;
  mensaje: string;
  origen?: UbicacionCard | null;
  destino?: UbicacionCard | null;
  /** Presente cuando estado === 'ambiguo'. */
  candidatos?: UbicacionCard[];
  /** Ruta principal primero; luego alternativas. */
  rutas?: Ruta[];
  tiempo_respuesta_ms?: number;
}
