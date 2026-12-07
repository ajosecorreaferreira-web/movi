/**
 * Tipos de seguridad, copiados de las specs (A4 de app core: una sola capa, `demo` y `real`).
 * `Aviso`: conexión v0.17 (con las categorías de app core 1.2). `Bloqueo`, `Decision`, `Revision` y
 * `Perfil.estado`: app core 2.1.
 */
export type CategoriaAviso = 'incomodidad' | 'insistencia' | 'sexual' | 'dinero_datos' | 'identidad' | 'violencia' | 'otra' | 'filtro_automatico'
export type Prioridad = 'urgente' | 'alta' | 'normal'

export type Aviso = {
  id: string
  categoria: CategoriaAviso
  texto?: string // «Cuéntanos», hasta 1.000 caracteres (R25 de conexión)
  prioridad: Prioridad
  estado: 'abierto' | 'en_revision' | 'cerrado'
  planId?: string
  // `id`, `sobre` y `llego` no están en el tipo de conexión: los pide la cola del equipo (12.1); anotados en app core 2.1.
  /** Sobre quién (id de perfil). Quién avisó nunca sale de aquí (S4). */
  sobre: string
  /** Cuándo llegó (ISO). */
  llego: string
}

export type EstadoCuenta = 'activa' | 'pausa_preventiva' | 'pausa_pareja' | 'suspendida' | 'baja'

export type Bloqueo = { de: string; a: string; fecha: string }

export type Medida = 'ninguna' | 'aviso' | 'pausa_pareja_7' | 'pausa_pareja_30' | 'suspension' | 'baja'
/** Las normas de app core 1.6: se dice «norma N1» para no confundirla con N1 (navegación). */
export type NormaId = 'N1' | 'N2' | 'N3' | 'N4' | 'N5' | 'N6' | 'N7' | 'N8'
/** `norma` es `null` solo con la medida `ninguna`: sin medidas no hay norma que citar (1.3). */
export type Decision = { id: string; avisoId: string; medida: Medida; norma: NormaId | null; motivo: string; equipoId: string; fecha: string }
export type Revision = { decisionId: string; texto: string; estado: 'abierta' | 'mantenida' | 'cambiada' }

/** Una persona, como la ve el equipo: nombre de pila y estado. Nunca imágenes (12.1). */
export type PersonaEquipo = { id: string; nombrePila: string; estado: EstadoCuenta }
