import { POSES, PROVISIONALES, type Tramo } from '@/ds'
import { POSES_PILOTO } from './poses'
import type { Pose } from '@/ds/figura'

/**
 * Las sesiones de la pestaña Entrenar (app core, sección 14). Son de ejemplo, las mismas que en Paper
 * «Piloto 0 · Entrenar». Las cifras de «se repiten» también son de ejemplo (R8 de producto: en el piloto no hay
 * cifras reales) y solo se ven con el panel de demo.
 */
export type NivelNombre = 'Activo' | 'En marcha' | 'En forma' | 'Potencia' | 'Élite'
export const ORDEN_NIVELES: NivelNombre[] = ['Activo', 'En marcha', 'En forma', 'Potencia', 'Élite']

export type Animo = 'CON GANAS' | 'NORMAL' | 'POCA PILA'
export type MinutosHoy = 10 | 20 | 30

export type EjercicioSesion = { nombre: string; dosis: string; pose: Pose; variante?: string }

export type Sesion = {
  id: string
  titulo: string
  minutos: number
  /** El nivel con su nombre (R12 de Instrumento). `null`: pensada para los cinco niveles, con variantes. */
  nivel: NivelNombre | null
  intensidad: 1 | 2 | 3 | 4 | 5
  pose: Pose
  tramos: Tramo[]
  ejercicios: EjercicioSesion[]
  /** Pensada para pareja o grupo (estantería «Para hacer con alguien»). */
  conAlguien?: boolean
  /** Veces que se hizo en Las Rozas esta semana (de ejemplo). */
  veces?: number
  /** Apta tras el parto (el motor la elige si el perfil lo dice). */
  posparto?: boolean
}

const t = (nombre: string, minutos: number, intensidad: Tramo['intensidad'], principal?: boolean): Tramo => ({ nombre, minutos, intensidad, principal })

