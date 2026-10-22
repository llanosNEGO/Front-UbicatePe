/**
 * Tipos que reflejan los modelos/serializers del backend Django (api/v1).
 * Mantener sincronizado con back/<app>/serializers.py.
 */

export type UUID = string;

/** Respuesta paginada estándar de DRF (PageNumberPagination). */
export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

interface BaseEntity {
  id: UUID;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

// ---------- campus ----------
export interface Campus extends BaseEntity {
  nombre: string;
  descripcion: string | null;
}

export interface Zona extends BaseEntity {
  campus: UUID;
  campus_nombre?: string;
  nombre: string;
  descripcion: string | null;
}

export interface Pabellon extends BaseEntity {
  zona: UUID;
  zona_nombre?: string;
  nombre: string;
  codigo: string;
  referencia_ubicacion: string | null;
}

export interface Nivel extends BaseEntity {
  pabellon: UUID;
  pabellon_nombre?: string;
  pabellon_codigo?: string;
  numero: number;
  nombre: string;
  descripcion: string | null;
}

export interface MapaNivel extends BaseEntity {
  nivel: UUID;
  titulo: string;
  url_imagen: string;
  ancho_px: number;
  alto_px: number;
  es_principal: boolean;
  version_mapa: number;
}

export interface UbicacionAlias extends BaseEntity {
  ubicacion: UUID;
  termino: string;
  termino_normalizado: string;
  tipo_alias: string;
  prioridad: number;
}

export interface MultimediaUbicacion {
  id: UUID;
  ubicacion: UUID;
  titulo: string;
  url_imagen: string;
  tipo: string;
  es_principal: boolean;
  orden_visualizacion: number;
  is_active: boolean;
}

export interface Ubicacion extends BaseEntity {
  nivel: UUID;
  codigo_ambiente: string | null;
  nombre_oficial: string;
  tipo: string;
  descripcion: string | null;
  aliases?: UbicacionAlias[];
  multimedia?: MultimediaUbicacion[];
}

// ---------- navigation ----------
export type TipoNodo = 'pasillo' | 'escalera' | 'ascensor' | 'entrada' | 'interseccion' | string;
export type TipoConexion = 'pasillo' | 'escalera' | 'ascensor' | 'rampa' | string;

export interface PuntoReferencia {
  id: UUID;
  nodo: UUID;
  nombre: string;
  tipo: string;
  descripcion: string | null;
  is_active: boolean;
}

export interface MetodoOrigen {
  id: UUID;
  nodo: UUID;
  tipo: 'QR' | 'NFC' | 'Beacon' | 'manual' | string;
  codigo_fisico: string;
  descripcion: string | null;
  is_active: boolean;
}

export interface Nodo extends BaseEntity {
  nivel: UUID;
  tipo: TipoNodo;
  etiqueta: string | null;
  descripcion: string | null;
  /** Coordenadas normalizadas 0..1 (DRF serializa Decimal como string). */
  coord_x: string | number;
  coord_y: string | number;
  accesible_silla_ruedas: boolean;
  puntos_referencia?: PuntoReferencia[];
  metodos_origen?: MetodoOrigen[];
}

export interface Arista extends BaseEntity {
  nodo_origen: UUID;
  nodo_destino: UUID;
  tipo_conexion: TipoConexion;
  distancia_metros: string | number;
  tiempo_estimado_seg: number | null;
  accesible_silla_ruedas: boolean;
  requiere_autorizacion: boolean;
}

export interface BloqueoArista {
  id: UUID;
  arista: UUID;
  fecha_inicio: string;
  fecha_fin: string;
  motivo: string;
  is_active: boolean;
}

// ---------- chat ----------
export type EstadoResultado =
  | 'pendiente'
  | 'resuelto'
  | 'ambiguo'
  | 'no_encontrado'
  | 'no_entendido'
  | 'sin_ruta'
  | 'bloqueada'
  | string;

export interface Intencion {
  codigo: string;
  nombre: string;
  descripcion: string | null;
  is_active: boolean;
}

export interface ConsultaRuta {
  id: UUID;
  consulta: UUID;
  es_principal: boolean;
  distancia_total_metros: string | number;
  tiempo_estimado_seg: number | null;
  cantidad_pasos: number;
  nodos_ruta: unknown[];
  instrucciones: unknown[];
  advertencias: unknown[];
}

export interface ConsultaHistorial {
  id: UUID;
  sesion_uuid: UUID;
  consulta_texto: string;
  consulta_normalizada: string | null;
  intencion: string | null;
  origen_nodo: UUID | null;
  destino_ubicacion: UUID | null;
  score_ganador: string | null;
  estado_resultado: EstadoResultado;
  usuario_confirmo: boolean | null;
  usuario_util: boolean | null;
  abandono: boolean;
  tiempo_respuesta_ms: number | null;
  fecha_hora: string;
}

// ---------- sync ----------
export interface CampusVersion {
  campus: UUID;
  campus_nombre?: string;
  version_global: number;
  updated_at: string;
}
