import lado from '../../design/instrumento/poses/lado_v2.pose.json'
import frente from '../../design/instrumento/poses/frente_v3.pose.json'
import type { Pose } from './figura'

/** Poses reales de la sentadilla (specs/workout-engine.md). El resto, provisionales, llegan con el piloto. */
export const POSES = {
  sentadilla_lado: lado as unknown as Pose,
  sentadilla_frente: frente as unknown as Pose,
}
export type NombrePose = keyof typeof POSES
