/**
 * Lógica de C · Figura de luces (R16, R21 y R24 de Instrumento; poses de specs/workout-engine.md).
 * Poses en formato 2 (tools/poses/preprocesar.py): suavizadas, huesos rígidos, pies fijos, lado cercano
 * decidido una vez y un número fijo de luces por hueso. Entre fotogramas, Catmull-Rom.
 * Punto de partida: panel «Propuesta» de design/instrumento/referencia/muneco-fluido.html.
 */

export type Punto = readonly [number, number]
export type Pose = {
  ejercicio: string
  /** Desde dónde se grabó esta pose. */
  vista: 'lado' | 'frente'
  /** La vista con la que se abre el ejercicio (Instrumento v0.17). El muñeco nunca cambia de vista solo. */
  vistaPrincipal?: 'lado' | 'frente'
  fps: number
  duracionMs: number
  fotogramaClave: number
  fotogramas: number[][][]
  /**
   * Articulación clave, en naranja (R16 de Instrumento): como mucho 3 juntas, las que trabaja el ejercicio
   * y las de su indicación; nunca las de contrapeso. Por defecto, sentadilla: de lado, cadera y rodilla cercanas; de frente, las dos rodillas.
   */
  clave?: number[]
  /** Pose dibujada a mano hasta el rodaje. */
  provisional?: boolean
  /** Formato 2 (preprocesada). Las provisionales no lo traen y se preparan al vuelo. */
  formato?: number
  ladoCercano?: 0 | 1
  piesFijos?: boolean
  /** [a, b, tramos]: luces fijas por hueso. 33 = centro de los hombros, 34 = centro de las caderas. */
  huesos?: [number, number, number][]
  cabeza?: number[][]
  /**
   * La pierna lejana, solo de lado y en los movimientos de una pierna (R16 y R21 de Instrumento): cadera, rodilla,
   * tobillo y punta por fotograma. Sale de la toma del otro lado (tools/poses/pierna_lejana.py).
   */
  lejana?: number[][][]
  /** Banco, cajón, silla o pared: fijos, en luces apagadas y detrás de la figura (R16 y R21 de Instrumento). */
  apoyos?: Apoyo[]
}

/**
 * Las líneas las calcula tools/poses/preprocesar.py a partir de la pose: [x0, y0, x1, y1] en torsos; y1 = null, hasta
 * el suelo. La primera de un banco, un cajón o una silla es la de arriba.
 */
export type Apoyo = {
  tipo: 'banco' | 'cajon' | 'silla' | 'pared'
  /** Banco y cajón: el pie que se apoya. */
  pie?: 'izq' | 'der'
  /** Pared: detrás de la espalda, salvo que la toquen las manos. */
  lado?: 'delante'
  lineas: [number, number, number, number | null][]
}

export type Modo = 'quieta' | 'una_repeticion' | 'bucle'

/** Juntas en naranja como mucho (R16 de Instrumento). */
export const MAX_CLAVE = 3

/** Juntas y articulación clave respecto a las luces de los huesos, que miden todas igual (R21 de Instrumento). */
export const ESCALA_JUNTA = 1.45

/** Largo del pie dibujado (pies cortos, igual que en tools/poses/preprocesar.py). */
export const PIE = 0.55

/** Torsos entre dos luces (la misma que en tools/poses/preprocesar.py). */
export const SEPARACION = 0.17

/** Radio de la cabeza, en torsos. */
export const RADIO_CABEZA = 0.19

/**
 * Cuello: 2 luces del mismo tamaño que las del cuerpo, nunca naranjas (Figura de luces, Instrumento v0.17).
 * Del hombro al borde de la cabeza hay al menos este largo: las 2 luces y el hueco de una luz antes de la cabeza.
 */
export const CUELLO = 0.4
export const LUCES_CUELLO = 2

const I = { hombro: [11, 12], codo: [13, 14], mun: [15, 16], cad: [23, 24], rod: [25, 26], tob: [27, 28], talon: [29, 30], pie: [31, 32] } as const

