import type { Aviso, CategoriaAviso, EstadoCuenta, Prioridad } from './tipos'

/** App core 1.3: la prioridad sale de la categoría. */
export function prioridadDe(c: CategoriaAviso): Prioridad {
  if (c === 'violencia' || c === 'sexual') return 'urgente'
  if (c === 'identidad' || c === 'dinero_datos') return 'alta'
  return 'normal'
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