export const SESIONES: Sesion[] = [
  {
    id: 'fuerza-entera', titulo: 'Fuerza de cuerpo entero', minutos: 30, nivel: 'En forma', intensidad: 4, pose: POSES.sentadilla_lado,
    tramos: [t('Calentar', 5, 2), t('Fuerza', 15, 4, true), t('Reto', 5, 5), t('Estirar', 5, 1)],
    ejercicios: [
      { nombre: 'Remo inclinado', dosis: '3 × 12', pose: POSES_PILOTO.remo },
      { nombre: 'Sentadilla', dosis: '3 × 10', pose: POSES.sentadilla_lado, variante: 'CON PESO' },
      { nombre: 'Reto: plancha', dosis: '3 × 30 S', pose: POSES_PILOTO.plancha },
    ],
  },
  {
    id: 'caminata-charla', titulo: 'Caminata a ritmo de charla', minutos: 30, nivel: 'Activo', intensidad: 2, pose: PROVISIONALES.caminata, posparto: true,
    tramos: [t('Calentar', 5, 2), t('Caminar', 20, 3, true), t('Estirar', 5, 1)],
    ejercicios: [
      { nombre: 'Caminata a ritmo de charla', dosis: '20 MIN', pose: PROVISIONALES.caminata },
      { nombre: 'Estiramientos', dosis: '5 MIN', pose: POSES_PILOTO.estirar },
    ],
  },
  {
    id: 'movilidad-cadera', titulo: 'Movilidad de cadera', minutos: 10, nivel: 'En marcha', intensidad: 1, pose: POSES_PILOTO.movilidad, posparto: true,
    tramos: [t('Movilidad', 8, 2, true), t('Estirar', 2, 1)],
    ejercicios: [
      { nombre: 'Movilidad de cadera', dosis: '8 MIN', pose: POSES_PILOTO.movilidad },
      { nombre: 'Estiramientos', dosis: '2 MIN', pose: POSES_PILOTO.estirar },
    ],
  },
  {
    id: 'caminata-pinar', titulo: 'Caminata por el pinar', minutos: 40, nivel: 'Activo', intensidad: 3, pose: PROVISIONALES.caminata, veces: 23, posparto: true,
    tramos: [t('Calentar', 5, 2), t('Caminar', 25, 3, true), t('Estirar', 10, 1)],
    ejercicios: [
      { nombre: 'Caminata a ritmo de charla', dosis: '25 MIN', pose: PROVISIONALES.caminata },
      { nombre: 'Movilidad de cadera', dosis: '5 MIN', pose: POSES_PILOTO.movilidad },
      { nombre: 'Estiramientos', dosis: '5 MIN', pose: POSES_PILOTO.estirar },
    ],
  },
  {
    id: 'fuerza-maquinas', titulo: 'Fuerza en las máquinas', minutos: 30, nivel: 'En forma', intensidad: 4, pose: POSES.sentadilla_lado, veces: 17,
    tramos: [t('Calentar', 5, 2), t('Fuerza', 15, 4, true), t('Reto', 5, 5), t('Estirar', 5, 1)],
    ejercicios: [
      { nombre: 'Remo inclinado', dosis: '3 × 12', pose: POSES_PILOTO.remo },
      { nombre: 'Sentadilla', dosis: '3 × 10', pose: POSES.sentadilla_lado, variante: 'CON PESO' },
      { nombre: 'Reto: plancha', dosis: '3 × 30 S', pose: POSES_PILOTO.plancha },
    ],
  },
  {
    id: 'funcional-municipal', titulo: 'Funcional municipal', minutos: 45, nivel: 'En marcha', intensidad: 3, pose: POSES_PILOTO.plancha, veces: 12,
    tramos: [t('Calentar', 10, 2), t('Circuito', 25, 3, true), t('Estirar', 10, 1)],
    ejercicios: [
      { nombre: 'Sentadilla', dosis: '3 × 12', pose: POSES.sentadilla_lado, variante: 'A LA SILLA' },
      { nombre: 'Plancha', dosis: '3 × 20 S', pose: POSES_PILOTO.plancha },
      { nombre: 'Estiramientos', dosis: '10 MIN', pose: POSES_PILOTO.estirar },
    ],
  },
  {
    id: 'fuerza-pareja', titulo: 'Fuerza en pareja', minutos: 30, nivel: null, intensidad: 4, pose: POSES_PILOTO.remo, conAlguien: true,
    tramos: [t('Calentar', 5, 2), t('Fuerza', 15, 4, true), t('Reto', 5, 5), t('Estirar', 5, 1)],
    ejercicios: [
      { nombre: 'Remo inclinado', dosis: '3 × 12', pose: POSES_PILOTO.remo },
      { nombre: 'Sentadilla', dosis: '3 × 10 · CADA CUAL SU VARIANTE', pose: POSES.sentadilla_lado },
      { nombre: 'Reto: plancha chocando manos', dosis: '3 × 30 S', pose: POSES_PILOTO.plancha_alta },
    ],
  },
  {
    id: 'caminata-y-charla', titulo: 'Caminata y charla', minutos: 40, nivel: null, intensidad: 2, pose: PROVISIONALES.caminata, conAlguien: true, posparto: true,
    tramos: [t('Calentar', 5, 2), t('Caminar', 25, 3, true), t('Estirar', 10, 1)],
    ejercicios: [
      { nombre: 'Caminata a ritmo de charla', dosis: '25 MIN', pose: PROVISIONALES.caminata },
      { nombre: 'Estiramientos', dosis: '10 MIN', pose: POSES_PILOTO.estirar },
    ],
  },
  {
    id: 'reto-pareja', titulo: 'Reto en pareja', minutos: 15, nivel: null, intensidad: 5, pose: POSES_PILOTO.plancha_alta, conAlguien: true,
    tramos: [t('Calentar', 3, 2), t('Reto', 9, 5, true), t('Estirar', 3, 1)],
    ejercicios: [
      { nombre: 'Reto: plancha chocando manos', dosis: '3 × 30 S', pose: POSES_PILOTO.plancha_alta },
      { nombre: 'Sentadilla', dosis: '3 × 10 · CADA CUAL SU VARIANTE', pose: POSES.sentadilla_lado },
    ],
  },
  {
    id: 'sentadillas-8', titulo: 'Sentadillas en 8 minutos', minutos: 8, nivel: 'En forma', intensidad: 4, pose: POSES.sentadilla_lado,
    tramos: [t('Calentar', 2, 2), t('Sentadillas', 5, 4, true), t('Estirar', 1, 1)],
    ejercicios: [{ nombre: 'Sentadilla', dosis: '4 × 12', pose: POSES.sentadilla_lado, variante: 'LIBRE' }],
  },
  {
    id: 'paseo-activo', titulo: 'Paseo activo', minutos: 10, nivel: 'Activo', intensidad: 2, pose: PROVISIONALES.caminata, posparto: true,
    tramos: [t('Caminar', 8, 3, true), t('Estirar', 2, 1)],
    ejercicios: [{ nombre: 'Paseo a buen paso', dosis: '8 MIN', pose: PROVISIONALES.caminata }],
  },
]

