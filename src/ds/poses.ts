import lado from '../../design/instrumento/poses/sentadilla_estandar_lado.pose.json'
import frente from '../../design/instrumento/poses/sentadilla_estandar_frente.pose.json'
import silla from '../../design/instrumento/poses/sentadilla_silla_lado.pose.json'
import remo from '../../design/instrumento/poses/remo-inclinado_estandar_lado.pose.json'
import plancha from '../../design/instrumento/poses/plancha_estandar_lado.pose.json'
import planchaAlta from '../../design/instrumento/poses/plancha-alta_estandar_lado.pose.json'
import { cajaFotograma, type Encuadre, type Pose } from './figura'

const real = (json: unknown) => json as Pose

/** La misma pose mirando hacia el otro lado. */
function reflejada(pose: Pose): Pose {
  return {
    ...pose,
    fotogramas: pose.fotogramas.map((f) => f.map(([x, y, z]) => [-x, y, z])),
    cabeza: pose.cabeza?.map(([x, y]) => [-x, y]),
    apoyos: pose.apoyos?.map((a) => ({ ...a, lineas: a.lineas.map(([x0, y0, x1, y1]) => [-x0, y0, -x1, y1]) })),
  }
}

const sentadillaLado = real(lado)

/**
 * Poses reales que también usa la web (specs/workout-engine.md, «Figura de luces»). Las que solo salen en el
 * piloto están en src/piloto/poses.ts, para que la web no las descargue.
 */
export const POSES = {
  sentadilla_lado: sentadillaLado,
  sentadilla_frente: real(frente),
  /**
   * «A la silla»: grabada mirando a la derecha; se refleja para mirar como la sentadilla y tener la silla detrás.
   * Una repetición dura lo mismo que la sentadilla: a la vez (R14 de Instrumento).
   */
  sentadilla_silla: { ...reflejada(real(silla)), duracionMs: sentadillaLado.duracionMs },
  remo: real(remo),
  plancha: real(plancha),
  plancha_alta: real(planchaAlta),
}
export type NombrePose = keyof typeof POSES

const fase = (p: Pose) => p.fotogramaClave / p.fotogramas.length

/** Milisegundos que hay que adelantar «a la silla» para llegar abajo a la vez que la sentadilla. */
export const ADELANTO_SILLA = (fase(POSES.sentadilla_silla) - fase(POSES.sentadilla_lado)) * POSES.sentadilla_lado.duracionMs

/** Encuadre de otra pose con la misma escala y el mismo suelo que `base`, centrada en `ancho`. */
export function encuadreComo(base: Encuadre, pose: Pose, ancho: number): Encuadre {
  const cajas = pose.fotogramas.map((_, i) => cajaFotograma(pose, i))
  const x0 = Math.min(...cajas.map((c) => c.x0)), x1 = Math.max(...cajas.map((c) => c.x1)), y1 = Math.max(...cajas.map((c) => c.y1))
  return { ...base, ancho, ox: ancho / 2 - ((x0 + x1) / 2) * base.esc, oy: base.suelo - 4 - y1 * base.esc }
}
