/**
 * Datos del alta en la lista de espera, compartidos por la web y por las funciones de /api
 * (specs/web-lista/spec.md v0.3). Sin dependencias del navegador ni de Node.
 */

export const DIAS_SEMANA = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'] as const
export const FORMATOS = ['EN PAREJA', 'EN GRUPO', 'ME DA IGUAL'] as const
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/**
 * La primera vez, siempre de día: la franja va de 7 a 19 («hasta la puesta de sol»), en doce pasos de una hora
 * (web v0.3). El rango [desde, hasta] va «de desde hasta hasta horas»: [7, 13] es MAÑANA, 7–13 H.
 */
export const HORA_MIN = 7
export const HORA_MAX = 19

/** Días válidos, en el orden de la semana. */
export function diasValidos(dias: unknown): string[] {
  if (!Array.isArray(dias)) return []
  return DIAS_SEMANA.filter((d) => dias.includes(d))
}

/** Franja válida [desde, hasta] dentro de 7–19, con al menos una hora, o null. */
export function rangoValido(r: unknown): [number, number] | null {
  if (!Array.isArray(r) || r.length !== 2) return null
  const [a, b] = r.map(Number)
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < HORA_MIN || b > HORA_MAX || a >= b) return null
  return [a, b]
}

export function formatoValido(f: unknown): string {
  return FORMATOS.includes(f as (typeof FORMATOS)[number]) ? (f as string) : ''
}

/** «VIE, SÁB · 7–10 H · EN GRUPO»: el recordatorio de /gracias y el atributo de Brevo. */
export function recordatorio(dias: string[], rango: [number, number] | null, formato = ''): string {
  const partes = [dias.length ? dias.join(', ') : 'CUALQUIER DÍA', rango ? `${rango[0]}–${rango[1]} H` : 'CUALQUIER HORA']
  if (formato) partes.push(formato)
  return partes.join(' · ')
}
