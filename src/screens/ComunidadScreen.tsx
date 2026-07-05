// src/screens/ComunidadScreen.tsx
import { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { COLORES, ESPACIADO, RADIO } from '../lib/config'
import { Card, Badge } from '../components/ui'
import { buildsAPI } from '../lib/api'
import type { Build } from '../types'

const USOS = ['todos','gaming','diseño','programacion','trabajo','ia','hogar']
const USO_EMOJIS: Record<string,string> = {
  gaming:'🎮', diseño:'🎨', programacion:'💻', trabajo:'📊', ia:'🤖', hogar:'🏠'
}

export default function ComunidadScreen() {
  const router = useRouter()
  const [builds, setBuilds] = useState<Build[]>([])
  const [filtro, setFiltro] = useState('todos')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    setCargando(true)
    buildsAPI.publicas({ uso: filtro === 'todos' ? undefined : filtro, limite: 30 })
      .then(d => setBuilds(d.builds || []))
      .catch(() => setBuilds([]))
      .finally(() => setCargando(false))
  }, [filtro])

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
      <Text style={s.titulo}>👥 Comunidad</Text>
      <Text style={s.subtitulo}>Builds compartidas por otros usuarios.</Text>

      {/* Filtros */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {USOS.map(u => (
          <TouchableOpacity
            key={u}
            onPress={() => setFiltro(u)}
            style={[s.filtroBtn, filtro === u && s.filtroBtnActivo]}
          >
            <Text style={[s.filtroTexto, filtro === u && { color: '#fff' }]}>
              {USO_EMOJIS[u] ? `${USO_EMOJIS[u]} ` : ''}{u === 'todos' ? 'Todos' : u.charAt(0).toUpperCase() + u.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {cargando ? (
        <View style={{ alignItems: 'center', paddingVertical: 60 }}>
          <ActivityIndicator color={COLORES.primario} size="large" />
          <Text style={{ color: COLORES.textoSoft, marginTop: 12 }}>Cargando builds...</Text>
        </View>
      ) : builds.length === 0 ? (
        <View style={{ alignItems: 'center', paddingVertical: 60, gap: 8 }}>
          <Text style={{ fontSize: 40 }}>👥</Text>
          <Text style={{ color: COLORES.textoSoft, textAlign: 'center' }}>
            No hay builds públicas todavía.{'\n'}¡Sé el primero en compartir la tuya!
          </Text>
        </View>
      ) : (
        builds.map(b => (
          <Card key={b.id} onPress={() => router.push(`/builds/${b.id}`)} style={s.buildCard}>
            <View style={s.buildHeader}>
              <View style={{ flex: 1 }}>
                <Text style={s.buildNombre} numberOfLines={1}>{b.nombre}</Text>
                <Text style={s.buildAutor}>por {b.autor || 'Anónimo'}</Text>
              </View>
              <Text style={{ fontSize: 28 }}>{USO_EMOJIS[b.uso_principal || ''] || '🖥️'}</Text>
            </View>
            {b.descripcion && (
              <Text style={s.buildDesc} numberOfLines={2}>{b.descripcion}</Text>
            )}
            <View style={s.buildFooter}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.sm }}>
                <Text style={s.buildVistas}>👁 {b.vistas || 0}</Text>
                {b.total_calculado && (
                  <Text style={s.buildTotal}>${b.total_calculado} USD</Text>
                )}
              </View>
              <Badge texto={b.modo === 'auto' ? 'Auto' : 'Manual'} variante={b.modo === 'auto' ? 'blue' : 'gray'} />
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  )
}

const s = StyleSheet.create({
  scroll:       { backgroundColor: COLORES.fondo },
  container:    { padding: ESPACIADO.lg, paddingBottom: 48, gap: ESPACIADO.md },
  titulo:       { fontSize: 24, fontWeight: '800', color: COLORES.texto },
  subtitulo:    { fontSize: 14, color: COLORES.textoSoft, marginTop: -8 },
  filtroBtn:    { paddingHorizontal: 14, paddingVertical: 7, borderRadius: RADIO.full, backgroundColor: COLORES.superficie, borderWidth: 1, borderColor: COLORES.borde },
  filtroBtnActivo: { backgroundColor: COLORES.primario, borderColor: COLORES.primario },
  filtroTexto:  { fontSize: 13, fontWeight: '600', color: COLORES.textoSoft },
  buildCard:    { gap: ESPACIADO.sm },
  buildHeader:  { flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.md },
  buildNombre:  { fontSize: 15, fontWeight: '700', color: COLORES.texto },
  buildAutor:   { fontSize: 12, color: COLORES.textoTenue, marginTop: 1 },
  buildDesc:    { fontSize: 13, color: COLORES.textoSoft, lineHeight: 18 },
  buildFooter:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  buildVistas:  { fontSize: 12, color: COLORES.textoTenue },
  buildTotal:   { fontSize: 14, fontWeight: '700', color: COLORES.texto },
})
