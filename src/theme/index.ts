export const colors = {
  // Nueva paleta extraída del prototipo Brújula Universitaria
  navy: '#0E1B2C',
  teal: '#1FC8B2',
  tealSoft: '#D5F5F0',
  tealDark: '#0B6E62',
  graySoft: '#E6ECF2',
  bgApp: '#F3F6F9',
  textDark: '#0E1B2C',
  textMuted: '#566579',
  textLight: '#B4C0CE',
  coralLight: '#FFE3DE',
  coral: '#C2321E',
  pinCoral: '#FF6B57',

  // Compatibilidad con código previo
  primary: '#0E1B2C',
  primaryDark: '#081320',
  primaryLight: '#D5F5F0',
  accent: '#1FC8B2',
  background: '#F3F6F9',
  surface: '#FFFFFF',
  text: '#0E1B2C',
  border: '#E6ECF2',
  success: '#1FC8B2',
  warning: '#E37400',
  danger: '#C2321E',
  userBubble: '#0E1B2C',
  botBubble: '#FFFFFF',
  routeLine: '#0E1B2C',
  origin: '#0E1B2C',
  destination: '#FF6B57',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 6, md: 12, lg: 18, '2xl': 20, '3xl': 24, pill: 999 } as const;

export { default as tw } from './tailwind';

