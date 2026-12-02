/**
 * Lógica de C · Selector de cuándo (specs/foundations/instrumento.md, R17 y R19 de Instrumento).
 * Los 7 días que vienen son teclas enclavables; la franja de 7 a 22 h es un solo control:
 * se arrastra para pintar el rango y un toque marca la hora más cercana.
 */

export const HORA_MIN = 7
export const HORA_MAX = 22
export const HORAS = Array.from({ length: HORA_MAX - HORA_MIN + 1 }, (_, i) => HORA_MIN + i)

export type Rango = readonly [desde: number, hasta: number]

export const ATAJOS = {
  manana: { etiqueta: 'MAÑANA', rango: [7, 13] as Rango },
  tarde: { etiqueta: 'TARDE', rango: [14, 19] as Rango },
  noche: { etiqueta: 'NOCHE', rango: [20, 22] as Rango },
} as const
export type Atajo = keyof typeof ATAJOS

/**
 * Un día del selector. Sin `numero` ni `fecha`: día de la semana genérico (web de la lista).
 * `nombre`, para el resumen («VIE, SÁB») cuando la etiqueta es la letra; `pasado`, apagado y sin pulsar; `hoy`, punto naranja.
 */
export type Dia = { clave: string; etiqueta: string; numero?: number; fecha?: Date; nombre?: string; pasado?: boolean; hoy?: boolean }

/** «2026-11-27»: la clave de un día con fecha. */
export function claveDe(fecha: Date): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
}

const LETRAS = ['D', 'L', 'M', 'X', 'J', 'V', 'S']

/**
 * La semana fija, de lunes a domingo (Instrumento v0.17): letra y número; los días pasados, apagados;
 * hoy, con su punto. `semanas` = 1 es la semana siguiente.
 */
export function semanaFija(hoy: Date, semanas = 0): Dia[] {
  const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  const lunes = new Date(h.getFullYear(), h.getMonth(), h.getDate() - ((h.getDay() + 6) % 7) + 7 * semanas)
  return Array.from({ length: 7 }, (_, i) => {
    const fecha = new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() + i)
    return {
      clave: claveDe(fecha),
      etiqueta: LETRAS[fecha.getDay()],
      nombre: fecha.getTime() === h.getTime() ? 'HOY' : NOMBRES[fecha.getDay()],
      numero: fecha.getDate(),
      fecha,
      pasado: fecha < h,
      hoy: fecha.getTime() === h.getTime(),
    }
  })
}

const NOMBRES = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']

/** Los 7 días que vienen, empezando por hoy («HOY»). */
export function proximosDias(hoy: Date, cuantos = 7): Dia[] {
  return Array.from({ length: cuantos }, (_, i) => {
    const fecha = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i)
    return {
      clave: claveDe(fecha),
      etiqueta: i === 0 ? 'HOY' : NOMBRES[fecha.getDay()],
      numero: fecha.getDate(),
      fecha,
    }
  })
}

/** LUN … DOM, sin fecha: «qué días te vienen bien» en general (web de la lista). */
export function diasSemana(): Dia[] {
  return ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'].map((d) => ({ clave: d, etiqueta: d }))
}

/** Horas de la franja, de 7 a `max` (22, o 18 «hasta la puesta de sol» la primera vez). */
export function horasHasta(max = HORA_MAX): number[] {
  return HORAS.filter((h) => h <= max)
}

/** Hora más cercana a una posición horizontal dentro de la franja (0..ancho). */
export function horaDesdePosicion(x: number, ancho: number, max = HORA_MAX): number {
  const horas = horasHasta(max)
  if (ancho <= 0) return HORA_MIN
  const t = Math.min(1, Math.max(0, x / ancho))
  const indice = Math.min(horas.length - 1, Math.floor(t * horas.length))
  return horas[indice]
}

/** Rango ordenado a partir de dos horas (inicio y fin del arrastre). */
export function rangoEntre(a: number, b: number, max = HORA_MAX): Rango {
  const lim = (h: number) => Math.min(max, Math.max(HORA_MIN, Math.round(h)))
  return [Math.min(lim(a), lim(b)), Math.max(lim(a), lim(b))]
}

/** Atajos que caben en la franja, recortados a `max` (sin noche si la franja acaba a las 18). */
export function atajosHasta(max = HORA_MAX): [Atajo, { etiqueta: string; rango: Rango }][] {
  return (Object.entries(ATAJOS) as [Atajo, (typeof ATAJOS)[Atajo]][])
    .filter(([, a]) => a.rango[0] <= max)
    .map(([k, a]) => [k, { etiqueta: a.etiqueta, rango: [a.rango[0], Math.min(max, a.rango[1])] as Rango }])
}

export function enRango(hora: number, rango: Rango | null): boolean {
  return !!rango && hora >= rango[0] && hora <= rango[1]
}

export function atajoDeRango(rango: Rango | null, max = HORA_MAX): Atajo | null {
  if (!rango) return null
  for (const [clave, a] of atajosHasta(max)) {
    if (a.rango[0] === rango[0] && a.rango[1] === rango[1]) return clave
  }
  return null
}

/** «1 PLAN» · «2 PLANES». */
export function planes(n: number): string {
  return `${n} ${n === 1 ? 'PLAN' : 'PLANES'}`
}

/**
 * Resumen en vivo, como en Paper:
 * vacío → «CUALQUIER DÍA Y HORA»; días → «VIE, SÁB · CUALQUIER HORA · 2 PLANES»;
 * días y horas → «VIE, SÁB · 7–10 H · 2 PLANES»; solo horas → «CUALQUIER DÍA · 14–19 H · 1 PLAN».
 */
export function resumen(dias: string[], rango: Rango | null, numPlanes?: number, sinHora = 'CUALQUIER HORA'): string {
  if (dias.length === 0 && !rango) return sinHora === 'CUALQUIER HORA' ? 'CUALQUIER DÍA Y HORA' : `CUALQUIER DÍA · ${sinHora}`
  const partes = [
    dias.length ? dias.join(', ') : 'CUALQUIER DÍA',
    rango ? `${rango[0]}–${rango[1]} H` : sinHora,
  ]
  if (numPlanes !== undefined) partes.push(planes(numPlanes))
  return partes.join(' · ')
}
