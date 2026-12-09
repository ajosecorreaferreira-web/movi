import type { SupabaseClient } from '@supabase/supabase-js'
import { EMAIL } from '../alta'
import { cola } from './reglas'
import { limpiarNombre, nombreDeGoogle } from './nombre'
import type { Aviso, CategoriaAviso, Decision, EstadoCuenta, Medida, Nivel, NombrePila, NormaId, Perfil, Plan, Revision } from './tipos'

/**
 * La capa de datos `real` (A4 de app core, 2.2): Supabase con RLS. Mismos nombres que la demo donde la función existe
 * en las dos; aquí todo es asíncrono. Las reglas las aplica la base de datos (prioridad, medidas, S4): esta capa no
 * decide nada que el cliente pueda falsear (F2).
 */

/** `real` cuando están las dos variables públicas de Supabase; si no, `demo` (2.2). */
export function modoDatos(env: Record<string, string | undefined> = import.meta.env): 'demo' | 'real' {
  return env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY ? 'real' : 'demo'
}

/**
 * La URL del proyecto tal como la espera supabase-js: sin «/rest/v1» ni barra final. Si la variable de Vercel trae
 * «/rest/v1», el cliente pide «…/rest/v1/auth/v1/otp» y el enlace mágico da 404 (9 dic).
 */
export const urlSupabase = (url: string): string =>
  url.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '').replace(/\/+$/, '')

let promesa: Promise<SupabaseClient> | null = null
/** El cliente se carga solo la primera vez que hace falta: la demo no descarga Supabase. */
export function cliente(): Promise<SupabaseClient> {
  promesa ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(urlSupabase(import.meta.env.VITE_SUPABASE_URL!), import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY!, {
      auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true },
    }),
  )
  return promesa
}

/* ─── De la base de datos (snake_case) a los tipos de la spec (camelCase) ─── */

export type FilaPerfil = {
  id: string; nombre_pila: string; creada: string; nivel: Nivel | null; barrio: string; celda: string; mayor_de_edad: true
  estado: EstadoCuenta; visible: boolean; avisos_push: boolean; avisos_correo: boolean; puntos_y_logros: boolean; posparto: boolean | null
}
export const aPerfil = (f: FilaPerfil): Perfil => ({
  id: f.id,
  nombrePila: f.nombre_pila,
  creada: f.creada,
  nivel: f.nivel,
  zona: { barrio: f.barrio, celda: f.celda },
  mayorDeEdad: true,
  estado: f.estado,
  visible: f.visible,
  preferencias: { avisos: { push: f.avisos_push, correo: f.avisos_correo }, puntosYLogros: f.puntos_y_logros, ...(f.posparto === null ? {} : { posparto: f.posparto }) },
})

export type FilaPlan = {
  id: string; formato: Plan['formato']; creado_por: string; organiza: string | null; punto_id: string | null; local_id: string | null
  inicio: string; minutos: number; entreno_id: string; plazas: number; nivel: Nivel; solo_identidad_comprobada: boolean
  estado: Plan['estado']; repite_de: string | null
}
const opcional = <T,>(v: T | null) => (v === null ? undefined : v)
export const aPlan = (f: FilaPlan): Plan => ({
  id: f.id,
  formato: f.formato,
  creadoPor: f.creado_por,
  organiza: opcional(f.organiza),
  puntoId: opcional(f.punto_id),
  localId: opcional(f.local_id),
  inicio: f.inicio,
  minutos: f.minutos,
  entrenoId: f.entreno_id,
  plazas: f.plazas,
  nivel: f.nivel,
  soloIdentidadComprobada: f.solo_identidad_comprobada,
  estado: f.estado,
  repiteDe: opcional(f.repite_de),
})

export type FilaAviso = { id: string; categoria: CategoriaAviso; texto: string | null; prioridad: Aviso['prioridad']; estado: Aviso['estado']; plan_id: string | null; sobre: string; llego: string }
export const aAviso = (f: FilaAviso): Aviso => ({
  id: f.id, categoria: f.categoria, texto: opcional(f.texto), prioridad: f.prioridad, estado: f.estado, planId: opcional(f.plan_id), sobre: f.sobre, llego: f.llego,
})

