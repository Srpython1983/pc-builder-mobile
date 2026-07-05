// src/types/index.ts
export interface Componente {
  id: string; nombre: string; marca: string; modelo: string
  categoria_slug?: string; categoria_nombre?: string
  socket?: string; tipo_ram?: string; form_factor?: string
  tdp_watts?: number; wattaje?: number; pcie_version?: string
  especificaciones: Record<string, any>; imagen_url?: string
  precio_usd?: number; tienda?: string; url_producto?: string
  en_oferta?: boolean; razon?: string
}

export interface Build {
  id: string; nombre: string; descripcion?: string
  uso_principal?: string; presupuesto_meta?: number
  total_calculado?: number; modo: 'auto' | 'manual'
  es_publica: boolean; slug_compartir?: string
  vistas?: number; creado_en: string
  componentes?: BuildComponente[]; autor?: string
}

export interface BuildComponente {
  categoria_slug: string; precio_al_guardar?: number
  id: string; nombre: string; marca: string; modelo: string
  especificaciones: Record<string, any>
  precio_actual?: number; tienda_actual?: string; url_producto?: string
}

export interface ResultadoAuto {
  perfil_detectado: { uso: string; nivel: string; resolucion: string }
  explicacion: string; total_real: number
  presupuesto_ingresado: number; ahorro: number
  componentes: (Componente & { categoria: string; presupuesto_asignado: number })[]
  compatible: boolean; advertencias: Advertencia[]
}

export interface Advertencia { es_error: boolean; tipo: string; mensaje: string }

export type CategoriaSlug =
  'motherboard' | 'cpu' | 'ram' | 'gpu' | 'storage' | 'psu' | 'cooler' | 'case'

export const CATEGORIAS_ORDEN: CategoriaSlug[] = [
  'motherboard','cpu','ram','gpu','storage','psu','cooler','case'
]

export const CATEGORIA_LABELS: Record<CategoriaSlug, string> = {
  motherboard:'Placa madre', cpu:'Procesador', ram:'Memoria RAM',
  gpu:'Tarjeta gráfica', storage:'Almacenamiento',
  psu:'Fuente de poder', cooler:'Cooler CPU', case:'Gabinete',
}

export const CATEGORIA_ICONOS: Record<CategoriaSlug, string> = {
  motherboard:'🔌', cpu:'⚡', ram:'💾', gpu:'🖥️',
  storage:'💿', psu:'🔋', cooler:'❄️', case:'📦',
}
