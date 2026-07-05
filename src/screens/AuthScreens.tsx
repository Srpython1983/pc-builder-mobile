// src/screens/LoginScreen.tsx
import { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native'
import { useRouter } from 'expo-router'
import { COLORES, ESPACIADO, RADIO } from '../lib/config'
import { Input, Boton, ErrorMsg } from '../components/ui'
import { useAuth } from '../lib/auth-context'

export default function LoginScreen() {
  const router = useRouter()
  const { login } = useAuth()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError]       = useState('')

  const handleLogin = async () => {
    if (!email || !password) { setError('Email y contraseña requeridos.'); return }
    setError(''); setCargando(true)
    try {
      await login(email, password)
      router.replace('/')
    } catch (e: any) {
      setError(e.response?.data?.error || 'Credenciales incorrectas.')
    } finally { setCargando(false) }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={s.scroll} contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.logoBox}>
          <Text style={s.logoEmoji}>💻</Text>
          <Text style={s.logoTitulo}>PC Builder</Text>
          <Text style={s.logoSub}>Accede a tus builds guardadas</Text>
        </View>
        <View style={s.form}>
          {error ? <ErrorMsg mensaje={error} /> : null}
          <Input label="Email" valor={email} onChange={setEmail} tipo="email-address" placeholder="tu@email.com" />
          <Input label="Contraseña" valor={password} onChange={setPassword} seguro placeholder="••••••••" />
          <Boton titulo={cargando ? 'Entrando...' : 'Iniciar sesión'} onPress={handleLogin} cargando={cargando} fullWidth />
          <TouchableOpacity onPress={() => router.push('/registro')} style={s.linkBtn}>
            <Text style={s.linkTexto}>¿No tienes cuenta? <Text style={{ color: COLORES.primario, fontWeight: '700' }}>Regístrate gratis</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

// ─────────────────────────────────────────────
// src/screens/RegistroScreen.tsx
export function RegistroScreen() {
  const router = useRouter()
  const { login } = useAuth()
  const { authAPI } = require('../lib/api')
  const [nombre, setNombre]     = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError]       = useState('')

  const handleRegistro = async () => {
    if (!nombre || !email || !password) { setError('Todos los campos son requeridos.'); return }
    if (password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres.'); return }
    setError(''); setCargando(true)
    try {
      await authAPI.registro({ nombre, email, password })
      await login(email, password)
      router.replace('/')
    } catch (e: any) {
      setError(e.response?.data?.error || 'Error al crear la cuenta.')
    } finally { setCargando(false) }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={s.scroll} contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.logoBox}>
          <Text style={s.logoEmoji}>💻</Text>
          <Text style={s.logoTitulo}>Crear cuenta</Text>
          <Text style={s.logoSub}>Gratis, sin tarjeta de crédito</Text>
        </View>
        <View style={s.form}>
          {error ? <ErrorMsg mensaje={error} /> : null}
          <Input label="Nombre" valor={nombre} onChange={setNombre} placeholder="Tu nombre" />
          <Input label="Email" valor={email} onChange={setEmail} tipo="email-address" placeholder="tu@email.com" />
          <Input label="Contraseña" valor={password} onChange={setPassword} seguro placeholder="Mínimo 6 caracteres" />
          <Boton titulo={cargando ? 'Creando cuenta...' : 'Crear cuenta'} onPress={handleRegistro} cargando={cargando} fullWidth />
          <TouchableOpacity onPress={() => router.push('/login')} style={s.linkBtn}>
            <Text style={s.linkTexto}>¿Ya tienes cuenta? <Text style={{ color: COLORES.primario, fontWeight: '700' }}>Inicia sesión</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

// ─────────────────────────────────────────────
// src/screens/MisBuildsScreen.tsx
export function MisBuildsScreen() {
  const router = useRouter()
  const { estaLogueado, logout } = useAuth()
  const [builds, setBuilds]     = useState<any[]>([])
  const [cargando, setCargando] = useState(true)
  const [eliminando, setEliminando] = useState<string | null>(null)
  const { buildsAPI } = require('../lib/api')

  useEffect(() => {
    if (!estaLogueado) { router.replace('/login'); return }
    buildsAPI.listar()
      .then((d: any) => setBuilds(d.builds || []))
      .catch(() => setBuilds([]))
      .finally(() => setCargando(false))
  }, [estaLogueado])

  const eliminar = async (id: string) => {
    setEliminando(id)
    try {
      await buildsAPI.eliminar(id)
      setBuilds(prev => prev.filter((b: any) => b.id !== id))
    } catch (_) {}
    setEliminando(null)
  }

  if (cargando) return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={COLORES.primario} size="large" />
    </View>
  )

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={s.titulo}>Mis builds</Text>
        <TouchableOpacity onPress={logout} style={{ padding: 8 }}>
          <Text style={{ color: COLORES.error, fontSize: 13 }}>Salir</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: 'row', gap: ESPACIADO.sm }}>
        <TouchableOpacity style={[s.filtroBtn, { backgroundColor: COLORES.primario, borderColor: COLORES.primario, flex: 1 }]} onPress={() => router.push('/auto')}>
          <Text style={{ color: '#fff', fontWeight: '700', textAlign: 'center', fontSize: 13 }}>+ Nueva auto</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.filtroBtn, { flex: 1 }]} onPress={() => router.push('/manual')}>
          <Text style={{ color: COLORES.textoSoft, fontWeight: '700', textAlign: 'center', fontSize: 13 }}>+ Nueva manual</Text>
        </TouchableOpacity>
      </View>

      {builds.length === 0 ? (
        <View style={{ alignItems: 'center', paddingVertical: 60, gap: 8 }}>
          <Text style={{ fontSize: 40 }}>💻</Text>
          <Text style={{ color: COLORES.textoSoft, textAlign: 'center' }}>Todavía no tienes builds guardadas.</Text>
        </View>
      ) : (
        builds.map((b: any) => (
          <View key={b.id} style={s.buildCard}>
            <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push(`/builds/${b.id}`)}>
              <Text style={s.buildNombre} numberOfLines={1}>{b.nombre}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                <Badge texto={b.modo} variante={b.modo === 'auto' ? 'blue' : 'gray'} />
                {b.uso_principal && <Badge texto={b.uso_principal} variante="gray" />}
                {b.total_calculado && <Text style={s.buildTotal}>${b.total_calculado} USD</Text>}
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => eliminar(b.id)} disabled={eliminando === b.id}>
              <Text style={{ color: eliminando === b.id ? COLORES.textoTenue : COLORES.error, fontSize: 18 }}>🗑</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  )
}

