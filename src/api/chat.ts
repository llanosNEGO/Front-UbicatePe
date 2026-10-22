import { api, toApiError } from './client';
import type { ConsultaRequest, RespuestaConsulta } from '../types/navegacion';
import type { ConsultaHistorial, Intencion, Paginated, UUID } from '../types/models';

export const chatApi = {
  /**
   * Envía la consulta conversacional para interpretar intención, resolver origen/destino
   * y calcular la ruta con croquis.
   * Si el backend aún no tiene el pipeline activo en /chat/consultar/,
   * se maneja de forma tolerante.
   */
  async enviarConsulta(payload: ConsultaRequest): Promise<RespuestaConsulta> {
    try {
      const { data } = await api.post<RespuestaConsulta>('/chat/consultar/', payload);
      return data;
    } catch (err) {
      throw toApiError(err);
    }
  },

  async listIntenciones(): Promise<Paginated<Intencion>> {
    try {
      const { data } = await api.get<Paginated<Intencion>>('/chat/intenciones/');
      return data;
    } catch (err) {
      throw toApiError(err);
    }
  },

  async listHistorial(sesion_uuid?: UUID): Promise<Paginated<ConsultaHistorial>> {
    try {
      const { data } = await api.get<Paginated<ConsultaHistorial>>('/chat/consultas/', {
        params: { sesion_uuid },
      });
      return data;
    } catch (err) {
      throw toApiError(err);
    }
  },

  async calificarConsulta(
    consultaId: UUID,
    feedback: { usuario_confirmo?: boolean; usuario_util?: boolean; abandono?: boolean },
  ): Promise<void> {
    try {
      await api.patch(`/chat/consultas/${consultaId}/`, feedback);
    } catch (err) {
      throw toApiError(err);
    }
  },
};
