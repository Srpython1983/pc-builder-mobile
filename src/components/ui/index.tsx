// src/components/ui/index.tsx
// Componentes base reutilizados en toda la app

import {
  View, Text, TouchableOpacity, TextInput,
  ActivityIndicator, StyleSheet, ViewStyle, TextStyle,
} from 'react-native'
import { COLORES, ESPACIADO, RADIO } from '../../lib/config'

// ─── BUTTON ──────────────────────────────────────
interface BtnProps {
  titulo: string
  onPress: () => void
  variante?: 'primary' | 'secondary' | 'ghost' | 'danger'
  tamaño?: 'sm' | 'md' | 'lg'
  cargando?: boolean
  deshabilitado?: boolean
  icono?: React.ReactNode
  fullWidth?: boolean
  style?: ViewStyle
}

export const Boton = ({
  titulo, onPress, variante = 'primary', tamaño = 'md',
  cargando, deshabilitado, icono, fullWidth, style,
}: BtnProps) => {
  const estilosVariante = {
    primary:   { bg: COLORES.primario,   texto: '#fff' },
    secondary: { bg: '#fff',              texto: COLORES.texto,     borde: COLORES.borde },
    ghost:     { bg: 'transparent',       texto: COLORES.textoSoft },
    danger:    { bg: COLORES.errorSoft,   texto: COLORES.error },
  }[variante]

  const padding = { sm: 8, md: 12, lg: 16 }[tamaño]
  const fontSize = { sm: 13, md: 15, lg: 16 }[tamaño]

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={deshabilitado || cargando}
      style={[
        {
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
          gap: 6, paddingVertical: padding, paddingHorizontal: padding * 1.5,
          borderRadius: RADIO.md, backgroundColor: estilosVariante.bg,
          borderWidth: (estilosVariante as any).borde ? 1 : 0,
          borderColor: (estilosVariante as any).borde,
          opacity: deshabilitado || cargando ? 0.55 : 1,
          ...(fullWidth && { width: '100%' }),
        },
        style,
      ]}
    >
      {cargando
        ? <ActivityIndicator size="small" color={estilosVariante.texto} />
        : icono
      }
      <Text style={{ color: estilosVariante.texto, fontSize, fontWeight: '600' }}>
        {titulo}
      </Text>
    </TouchableOpacity>
  )
}

// ─── CARD ────────────────────────────────────────
export const Card = ({
  children, style, onPress,
}: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void }) => {
  const estilos = {
    backgroundColor: COLORES.superficie,
    borderRadius: RADIO.lg,
    borderWidth: 1,
    borderColor: COLORES.borde,
    padding: ESPACIADO.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  }

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} style={[estilos, style]} activeOpacity={0.85}>
        {children}
      </TouchableOpacity>
    )
  }

  return <View style={[estilos, style]}>{children}</View>
}

// ─── BADGE ───────────────────────────────────────
type BadgeVariante = 'green' | 'blue' | 'amber' | 'red' | 'gray' | 'purple'

const BADGE_COLORES: Record<BadgeVariante, { bg: string; texto: string }> = {
  green:  { bg: COLORES.exitoSoft,   texto: COLORES.exito },
  blue:   { bg: COLORES.primarioSoft, texto: COLORES.primario },
  amber:  { bg: COLORES.alertaSoft,  texto: COLORES.alerta },
  red:    { bg: COLORES.errorSoft,   texto: COLORES.error },
  gray:   { bg: '#F1F5F9',           texto: COLORES.textoSoft },
  purple: { bg: COLORES.secSoft,     texto: COLORES.secundario },
}

export const Badge = ({
  texto, variante = 'gray',
}: { texto: string; variante?: BadgeVariante }) => {
  const c = BADGE_COLORES[variante]
  return (
    <View style={{
      backgroundColor: c.bg, paddingHorizontal: 8, paddingVertical: 3,
      borderRadius: RADIO.full, alignSelf: 'flex-start',
    }}>
      <Text style={{ color: c.texto, fontSize: 11, fontWeight: '600' }}>{texto}</Text>
    </View>
  )
}

// ─── INPUT ───────────────────────────────────────
interface InputProps {
  valor: string
  onChange: (v: string) => void
  placeholder?: string
  tipo?: 'default' | 'email-address' | 'numeric' | 'phone-pad'
  seguro?: boolean
  multiline?: boolean
  lineas?: number
  label?: string
  error?: string
  style?: ViewStyle
}

export const Input = ({
  valor, onChange, placeholder, tipo = 'default',
  seguro, multiline, lineas, label, error, style,
}: InputProps) => (
  <View style={[{ gap: 4 }, style]}>
    {label && (
      <Text style={{ fontSize: 13, fontWeight: '600', color: COLORES.textoSoft }}>
        {label}
      </Text>
    )}
    <TextInput
      value={valor}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={COLORES.textoTenue}
      keyboardType={tipo}
      secureTextEntry={seguro}
      multiline={multiline}
      numberOfLines={lineas}
      style={{
        backgroundColor: COLORES.superficie,
        borderWidth: 1,
        borderColor: error ? COLORES.error : COLORES.borde,
        borderRadius: RADIO.md,
        paddingHorizontal: ESPACIADO.md,
        paddingVertical: ESPACIADO.sm + 2,
        fontSize: 15,
        color: COLORES.texto,
        ...(multiline && { textAlignVertical: 'top', minHeight: lineas ? lineas * 24 : 80 }),
      }}
    />
    {error && (
      <Text style={{ fontSize: 12, color: COLORES.error }}>{error}</Text>
    )}
  </View>
)

// ─── SEPARADOR ───────────────────────────────────
export const Separador = ({ style }: { style?: ViewStyle }) => (
  <View style={[{ height: 1, backgroundColor: COLORES.bordeClaro }, style]} />
)

// ─── MENSAJE DE ERROR ────────────────────────────
export const ErrorMsg = ({ mensaje }: { mensaje: string }) => (
  <View style={{
    backgroundColor: COLORES.errorSoft, borderRadius: RADIO.md,
    padding: ESPACIADO.md, flexDirection: 'row', alignItems: 'center', gap: 8,
  }}>
    <Text style={{ fontSize: 16 }}>⚠️</Text>
    <Text style={{ color: COLORES.error, fontSize: 13, flex: 1 }}>{mensaje}</Text>
  </View>
)

// ─── SKELETON LOADER ─────────────────────────────
export const Skeleton = ({ altura = 20, style }: { altura?: number; style?: ViewStyle }) => (
  <View style={[{
    height: altura, backgroundColor: '#F1F5F9',
    borderRadius: RADIO.md, overflow: 'hidden',
  }, style]} />
)
