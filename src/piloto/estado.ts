import { create } from 'zustand'

/**
 * Estado del piloto (specs/prototipo-piloto/spec.md). Todo vive en memoria; en localStorage
 * solo se guarda el punto en el que te quedaste (la ruta). Ningún dato sale del móvil (R1).
 */
export type Modo = 'pareja' | 'grupo'
/** Resultado simulado de la comprobación de identidad (conexión v0.12; se elige en el panel de demo). */
export type Comprobacion = 'aprobada' | 'dudas' | 'en_persona'

type Estado = {
  modo: Modo
  sinPlanes: boolean
  /** Qué hace Ana al llegar a la señal de encuentro. */
  anaLlega: 'llega' | 'tarde' | 'no'
  anaAPunto: boolean
  anaRepetiria: boolean
  nivel: string | null
  pista: string
  variante: string
  /** Número de serie en curso (flujo 3). */
  serie: number
  /** Descansos hechos en la sesión: en uno de cada dos, «Bebe un poco de agua» (conexión v0.13). */
  descansos: number
  /** Sesiones terminadas: rota las lecturas de «Lo que te llevas» para que cambien cada vez (R37). */
  sesiones: number
  /** El perfil dice «después del parto»: sale su lectura (R37). Se marca en el panel de demo. */
  posparto: boolean
  avisoEnviado: boolean
  comprobacion: Comprobacion
  /** Ya comprobada: una vez y para siempre. */
  identidadComprobada: boolean
  /** Apuntarse con menos de 12 h (R27 de conexión): se comprueba antes de guardar el sitio. */
  pocoMargen: boolean
  /** El plan de Ana pide identidad comprobada («Solo con identidad comprobada», conexión v0.12). Si no, se entra directo. */
  pideIdentidad: boolean
  /** Qué contesta Ana a tu propuesta (R33 de conexión). */
  respuestaAna: 'acepta' | 'esta_vez_no'
  /** Tu propuesta a Ana, si la hay: qué cambia y cómo queda. */
  propuesta: { cambia: 'hora' | 'sitio' | 'ejercicio'; despues: string } | null
  set: (p: Partial<Omit<Estado, 'set' | 'reiniciar'>>) => void
  reiniciar: () => void
}

const INICIAL = {
  modo: 'pareja' as Modo,
  sinPlanes: false,
  anaLlega: 'llega' as 'llega' | 'tarde' | 'no',
  anaAPunto: true,
  anaRepetiria: true,
  nivel: null,
  pista: 'Llevo una mochila amarilla',
  variante: 'CON PESO',
  serie: 2,
  descansos: 0,
  sesiones: 0,
  posparto: false,
  avisoEnviado: false,
  comprobacion: 'aprobada' as Comprobacion,
  identidadComprobada: false,
  pocoMargen: false,
  pideIdentidad: true,
  respuestaAna: 'acepta' as const,
  propuesta: null,
}

export const usePiloto = create<Estado>((set) => ({
  ...INICIAL,
  set: (p) => set(p),
  reiniciar: () => set(INICIAL),
}))

export const CLAVE_PUNTO = 'movi.piloto.punto'

export function guardarPunto(ruta: string) {
  try {
    localStorage.setItem(CLAVE_PUNTO, ruta)
  } catch {
    /* sin almacenamiento */
  }
}

export function leerPunto(): string | null {
  try {
    return localStorage.getItem(CLAVE_PUNTO)
  } catch {
    return null
  }
}

/** Fecha fija del piloto, la de Paper: jueves 26 de noviembre de 2026 (HOY 26, VIE 27). */
export const HOY = new Date(2026, 10, 26)
