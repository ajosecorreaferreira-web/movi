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

export type FormaOnda = 'completa' | 'media'

/**
 * Contorno de la onda entre las muestras [i0, i1).
 * - completa: simétrica arriba y abajo de `base` (la línea central), con `amp` como media altura.
 * - media: base recta en `base` (abajo) y solo el contorno de arriba sube con la intensidad; `amp` es la altura entera.
 */
export function caminoOnda(a: number[], i0: number, i1: number, x: (i: number) => number, base: number, amp: number, forma: FormaOnda = 'completa'): string {
  if (i1 <= i0) return ''
  const r = (v: number) => Math.round(v * 10) / 10
  let d = `M${r(x(i0))} ${r(base)}`
  for (let i = i0; i < i1; i++) d += `L${r(x(i))} ${r(base - a[i] * amp)}`
  if (forma === 'media') return d + `L${r(x(i1 - 1))} ${r(base)}Z`
  for (let i = i1 - 1; i >= i0; i--) d += `L${r(x(i))} ${r(base + a[i] * amp)}`
  return d + 'Z'
}

export type GeometriaOnda = {
  ancho: number
  alto: number
  /** Trozos de la onda con su color (token). */
  trozos: { d: string; color: string }[]
  /** Fondo del tramo principal (aluminio pulsado). */
  zona?: { x0: number; x1: number }
  /** Línea de referencia: la central (completa) o la base (media). */
  linea: number
  /** Marcadores de sampler con capuchón arriba y abajo. */
  marcadores: { x: number; color: string }[]
  /** Centro de cada tramo, para su nombre. */
  nombres: { x: number; nombre: string; principal: boolean }[]
}

/**
 * C · Onda · plan, sobre aluminio y de borde a borde (R20 de Instrumento): la onda en tinta, el tramo
 * principal en naranja entre dos marcas, el inicio en azul tiempo y el fin en tinta 3.
 * La misma geometría la usan el componente y el SVG de Paper (tools/onda-svg.ts).
 */
export function geometriaPlan(tramos: Tramo[], ancho: number, alto: number, forma: FormaOnda = 'completa', n = 150): GeometriaOnda {
  const total = duracionTotal(tramos)
  const ini = inicios(tramos)
  const a = muestras(tramos, n)
  const ip = tramos.findIndex((t) => t.principal)
  const borde = 6
  const x = (i: number) => borde + ((ancho - 2 * borde) * (i + 0.5)) / n
  const xm = (m: number) => borde + ((ancho - 2 * borde) * m) / total
  const im = (m: number) => Math.round((m / total) * n)
  const capuchon = 4
  const base = forma === 'media' ? alto - capuchon - 1 : alto / 2
  const amp = forma === 'media' ? alto - 2 * capuchon - 4 : alto / 2 - capuchon - 3
  const pIni = ip >= 0 ? ini[ip] : 0
  const pFin = ip >= 0 ? ini[ip] + tramos[ip].minutos : 0
  const tinta = 'var(--color-tinta)'
  const trozos = [
    { d: caminoOnda(a, 0, im(pIni), x, base, amp, forma), color: tinta },
    { d: caminoOnda(a, im(pIni), im(pFin), x, base, amp, forma), color: 'var(--color-gente)' },
    { d: caminoOnda(a, im(pFin), n, x, base, amp, forma), color: tinta },
  ].filter((t) => t.d)
  const marcadores = [{ x: xm(0) - 2, color: 'var(--color-tiempo)' }]
  if (ip >= 0) marcadores.push({ x: xm(pIni), color: 'var(--color-gente)' }, { x: xm(pFin), color: 'var(--color-gente)' })
  marcadores.push({ x: xm(total) + 2, color: 'var(--color-tinta-3)' })
  return {
    ancho,
    alto,
    trozos,
    zona: ip >= 0 ? { x0: xm(pIni), x1: xm(pFin) } : undefined,
    linea: base,
    marcadores,
    nombres: tramos.map((t, i) => ({ x: xm(ini[i] + t.minutos / 2), nombre: t.nombre.toUpperCase(), principal: !!t.principal })),
  }
}
