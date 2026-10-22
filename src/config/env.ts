/**
 * Configuración de entorno. Las variables EXPO_PUBLIC_* se leen en build time
 * desde el archivo .env del proyecto front (ver .env.example).
 *
 * En dispositivo físico usa la IP LAN de tu PC (ej. http://192.168.1.50:8000),
 * en emulador Android usa http://10.0.2.2:8000.
 */
export const ENV = {
  API_URL: process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000',
  API_PREFIX: '/api/v1',
  CAMPUS_ID: process.env.EXPO_PUBLIC_CAMPUS_ID ?? null,
  REQUEST_TIMEOUT_MS: 10000,
} as const;