export type FilaDecision = { id: string; aviso_id: string; medida: Medida; norma: NormaId | null; motivo: string; equipo_id: string; fecha: string; infundado: boolean }
export const aDecision = (f: FilaDecision): Decision => ({ id: f.id, avisoId: f.aviso_id, medida: f.medida, norma: f.norma, motivo: f.motivo, equipoId: f.equipo_id, fecha: f.fecha, infundado: f.infundado })

/** Un error de Supabase pasa a excepción: la pantalla decide qué texto enseña. */
function o<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message)
  return r.data as T
}

/**
 * La revisión guardada (2.2): la de la demo más `id`, quién la pide y, si es de una pausa preventiva, su aviso
 * (entonces `decisionId` va vacío, como en la demo).
 */
export type RevisionReal = Revision & { id: string; perfilId: string; avisoId?: string }

export type ResultadoEnlace = 'enviado' | 'correo' | 'error'

/**
 * El código del correo (antes de quedar, 1). Las cifras tienen que ser las de Supabase › Authentication › Email ›
 * «Email OTP Length»: si allí cambian, se cambian aquí y la pantalla las sigue (no da por hecho 6).
 */
export const CIFRAS_CODIGO = 6
/** Caducidad del código y espera para reenviar, las de Supabase por defecto (1 hora y 60 s). */
export const CADUCIDAD_CODIGO_S = 3600
export const REENVIO_S = 60
export type ResultadoCodigo = 'dentro' | 'mal' | 'caducado' | 'error'

/** Solo las cifras, hasta CIFRAS_CODIGO: admite pegar «123 456» o el asunto del correo entero. */
export const leerCodigo = (texto: string): string => (texto.match(/\d/g) ?? []).join('').slice(0, CIFRAS_CODIGO)

/**
 * Supabase responde igual (`otp_expired`) a un código mal escrito y a uno caducado. Se distinguen por el tiempo desde
 * que se mandó: pasada la caducidad, «caducado»; antes, «mal». Cualquier otro fallo (red, límite de envíos), «error».
 */
export function motivoFalloCodigo(codigo: string | undefined, segundosDesdeEnvio: number): Exclude<ResultadoCodigo, 'dentro'> {
  if (codigo !== 'otp_expired' && codigo !== 'invalid_credentials') return 'error'
  return segundosDesdeEnvio >= CADUCIDAD_CODIGO_S ? 'caducado' : 'mal'
}

