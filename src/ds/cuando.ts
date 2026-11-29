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

export type Dia = { clave: string; etiqueta: string; numero: number; fecha: Date }

const NOMBRES = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']

/** Los 7 días que vienen, empezando por hoy («HOY»). */
export function proximosDias(hoy: Date, cuantos = 7): Dia[] {
  return Array.from({ length: cuantos }, (_, i) => {
    const fecha = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i)
    return {
      clave: `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`,
      etiqueta: i === 0 ? 'HOY' : NOMBRES[fecha.getDay()],
      numero: fecha.getDate(),
      fecha,
    }
  })
}

/** Hora más cercana a una posición horizontal dentro de la franja (0..ancho). */
export function horaDesdePosicion(x: number, ancho: number): number {
  if (ancho <= 0) return HORA_MIN
  const t = Math.min(1, Math.max(0, x / ancho))
  const indice = Math.min(HORAS.length - 1, Math.floor(t * HORAS.length))
  return HORAS[indice]
}

/** Rango ordenado a partir de dos horas (inicio y fin del arrastre). */
export function rangoEntre(a: number, b: number): Rango {
  const lim = (h: number) => Math.min(HORA_MAX, Math.max(HORA_MIN, Math.round(h)))
  return [Math.min(lim(a), lim(b)), Math.max(lim(a), lim(b))]
}

export function enRango(hora: number, rango: Rango | null): boolean {
  return !!rango && hora >= rango[0] && hora <= rango[1]
}

export function atajoDeRango(rango: Rango | null): Atajo | null {
  if (!rango) return null
  for (const [clave, a] of Object.entries(ATAJOS) as [Atajo, (typeof ATAJOS)[Atajo]][]) {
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
export function resumen(dias: string[], rango: Rango | null, numPlanes?: number): string {
  if (dias.length === 0 && !rango) return 'CUALQUIER DÍA Y HORA'
  const partes = [
    dias.length ? dias.join(', ') : 'CUALQUIER DÍA',
    rango ? `${rango[0]}–${rango[1]} H` : 'CUALQUIER HORA',
  ]
  if (numPlanes !== undefined) partes.push(planes(numPlanes))
  return partes.join(' · ')
}
