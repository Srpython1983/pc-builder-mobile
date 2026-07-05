// app/(tabs)/_layout.tsx
// Barra de navegación inferior con 5 tabs

import { Tabs } from 'expo-router'
import { COLORES } from '../../src/lib/config'

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor:   COLORES.primario,
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: COLORES.superficie,
          borderTopColor: COLORES.borde,
          borderTopWidth: 1,
          paddingBottom: 4,
          height: 60,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerStyle:       { backgroundColor: COLORES.superficie },
        headerTintColor:   COLORES.texto,
        headerTitleStyle:  { fontWeight: '700', fontSize: 16 },
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Inicio', tabBarLabel: 'Inicio', tabBarIcon: ({ color }) => <TabIcon emoji="🏠" color={color} /> }}
      />
      <Tabs.Screen
        name="auto"
        options={{ title: 'Automático', tabBarLabel: 'Auto', tabBarIcon: ({ color }) => <TabIcon emoji="✨" color={color} /> }}
      />
      <Tabs.Screen
        name="manual"
        options={{ title: 'Builder Manual', tabBarLabel: 'Manual', tabBarIcon: ({ color }) => <TabIcon emoji="🔧" color={color} /> }}
      />
      <Tabs.Screen
        name="comunidad"
        options={{ title: 'Comunidad', tabBarLabel: 'Comunidad', tabBarIcon: ({ color }) => <TabIcon emoji="👥" color={color} /> }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'Mi perfil', tabBarLabel: 'Perfil', tabBarIcon: ({ color }) => <TabIcon emoji="👤" color={color} /> }}
      />
    </Tabs>
  )
}

// Icono simple con emoji para los tabs
const TabIcon = ({ emoji, color }: { emoji: string; color: string }) => {
  const { Text } = require('react-native')
  return <Text style={{ fontSize: 20, opacity: color === COLORES.primario ? 1 : 0.5 }}>{emoji}</Text>
}
