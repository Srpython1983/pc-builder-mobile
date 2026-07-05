// src/screens/ManualScreen.tsx
import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, FlatList, Linking,
} from 'react-native'
import { COLORES, ESPACIADO, RADIO } from '../lib/config'
import { Card, Badge, Boton, ErrorMsg } from '../components/ui'
import { recomendadorAPI, buildsAPI } from '../lib/api'
import { useAuth } from '../lib/auth-context'
import { useRouter } from 'expo-router'
import type { Componente, CategoriaSlug } from '../types'
import { CATEGORIAS_ORDEN, CATEGORIA_LABELS, CATEGORIA_ICONOS } from '../types'

const DESBLOQUEA: Partial<Record<CategoriaSlug, CategoriaSlug[]>> = {
  motherboard: ['cpu', 'ram'],
  cpu:         ['cooler'],
  ram:         ['gpu', 'storage'],
  gpu:         ['psu'],
  psu:         ['case'],
}

export default function ManualScreen() {
  const router = useRouter()
  const { estaLogueado } = useAuth()

  const [elegidos, setElegidos]           = useState<Partial<Record<CategoriaSlug, Componente>>>({})
  const [desbloqueadas, setDesbloqueadas] = useState<CategoriaSlug[]>(['motherboard'])
  const [expandida, setExpandida]         = useState<CategoriaSlug | null>('motherboard')
  const [candidatos, setCandidatos]       = useState<Partial<Record<CategoriaSlug, Componente[]>>>({})
  const [cargandoCat, setCargandoCat]     = useState<CategoriaSlug | null>(null)
  const [advertencias, setAdvertencias]   = useState<any[]>([])
  const [guardando, setGuardando]         = useState(false)
  const [guardado, setGuardado]           = useState(false)
  const [error, setError]                 = useState('')

  const total = Object.values(elegidos).reduce((s, c) => s + (c?.precio_usd || 0), 0)
  const totalComp = Object.keys(elegidos).length

  const cargarCandidatos = async (cat: CategoriaSlug) => {
    if (candidatos[cat]) return
    setCargandoCat(cat)
    try {
      const ids: Record<string, string> = {}
      for (const [k, v] of Object.entries(elegidos)) if (v) ids[k] = v.id
      const data = await recomendadorAPI.filtrarCompatibles({ categoria_objetivo: cat, elegidos: ids })
      setCandidatos(prev => ({ ...prev, [cat]: data.compatibles || [] }))
    } catch (_) {
      setCandidatos(prev => ({ ...prev, [cat]: [] }))
    } finally {
      setCargandoCat(null)
    }
  }

  const toggleCategoria = (cat: CategoriaSlug) => {
    if (!desbloqueadas.includes(cat)) return
    if (expandida === cat) {
      setExpandida(null)
    } else {
      setExpandida(cat)
      cargarCandidatos(cat)
    }
  }

  const elegir = async (cat: CategoriaSlug, comp: Componente) => {
    const nuevos = { ...elegidos, [cat]: comp }
    setElegidos(nuevos)

    // Desbloquear siguientes
    const nuevasDesbl = [...desbloqueadas]
    for (const sig of DESBLOQUEA[cat] || []) {
      if (!nuevasDesbl.includes(sig)) nuevasDesbl.push(sig)
    }
    setDesbloqueadas(nuevasDesbl)

    // Limpiar candidatos que dependen de esta
    setCandidatos(prev => {
      const n = { ...prev }
      for (const sig of DESBLOQUEA[cat] || []) delete n[sig]
      return n
    })

    // Abrir siguiente automáticamente
    const sig = (DESBLOQUEA[cat] || [])[0]
    if (sig) {
      setExpandida(sig)
      setTimeout(() => cargarCandidatos(sig), 150)
    } else {
      setExpandida(null)
    }

    // Verificar compatibilidad
    if (Object.keys(nuevos).length >= 2) {
      const ids: Record<string, string> = {}
      for (const [k, v] of Object.entries(nuevos)) if (v) ids[k] = v.id
      try {
        const v = await recomendadorAPI.verificar(ids)
        setAdvertencias(v.problemas || [])
      } catch (_) {}
    }
  }

  const quitar = (cat: CategoriaSlug) => {
    const n = { ...elegidos }
    delete n[cat]
    setElegidos(n)
    const dependen = DESBLOQUEA[cat] || []
    setDesbloqueadas(prev => prev.filter(c => !dependen.includes(c) || c === cat))
    setAdvertencias([])
  }

  const guardar = async () => {
    if (!estaLogueado || !totalComp) return
    setGuardando(true)
    setError('')
    try {
      const ids: Record<string, string> = {}
      for (const [k, v] of Object.entries(elegidos)) if (v) ids[k] = v.id
      await buildsAPI.crear({ nombre: 'Mi build manual', modo: 'manual', es_publica: false, componentes: ids })
      setGuardado(true)
    } catch (_) {
      setError('Error guardando la build.')
    } finally {
      setGuardando(false)
    }
  }

  const progreso = Math.round((totalComp / CATEGORIAS_ORDEN.length) * 100)

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">

      <Text style={s.titulo}>🔧 Builder manual</Text>
      <Text style={s.subtitulo}>Elige cada componente. Solo verás opciones compatibles.</Text>

      {/* Barra progreso */}
      <Card style={s.progresoCard}>
        <View style={s.progresoRow}>
          <Text style={s.progresoTexto}>{totalComp}/{CATEGORIAS_ORDEN.length} componentes</Text>
          <Text style={s.progresoTotal}>${total.toFixed(0)} USD</Text>
        </View>
        <View style={s.progresoBar}>
          <View style={[s.progresoFill, { width: `${progreso}%` as any }]} />
        </View>
      </Card>

      {/* Advertencias */}
      {advertencias.map((a, i) => (
        <View key={i} style={[s.advertencia, { backgroundColor: a.es_error ? COLORES.errorSoft : COLORES.alertaSoft }]}>
          <Text style={{ color: a.es_error ? COLORES.error : COLORES.alerta, fontSize: 13 }}>
            {a.es_error ? '✗ ' : '⚠ '}{a.mensaje}
          </Text>
        </View>
      ))}

      {/* Slots */}
      {CATEGORIAS_ORDEN.map(cat => {
        const elegido   = elegidos[cat]
        const bloqueado = !desbloqueadas.includes(cat)
        const abierto   = expandida === cat
        const lista     = candidatos[cat] || []
        const cargando  = cargandoCat === cat
        const icono     = CATEGORIA_ICONOS[cat]
        const label     = CATEGORIA_LABELS[cat]

        return (
          <View key={cat} style={[s.slot, elegido && s.slotActivo, bloqueado && s.slotBloqueado]}>

            {/* Cabecera del slot */}
            <TouchableOpacity
              onPress={() => toggleCategoria(cat)}
              disabled={bloqueado}
              style={s.slotHeader}
              activeOpacity={0.7}
            >
              <View style={[s.slotIcono, elegido && s.slotIconoActivo]}>
                <Text style={{ fontSize: 20 }}>{icono}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.slotLabel}>{label}</Text>
                {elegido ? (
                  <Text style={s.slotValor} numberOfLines={1}>{elegido.nombre}</Text>
                ) : bloqueado ? (
                  <Text style={s.slotVacio}>Elige los anteriores primero</Text>
                ) : (
                  <Text style={s.slotVacio}>Toca para elegir</Text>
                )}
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                {elegido && <Text style={s.slotPrecio}>${elegido.precio_usd}</Text>}
                <Text style={{ fontSize: 16, color: COLORES.textoTenue }}>
                  {bloqueado ? '🔒' : elegido ? '✓' : abierto ? '▲' : '▼'}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Lista desplegable */}
            {abierto && !bloqueado && (
              <View style={s.slotLista}>
                {cargando ? (
                  <View style={s.slotCargando}>
                    <ActivityIndicator color={COLORES.primario} />
                    <Text style={s.slotCargandoTexto}>Filtrando opciones compatibles...</Text>
                  </View>
                ) : lista.length === 0 ? (
                  <View style={s.slotCargando}>
                    <Text style={{ color: COLORES.textoTenue, fontSize: 13 }}>
                      Sin opciones. Cambia la selección anterior.
                    </Text>
                  </View>
                ) : (
                  lista.map(comp => (
                    <TouchableOpacity
                      key={comp.id}
                      onPress={() => elegir(cat, comp)}
                      style={[s.compItem, elegido?.id === comp.id && s.compItemElegido]}
                    >
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <Text style={s.compNombre} numberOfLines={1}>{comp.nombre}</Text>
                          {comp.en_oferta && <Badge texto="Oferta" variante="green" />}
                          {elegido?.id === comp.id && <Badge texto="Elegido" variante="blue" />}
                        </View>
                        <Text style={s.compMarca}>{comp.marca} · {comp.modelo}</Text>
                        {comp.razon && (
                          <Text style={s.compRazon}>✓ {comp.razon}</Text>
                        )}
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={s.compPrecio}>${comp.precio_usd}</Text>
                        {comp.tienda && <Text style={s.compTienda}>{comp.tienda}</Text>}
                        {comp.url_producto && (
                          <TouchableOpacity onPress={() => Linking.openURL(comp.url_producto!)}>
                            <Text style={{ color: COLORES.primario, fontSize: 11 }}>Ver ↗</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </TouchableOpacity>
                  ))
                )}

                {/* Quitar */}
                {elegido && (
                  <TouchableOpacity onPress={() => quitar(cat)} style={s.quitarBtn}>
                    <Text style={{ color: COLORES.error, fontSize: 13 }}>✕ Quitar {label}</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        )
      })}

      {/* Acciones finales */}
      {totalComp >= 2 && (
        <Card style={{ gap: ESPACIADO.md }}>
          <View>
            <Text style={{ fontSize: 15, fontWeight: '700', color: COLORES.texto }}>
              {totalComp} componentes · ${total.toFixed(0)} USD
            </Text>
            <Text style={{ fontSize: 12, color: COLORES.textoSoft, marginTop: 2 }}>
              {advertencias.filter(a => a.es_error).length === 0
                ? '✓ Sin conflictos de compatibilidad'
                : '⚠ Hay conflictos, revisa arriba'}
            </Text>
          </View>
          {error ? <ErrorMsg mensaje={error} /> : null}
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
              <Boton titulo="Inicia sesión para guardar" onPress={() => router.push('/login')} variante="secondary" style={{ flex: 1 }} />
            )}
          </View>
        </Card>
      )}

    </ScrollView>
  )
}

const s = StyleSheet.create({
  scroll:            { backgroundColor: COLORES.fondo },
  container:         { padding: ESPACIADO.lg, paddingBottom: 48, gap: ESPACIADO.md },
  titulo:            { fontSize: 24, fontWeight: '800', color: COLORES.texto },
  subtitulo:         { fontSize: 14, color: COLORES.textoSoft, marginTop: -8 },
  progresoCard:      { gap: ESPACIADO.sm },
  progresoRow:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progresoTexto:     { fontSize: 13, color: COLORES.textoSoft },
  progresoTotal:     { fontSize: 20, fontWeight: '800', color: COLORES.texto },
  progresoBar:       { height: 6, backgroundColor: COLORES.bordeClaro, borderRadius: RADIO.full, overflow: 'hidden' },
  progresoFill:      { height: '100%', backgroundColor: COLORES.secundario, borderRadius: RADIO.full },
  advertencia:       { borderRadius: RADIO.md, padding: ESPACIADO.md },
  slot:              { backgroundColor: COLORES.superficie, borderRadius: RADIO.lg, borderWidth: 1, borderColor: COLORES.borde, overflow: 'hidden' },
  slotActivo:        { borderColor: '#A78BFA' },
  slotBloqueado:     { opacity: 0.5 },
  slotHeader:        { flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.md, padding: ESPACIADO.md },
  slotIcono:         { width: 44, height: 44, backgroundColor: COLORES.fondo, borderRadius: RADIO.md, alignItems: 'center', justifyContent: 'center' },
  slotIconoActivo:   { backgroundColor: COLORES.secSoft },
  slotLabel:         { fontSize: 11, color: COLORES.textoTenue, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  slotValor:         { fontSize: 14, fontWeight: '700', color: COLORES.texto, marginTop: 1 },
  slotVacio:         { fontSize: 13, color: COLORES.textoTenue, fontStyle: 'italic', marginTop: 1 },
  slotPrecio:        { fontSize: 15, fontWeight: '800', color: COLORES.texto, marginBottom: 2 },
  slotLista:         { borderTopWidth: 1, borderTopColor: COLORES.bordeClaro },
  slotCargando:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: ESPACIADO.xl },
  slotCargandoTexto: { fontSize: 13, color: COLORES.textoSoft },
  compItem:          { flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.md, padding: ESPACIADO.md, borderBottomWidth: 1, borderBottomColor: COLORES.bordeClaro },
  compItemElegido:   { backgroundColor: COLORES.secSoft },
  compNombre:        { fontSize: 14, fontWeight: '600', color: COLORES.texto, flex: 1 },
  compMarca:         { fontSize: 11, color: COLORES.textoTenue, marginTop: 2 },
  compRazon:         { fontSize: 11, color: COLORES.exito, marginTop: 2 },
  compPrecio:        { fontSize: 15, fontWeight: '800', color: COLORES.texto },
  compTienda:        { fontSize: 10, color: COLORES.textoTenue, marginTop: 1 },
  quitarBtn:         { padding: ESPACIADO.md, alignItems: 'center' },
})