// Import necesario para MisBuildsScreen
import { useEffect } from 'react'
import { ActivityIndicator } from 'react-native'

const s = StyleSheet.create({
  scroll:       { backgroundColor: COLORES.fondo },
  container:    { padding: ESPACIADO.lg, paddingBottom: 48, gap: ESPACIADO.md },
  logoBox:      { alignItems: 'center', paddingVertical: ESPACIADO.xxl, gap: ESPACIADO.sm },
  logoEmoji:    { fontSize: 48 },
  logoTitulo:   { fontSize: 26, fontWeight: '800', color: COLORES.texto },
  logoSub:      { fontSize: 14, color: COLORES.textoSoft },
  form:         { gap: ESPACIADO.md },
  linkBtn:      { alignItems: 'center', paddingVertical: ESPACIADO.sm },
  linkTexto:    { fontSize: 14, color: COLORES.textoSoft },
  titulo:       { fontSize: 24, fontWeight: '800', color: COLORES.texto },
  filtroBtn:    { paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIO.md, backgroundColor: COLORES.superficie, borderWidth: 1, borderColor: COLORES.borde },
  buildCard:    { backgroundColor: COLORES.superficie, borderRadius: RADIO.lg, borderWidth: 1, borderColor: COLORES.borde, padding: ESPACIADO.md, flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.md },
  buildNombre:  { fontSize: 15, fontWeight: '700', color: COLORES.texto },
  buildTotal:   { fontSize: 13, fontWeight: '700', color: COLORES.texto },
})
