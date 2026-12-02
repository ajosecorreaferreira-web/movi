import type { Pose } from './figura'

/**
 * Poses provisionales, dibujadas a mano hasta que salgan del rodaje (specs/workout-engine.md).
 * Un solo fotograma, en el formato de las poses reales (33 puntos, cadera en el centro, 1 = un torso).
 * Lado izquierdo con z −1 (el cercano) y derecho con z +1.
 */
type P = [number, number]
type Puntos = {
  cabeza: { nariz: P; oreja: P; oreja2?: P }
  hombro: [P, P?]
  codo: [P, P?]
  muneca: [P, P?]
  cadera: [P, P?]
  rodilla: [P, P?]
  tobillo: [P, P?]
  talon: [P, P?]
  pie: [P, P?]
}

function construir(ejercicio: string, vista: 'lado' | 'frente', p: Puntos, clave: number[]): Pose {
  const f: number[][] = Array.from({ length: 33 }, () => [0, 0, 0])
  const pon = (i: number, [x, y]: P, z: number) => (f[i] = [x, y, z])
  pon(0, p.cabeza.nariz, -0.5)
  pon(7, p.cabeza.oreja, -1)
  pon(8, p.cabeza.oreja2 ?? p.cabeza.oreja, 1)
  const par = (izq: number, [a, b]: [P, P?]) => {
    pon(izq, a, -1)
    pon(izq + 1, b ?? a, 1)
  }
  par(11, p.hombro)
  par(13, p.codo)
  par(15, p.muneca)
  par(23, p.cadera)
  par(25, p.rodilla)
  par(27, p.tobillo)
  par(29, p.talon)
  par(31, p.pie)
  return { ejercicio, vista, fps: 30, duracionMs: 3000, fotogramaClave: 0, fotogramas: [f], clave, provisional: true }
}

/**
 * Respirar una vez (Instrumento v0.19, R23): un segundo fotograma con el tronco, los brazos y la cabeza un poco
 * más arriba. En «una repetición» sube y vuelve a la pose clave, y se queda quieto.
 */
function respira(pose: Pose): Pose {
  const f0 = pose.fotogramas[0]
  const arriba = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22])
  const f1 = f0.map((p, i) => (arriba.has(i) ? [p[0], p[1] - 0.05, p[2]] : p))
  return { ...pose, fotogramas: [f0, f1], duracionMs: 4000 }
}

export const PROVISIONALES = {
  remo: construir(
    'remo de pie (provisional)',
    'lado',
    {
      cabeza: { nariz: [-0.2, -1.36], oreja: [0, -1.4] },
      hombro: [[0, -1]],
      codo: [[0.32, -0.58]],
      muneca: [[-0.08, -0.56]],
      cadera: [[0, 0]],
      rodilla: [[-0.06, 0.85]],
      tobillo: [[0, 1.7]],
      talon: [[0.08, 1.76]],
      pie: [[-0.22, 1.76]],
    },
    [13],
  ),
  plancha: construir(
    'plancha (provisional)',
    'lado',
    {
      cabeza: { nariz: [-1.62, -0.08], oreja: [-1.45, -0.16] },
      hombro: [[-1.2, 0]],
      codo: [[-1.2, 0.45]],
      muneca: [[-1.5, 0.5]],
      cadera: [[0, 0.04]],
      rodilla: [[0.85, 0.1]],
      tobillo: [[1.62, 0.18]],
      talon: [[1.7, 0.12]],
      pie: [[1.66, 0.32]],
    },
    [23],
  ),
  caminata: construir(
    'caminata (provisional)',
    'lado',
    {
      cabeza: { nariz: [-0.16, -1.36], oreja: [0.02, -1.4] },
      hombro: [[0, -1]],
      codo: [[0.2, -0.56]],
      muneca: [[0.08, -0.16]],
      cadera: [[0, 0]],
      rodilla: [[-0.26, 0.8]],
      tobillo: [[-0.12, 1.66]],
      talon: [[-0.02, 1.72]],
      pie: [[-0.3, 1.74]],
    },
    [23],
  ),
  estirar: construir(
    'estirar (provisional)',
    'frente',
    {
      cabeza: { nariz: [-0.42, -1.32], oreja: [-0.55, -1.36], oreja2: [-0.3, -1.42] },
      hombro: [[-0.62, -0.86], [-0.04, -1.02]],
      codo: [[-0.72, -0.4], [0.06, -1.62]],
      muneca: [[-0.5, -0.04], [-0.44, -2.06]],
      cadera: [[-0.2, 0], [0.2, 0]],
      rodilla: [[-0.22, 0.85], [0.22, 0.85]],
      tobillo: [[-0.24, 1.7], [0.24, 1.7]],
      talon: [[-0.24, 1.74], [0.24, 1.74]],
      pie: [[-0.36, 1.76], [0.36, 1.76]],
    },
    [24],
  ),
  movilidad: construir(
    'movilidad de cadera (provisional)',
    'frente',
    {
      cabeza: { nariz: [0, -1.32], oreja: [-0.12, -1.38], oreja2: [0.12, -1.38] },
      hombro: [[-0.42, -1], [0.42, -1]],
      codo: [[-0.72, -0.5], [0.72, -0.5]],
      muneca: [[-0.26, -0.08], [0.26, -0.08]],
      cadera: [[-0.2, 0], [0.2, 0]],
      rodilla: [[-0.36, 0.38], [0.22, 0.85]],
      tobillo: [[-0.34, 1.05], [0.24, 1.7]],
      talon: [[-0.34, 1.08], [0.24, 1.74]],
      pie: [[-0.44, 1.12], [0.36, 1.76]],
    },
    [23],
  ),
  /** Descanso: de pie, manos en la cadera. Provisional hasta el rodaje. */
  descanso: respira(
    construir(
      'descanso de pie (provisional)',
      'frente',
      {
        cabeza: { nariz: [0, -1.32], oreja: [-0.12, -1.38], oreja2: [0.12, -1.38] },
        hombro: [[-0.42, -1], [0.42, -1]],
        codo: [[-0.66, -0.52], [0.66, -0.52]],
        muneca: [[-0.3, -0.04], [0.3, -0.04]],
        cadera: [[-0.2, 0], [0.2, 0]],
        rodilla: [[-0.24, 0.85], [0.24, 0.85]],
        tobillo: [[-0.26, 1.7], [0.26, 1.7]],
        talon: [[-0.26, 1.74], [0.26, 1.74]],
        pie: [[-0.38, 1.76], [0.38, 1.76]],
      },
      [],
    ),
  ),
  /** Beber agua: de lado, la mano en la boca. Provisional hasta el rodaje. */
  beber: respira(
    construir(
      'beber agua (provisional)',
      'lado',
      {
        cabeza: { nariz: [-0.18, -1.38], oreja: [0, -1.4] },
        hombro: [[0, -1]],
        codo: [[-0.3, -0.72]],
        muneca: [[-0.2, -1.28]],
        cadera: [[0, 0]],
        rodilla: [[-0.04, 0.85]],
        tobillo: [[0, 1.7]],
        talon: [[0.08, 1.76]],
        pie: [[-0.22, 1.76]],
      },
      [],
    ),
  ),
}
export type NombreProvisional = keyof typeof PROVISIONALES
