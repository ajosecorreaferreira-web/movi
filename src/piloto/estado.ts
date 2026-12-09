import { create } from 'zustand'
import { nombreVisible } from './datos'

/**
 * Estado del piloto (specs/prototipo-piloto/spec.md). Todo vive en memoria; en localStorage
 * solo se guarda el punto en el que te quedaste (la ruta). Ningún dato sale del móvil (R1).
 */
export type Modo = 'pareja' | 'grupo'
/** Resultado simulado de la comprobación de identidad (conexión v0.12; se elige en el panel de demo). */
export type Comprobacion = 'aprobada' | 'dudas' | 'en_persona'

/** Las cinco preguntas de la ficha (Paper «Yo › Tu ficha»). */
export type PreguntaFicha = 'tipo' | 'despues' | 'durante' | 'hora' | 'mueve'

type Estado = {
  modo: Modo
  sinPlanes: boolean
  /** Qué hace Ana al llegar a la señal de encuentro. */
  anaLlega: 'llega' | 'tarde' | 'no'
  anaAPunto: boolean
  anaRepetiria: boolean
  nivel: string | null
  /** «¿Cómo te llamamos?» (app core 2.3): el nombre de pila. Se cambia en Yo › Tu ficha. */
  nombrePila: string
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
  /** Tienes un plan apuntado: Entrenar enseña «LO PRÓXIMO» (sección 14 de app core). Se marca al llegar a «Plan hecho» o «Estás dentro». */
  tienePlan: boolean
  /** «¿Cómo estás hoy?»: solo en memoria y solo ese día (sección 14 de app core). */
  animo: 'CON GANAS' | 'NORMAL' | 'POCA PILA'
  minutosHoy: 10 | 20 | 30
  /** Sesiones guardadas desde su ficha. */
  guardadas: string[]
  /** «Proponer otra cosa» ya usada con este plan: una ronda por persona (C13 de conexión). */
  propuestaUsada: boolean
  /** Tu ficha (C3 y C8 de conexión): todo opcional; las otras personas ven `tipo` y `despues`. */
  ficha: Partial<Record<PreguntaFicha, string>>
  /** Adónde lleva «Continuar» tras «Identidad comprobada»: a «Plan hecho» o, si comprobó quien organiza, a Cerca (C2). */
  trasComprobar: string | null
  /** Panel de demo: ver las cifras de «se repiten», marcadas como de ejemplo (piloto v0.4). */
  cifrasEjemplo: boolean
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
  nombrePila: 'Alex', // el de la demo con Google (piloto v0.6); Apple y el correo lo dejan vacío al entrar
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
  tienePlan: false,
  animo: 'NORMAL' as const,
  minutosHoy: 30 as const,
  guardadas: [] as string[],
  propuestaUsada: false,
  cifrasEjemplo: false,
  trasComprobar: null as string | null,
  ficha: { tipo: 'ALONDRA', despues: 'UN CAFÉ', durante: 'UN POCO' } as Partial<Record<PreguntaFicha, string>>,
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

const CLAVE_VISTA = 'movi.piloto.vista-cerca'

/** «LISTA · MAPA» en Cerca: se abre en LISTA y se recuerda la última elección en ese móvil (sección 5 de app core). */
export function leerVistaCerca(): 'Lista' | 'Mapa' {
  try {
    return localStorage.getItem(CLAVE_VISTA) === 'Mapa' ? 'Mapa' : 'Lista'
  } catch {
    return 'Lista'
  }
}

export function guardarVistaCerca(v: 'Lista' | 'Mapa') {
  try {
    localStorage.setItem(CLAVE_VISTA, v)
  } catch {
    /* sin almacenamiento */
  }
}

/** Fecha fija del piloto, la de Paper: jueves 26 de noviembre de 2026 (HOY 26, VIE 27). */
export const HOY = new Date(2026, 10, 26)

/** R15 de conexión: `n('Ana')` da «A.» sin cuenta y «Ana» con cuenta. */
export function useNombre() {
  const conCuenta = usePiloto((s) => s.nivel !== null)
  return (texto: string) => nombreVisible(texto, conCuenta)
}
