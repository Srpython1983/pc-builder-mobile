// src/lib/api.ts
// Cliente HTTP para React Native
// Usa SecureStore (cifrado nativo) en vez de localStorage para guardar el token

import axios from 'axios'
import * as SecureStore from 'expo-secure-store'
import { API_URL } from './config'

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Adjuntar token JWT en cada request
api.interceptors.request.use(async (config) => {
  try {
    const token = await SecureStore.getItemAsync('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  } catch (_) {}
  return config
})

// Manejar token expirado
api.interceptors.response.use(
  res => res,
  async (err) => {
    if (err.response?.status === 401) {
      await SecureStore.deleteItemAsync('token')
      await SecureStore.deleteItemAsync('usuario')
    }
    return Promise.reject(err)
  }
)

// ─── AUTH ────────────────────────────────────────
export const authAPI = {
  registro: (d: { nombre: string; email: string; password: string }) =>
    api.post('/api/auth/registro', d).then(r => r.data),

  login: (d: { email: string; password: string }) =>
    api.post('/api/auth/login', d).then(r => r.data),

  me: () => api.get('/api/auth/me').then(r => r.data),
}

// ─── COMPONENTES ─────────────────────────────────
export const componentesAPI = {
  listar: (filtros?: Record<string, any>) =>
    api.get('/api/componentes', { params: filtros }).then(r => r.data),

  detalle: (id: string) =>
    api.get(`/api/componentes/${id}`).then(r => r.data),
}

// ─── RECOMENDADOR ────────────────────────────────
export const recomendadorAPI = {
  auto: (d: { descripcion: string; presupuesto: number }) =>
    api.post('/api/recomendador/auto', d).then(r => r.data),

  filtrarCompatibles: (d: { categoria_objetivo: string; elegidos: Record<string, string> }) =>
    api.post('/api/recomendador/filtrar-compatibles', d).then(r => r.data),

  verificar: (componentes: Record<string, string>) =>
    api.post('/api/recomendador/verificar', { componentes }).then(r => r.data),
}

// ─── BUILDS ──────────────────────────────────────
export const buildsAPI = {
  listar: () => api.get('/api/builds').then(r => r.data),

  publicas: (filtros?: Record<string, any>) =>
    api.get('/api/builds/publicas', { params: filtros }).then(r => r.data),

  detalle: (id: string) =>
    api.get(`/api/builds/${id}`).then(r => r.data),

  crear: (d: Record<string, any>) =>
    api.post('/api/builds', d).then(r => r.data),

  eliminar: (id: string) =>
    api.delete(`/api/builds/${id}`).then(r => r.data),
}

export default api