export const sesion = (id: string) => SESIONES.find((s) => s.id === id)

/** Distancia entre dos niveles (0 = el mismo). Las sesiones para todos los niveles encajan con cualquiera. */
function distanciaNivel(a: NivelNombre | null, b: NivelNombre): number {
  if (a === null) return 0
  return Math.abs(ORDEN_NIVELES.indexOf(a) - ORDEN_NIVELES.indexOf(b))
}

/** Intensidad que pide el ánimo: con ganas, arriba; poca pila, abajo. */
const INTENSIDAD: Record<Animo, number> = { 'CON GANAS': 4, NORMAL: 3, 'POCA PILA': 1.5 }

/**
 * «¿Cómo estás hoy?» → una sola sesión (E1 de app core). Encaja con el tiempo (nunca más larga que lo que tienes,
 * salvo que no haya otra), con tu nivel y con el ánimo; si el perfil dice «después del parto», solo las aptas.
 * Para el piloto, con el tiempo de 30, también vale la de 30 exactos; con 10 o 20, la de ≤ ese tiempo.
 */
export function proponerSesion({ animo, minutos, nivel, posparto }: { animo: Animo; minutos: MinutosHoy; nivel: NivelNombre; posparto?: boolean }): Sesion {
  const candidatas = SESIONES.filter((s) => !s.conAlguien && (!posparto || s.posparto))
  const caben = candidatas.filter((s) => s.minutos <= minutos)
  const lista = caben.length ? caben : candidatas
  const coste = (s: Sesion) => distanciaNivel(s.nivel, nivel) * 2 + Math.abs(s.intensidad - INTENSIDAD[animo]) + (minutos - Math.min(s.minutos, minutos)) / 10
  return [...lista].sort((a, b) => coste(a) - coste(b))[0]
}

/** «Para ti»: en el piloto no hay historial, así que son estas, ordenadas por encaje con tu nivel. */
const PARA_TI = ['fuerza-entera', 'caminata-charla', 'movilidad-cadera']

/** Las estanterías: como mucho 4, de 10 como mucho (E1); solo por encaje o por cuánto se repiten (E2). */
export function estanterias(nivel: NivelNombre) {
  const solo = SESIONES.filter((s) => !s.conAlguien)
  const encaje = (s: Sesion) => distanciaNivel(s.nivel, nivel)
  const corta = (l: Sesion[]) => l.slice(0, 10)
  return [
    { id: 'para-ti', titulo: 'PARA TI', sesiones: corta(solo.filter((s) => PARA_TI.includes(s.id)).sort((a, b) => encaje(a) - encaje(b))) },
    { id: 'se-repiten', titulo: 'LAS QUE MÁS SE REPITEN EN LAS ROZAS ESTA SEMANA', sesiones: corta(SESIONES.filter((s) => s.veces).sort((a, b) => (b.veces ?? 0) - (a.veces ?? 0))) },
    { id: 'con-alguien', titulo: 'PARA HACER CON ALGUIEN', sesiones: corta(SESIONES.filter((s) => s.conAlguien)) },
    { id: 'cortas', titulo: 'CORTAS · 10 MIN O MENOS', sesiones: corta(SESIONES.filter((s) => s.minutos <= 10)) },
  ]
}

/** El nivel del piloto como nombre del catálogo (sin cuenta, «En forma», el del plan de Ana). */
export function nivelDe(n: string | null): NivelNombre {
  return (ORDEN_NIVELES.find((x) => x.toLowerCase() === (n ?? '').toLowerCase()) ?? 'En forma') as NivelNombre
}
