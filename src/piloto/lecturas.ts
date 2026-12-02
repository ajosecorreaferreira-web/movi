import datos from './lecturas.json'

/**
 * «Lo que pasa dentro» (conexión v0.13, R37): qué lecturas salen en cada sesión. El texto, la condición y la fuente
 * viven en lecturas.json, para añadir más sin tocar código.
 */
export type Condicion = { minutosMin?: number; ritmo?: 'moderado'; acompanado?: boolean; aireLibre?: boolean; perfil?: string }
export type Lectura = { id: string; texto: string; nivel: number; condicion: Condicion; fuente: { cita: string; url: string } }
export type Sesion = { minutos: number; ritmo: 'suave' | 'moderado'; acompanado: boolean; aireLibre: boolean; perfil: string[] }

export const LECTURAS = datos.lecturas as Lectura[]

export function cumple(c: Condicion, s: Sesion): boolean {
  if (c.minutosMin !== undefined && s.minutos < c.minutosMin) return false
  if (c.ritmo === 'moderado' && s.ritmo !== 'moderado') return false
  if (c.acompanado && !s.acompanado) return false
  if (c.aireLibre && !s.aireLibre) return false
  if (c.perfil && !s.perfil.includes(c.perfil)) return false
  return true
}

/**
 * Las `cuantas` lecturas de esta sesión: las que cumplen su condición, rotando con `vuelta` para que cambien cada vez.
 * Las que dependen del perfil (p. ej. después del parto) van siempre primero: son las que esa persona pidió ver.
 */
export function lecturasDe(s: Sesion, cuantas: number, vuelta = 0, lista: Lectura[] = LECTURAS): Lectura[] {
  const validas = lista.filter((l) => cumple(l.condicion, s))
  const fijas = validas.filter((l) => l.condicion.perfil).slice(0, cuantas)
  const resto = validas.filter((l) => !l.condicion.perfil)
  const faltan = cuantas - fijas.length
  if (resto.length <= faltan) return [...fijas, ...resto]
  const inicio = ((vuelta % resto.length) + resto.length) % resto.length
  return [...fijas, ...Array.from({ length: faltan }, (_, i) => resto[(inicio + i) % resto.length])]
}
