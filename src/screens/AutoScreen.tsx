// src/screens/AutoScreen.tsx
import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, TextInput, Linking,
} from 'react-native'
import { COLORES, ESPACIADO, RADIO } from '../lib/config'
import { Card, Boton, Badge, ErrorMsg } from '../components/ui'
import { recomendadorAPI, buildsAPI } from '../lib/api'
import { useAuth } from '../lib/auth-context'
import { useRouter } from 'expo-router'
import type { ResultadoAuto } from '../types'
import { CATEGORIA_LABELS, CATEGORIA_ICONOS } from '../types'

const USOS = [
  { id: 'gaming',       label: 'Gaming',        emoji: '🎮' },
  { id: 'diseño',       label: 'Diseño',         emoji: '🎨' },
  { id: 'programacion', label: 'Programación',   emoji: '💻' },
  { id: 'ia',           label: 'IA / ML',         emoji: '🤖' },
  { id: 'trabajo',      label: 'Trabajo',         emoji: '📊' },
  { id: 'hogar',        label: 'Hogar',           emoji: '🏠' },
]

export default function AutoScreen() {
  const router = useRouter()
  const { estaLogueado } = useAuth()

  const [uso, setUso]               = useState('')
  const [presupuesto, setPresupuesto] = useState(800)
  const [descripcion, setDescripcion] = useState('')
  const [cargando, setCargando]     = useState(false)
  const [resultado, setResultado]   = useState<ResultadoAuto | null>(null)
  const [error, setError]           = useState('')
  const [guardando, setGuardando]   = useState(false)
  const [guardado, setGuardado]     = useState(false)

  const pasos = [300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1500, 2000, 2500, 3000]

  const bajarPresupuesto = () => {
    const idx = pasos.indexOf(presupuesto)
    if (idx > 0) setPresupuesto(pasos[idx - 1])
  }
  const subirPresupuesto = () => {
    const idx = pasos.indexOf(presupuesto)
    if (idx < pasos.length - 1) setPresupuesto(pasos[idx + 1])
  }

  const generar = async () => {
    if (!descripcion && !uso) {
      setError('Elige un uso o escribe para qué usarás tu PC.')
      return
    }
    setError('')
    setCargando(true)
    setResultado(null)
    try {
      const texto = descripcion || `PC para ${uso}`
      const data  = await recomendadorAPI.auto({ descripcion: texto, presupuesto })
      setResultado(data)
    } catch (e: any) {
      setError(e.response?.data?.error || 'Error generando recomendación.')
    } finally {
      setCargando(false)
    }
  }

  const guardar = async () => {
    if (!resultado || !estaLogueado) return
    setGuardando(true)
    try {
      const componentes: Record<string, string> = {}
      for (const c of resultado.componentes) componentes[c.categoria] = c.id
      await buildsAPI.crear({
        nombre: `PC ${resultado.perfil_detectado.uso} $${presupuesto}`,
        uso_principal: resultado.perfil_detectado.uso,
        presupuesto_meta: presupuesto,
        modo: 'auto', es_publica: false, componentes,
      })
      setGuardado(true)
    } catch (_) {
      setError('Error guardando la build.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">

      <Text style={s.titulo}>✨ Modo automático</Text>
      <Text style={s.subtitulo}>Cuéntanos qué quieres y armamos tu PC ideal.</Text>

      {/* Selector de uso */}
      <Text style={s.label}>¿Para qué usarás tu PC?</Text>
      <View style={s.usoGrid}>
        {USOS.map(u => (
          <TouchableOpacity
            key={u.id}
            onPress={() => { setUso(u.id); setDescripcion(u.label) }}
            style={[s.usoCard, uso === u.id && s.usoCardActivo]}
          >
            <Text style={s.usoEmoji}>{u.emoji}</Text>
            <Text style={[s.usoLabel, uso === u.id && { color: COLORES.primario }]}>{u.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Descripción libre */}
      <Text style={s.label}>O descríbelo con tus palabras</Text>
      <TextInput
        style={s.textarea}
        placeholder="Ej: quiero jugar Cyberpunk a 1440p sin gastar más de $800..."
        placeholderTextColor={COLORES.textoTenue}
        value={descripcion}
        onChangeText={t => { setDescripcion(t); setUso('') }}
        multiline numberOfLines={3}
      />

      {/* Presupuesto */}
      <Text style={s.label}>Presupuesto</Text>
      <Card style={s.presupuestoCard}>
        <TouchableOpacity onPress={bajarPresupuesto} style={s.presBtn}>
          <Text style={s.presBtnText}>−</Text>
        </TouchableOpacity>
        <Text style={s.presValor}>${presupuesto} USD</Text>
        <TouchableOpacity onPress={subirPresupuesto} style={s.presBtn}>
          <Text style={s.presBtnText}>+</Text>
        </TouchableOpacity>
      </Card>

      {error ? <ErrorMsg mensaje={error} /> : null}

      <Boton
        titulo={cargando ? 'Analizando...' : 'Generar recomendación'}
        onPress={generar}
        cargando={cargando}
        deshabilitado={!descripcion && !uso}
        fullWidth
        style={{ marginTop: ESPACIADO.sm }}
      />

      {/* Resultado */}
      {resultado && (
        <View style={{ gap: ESPACIADO.md, marginTop: ESPACIADO.md }}>

          {/* Resumen */}
          <Card style={s.resumenCard}>
            <View style={{ flex: 1 }}>
              <Text style={s.resumenUso}>
                {resultado.perfil_detectado.uso.charAt(0).toUpperCase() + resultado.perfil_detectado.uso.slice(1)}
                {' · '}{resultado.perfil_detectado.nivel} rendimiento
              </Text>
              <Text style={s.resumenExplicacion}>{resultado.explicacion}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', marginTop: ESPACIADO.md }}>
              <Text style={s.resumenTotal}>${resultado.total_real}</Text>
              <Text style={s.resumenAhorro}>Ahorro ${resultado.ahorro}</Text>
              <Badge
                texto={resultado.compatible ? '✓ Compatible' : '⚠ Revisar'}
                variante={resultado.compatible ? 'green' : 'amber'}
              />
            </View>
          </Card>

          {/* Advertencias */}
          {resultado.advertencias.map((a, i) => (
            <View key={i} style={[s.advertencia, { backgroundColor: a.es_error ? COLORES.errorSoft : COLORES.alertaSoft }]}>
              <Text style={{ color: a.es_error ? COLORES.error : COLORES.alerta, fontSize: 13 }}>
                {a.es_error ? '✗ ' : '⚠ '}{a.mensaje}
              </Text>
            </View>
          ))}

          {/* Lista componentes */}
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            {resultado.componentes.map((comp, i) => {
              const label = CATEGORIA_LABELS[comp.categoria as keyof typeof CATEGORIA_LABELS] || comp.categoria
              const icono = CATEGORIA_ICONOS[comp.categoria as keyof typeof CATEGORIA_ICONOS] || '🔧'
              return (
                <TouchableOpacity
                  key={comp.id}
                  style={[s.compRow, i < resultado.componentes.length - 1 && s.compRowBorder]}
                  onPress={() => comp.url_producto && Linking.openURL(comp.url_producto)}
                >
                  <View style={s.compIcono}>
                    <Text style={{ fontSize: 20 }}>{icono}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.compCat}>{label}</Text>
                    <Text style={s.compNombre} numberOfLines={1}>{comp.nombre}</Text>
                    <Text style={s.compMarca}>{comp.marca}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={s.compPrecio}>${comp.precio_usd}</Text>
                    {comp.en_oferta && <Badge texto="Oferta" variante="green" />}
                    {comp.tienda && <Text style={s.compTienda}>{comp.tienda}</Text>}
                  </View>
                </TouchableOpacity>
              )
            })}
          </Card>

          {/* Acciones */}
          <View style={{ flexDirection: 'row', gap: ESPACIADO.sm }}>
            {estaLogueado ? (
              <Boton
                titulo={guardado ? '✓ Guardado' : 'Guardar build'}
                onPress={guardar}
                cargando={guardando}
                deshabilitado={guardado}
                style={{ flex: 1 }}
              />
            ) : (
              <Boton
                titulo="Inicia sesión para guardar"
                onPress={() => router.push('/login')}
                variante="secondary"
                style={{ flex: 1 }}
              />
            )}
            <Boton
              titulo="Nueva búsqueda"
              onPress={() => { setResultado(null); setGuardado(false); setUso(''); setDescripcion('') }}
              variante="secondary"
              style={{ flex: 1 }}
            />
          </View>
        </View>
      )}

    </ScrollView>
  )
}

const s = StyleSheet.create({
  scroll:            { backgroundColor: COLORES.fondo },
  container:         { padding: ESPACIADO.lg, paddingBottom: 48, gap: ESPACIADO.md },
  titulo:            { fontSize: 24, fontWeight: '800', color: COLORES.texto },
  subtitulo:         { fontSize: 14, color: COLORES.textoSoft, marginTop: -8 },
  label:             { fontSize: 13, fontWeight: '600', color: COLORES.textoSoft },
  usoGrid:           { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACIADO.sm },
  usoCard:           { width: '30%', padding: ESPACIADO.md, borderRadius: RADIO.lg, backgroundColor: COLORES.superficie, borderWidth: 1, borderColor: COLORES.borde, alignItems: 'center', gap: 4 },
  usoCardActivo:     { borderColor: COLORES.primario, backgroundColor: COLORES.primarioSoft },
  usoEmoji:          { fontSize: 24 },
  usoLabel:          { fontSize: 12, fontWeight: '600', color: COLORES.textoSoft, textAlign: 'center' },
  textarea:          { backgroundColor: COLORES.superficie, borderWidth: 1, borderColor: COLORES.borde, borderRadius: RADIO.md, padding: ESPACIADO.md, fontSize: 14, color: COLORES.texto, textAlignVertical: 'top', minHeight: 72 },
  presupuestoCard:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: ESPACIADO.md },
  presBtn:           { width: 40, height: 40, borderRadius: RADIO.md, backgroundColor: COLORES.primarioSoft, alignItems: 'center', justifyContent: 'center' },
  presBtnText:       { fontSize: 22, color: COLORES.primario, fontWeight: '700', lineHeight: 28 },
  presValor:         { fontSize: 22, fontWeight: '800', color: COLORES.texto },
  resumenCard:       { gap: ESPACIADO.sm },
  resumenUso:        { fontSize: 16, fontWeight: '700', color: COLORES.texto, textTransform: 'capitalize' },
  resumenExplicacion:{ fontSize: 13, color: COLORES.textoSoft, lineHeight: 18 },
  resumenTotal:      { fontSize: 28, fontWeight: '800', color: COLORES.texto },
  resumenAhorro:     { fontSize: 13, color: COLORES.exito, fontWeight: '600', marginBottom: 4 },
  advertencia:       { borderRadius: RADIO.md, padding: ESPACIADO.md },
  compRow:           { flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.md, padding: ESPACIADO.md },
  compRowBorder:     { borderBottomWidth: 1, borderBottomColor: COLORES.bordeClaro },
  compIcono:         { width: 44, height: 44, backgroundColor: COLORES.fondo, borderRadius: RADIO.md, alignItems: 'center', justifyContent: 'center' },
  compCat:           { fontSize: 10, color: COLORES.textoTenue, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  compNombre:        { fontSize: 13, fontWeight: '700', color: COLORES.texto },
  compMarca:         { fontSize: 11, color: COLORES.textoTenue },
  compPrecio:        { fontSize: 15, fontWeight: '800', color: COLORES.texto },
  compTienda:        { fontSize: 10, color: COLORES.textoTenue },
})
