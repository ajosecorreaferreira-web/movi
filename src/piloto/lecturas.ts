import datos from './lecturas.json'
import { LEDS_MEDIDOR } from '@/ds/MedidorLed'

/**
 * «Lo que pasa dentro» (conexión v0.14, R37): qué lecturas salen en cada sesión. El texto, la condición, la dosis de
 * referencia y la fuente viven en lecturas.json, para añadir más sin tocar código.
 */
export type Condicion = { minutosMin?: number; ritmo?: 'moderado'; acompanado?: boolean; aireLibre?: boolean; perfil?: string }
/** Qué se compara con la referencia del estudio: minutos de hoy, a la vez, al aire libre o de la semana. */
export type Medida = 'minutos' | 'aLaVez' | 'aireLibre' | 'semana'
export type Lectura = {
  id: string
  texto: string
  condicion: Condicion
  dosis?: { medida: Medida; referencia: number }
  semanal?: boolean
  publicar?: boolean
  fuente: { cita: string; url: string; url2?: string }
}
export type Sesion = { minutos: number; ritmo: 'suave' | 'moderado'; aLaVez: number; aireLibre: number; semana: number; perfil: string[] }

const TODAS = datos.lecturas as Lectura[]
/** Solo las que tienen su fuente comprobada (R37): sin enlace, no se publica. */
export const LECTURAS = TODAS.filter((l) => l.publicar !== false && l.fuente.url.startsWith('https://'))
export const LECTURAS_PENDIENTES = TODAS.filter((l) => !LECTURAS.includes(l))

export function cumple(c: Condicion, s: Sesion): boolean {
  if (c.minutosMin !== undefined && s.minutos < c.minutosMin) return false
  if (c.ritmo === 'moderado' && s.ritmo !== 'moderado') return false
  if (c.acompanado && s.aLaVez <= 0) return false
  if (c.aireLibre && s.aireLibre <= 0) return false
  if (c.perfil && !s.perfil.includes(c.perfil)) return false
  return true
}

/**
 * El medidor: la dosis de hoy frente a la del estudio, nunca una medida en la persona. Se llena al llegar a la
 * referencia y no pasa de ahí; la etiqueta dice lo mismo («30 DE 45 MIN»). Sin dosis, sin medidor.
 */
export function medidor(l: Lectura, s: Sesion): { nivel: number; etiqueta: string } | null {
  if (!l.dosis) return null
  const { medida, referencia } = l.dosis
  const hoy = Math.min(s[medida], referencia)
  return { nivel: Math.round((hoy / referencia) * LEDS_MEDIDOR), etiqueta: `${hoy} DE ${referencia} MIN` }
}

/**
 * Las `cuantas` lecturas de esta sesión: las que cumplen su condición, rotando con `vuelta` para que cambien cada vez.
 * Las que dependen del perfil (p. ej. después del parto) van siempre primero: son las que esa persona pidió ver.
 * Las semanales salen en «Hecho» (`lecturaSemanal`), no aquí.
 */
export function lecturasDe(s: Sesion, cuantas: number, vuelta = 0, lista: Lectura[] = LECTURAS): Lectura[] {
  const validas = lista.filter((l) => !l.semanal && cumple(l.condicion, s))
  const fijas = validas.filter((l) => l.condicion.perfil).slice(0, cuantas)
  const resto = validas.filter((l) => !l.condicion.perfil)
  const faltan = cuantas - fijas.length
  if (resto.length <= faltan) return [...fijas, ...resto]
  const inicio = ((vuelta % resto.length) + resto.length) % resto.length
  return [...fijas, ...Array.from({ length: faltan }, (_, i) => resto[(inicio + i) % resto.length])]
}

/** La lectura semanal de «Hecho», rotando por semanas. */
export function lecturaSemanal(vuelta = 0, lista: Lectura[] = LECTURAS): Lectura | undefined {
  const s = lista.filter((l) => l.semanal)
  return s.length ? s[((vuelta % s.length) + s.length) % s.length] : undefined
}