export const datosReales = {
  /**
   * Cuentas con enlace mágico (3, 2.2). La vuelta es «¿Cómo te llamamos?» (2.3), en el mismo origen (dominio, preview o localhost), que está entre
   * las URL de vuelta de Supabase. `correo`: mal escrito; `error`: no se pudo mandar.
   */
  async entrarConCorreo(email: string, vuelta = `${location.origin}/piloto/1/como-te-llamamos`): Promise<ResultadoEnlace> {
    const e = email.trim().toLowerCase()
    if (!EMAIL.test(e) || e.length > 254) return 'correo'
    try {
      const { error } = await (await cliente()).auth.signInWithOtp({ email: e, options: { emailRedirectTo: vuelta, shouldCreateUser: true } })
      return error ? 'error' : 'enviado'
    } catch {
      return 'error'
    }
  },
  /** Entrar con el código de 6 cifras del mismo correo (antes de quedar, 1): `verifyOtp` con `type: 'email'`. */
  async entrarConCodigo(email: string, codigo: string, enviadoEn: number): Promise<ResultadoCodigo> {
    try {
      const { error } = await (await cliente()).auth.verifyOtp({ email: email.trim().toLowerCase(), token: codigo, type: 'email' })
      return error ? motivoFalloCodigo(error.code, (Date.now() - enviadoEn) / 1000) : 'dentro'
    } catch {
      return 'error'
    }
  },
  async salir() {
    await (await cliente()).auth.signOut()
  },
  /** El id de la cuenta con sesión, o `null`. */
  async cuenta(): Promise<string | null> {
    const { data } = await (await cliente()).auth.getSession()
    return data.session?.user.id ?? null
  },

  async miPerfil(): Promise<Perfil | null> {
    const id = await datosReales.cuenta()
    if (!id) return null
    const f = o(await (await cliente()).from('perfiles').select('*').eq('id', id).maybeSingle()) as FilaPerfil | null
    return f ? aPerfil(f) : null
  },
  /** Con Google, el nombre que trae la cuenta para rellenar «¿Cómo te llamamos?» (2.3); si no, vacío. */
  async nombreDeLaCuenta(): Promise<string> {
    const { data } = await (await cliente()).auth.getSession()
    return data.session?.user.app_metadata?.provider === 'google' ? nombreDeGoogle(data.session.user.user_metadata) : ''
  },
  /** «TENGO 18 O MÁS · SEGUIR» (2.3, D7 y D8): el perfil nace con nombre y sin nivel. El estado lo pone la base de datos. */
  async crearPerfil({ nombrePila, mayorDeEdad }: { nombrePila: NombrePila; mayorDeEdad: true }): Promise<Perfil> {
    const id = await datosReales.cuenta()
    if (!id) throw new Error('Sin sesión')
    const f = o(await (await cliente()).from('perfiles').insert({ id, nombre_pila: limpiarNombre(nombrePila), mayor_de_edad: mayorDeEdad }).select('*').single()) as FilaPerfil
    return aPerfil(f)
  },
  /** Yo › Tu ficha (2.3). */
  async cambiarNombre(nombrePila: NombrePila) {
    const id = await datosReales.cuenta()
    if (!id) throw new Error('Sin sesión')
    o(await (await cliente()).from('perfiles').update({ nombre_pila: limpiarNombre(nombrePila) }).eq('id', id))
  },
  async cambiarNivel(nivel: Nivel) {
    const id = await datosReales.cuenta()
    o(await (await cliente()).from('perfiles').update({ nivel }).eq('id', id!))
  },

  /** Bloquear (1.1). La base de datos cancela la quedada en pareja pendiente. */
  async bloquear(a: string) {
    const de = await datosReales.cuenta()
    o(await (await cliente()).from('bloqueos').upsert({ de, a }, { onConflict: 'de,a', ignoreDuplicates: true }))
  },
  async desbloquear(a: string) {
    const de = await datosReales.cuenta()
    o(await (await cliente()).from('bloqueos').delete().eq('de', de!).eq('a', a))
  },
  async misBloqueos(): Promise<string[]> {
    return (o(await (await cliente()).from('bloqueos').select('a')) as { a: string }[]).map((b) => b.a)
  },

  /**
   * Algo no fue bien (1.2). Prioridad, quién y cuándo los pone la base de datos (F2), y también la pausa solo entre
   * quien se conoce y el límite de 5 al día (2.3): el sexto lanza `Error('limite_avisos')`.
   */
  async avisar({ categoria, texto, sobre, bloquear, planId }: { categoria: Exclude<CategoriaAviso, 'filtro_automatico' | 'avisos_falsos'>; texto?: string; sobre: string; bloquear: boolean; planId?: string }): Promise<Aviso> {
    const f = o(await (await cliente()).from('avisos').insert({ categoria, texto: texto?.trim() || null, sobre, plan_id: planId ?? null }).select('id, categoria, texto, prioridad, estado, plan_id, sobre, llego').single()) as FilaAviso
    if (bloquear) await datosReales.bloquear(sobre)
    return aAviso(f)
  },
  /** Tus avisos ya revisados: la respuesta general (1.2), nunca la sanción. */
  async misAvisosCerrados(): Promise<Aviso[]> {
    return (o(await (await cliente()).from('avisos').select('id, categoria, texto, prioridad, estado, plan_id, sobre, llego').eq('estado', 'cerrado')) as FilaAviso[]).map(aAviso)
  },

  /** Los planes que la RLS deja ver (bloqueos y pausas incluidos), por fecha. */
  async planes(): Promise<Plan[]> {
    return (o(await (await cliente()).from('planes').select('*').in('estado', ['abierto', 'lleno']).order('inicio')) as FilaPlan[]).map(aPlan)
  },
  async apuntarme(planId: string, variante?: string) {
    const perfil_id = await datosReales.cuenta()
    o(await (await cliente()).from('inscripciones').insert({ plan_id: planId, perfil_id, variante: variante ?? null }))
  },
  /** Salir va por una función de la base de datos: desde el cliente no se cambia el estado de una inscripción. */
  async salirDelPlan(planId: string) {
    o(await (await cliente()).rpc('salir_del_plan', { plan: planId }))
  },

  /** Las decisiones sobre tu cuenta (S5). */
  async misDecisiones(): Promise<Decision[]> {
    const id = await datosReales.cuenta()
    const filas = o(await (await cliente()).from('decisiones').select('*').order('fecha')) as FilaDecision[]
    // El equipo también las lee todas: aquí solo las tuyas, por el aviso.
    const mias = new Set((o(await (await cliente()).rpc('ids_avisos_sobre_mi')) as string[] | null) ?? [])
    return id ? filas.filter((f) => mias.has(f.aviso_id)).map(aDecision) : []
  },
  /** «No estoy de acuerdo» (1.3): una por decisión, o por pausa preventiva (con el aviso). */
  async pedirRevision(a: { decisionId: string } | { avisoId: string }, texto: string) {
    const fila: { decision_id?: string; aviso_id?: string; texto: string } = 'decisionId' in a ? { decision_id: a.decisionId, texto } : { aviso_id: a.avisoId, texto }
    o(await (await cliente()).from('revisiones').insert(fila))
  },

  /* ─── Panel del equipo (12.1). La RLS deja estas llamadas vacías a quien no es del equipo. ─── */

  async esEquipo(): Promise<boolean> {
    return o(await (await cliente()).rpc('es_equipo')) as boolean
  },
  async cola(): Promise<Aviso[]> {
    // El mismo orden que la demo: prioridad y, dentro, el más antiguo primero (12.1).
    return cola((o(await (await cliente()).from('cola_equipo').select('id, categoria, texto, prioridad, estado, plan_id, sobre, llego').neq('estado', 'cerrado')) as FilaAviso[]).map(aAviso))
  },
  /** La decisión cierra el aviso y cambia el estado de la cuenta en la base de datos (1.3). */
  async decidir(avisoId: string, medida: Medida, norma: NormaId | null, motivo: string, infundado = false) {
    if ((medida === 'ninguna') !== (norma === null)) throw new Error('Toda medida cita una norma; «sin medidas», ninguna (1.6).')
    if (infundado && medida !== 'ninguna') throw new Error('Un aviso infundado se cierra sin medidas (2.3).')
    o(await (await cliente()).from('decisiones').insert({ aviso_id: avisoId, medida, norma, motivo, infundado }))
  },
  async revisiones(): Promise<RevisionReal[]> {
    const filas = o(await (await cliente()).from('revisiones').select('id, decision_id, aviso_id, perfil_id, texto, estado')) as { id: string; decision_id: string | null; aviso_id: string | null; perfil_id: string; texto: string; estado: Revision['estado'] }[]
    return filas.map((f) => ({ id: f.id, decisionId: f.decision_id ?? '', avisoId: opcional(f.aviso_id), perfilId: f.perfil_id, texto: f.texto, estado: f.estado }))
  },
  async resolverRevision(id: string, resultado: 'mantenida' | 'cambiada') {
    o(await (await cliente()).from('revisiones').update({ estado: resultado }).eq('id', id))
  },
}
