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
 * n muestras de amplitud en [0, 1], de la primera a la última posición (las dos puntas incluidas). Cada tramo aporta
 * su intensidad / 5; en las fronteras se interpola con un coseno sobre `suavizado` minutos. La sesión entra desde la
 * línea igual que sale (R20 de Instrumento, v0.22): el primer tramo sube desde 0 durante `suavizado` minutos (o el
 * 30 % del tramo si es más corto) con la misma curva coseno, y el estirar baja hasta cero al final.
 */
export function muestras(tramos: Tramo[], n: number, suavizado = 1.5): number[] {
  const total = duracionTotal(tramos)
  if (total <= 0 || n <= 0) return []
  const ini = inicios(tramos)
  const nivel = (m: number) => tramos[tramoEn(tramos, m)].intensidad / 5
  const entrada = Math.min(suavizado, 0.3 * tramos[0].minutos)
  return Array.from({ length: n }, (_, i) => {
    const m = n === 1 ? 0 : (i / (n - 1)) * total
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
    // La entrada: sube desde la línea con la curva del suavizado.
    if (m < entrada) base *= 0.5 - 0.5 * Math.cos((Math.PI * m) / entrada)
    // El último tramo se apaga en diagonal (el fundido del estirar).
    const ultimo = ini[tramos.length - 1]
    if (m > ultimo) base *= 1 - (m - ultimo) / (total - ultimo || 1)
    const amp = base * (0.62 + 0.38 * grano(i))
    return Math.min(1, Math.max(0, amp))
  })
}

/** Separación entre tramos, en px de aluminio (Instrumento v0.18). */
export const HUECO_TRAMOS = 3

export type GeometriaOnda = {
  ancho: number
  alto: number
  /** Bloques de la onda con su color (token). Durante el entreno, lo hecho va en su propio bloque, en pista. */
  trozos: { d: string; color: string }[]
  /** Centro de cada tramo, para su nombre. */
  nombres: { x: number; nombre: string; principal: boolean }[]
  /** Posición de la aguja (solo durante el entreno). */
  aguja?: number
}

/**
 * C · Onda, la única forma desde Instrumento v0.18 (R20): media y cortada por tramos. Base recta abajo; solo el
 * contorno de arriba sube con la intensidad; cada tramo es un bloque separado del siguiente por 3 px de aluminio.
 * Sin línea de base, sin marcas y sin fondo. El principal en naranja, el resto en tinta; con `cabezal` (minutos),
 * lo hecho en pista. De borde a borde: el primer bloque empieza en 0 y el último acaba en `ancho`.
 * La misma geometría la usan el componente y el SVG de Paper (tools/onda/onda-svg.ts).
 */
export function geometriaOnda(tramos: Tramo[], ancho: number, alto: number, cabezalMin?: number, n = 150): GeometriaOnda {
  const total = duracionTotal(tramos)
  const ini = inicios(tramos)
  const a = muestras(tramos, n)
  const r = (v: number) => Math.round(v * 10) / 10
  const xm = (m: number) => (ancho * m) / total
  const base = alto
  const amp = alto - 2
  /** Altura de la onda en la posición x (interpolando entre muestras). */
  const y = (x: number) => {
    const t = Math.min(n - 1, Math.max(0, (x / ancho) * n - 0.5))
    const i = Math.floor(t), f = t - i
    const v = a[i] + ((a[Math.min(n - 1, i + 1)] ?? a[i]) - a[i]) * f
    return base - Math.max(0.04, v) * amp
  }
  const bloque = (x0: number, x1: number) => {
    if (x1 - x0 < 0.5) return ''
    const pasos = Math.max(2, Math.round((x1 - x0) / 2.5))
    let d = `M${r(x0)} ${r(base)}`
    for (let k = 0; k <= pasos; k++) {
      const x = x0 + ((x1 - x0) * k) / pasos
      d += `L${r(x)} ${r(y(x))}`
    }
    return d + `L${r(x1)} ${r(base)}Z`
  }
  const xc = cabezalMin === undefined ? undefined : xm(Math.min(total, Math.max(0, cabezalMin)))
  const trozos: GeometriaOnda['trozos'] = []
  tramos.forEach((t, k) => {
    const x0 = xm(ini[k]) + (k > 0 ? HUECO_TRAMOS / 2 : 0)
    const x1 = xm(ini[k] + t.minutos) - (k < tramos.length - 1 ? HUECO_TRAMOS / 2 : 0)
    const color = t.principal ? 'var(--color-gente)' : 'var(--color-tinta)'
    if (xc === undefined || xc <= x0) trozos.push({ d: bloque(x0, x1), color })
    else if (xc >= x1) trozos.push({ d: bloque(x0, x1), color: 'var(--color-pista)' })
    else {
      trozos.push({ d: bloque(x0, xc), color: 'var(--color-pista)' })
      trozos.push({ d: bloque(xc, x1), color })
    }
  })
  return {
    ancho,
    alto,
    trozos: trozos.filter((t) => t.d),
    nombres: tramos.map((t, i) => ({ x: xm(ini[i] + t.minutos / 2), nombre: t.nombre.toUpperCase(), principal: !!t.principal })),
    aguja: xc,
  }
}