/** Lo que hace falta para dibujar, calculado una vez por pose. */
export type Preparada = {
  pose: Pose
  lado: boolean
  cerca: 0 | 1
  F: Punto[][]
  cabeza: Punto[]
  huesos: [number, number, number][]
  juntas: number[]
  clave: number[]
  /** Cadera, rodilla, tobillo y punta de la pierna lejana, por fotograma. Solo en los movimientos de una pierna. */
  lejana?: Punto[][]
  /** Tramos de la pierna lejana: los de la cercana (muslo, tibia y pie). */
  tramosLejana: number[]
}

const cache = new WeakMap<Pose, Preparada>()

const medio = (f: readonly Punto[], a: number, b: number): Punto => [(f[a][0] + f[b][0]) / 2, (f[a][1] + f[b][1]) / 2]
const mediana = (v: number[]) => [...v].sort((x, y) => x - y)[Math.floor(v.length / 2)]
const dist = (a: Punto, b: Punto) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** De dónde sale el cuello: el hombro cercano de lado; el centro de los hombros de frente. */
function hombroDe(f: readonly Punto[], lado: boolean, cerca: 0 | 1): Punto {
  return lado ? f[I.hombro[cerca]] : medio(f, 11, 12)
}

function punto(f: readonly Punto[], j: number): Punto {
  return j === 33 ? medio(f, 11, 12) : j === 34 ? medio(f, 23, 24) : f[j]
}

/** Prepara una pose: lee el formato 2 o, para las provisionales, lo calcula al vuelo (sin suavizar). */
export function preparar(pose: Pose): Preparada {
  const hecha = cache.get(pose)
  if (hecha) return hecha
  const lado = pose.vista === 'lado'
  const n = pose.fotogramas.length
  const cerca = (pose.ladoCercano ?? (pose.fotogramas.reduce((s, f) => s + f[11][2] - f[12][2], 0) / n < 0 ? 0 : 1)) as 0 | 1
  const F = pose.fotogramas.map((f) => {
    const g = f.map((p) => [p[0], p[1]] as Punto)
    // Las preprocesadas ya traen los pies cortos; a las provisionales se les acortan aquí.
    if (!pose.formato) for (const e of [0, 1]) {
      const [t, p] = [g[I.tob[e]], g[I.pie[e]]]
      g[I.pie[e]] = [t[0] + (p[0] - t[0]) * PIE, t[1] + (p[1] - t[1]) * PIE]
    }
    return g
  })
  // La cabeza, en la prolongación del tronco y mirando al frente (Instrumento v0.19): no sigue a la nariz de la
  // grabación. Sale del hombro en la dirección cadera → hombro, dejando sitio al cuello de 2 luces.
  const cabeza = F.map((f) => {
    const h = hombroDe(f, lado, cerca)
    const k = lado ? f[I.cad[cerca]] : medio(f, 23, 24)
    const d = dist(h, k) || 1
    const largo = CUELLO + RADIO_CABEZA
    return [h[0] + ((h[0] - k[0]) / d) * largo, h[1] + ((h[1] - k[1]) / d) * largo] as Punto
  })
  let huesos = pose.huesos
  if (!huesos) {
    const pares: [number, number][] = []
    for (const e of lado ? [cerca] : [0, 1]) {
      for (const [a, b] of [['hombro', 'codo'], ['codo', 'mun'], ['cad', 'rod'], ['rod', 'tob'], ['tob', 'pie']] as const) pares.push([I[a][e], I[b][e]])
    }
    if (lado) pares.push([I.cad[cerca], I.hombro[cerca]])
    else pares.push([11, 12], [23, 24], [34, 33])
    const pies = new Set<number>(I.pie)
    huesos = pares.map(([a, b]) => {
      const n = Math.max(1, Math.round(mediana(F.map((f) => dist(punto(f, a), punto(f, b)))) / SEPARACION))
      return [a, b, pies.has(b) ? Math.min(2, n) : n]
    })
  }
  const clave = (pose.clave ?? (lado ? [I.cad[cerca], I.rod[cerca]] : [25, 26])).slice(0, MAX_CLAVE)
  if (import.meta.env?.DEV && (pose.clave?.length ?? 0) > MAX_CLAVE) console.warn(`${pose.ejercicio}: más de ${MAX_CLAVE} juntas en naranja (R16)`)
  // Juntas grandes: hombro, codo, cadera, rodilla, tobillo (y cuello y pelvis de frente). Muñeca y punta del pie, no.
  const pequenas = new Set<number>([...I.mun, ...I.pie, ...I.talon])
  const juntas = [...new Set(huesos.flatMap(([a, b]) => [a, b]))].filter((j) => !clave.includes(j) && !pequenas.has(j))
  const lejana = lado ? pose.lejana?.map((q) => q.map(([x, y]) => [x, y] as Punto)) : undefined
  const pierna = [I.cad[cerca], I.rod[cerca], I.tob[cerca], I.pie[cerca]]
  const tramosLejana = [0, 1, 2].map((i) => huesos.find(([a, b]) => a === pierna[i] && b === pierna[i + 1])?.[2] ?? 1)
  const p: Preparada = { pose, lado, cerca, F, cabeza, huesos, juntas, clave, lejana, tramosLejana }
  cache.set(pose, p)
  return p
}

