# PC Builder — App Móvil (React Native + Expo)

App móvil para iOS y Android. Misma funcionalidad que la web.
**100% gratuita — sin APIs de pago.**

---

## Requisitos

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Backend API corriendo
- Para probar en físico: app **Expo Go** en tu celular

---

## Instalación

```bash
cd pc-builder-mobile
npm install
cp app.json app.json   # ya configurado
npx expo start
```

Esto abre el QR de Expo. Escanearlo con la app **Expo Go** en tu celular.

---

## Configurar la URL del backend

Editar `src/lib/config.ts`:

```typescript
export const API_URL = __DEV__
  ? 'http://10.0.2.2:3000'     // emulador Android
  // ? 'http://localhost:3000'  // simulador iOS
  // ? 'http://192.168.1.X:3000' // dispositivo físico (tu IP local)
  : 'https://tuapi.com'         // producción
```

---

## Estructura

```
app/
├── _layout.tsx          ← Layout raíz con providers
├── (tabs)/
│   ├── _layout.tsx      ← Barra de tabs inferior
│   ├── index.tsx        ← Inicio
│   ├── auto.tsx         ← Modo automático
│   ├── manual.tsx       ← Builder manual
│   ├── comunidad.tsx    ← Builds públicas
│   └── perfil.tsx       ← Mis builds / perfil
├── login.tsx
├── registro.tsx
└── builds/[id].tsx      ← Detalle de build

src/
├── screens/             ← Pantallas completas
├── components/ui/       ← Botón, Card, Badge, Input...
├── lib/
│   ├── api.ts           ← Cliente HTTP (mismo que web)
│   ├── auth-context.tsx ← Sesión con SecureStore cifrado
│   └── config.ts        ← Colores, espaciado, URL API
└── types/               ← Tipos TypeScript (mismo que web)
```

---

## Generar APK/IPA para distribuir

```bash
# Instalar EAS CLI
npm install -g eas-cli
eas login

# Configurar el proyecto (primera vez)
eas build:configure

# Build Android (APK para probar, gratis)
eas build --platform android --profile preview

# Build iOS (requiere cuenta Apple Developer $99/año)
eas build --platform ios --profile preview
```

---

## Diferencias vs la web

| Aspecto | Web (Next.js) | Móvil (React Native) |
|---|---|---|
| Token guardado | `localStorage` | `SecureStore` (cifrado) |
| Navegación | Next.js Router | Expo Router con tabs |
| Estilos | Tailwind CSS | `StyleSheet` nativo |
| URL API dev | `localhost` | `10.0.2.2` (Android) |
| Imágenes | `<img>` | `<Image>` de React Native |

---

## Tecnologías (todas gratuitas)

- **Expo** — toolchain de React Native, simplifica todo
- **Expo Router** — navegación basada en archivos
- **Expo SecureStore** — almacenamiento cifrado del token
- **Axios** — cliente HTTP
- **TypeScript** — tipado estático
