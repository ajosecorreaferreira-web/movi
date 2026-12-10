import { PROVISIONALES } from '@/ds/provisionales'
import type { Ejercicio } from './datos'
import { POSES_PILOTO } from './poses'

/** Aparte de datos.ts: la web usa aquel y no necesita estas poses. */
export const EJERCICIOS_GRUPO: Ejercicio[] = [
  { nombre: 'Caminata a ritmo de charla', dosis: '25 MIN', pose: PROVISIONALES.caminata },
  { nombre: 'Movilidad de cadera', dosis: '5 MIN', pose: POSES_PILOTO.movilidad },
  { nombre: 'Estiramientos en grupo', dosis: '5 MIN', pose: POSES_PILOTO.estirar },
]
