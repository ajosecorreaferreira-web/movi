/**
 * Lógica de C · Figura de luces (R16, R21 y R24 de Instrumento; poses de specs/workout-engine.md).
 * Los JSON traen 90 fotogramas a 30 fps con 33 puntos normalizados (MediaPipe Pose Landmarker).
 * De lado se dibuja el costado cercano; de frente, los dos. Mismo algoritmo que tools/poses/figura_svg.py.
 */

export type Punto = readonly [number, number]
export type Pose = {
  ejercicio: string
  vista: 'lado' | 'frente'
  fps: number
  duracionMs: number
  fotogramaClave: number
  fotogramas: number[][][]
  /** Índices de la articulación clave (en naranja). Por defecto, la rodilla cercana de lado y las dos de frente. */
  clave?: number[]
  /** Pose dibujada a mano hasta el rodaje. */
  provisional?: boolean
}

export type Modo = 'quieta' | 'una_repeticion' | 'bucle'

const I = {
  hombro: [11, 12],
  codo: [13, 14],
  mun: [15, 16],
  cad: [23, 24],
  rod: [25, 26],
  tob: [27, 28],
  talon: [29, 30],
  pie: [31, 32],
} as const
const HUESOS = [
  ['hombro', 'codo'],
  ['codo', 'mun'],
  ['cad', 'rod'],
  ['rod', 'tob'],
  ['tob', 'pie'],
  ['talon', 'pie'],
] as const

/**
 * Fotograma que toca en el instante `ms` (velocidad 0,5 = cámara lenta).
 * - bucle: da vueltas.
 * - una_repeticion: avanza y se para en el fotograma clave (abajo).
 * - quieta: siempre el fotograma clave.
 */
export function fotogramaEn(pose: Pose, ms: number, modo: Modo, velocidad = 1): number {
  const n = pose.fotogramas.length
  if (modo === 'quieta') return pose.fotogramaClave
  const f = Math.floor(((Math.max(0, ms) * velocidad) / pose.duracionMs) * n)
  if (modo === 'una_repeticion') return Math.min(f, pose.fotogramaClave)
  return f % n
}

/**
 * Bucle que solo baja hasta `profundidad` (0..1) de la bajada: la variante «a la silla» en pareja
 * va al mismo ritmo pero se queda en el 55 %. Baja con los fotogramas de bajada y sube con los mismos al revés.
 */
export function fotogramaParcial(pose: Pose, ms: number, profundidad: number, velocidad = 1): number {
  const n = pose.fotogramas.length
  const c = Math.max(1, pose.fotogramaClave)
  const f = Math.floor(((Math.max(0, ms) * velocidad) / pose.duracionMs) * n) % n
  const fondo = fotogramaAlPorcentaje(pose, profundidad)
  if (f <= c) return Math.round((f / c) * fondo)
  return Math.round(fondo * (1 - (f - c) / (n - c)))
}

function alturaCadera(fr: number[][]): number {
  return (fr[23][1] + fr[24][1]) / 2
}

/**
 * Fotograma de la bajada en el que la cadera ha recorrido `porcentaje` del camino
 * hasta el fotograma clave. En pareja, «a la silla» usa el 55 % (fotograma 18 en lado_v2).
 */
export function fotogramaAlPorcentaje(pose: Pose, porcentaje: number): number {
  const fr = pose.fotogramas
  const h0 = alturaCadera(fr[0])
  const h1 = alturaCadera(fr[pose.fotogramaClave])
  const objetivo = h0 + porcentaje * (h1 - h0)
  let mejor = 0
  for (let i = 0; i <= pose.fotogramaClave; i++) {
    if (Math.abs(alturaCadera(fr[i]) - objetivo) < Math.abs(alturaCadera(fr[mejor]) - objetivo)) mejor = i
  }
  return mejor
}

export type Encuadre = { esc: number; ox: number; oy: number; suelo: number; ancho: number }

/**
 * Escala y desplazamiento para que todos los fotogramas quepan en ancho × alto con un margen,
 * con los pies en el suelo. La misma para todo el clip: el muñeco no «respira».
 */
export function encuadrar(pose: Pose, ancho: number, alto: number, margen = 0.08): Encuadre {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (const fr of pose.fotogramas) for (const p of fr) {
    if (p[0] < x0) x0 = p[0]
    if (p[0] > x1) x1 = p[0]
    if (p[1] < y0) y0 = p[1]
    if (p[1] > y1) y1 = p[1]
  }
  const mx = ancho * margen, my = alto * margen
  const esc = Math.min((ancho - 2 * mx) / (x1 - x0), (alto - 2 * my) / (y1 - y0))
  const ox = ancho / 2 - ((x0 + x1) / 2) * esc
  const oy = alto - my - y1 * esc
  return { esc, ox, oy, suelo: alto - my + 4, ancho }
}

export type Figura = { luces: Punto[]; clave: Punto[]; cabeza: { c: Punto; r: number }; cadera: Punto }

/** Puntos de luz de un fotograma: huesos muestreados cada `paso` px, cabeza de 12 luces y articulación clave. */
export function figura(pose: Pose, fi: number, e: Encuadre, paso: number, espejo = false): Figura {
  const F = pose.fotogramas[Math.max(0, Math.min(pose.fotogramas.length - 1, fi))]
  const cx = (x: number) => (espejo ? e.ancho - (e.ox + x * e.esc) : e.ox + x * e.esc)
  const P = (i: number): Punto => [cx(F[i][0]), e.oy + F[i][1] * e.esc]
  const lado = pose.vista === 'lado'
  const cerca = F[11][2] < F[12][2] ? 0 : 1
  const luces: Punto[] = []
  const hueso = (A: Punto, B: Punto) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1])
    const k = Math.max(1, Math.round(L / paso))
    for (let i = 0; i <= k; i++) luces.push([A[0] + ((B[0] - A[0]) * i) / k, A[1] + ((B[1] - A[1]) * i) / k])
  }
  for (const s of lado ? [cerca] : [0, 1]) for (const [a, b] of HUESOS) hueso(P(I[a][s]), P(I[b][s]))
  if (!lado) {
    hueso(P(11), P(12))
    hueso(P(23), P(24))
  }
  const mh: Punto = [(P(11)[0] + P(12)[0]) / 2, (P(11)[1] + P(12)[1]) / 2]
  const mc: Punto = [(P(23)[0] + P(24)[0]) / 2, (P(23)[1] + P(24)[1]) / 2]
  hueso(mh, mc)
  const c: Punto = [(P(7)[0] + P(8)[0] + P(0)[0]) / 3, (P(7)[1] + P(8)[1] + P(0)[1]) / 3]
  const r = 0.2 * e.esc
  for (let i = 0; i < 12; i++) luces.push([c[0] + r * Math.cos((i * Math.PI) / 6), c[1] + r * Math.sin((i * Math.PI) / 6)])
  // Quita luces casi superpuestas.
  const limpias: Punto[] = []
  for (const p of luces) if (limpias.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > paso * 0.5)) limpias.push(p)
  const clave = (pose.clave ?? (lado ? [I.rod[cerca]] : [25, 26])).map(P)
  return { luces: limpias, clave, cabeza: { c, r }, cadera: mc }
}
