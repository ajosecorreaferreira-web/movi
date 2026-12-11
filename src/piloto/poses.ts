import { POSES } from '@/ds/poses'
import type { Pose } from '@/ds/figura'
import planchaRodillas from '../../design/instrumento/poses/plancha-rodillas_estandar_lado.pose.json'
import descanso from '../../design/instrumento/poses/descanso_estandar_frente.pose.json'
import beber from '../../design/instrumento/poses/beber_estandar_lado.pose.json'
import estirar from '../../design/instrumento/poses/estirar_estandar_frente.pose.json'
import movilidad from '../../design/instrumento/poses/movilidad-cadera_estandar_frente.pose.json'

const real = (json: unknown) => json as Pose

/**
 * Un trozo del clip, de ida y vuelta: empieza y acaba en el fotograma `desde`, sin salto y en menos de 5 s (R23 de
 * Instrumento). Para descanso y beber, que se grabaron de corrido y no cierran el bucle.
 */
export function idaYVuelta(pose: Pose, desde: number, hasta: number): Pose {
  const trozo = <T,>(l: T[]) => [...l.slice(desde, hasta + 1), ...l.slice(desde + 1, hasta).reverse()]
  const fotogramas = trozo(pose.fotogramas)
  return { ...pose, fotogramas, cabeza: pose.cabeza && trozo(pose.cabeza), fotogramaClave: 0, duracionMs: (fotogramas.length / pose.fps) * 1000 }
}

/** Poses reales que solo salen en el piloto. */
export const POSES_PILOTO = {
  ...POSES,
  plancha_rodillas: real(planchaRodillas),
  /** Ya en postura, respirando (al principio del clip aún se coloca). */
  descanso: idaYVuelta(real(descanso), 90, 150),
  /** De la mano en la boca a bajarla, y otra vez. */
  beber: idaYVuelta(real(beber), 96, 150),
  estirar: real(estirar),
  movilidad: real(movilidad),
}
