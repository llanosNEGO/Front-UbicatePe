import { api, toApiError } from './client';
import type {
  Campus,
  MapaNivel,
  Nivel,
  Pabellon,
  Paginated,
  UUID,
  Ubicacion,
  Zona,
} from '../types/models';

async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  try {
    const { data } = await api.get<T>(url, { params });
    return data;
  } catch (err) {
    throw toApiError(err);
  }
}

export const campusApi = {
  listCampus: () => get<Paginated<Campus>>('/campus/campuses/'),
  listZonas: (campus_id?: UUID) => get<Paginated<Zona>>('/campus/zonas/', { campus_id }),
  listPabellones: (zona_id?: UUID) =>
    get<Paginated<Pabellon>>('/campus/pabellones/', { zona_id }),
  listNiveles: (pabellon_id?: UUID) =>
    get<Paginated<Nivel>>('/campus/niveles/', { pabellon_id }),
  getNivel: (id: UUID) => get<Nivel>(`/campus/niveles/${id}/`),
  listMapas: (nivel_id: UUID) => get<Paginated<MapaNivel>>('/campus/mapas/', { nivel_id }),
  searchUbicaciones: (search: string, page = 1) =>
    get<Paginated<Ubicacion>>('/campus/ubicaciones/', { search, page }),
  listUbicaciones: (nivel_id?: UUID, page = 1) =>
    get<Paginated<Ubicacion>>('/campus/ubicaciones/', { nivel_id, page }),
  getUbicacion: (id: UUID) => get<Ubicacion>(`/campus/ubicaciones/${id}/`),
};
