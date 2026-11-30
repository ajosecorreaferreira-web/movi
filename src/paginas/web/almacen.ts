/** Lo que se guarda en este navegador tras apuntarse (nunca sale de aquí; ver specs/web-lista). */
export const CLAVE_ALTA = 'movi.alta'
export const CLAVE_ELECCION = 'movi.eleccion'
export const CLAVE_PENDIENTE = 'movi.preferencias-pendientes'

export type Alta = { email: string; codigo: string }
export type Eleccion = { dias: string[]; rango: [number, number] | null; formato?: string }

export function leer<T>(clave: string): T | null {
  try {
    const v = localStorage.getItem(clave)
    return v ? (JSON.parse(v) as T) : null
  } catch {
    return null
  }
}

export function guardar(clave: string, valor: unknown | null): void {
  try {
    if (valor === null) localStorage.removeItem(clave)
    else localStorage.setItem(clave, JSON.stringify(valor))
  } catch {
    /* sin almacenamiento: no pasa nada */
  }
}