const cr = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const t2 = t * t, t3 = t2 * t
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
}

/** Fotograma en la posición `x` (fraccionaria, con vuelta): Catmull-Rom entre los cuatro vecinos. */
export function muestra(P: Preparada, x: number): { g: Punto[]; cabeza: Punto; lejana?: Punto[] } {
  const N = P.F.length
  if (N === 1) return { g: P.F[0], cabeza: P.cabeza[0], lejana: P.lejana?.[0] }
  const i = Math.floor(x), t = x - i
  const id = (k: number) => ((k % N) + N) % N
  const [a, b, c, d] = [id(i - 1), id(i), id(i + 1), id(i + 2)]
  const mezcla = (L: Punto[]) => [cr(L[a][0], L[b][0], L[c][0], L[d][0], t), cr(L[a][1], L[b][1], L[c][1], L[d][1], t)] as Punto
  const g = P.F[0].map((_, j) => mezcla(P.F.map((f) => f[j])))
  const L = P.lejana
  return { g, cabeza: mezcla(P.cabeza), lejana: L?.[0].map((_, j) => mezcla(L.map((q) => q[j]))) }
}

/** Instante → posición en fotogramas (fraccionaria). Velocidad 0,5 = cámara lenta. */
export function posicionEn(pose: Pose, ms: number, modo: Modo, velocidad = 1): { x: number; terminada: boolean } {
  const N = pose.fotogramas.length
  const kf = pose.fotogramaClave
  if (modo === 'quieta' || N === 1) return { x: kf, terminada: true }
  const u = (Math.max(0, ms) * velocidad) / pose.duracionMs
  if (modo === 'bucle') return { x: (u * N) % N, terminada: false }
  // una_repeticion: de la pose clave al final, del principio a la pose clave, y para ahí (frena sola).
  if (u >= 1) return { x: kf, terminada: true }
  return { x: (kf + u * N) % N, terminada: false }
}

/**
 * Bucle que solo baja hasta `profundidad` (0..1) de la bajada: «a la silla» en pareja va al mismo ritmo
 * pero se queda en el 55 %. Baja con la bajada y sube con los mismos fotogramas al revés. Continuo.
 */
export function posicionParcial(pose: Pose, ms: number, profundidad: number, velocidad = 1): number {
  const N = pose.fotogramas.length
  const c = Math.max(1, pose.fotogramaClave)
  const f = ((((Math.max(0, ms) * velocidad) / pose.duracionMs) * N) % N + N) % N
  const fondo = fotogramaAlPorcentaje(pose, profundidad)
  return f <= c ? (f / c) * fondo : fondo * (1 - (f - c) / (N - c))
}

function alturaCadera(fr: number[][]): number {
  return (fr[23][1] + fr[24][1]) / 2
}

/** Fotograma de la bajada en el que la cadera ha recorrido `porcentaje` del camino hasta la pose clave. */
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

