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

export const PROVISIONALES = {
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
}
export type NombreProvisional = keyof typeof PROVISIONALES
