import { MARCA } from '../marca'
import type { Aviso, CategoriaAviso, EstadoCuenta, NormaId, PersonaEquipo, Prioridad } from './tipos'

export type Norma = { id: NormaId; nombre: string; texto: string; categoria: CategoriaAviso | 'automatico' }

/** App core 1.6: la lista de normas que cita el equipo al decidir. N7 la aplica la cuenta de plantones (R36 de conexión). */
export const NORMAS: Norma[] = [
  { id: 'N1', nombre: 'Respeto', texto: 'Sin insultos, acoso ni discriminación.', categoria: 'incomodidad' },
  { id: 'N2', nombre: 'Nada sexual', texto: 'Ni comentarios, ni propuestas, ni imágenes.', categoria: 'sexual' },
  { id: 'N3', nombre: 'Un no es un no', texto: `No insistir ni contactar fuera de ${MARCA} sin acuerdo.`, categoria: 'insistencia' },
  { id: 'N4', nombre: 'Sin dinero ni datos', texto: 'No pedir dinero, vender nada ni pedir datos personales.', categoria: 'dinero_datos' },
  { id: 'N5', nombre: 'Eres tú', texto: 'Identidad real, una sola cuenta, 18 años o más.', categoria: 'identidad' },
  { id: 'N6', nombre: 'Sin violencia', texto: `Ni amenazas ni violencia, en ${MARCA} ni fuera.`, categoria: 'violencia' },
  { id: 'N7', nombre: 'Cumplir lo quedado', texto: 'Avisar si no puedes ir; los plantones repetidos cuentan.', categoria: 'automatico' },
  { id: 'N8', nombre: 'Saludos limpios', texto: 'El saludo y la pista, sin contenido ofensivo.', categoria: 'otra' },
]

export const norma = (id: NormaId) => NORMAS.find((n) => n.id === id)!
/** «N4 · Sin dinero ni datos: No pedir…» con la descripción en minúscula, como en Paper. */
export const normaEnTexto = (id: NormaId) => {
  const n = norma(id)
  return `${n.id} · ${n.nombre}: ${n.texto.charAt(0).toLowerCase()}${n.texto.slice(1)}`
}

const sinTildes = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
/** Panel · Personas (12.1): buscar por nombre de pila o por id. */
export function buscarPersonas(personas: PersonaEquipo[], q: string): PersonaEquipo[] {
  const b = sinTildes(q.trim())
  if (!b) return personas
  return personas.filter((p) => sinTildes(p.nombrePila).includes(b) || p.id.toLowerCase().includes(b))
}

/** App core 1.3: la prioridad sale de la categoría. */
export function prioridadDe(c: CategoriaAviso): Prioridad {
  if (c === 'violencia' || c === 'sexual') return 'urgente'
  if (c === 'identidad' || c === 'dinero_datos') return 'alta'
  return 'normal'
}

/** 1.2 (v0.7): la confirmación de «Gracias por avisar» dice el plazo según la prioridad. */
export function plazoConfirmacion(c: CategoriaAviso | null): string {
  return c && prioridadDe(c) === 'normal' ? 'Lo revisamos en 3 días como mucho.' : 'Lo revisamos en menos de 24 horas.'
}

/** Horas para revisar (1.3): urgente 4 h (de 8:00 a 22:00; de noche, a primera hora), alta 24 h, normal 72 h. */
export const PLAZO_HORAS: Record<Prioridad, number> = { urgente: 4, alta: 24, normal: 72 }

/** Qué pasa nada más llegar (1.3): urgente, pausa preventiva; alta, pausa de planes en pareja; normal, nada. */
export function estadoTrasAviso(actual: EstadoCuenta, p: Prioridad): EstadoCuenta {
  if (actual === 'suspendida' || actual === 'baja') return actual
  if (p === 'urgente') return 'pausa_preventiva'
  if (p === 'alta' && actual === 'activa') return 'pausa_pareja'
  return actual
}

/** El momento límite de revisión. Un urgente de noche cuenta desde las 8:00 del día siguiente. */
export function limite(a: Pick<Aviso, 'prioridad' | 'llego'>): Date {
  const llego = new Date(a.llego)
  const desde = new Date(llego)
  if (a.prioridad === 'urgente') {
    const h = llego.getHours()
    if (h >= 22 || h < 8) {
      if (h >= 22) desde.setDate(desde.getDate() + 1)
      desde.setHours(8, 0, 0, 0)
    }
  }
  return new Date(desde.getTime() + PLAZO_HORAS[a.prioridad] * 3600_000)
}

const ORDEN: Record<Prioridad, number> = { urgente: 0, alta: 1, normal: 2 }

/** La cola del equipo (12.1): abiertos, por prioridad y, dentro, el más antiguo primero. */
export function cola(avisos: Aviso[]): Aviso[] {
  return avisos
    .filter((a) => a.estado !== 'cerrado')
    .sort((a, b) => ORDEN[a.prioridad] - ORDEN[b.prioridad] || a.llego.localeCompare(b.llego))
}

/** «QUEDAN 2 H 40 MIN» o «FUERA DE PLAZO · 1 H». */
export function plazoTexto(a: Pick<Aviso, 'prioridad' | 'llego'>, ahora: Date): string {
  const ms = limite(a).getTime() - ahora.getTime()
  const min = Math.round(Math.abs(ms) / 60000)
  const h = Math.floor(min / 60)
  const m = min % 60
  const t = h ? `${h} H${m ? ` ${m} MIN` : ''}` : `${m} MIN`
  return ms >= 0 ? `QUEDAN ${t}` : `FUERA DE PLAZO · ${t}`
}

/** «Cuéntanos»: hasta 1.000 caracteres. */
export const MAX_CUENTANOS = 1000