/** Escala y desplazamiento para que todo el clip quepa con un margen, con los pies en el suelo. El muñeco no «respira». */
export function encuadrar(pose: Pose, ancho: number, alto: number, margen = 0.08): Encuadre {
  const P = preparar(pose)
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  const mira = (p: Punto) => {
    if (p[0] < x0) x0 = p[0]
    if (p[0] > x1) x1 = p[0]
    if (p[1] < y0) y0 = p[1]
    if (p[1] > y1) y1 = p[1]
  }
  P.F.forEach((f, i) => {
    for (const [a, b] of P.huesos) {
      mira(punto(f, a))
      mira(punto(f, b))
    }
    P.lejana?.[i].forEach(mira)
    const c = P.cabeza[i]
    mira([c[0], c[1] - 0.22])
    mira([c[0] - 0.22, c[1]])
    mira([c[0] + 0.22, c[1]])
  })
  for (const [ax, ay, bx, by] of lineasApoyo(pose)) {
    mira([ax, ay])
    mira([bx, by ?? ay])
  }
  const mx = ancho * margen, my = alto * margen
  const esc = Math.min((ancho - 2 * mx) / (x1 - x0 || 1), (alto - 2 * my) / (y1 - y0 || 1))
  const ox = ancho / 2 - ((x0 + x1) / 2) * esc
  const oy = alto - my - y1 * esc
  return { esc, ox, oy, suelo: alto - my + 4, ancho }
}

/**
 * Escala común de las tarjetas de plan (Instrumento v0.18), en torsos: lo que ocupa una persona de pie con los
 * brazos arriba (3,8 de alto) y una plancha (3,7 de ancho). Así todos los muñecos de una lista tienen el mismo
 * tamaño de cuerpo, sea cual sea su postura.
 */
export const CUERPO_TARJETA = { alto: 3.8, ancho: 3.7 }

/** Caja de la pose clave (huesos, cabeza y apoyos), en torsos. */
export function cajaClave(pose: Pose): { x0: number; x1: number; y0: number; y1: number } {
  const c = cajaFotograma(pose, pose.fotogramaClave)
  for (const [ax, ay, bx, by] of lineasApoyo(pose)) {
    c.x0 = Math.min(c.x0, ax, bx); c.x1 = Math.max(c.x1, ax, bx); c.y0 = Math.min(c.y0, ay, by ?? ay)
  }
  return c
}

const lineasApoyo = (pose: Pose) => pose.apoyos?.flatMap((a) => a.lineas) ?? []

/** Torsos entre dos luces del suelo y de los apoyos, por cada luz del cuerpo; y su radio. */
export const SUELO = { separacion: 1.7, radio: 0.55 }

/** Las luces de los apoyos, quietas en todo el clip. `separacion` es la de las luces del cuerpo, en px. */
export function luzApoyos(pose: Pose, e: Encuadre, separacion: number, espejo = false): Punto[] {
  const luces: Punto[] = []
  const x = (v: number) => (espejo ? e.ancho - (e.ox + v * e.esc) : e.ox + v * e.esc)
  for (const [ax, ay, bx, by] of lineasApoyo(pose)) {
    const A: Punto = [x(ax), e.oy + ay * e.esc], B: Punto = [x(bx), by === null ? e.suelo : e.oy + by * e.esc]
    const n = Math.max(1, Math.round(dist(A, B) / (separacion * SUELO.separacion)))
    for (let k = 0; k <= n; k++) {
      const p: Punto = [A[0] + ((B[0] - A[0]) * k) / n, A[1] + ((B[1] - A[1]) * k) / n]
      // Las esquinas son de dos líneas: una sola luz.
      if (!luces.some((q) => dist(p, q) < 0.5)) luces.push(p)
    }
  }
  return luces
}

/** Caja de un fotograma (huesos y cabeza), en torsos. */
export function cajaFotograma(pose: Pose, fotograma: number): { x0: number; x1: number; y0: number; y1: number } {
  const P = preparar(pose)
  const k = Math.min(Math.max(0, Math.round(fotograma)), P.F.length - 1)
  const f = P.F[k]
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (const [a, b] of P.huesos) {
    for (const q of [punto(f, a), punto(f, b)]) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1])
    }
  }
  for (const q of P.lejana?.[k] ?? []) {
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1])
  }
  const c = P.cabeza[k]
  x0 = Math.min(x0, c[0] - RADIO_CABEZA); x1 = Math.max(x1, c[0] + RADIO_CABEZA); y0 = Math.min(y0, c[1] - RADIO_CABEZA)
  return { x0, x1, y0, y1 }
}

/**
 * Encuadre de la Tarjeta de plan: la misma escala de cuerpo en todas (CUERPO_TARJETA), la figura centrada en la
 * caja de su pose clave, margen fijo y la línea del suelo a la misma altura en todas las tarjetas.
 */
