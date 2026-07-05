// src/lib/auth-context.tsx
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import * as SecureStore from 'expo-secure-store'
import { authAPI } from './api'

interface Usuario { id: string; nombre: string; email: string; rol: string }

interface AuthCtx {
  usuario: Usuario | null
  cargando: boolean
  estaLogueado: boolean
  login: (email: string, pass: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthCtx | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [usuario, setUsuario]   = useState<Usuario | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    // Recuperar sesión guardada al abrir la app
    SecureStore.getItemAsync('usuario')
      .then(json => { if (json) setUsuario(JSON.parse(json)) })
      .catch(() => {})
      .finally(() => setCargando(false))
  }, [])

  const login = async (email: string, password: string) => {
    const data = await authAPI.login({ email, password })
    await SecureStore.setItemAsync('token', data.token)
    await SecureStore.setItemAsync('usuario', JSON.stringify(data.usuario))
    setUsuario(data.usuario)
  }

  const logout = async () => {
    await SecureStore.deleteItemAsync('token')
    await SecureStore.deleteItemAsync('usuario')
    setUsuario(null)
  }

  return (
    <AuthContext.Provider value={{ usuario, cargando, estaLogueado: !!usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
