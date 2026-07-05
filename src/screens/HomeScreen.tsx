// src/screens/HomeScreen.tsx
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { COLORES, ESPACIADO, RADIO } from '../lib/config'
import { Card } from '../components/ui'
import { useAuth } from '../lib/auth-context'

const FEATURES = [
  { emoji: '💰', titulo: 'Precios en tiempo real', desc: 'Actualizados desde Newegg, Amazon y MercadoLibre.' },
  { emoji: '🛡️', titulo: 'Compatibilidad garantizada', desc: 'Socket, RAM, form factor y wattaje verificados.' },
  { emoji: '👥', titulo: 'Comunidad de builds', desc: 'Comparte y descubre builds de otros usuarios.' },
]

export default function HomeScreen() {
  const router = useRouter()
  const { estaLogueado, usuario } = useAuth()

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>

      {/* Hero */}
      <View style={s.hero}>
        <View style={s.heroBadge}>
          <Text style={s.heroBadgeText}>⚡ Precios actualizados en tiempo real</Text>
        </View>
        <Text style={s.heroTitulo}>
          Arma tu PC ideal{'\n'}
          <Text style={{ color: COLORES.primario }}>sin complicaciones</Text>
        </Text>
        <Text style={s.heroSubtitulo}>
          Describe qué quieres hacer con tu PC y nosotros encontramos los mejores componentes dentro de tu presupuesto.
        </Text>
      </View>

      {/* Botones principales */}
      <View style={s.botonesHero}>
        <TouchableOpacity style={[s.btnHero, { backgroundColor: COLORES.primario }]} onPress={() => router.push('/auto')}>
          <Text style={s.btnHeroEmoji}>✨</Text>
          <View style={{ flex: 1 }}>
            <Text style={[s.btnHeroLabel, { color: '#fff' }]}>Modo automático</Text>
            <Text style={[s.btnHeroSub, { color: 'rgba(255,255,255,0.75)' }]}>Describe tu PC ideal</Text>
          </View>
          <Text style={{ color: '#fff', fontSize: 18 }}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[s.btnHero, { backgroundColor: COLORES.superficie, borderWidth: 1, borderColor: COLORES.borde }]} onPress={() => router.push('/manual')}>
          <Text style={s.btnHeroEmoji}>🔧</Text>
          <View style={{ flex: 1 }}>
            <Text style={[s.btnHeroLabel, { color: COLORES.texto }]}>Modo manual</Text>
            <Text style={[s.btnHeroSub, { color: COLORES.textoTenue }]}>Para expertos</Text>
          </View>
          <Text style={{ color: COLORES.textoTenue, fontSize: 18 }}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Features */}
      <Text style={s.seccionTitulo}>¿Por qué PC Builder?</Text>
      <View style={s.features}>
        {FEATURES.map((f, i) => (
          <Card key={i} style={s.featureCard}>
            <Text style={s.featureEmoji}>{f.emoji}</Text>
            <Text style={s.featureTitulo}>{f.titulo}</Text>
            <Text style={s.featureDesc}>{f.desc}</Text>
          </Card>
        ))}
      </View>

      {/* CTA comunidad */}
      <TouchableOpacity style={s.ctaComunidad} onPress={() => router.push('/comunidad')}>
        <View>
          <Text style={s.ctaTitulo}>Comunidad de builds</Text>
          <Text style={s.ctaDesc}>Inspírate en configuraciones de otros usuarios</Text>
        </View>
        <Text style={{ fontSize: 24 }}>👥</Text>
      </TouchableOpacity>

      {/* CTA login si no está logueado */}
      {!estaLogueado && (
        <View style={s.ctaLogin}>
          <Text style={s.ctaLoginTexto}>Regístrate gratis para guardar tus builds</Text>
          <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
            <TouchableOpacity style={[s.btnSmall, { backgroundColor: COLORES.primario }]} onPress={() => router.push('/registro')}>
              <Text style={{ color: '#fff', fontWeight: '600', fontSize: 13 }}>Crear cuenta</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.btnSmall, { backgroundColor: 'transparent', borderWidth: 1, borderColor: COLORES.borde }]} onPress={() => router.push('/login')}>
              <Text style={{ color: COLORES.textoSoft, fontWeight: '600', fontSize: 13 }}>Iniciar sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

    </ScrollView>
  )
}

const s = StyleSheet.create({
  scroll:         { backgroundColor: COLORES.fondo },
  container:      { padding: ESPACIADO.lg, paddingBottom: 40, gap: ESPACIADO.xl },
  hero:           { alignItems: 'center', paddingVertical: ESPACIADO.xl, gap: ESPACIADO.md },
  heroBadge:      { backgroundColor: COLORES.primarioSoft, paddingHorizontal: 12, paddingVertical: 5, borderRadius: RADIO.full },
  heroBadgeText:  { color: COLORES.primario, fontSize: 12, fontWeight: '600' },
  heroTitulo:     { fontSize: 30, fontWeight: '800', color: COLORES.texto, textAlign: 'center', lineHeight: 38 },
  heroSubtitulo:  { fontSize: 15, color: COLORES.textoSoft, textAlign: 'center', lineHeight: 22 },
  botonesHero:    { gap: ESPACIADO.sm },
  btnHero:        { flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.md, padding: ESPACIADO.lg, borderRadius: RADIO.xl },
  btnHeroEmoji:   { fontSize: 28 },
  btnHeroLabel:   { fontSize: 16, fontWeight: '700' },
  btnHeroSub:     { fontSize: 12, marginTop: 2 },
  seccionTitulo:  { fontSize: 18, fontWeight: '700', color: COLORES.texto },
  features:       { gap: ESPACIADO.sm },
  featureCard:    { flexDirection: 'row', alignItems: 'flex-start', gap: ESPACIADO.md, padding: ESPACIADO.md },
  featureEmoji:   { fontSize: 24, marginTop: 2 },
  featureTitulo:  { fontSize: 14, fontWeight: '700', color: COLORES.texto, marginBottom: 2 },
  featureDesc:    { fontSize: 13, color: COLORES.textoSoft, lineHeight: 18 },
  ctaComunidad:   { backgroundColor: COLORES.primarioSoft, borderRadius: RADIO.xl, padding: ESPACIADO.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ctaTitulo:      { fontSize: 15, fontWeight: '700', color: COLORES.texto, marginBottom: 2 },
  ctaDesc:        { fontSize: 12, color: COLORES.textoSoft },
  ctaLogin:       { backgroundColor: COLORES.superficie, borderRadius: RADIO.xl, padding: ESPACIADO.lg, gap: ESPACIADO.md, borderWidth: 1, borderColor: COLORES.borde, alignItems: 'center' },
  ctaLoginTexto:  { fontSize: 14, color: COLORES.textoSoft, textAlign: 'center' },
  btnSmall:       { paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIO.md },
})
