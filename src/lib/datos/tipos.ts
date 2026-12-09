/**
 * Tipos de seguridad, copiados de las specs (A4 de app core: una sola capa, `demo` y `real`).
 * `Aviso`: conexión v0.18 (con las categorías de app core 1.2). `Bloqueo`, `Decision`, `Revision` y
 * `Perfil.estado`: app core 2.1.
 */
export type CategoriaAviso = 'incomodidad' | 'insistencia' | 'sexual' | 'dinero_datos' | 'identidad' | 'violencia' | 'otra' | 'filtro_automatico' | 'avisos_falsos'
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
/** Las normas de app core 1.6. La navegación es NAV, sin número. */
export type NormaId = 'N1' | 'N2' | 'N3' | 'N4' | 'N5' | 'N6' | 'N7' | 'N8'
/** `norma` es `null` solo con la medida `ninguna`: sin medidas no hay norma que citar (1.3). */
/** `infundado`: el equipo cerró el aviso sin base; solo con `ninguna` (2.3, D13). Tres de la misma persona en 30 días abren `avisos_falsos`. */
export type Decision = { id: string; avisoId: string; medida: Medida; norma: NormaId | null; motivo: string; equipoId: string; fecha: string; infundado: boolean }
export type Revision = { decisionId: string; texto: string; estado: 'abierta' | 'mantenida' | 'cambiada' }

/** Una persona, como la ve el equipo: nombre de pila y estado. Nunca imágenes (12.1). */
export type PersonaEquipo = { id: string; nombrePila: string; estado: EstadoCuenta }

/* ─── Fase 1 real (app core 2.1 y 2.2, v0.8). En la base de datos, los mismos nombres en snake_case. ─── */

/** Conexión: el nivel con su nombre (R12 de Instrumento). */
export type Nivel = 'activo' | 'en_marcha' | 'en_forma' | 'potencia' | 'elite'
export type FormatoPlan = 'pareja' | 'grupo_pequeno' | 'clase_local' | 'instalacion_municipal'

/** Sin espacios a los lados, 1 a 20 caracteres, solo letras (app core 2.3; el patrón, en `nombre.ts`). */
export type NombrePila = string

/** El `Registro` de conexión guardado en la base de datos. Nace en «¿Cómo te llamamos?» (2.3): el nivel llega después. */
export type Perfil = {
  id: string
  nombrePila: NombrePila
  creada: string
  nivel: Nivel | null
  zona: { barrio: string; celda: string } // A2
  mayorDeEdad: true
  estado: EstadoCuenta
  visible: boolean
  preferencias: { avisos: { push: boolean; correo: boolean }; puntosYLogros: boolean; posparto?: boolean }
}

export type Plan = {
  id: string
  formato: FormatoPlan
  creadoPor: string
  organiza?: string
  puntoId?: string
  localId?: string
  inicio: string
  minutos: number
  entrenoId: string
  plazas: number
  nivel: Nivel
  soloIdentidadComprobada: boolean // solo en pareja (R1 de conexión)
  estado: 'abierto' | 'lleno' | 'pospuesta_identidad' | 'cancelado' | 'hecho' // R27 de conexión
  repiteDe?: string
}

export type Inscripcion = { planId: string; perfilId: string; estado: 'dentro' | 'salio' | 'ha_venido' | 'no_vino'; variante?: string }
