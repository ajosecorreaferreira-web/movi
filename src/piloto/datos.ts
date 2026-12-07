import { POSES, type PlanResumen, type Tramo } from '@/ds'
import { PROVISIONALES } from '@/ds/provisionales'
import type { Pose } from '@/ds/figura'

/** Datos de ejemplo del piloto, los mismos que en Paper (Piloto 1–4). */
export type Plan = PlanResumen & {
  id: 'caminata' | 'fuerza' | 'funcional'
  dia: number // índice en los 7 días que vienen (0 = HOY)
  hora: number
  ruta?: string
}

export const PLANES: Plan[] = [
  { id: 'caminata', dia: 0, hora: 16, cuando: 'HOY · 16:30', minutos: 8, titulo: 'Caminata por el pinar', sitio: 'Dehesa', gente: ['L'], quien: 'LUCÍA ORGANIZA · 3 DE 6', nivel: 'ACTIVO', pose: PROVISIONALES.caminata, ruta: '/piloto/1/plan-grupo' },
  { id: 'fuerza', dia: 1, hora: 8, cuando: 'VIE · 8:00', minutos: 6, titulo: 'Fuerza en las máquinas', sitio: 'Dehesa', gente: ['A'], quien: 'CON ANA', nivel: 'EN FORMA', pose: POSES.sentadilla_lado, ruta: '/piloto/1/plan-pareja' },
  { id: 'funcional', dia: 2, hora: 9, cuando: 'SÁB · 9:00', minutos: 12, titulo: 'Funcional municipal', sitio: 'Parque de Lisboa', gente: ['M'], quien: 'CLASE GUIADA · 8 DE 12', nivel: 'EN MARCHA', pose: PROVISIONALES.plancha },
]

export const ENTRENO_PAREJA: Tramo[] = [
  { nombre: 'Calentar', minutos: 5, intensidad: 2 },
  { nombre: 'Fuerza', minutos: 15, intensidad: 4, principal: true },
  { nombre: 'Reto', minutos: 5, intensidad: 5 },
  { nombre: 'Estirar', minutos: 5, intensidad: 1 },
]

export const ENTRENO_GRUPO: Tramo[] = [
  { nombre: 'Calentar', minutos: 5, intensidad: 2 },
  { nombre: 'Caminar', minutos: 25, intensidad: 3, principal: true },
  { nombre: 'Estirar', minutos: 10, intensidad: 1 },
]

export type Ejercicio = { nombre: string; dosis: string; pose: Pose }

export const EJERCICIOS_PAREJA: Ejercicio[] = [
  { nombre: 'Remo de pie', dosis: '3 × 12', pose: PROVISIONALES.remo },
  { nombre: 'Sentadilla con peso', dosis: '3 × 10 · CADA CUAL SU VARIANTE', pose: POSES.sentadilla_lado },
  { nombre: 'Reto: plancha chocando manos', dosis: '3 × 30 S', pose: PROVISIONALES.plancha },
]

export const EJERCICIOS_GRUPO: Ejercicio[] = [
  { nombre: 'Caminata a ritmo de charla', dosis: '25 MIN', pose: PROVISIONALES.caminata },
  { nombre: 'Movilidad de cadera', dosis: '5 MIN', pose: PROVISIONALES.movilidad },
  { nombre: 'Estiramientos en grupo', dosis: '5 MIN', pose: PROVISIONALES.estirar },
]

/** El patrón de la quedada en la señal de encuentro (12 luces de 40) y su vibración. */
export const PATRON_SENAL = [0, 1, 5, 9, 13, 14, 19, 22, 25, 30, 33, 36]
export const VIBRACION_SENAL = [80, 60, 80, 60, 240]

/** Las personas de ejemplo del piloto (por su nombre de pila). */
const NOMBRES = ['Ana', 'Lucía']

/**
 * R15 y C8 de conexión (v0.17): sin cuenta se ven las iniciales («A.», «L. ORGANIZA»); con cuenta, el nombre de pila.
 * Respeta mayúsculas: «ANA» → «A.», «Ana» → «A.».
 */
export function nombreVisible(texto: string, conCuenta: boolean): string {
  if (conCuenta) return texto
  return NOMBRES.reduce((t, n) => t.replace(new RegExp(`(^|[^\\p{L}])(${n}|${n.toUpperCase()})(?![\\p{L}])`, 'gu'), (_m, antes: string, nombre: string) => `${antes}${nombre[0]}.`), texto)
}
