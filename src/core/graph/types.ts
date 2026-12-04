export type TipoNodo = 'pasillo' | 'puerta' | 'escalera' | 'ascensor' | 'entrada' | 'acceso' | 'bifurcacion';
export type TipoConexion = 'plano' | 'escalera' | 'ascensor' | 'rampa';
export type TipoUbicacion = 'aula' | 'laboratorio' | 'oficina' | 'bano' | 'cafeteria' | 'biblioteca' | 'auditorio' | 'servicio';

export interface Campus {
  id: string;
  nombre: string;
  codigo: string;
  version: string;
}

export interface Zona {
  id: string;
  campus_id: string;
  nombre: string;
}

export interface Pabellon {
  id: string;
  zona_id: string;
  codigo: string;
  nombre: string;
  color?: string;
  color_fondo?: string;
  color_borde?: string;
  color_texto?: string;
}

export interface Nivel {
  id: string;
  pabellon_id: string;
  numero: number;
  nombre: string;
  etiqueta_corta?: string;
  mapa_svg?: string;
}

export interface Nodo {
  id: string;
  nivel_id: string;
  tipo: TipoNodo;
  x: number;
  y: number;
  accesible: boolean;
  etiqueta?: string;
}

export interface Arista {
  id: string;
  origen_id: string;
  destino_id: string;
  distancia_m: number;
  tiempo_s: number;
  tipo: TipoConexion;
  accesible: boolean;
  requiere_autorizacion?: boolean;
}

export interface Ubicacion {
  id: string;
  nivel_id: string;
  codigo: string;
  nombre: string;
  tipo: TipoUbicacion;
  nodo_acceso_id: string;
  es_restringido?: boolean;
  capacidad?: number;
}

export interface UbicacionAlias {
  ubicacion_id: string;
  termino: string;
}

export interface PuntoReferencia {
  id: string;
  nodo_id: string;
  descripcion: string;
}

export interface BloqueoArista {
  id: string;
  arista_id: string;
  motivo: string;
  activo: boolean;
}

export interface CampusDataFixture {
  campus: Campus;
  zonas: Zona[];
  pabellones: Pabellon[];
  niveles: Nivel[];
  nodos: Nodo[];
  aristas: Arista[];
  ubicaciones: Ubicacion[];
  alias: UbicacionAlias[];
  puntos_referencia: PuntoReferencia[];
  bloqueos_arista: BloqueoArista[];
}

export interface RouteStep {
  paso_numero: number;
  instruccion: string;
  distancia_m: number;
  tiempo_s: number;
  tipo: TipoConexion;
  nodo_origen_id: string;
  nodo_destino_id: string;
  nivel_origen_numero: number;
  nivel_destino_numero: number;
  punto_referencia?: string;
}

export interface RouteResult {
  origen_id: string;
  destino_id: string;
  distancia_total_m: number;
  tiempo_total_s: number;
  nodos_ruta: string[];
  aristas_ruta: string[];
  pasos: RouteStep[];
  requiere_cambio_piso: boolean;
  accesible_silla_ruedas: boolean;
}

export interface RouteOptions {
  wheelchair?: boolean;
  blockedEdgeIds?: string[];
}
