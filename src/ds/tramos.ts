/**
 * Lógica de C · Onda (specs/foundations/instrumento.md, R20 y R24 de Instrumento;
 * tipo `Tramo` de specs/workout-engine.md).
 * La amplitud es la intensidad de cada tramo, con transiciones suaves y un grano
 * determinista para que parezca una onda de voz y no cambie entre renders.
 */

export type Tramo = {
  nombre: string
  minutos: number
  intensidad: 1 | 2 | 3 | 4 | 5
  principal?: boolean
}

export function duracionTotal(tramos: Tramo[]): number {
  return tramos.reduce((s, t) => s + t.minutos, 0)
}

/** Minuto en el que empieza cada tramo. */
export function inicios(tramos: Tramo[]): number[] {
  let acc = 0
  return tramos.map((t) => {
    const i = acc
    acc += t.minutos
    return i
  })
}

/** Índice del tramo que contiene el minuto (el último si se pasa del final). */
export function tramoEn(tramos: Tramo[], minuto: number): number {
  const ini = inicios(tramos)
  for (let i = tramos.length - 1; i >= 0; i--) if (minuto >= ini[i]) return i
  return 0
}

/**
 * Posición del cabezal (en minutos). Con movimiento reducido salta de tramo en tramo:
 * se queda al principio del tramo actual (R24 de Instrumento).
 */
export function cabezal(tramos: Tramo[], minuto: number, reducido: boolean): number {
  const total = duracionTotal(tramos)
  const m = Math.min(total, Math.max(0, minuto))
  return reducido ? inicios(tramos)[tramoEn(tramos, m)] : m
}

/** Minutos que quedan, redondeados hacia arriba («QUEDAN 19 MIN»). */
export function quedan(tramos: Tramo[], minuto: number): number {
  return Math.max(0, Math.ceil(duracionTotal(tramos) - minuto))
}

/** Grano determinista en [0, 1). */
function grano(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

/**
 * n muestras de amplitud en [0, 1]. Cada tramo aporta su intensidad / 5; en las fronteras
 * se interpola con un coseno sobre `suavizado` minutos. El estirar baja hasta cero al final.
 */
export function muestras(tramos: Tramo[], n: number, suavizado = 1.5): number[] {
  const total = duracionTotal(tramos)
  if (total <= 0 || n <= 0) return []
  const ini = inicios(tramos)
  const nivel = (m: number) => tramos[tramoEn(tramos, m)].intensidad / 5
  return Array.from({ length: n }, (_, i) => {
    const m = ((i + 0.5) / n) * total
    let base = nivel(m)
    for (let k = 1; k < tramos.length; k++) {
      const d = m - ini[k]
      if (Math.abs(d) < suavizado) {
        const a = tramos[k - 1].intensidad / 5
        const b = tramos[k].intensidad / 5
        const t = (d + suavizado) / (2 * suavizado)
        base = a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * t))
      }
    }
    // El último tramo se apaga en diagonal (el fundido del estirar).
    const ultimo = ini[tramos.length - 1]
    if (m > ultimo) base *= 1 - (m - ultimo) / (total - ultimo || 1)
    const amp = base * (0.62 + 0.38 * grano(i))
    return Math.min(1, Math.max(0, amp))
  })
}
