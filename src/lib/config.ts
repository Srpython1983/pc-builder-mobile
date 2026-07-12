// src/lib/config.ts
// Configuración central de la app

// Cambia esta URL por la IP de tu servidor cuando pruebes en dispositivo físico.
// En emulador Android: usar 10.0.2.2 en vez de localhost
// En dispositivo físico: usar la IP local de tu PC (ej: 192.168.1.100)

export const API_URL = __DEV__
  ? 'http://10.0.2.2:3000'   // emulador Android
  : 'https://pc-builder-api-production.up.railway.app'       // producción (cambiar cuando despliegues)

// Colores del tema — reutilizados en todos los componentes
export const COLORES = {
  primario:    '#2563EB',
  primarioSoft:'#EFF6FF',
  secundario:  '#7C3AED',
  secSoft:     '#F5F3FF',
  fondo:       '#F8FAFC',
  superficie:  '#FFFFFF',
  borde:       '#E2E8F0',
  bordeClaro:  '#F1F5F9',
  texto:       '#0F172A',
  textoSoft:   '#475569',
  textoTenue:  '#94A3B8',
  exito:       '#16A34A',
  exitoSoft:   '#F0FDF4',
  alerta:      '#D97706',
  alertaSoft:  '#FFFBEB',
  error:       '#DC2626',
  errorSoft:   '#FEF2F2',
}

// Espaciado consistente
export const ESPACIADO = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32,
}

// Radios de borde
export const RADIO = {
  sm: 6, md: 10, lg: 14, xl: 18, full: 9999,
}
