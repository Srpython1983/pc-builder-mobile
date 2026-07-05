// app/_layout.tsx
// Layout raíz: envuelve toda la app con los providers necesarios

import { Stack } from 'expo-router'
import { AuthProvider } from '../src/lib/auth-context'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { COLORES } from '../src/lib/config'

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle:       { backgroundColor: COLORES.superficie },
            headerTintColor:   COLORES.texto,
            headerTitleStyle:  { fontWeight: '700', fontSize: 16 },
            headerShadowVisible: false,
            contentStyle:      { backgroundColor: COLORES.fondo },
          }}
        >
          <Stack.Screen name="(tabs)"         options={{ headerShown: false }} />
          <Stack.Screen name="login"          options={{ title: 'Iniciar sesión', presentation: 'modal' }} />
          <Stack.Screen name="registro"       options={{ title: 'Crear cuenta',   presentation: 'modal' }} />
          <Stack.Screen name="builds/[id]"    options={{ title: 'Detalle de build' }} />
        </Stack>
      </AuthProvider>
    </GestureHandlerRootView>
  )
}
