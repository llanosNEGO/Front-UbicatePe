import { api, toApiError } from './client';
import type { Arista, MetodoOrigen, Nodo, Paginated, UUID } from '../types/models';

export const navigationApi = {
  async listNodos(nivel_id?: UUID, search?: string): Promise<Paginated<Nodo>> {
    try {
      const { data } = await api.get<Paginated<Nodo>>('/navigation/nodos/', {
        params: { nivel_id, search },
      });
      return data;
    } catch (err) {
      throw toApiError(err);
    }
  },
  async listAristas(page = 1): Promise<Paginated<Arista>> {
    try {
      const { data } = await api.get<Paginated<Arista>>('/navigation/aristas/', {
        params: { page },
      });
      return data;
    } catch (err) {
      throw toApiError(err);
    }
  },
  async listMetodosOrigen(): Promise<Paginated<MetodoOrigen>> {
    try {
      const { data } = await api.get<Paginated<MetodoOrigen>>('/navigation/metodos-origen/');
      return data;
    } catch (err) {
      throw toApiError(err);
    }
  },
};