export function encuadrarTarjeta(pose: Pose, ancho: number, alto: number, margen = 10): Encuadre {
  const esc = Math.min((alto - 2 * margen) / CUERPO_TARJETA.alto, (ancho - 2 * margen) / CUERPO_TARJETA.ancho)
  const c = cajaClave(pose)
  const suelo = alto - margen
  const ox = ancho / 2 - ((c.x0 + c.x1) / 2) * esc
  const oy = suelo - 4 - c.y1 * esc
  return { esc, ox, oy, suelo, ancho }
}

export type Figura = {
  luces: Punto[]
  juntas: Punto[]
  clave: Punto[]
  cabeza: Punto[]
  cadera: Punto
  /** La pierna lejana: va detrás, en texto 3 de pantalla y nunca en naranja (R16). Vacía si no es de una pierna. */
  lejana: { luces: Punto[]; juntas: Punto[] }
}

/**
 * Las luces de la figura en la posición `x`. Cada hueso tiene siempre las mismas luces, en posiciones fijas
 * a lo largo de él (viajan con el hueso). `escala` < 1 reparte menos luces (miniaturas), igual en todo el clip.
 */
export function figura(pose: Pose, x: number, e: Encuadre, escala = 1, espejo = false): Figura {
  const P = preparar(pose)
  const { g, cabeza, lejana: pl } = muestra(P, x)
  const px = (p: Punto): Punto => [espejo ? e.ancho - (e.ox + p[0] * e.esc) : e.ox + p[0] * e.esc, e.oy + p[1] * e.esc]
  const luces: Punto[] = []
  for (const [a, b, n0] of P.huesos) {
    const n = Math.max(1, Math.round(n0 * escala))
    const A = px(punto(g, a)), B = px(punto(g, b))
    for (let k = 1; k < n; k++) luces.push([A[0] + ((B[0] - A[0]) * k) / n, A[1] + ((B[1] - A[1]) * k) / n])
  }
  const juntas = P.juntas.map((j) => px(punto(g, j)))
  const clave = P.clave.map((j) => px(punto(g, j)))
  const c = px(cabeza), r = RADIO_CABEZA * e.esc
  // Cuello: 2 luces entre el hombro y el borde de la cabeza, repartidas en tres tramos (queda el hueco de una luz).
  const h = px(hombroDe(g, P.lado, P.cerca))
  const dc = dist(h, c) || 1
  const borde: Punto = [c[0] - ((c[0] - h[0]) / dc) * r, c[1] - ((c[1] - h[1]) / dc) * r]
  for (let k = 1; k <= LUCES_CUELLO; k++) luces.push([h[0] + ((borde[0] - h[0]) * k) / (LUCES_CUELLO + 1), h[1] + ((borde[1] - h[1]) * k) / (LUCES_CUELLO + 1)])
  const nc = Math.max(6, Math.round(10 * Math.min(1, escala * 1.2)))
  const anillo: Punto[] = Array.from({ length: nc }, (_, k) => [c[0] + r * Math.cos((k * 2 * Math.PI) / nc), c[1] + r * Math.sin((k * 2 * Math.PI) / nc)] as Punto)
  const cadera = px(P.lado ? g[I.cad[P.cerca]] : medio(g, 23, 24))
  const lejana: Figura['lejana'] = { luces: [], juntas: [] }
  if (pl) {
    const q = pl.map(px)
    P.tramosLejana.forEach((n0, i) => {
      const n = Math.max(1, Math.round(n0 * escala))
      for (let k = 1; k < n; k++) lejana.luces.push([q[i][0] + ((q[i + 1][0] - q[i][0]) * k) / n, q[i][1] + ((q[i + 1][1] - q[i][1]) * k) / n])
    })
    lejana.juntas = q.slice(0, 3)
  }
  return { luces, juntas, clave, cabeza: anillo, cadera, lejana }
}

/** Número total de luces (constante en todo el clip: ninguna aparece ni desaparece). */
export function cuentaLuces(f: Figura): number {
  return f.luces.length + f.juntas.length + f.clave.length + f.cabeza.length + f.lejana.luces.length + f.lejana.juntas.length
}
