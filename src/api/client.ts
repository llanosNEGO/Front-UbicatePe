import axios, { AxiosError } from 'axios';
import { ENV } from '../config/env';

export const api = axios.create({
  baseURL: `${ENV.API_URL}${ENV.API_PREFIX}`,
  timeout: ENV.REQUEST_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

/** Token JWT opcional (simplejwt). La app pública funciona sin autenticación. */
let accessToken: string | null = null;
export function setAccessToken(token: string | null) {
  accessToken = token;
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

export type ApiErrorKind = 'network' | 'timeout' | 'not_found' | 'server' | 'client';

export class ApiError extends Error {
  constructor(
    public kind: ApiErrorKind,
    message: string,
    public status?: number,
  ) {
    super(message);
  }
}

export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  const e = err as AxiosError;
  if (e?.code === 'ECONNABORTED') return new ApiError('timeout', 'La solicitud tardó demasiado.');
  if (!e?.response) return new ApiError('network', 'Sin conexión con el servidor.');
  const status = e.response.status;
  if (status === 404) return new ApiError('not_found', 'Recurso no encontrado.', status);
  if (status >= 500) return new ApiError('server', 'Error del servidor.', status);
  return new ApiError('client', 'Solicitud inválida.', status);
}
