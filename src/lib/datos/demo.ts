import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { cola, estadoTrasAviso, prioridadDe } from './reglas'
import type { Aviso, Bloqueo, CategoriaAviso, Decision, EstadoCuenta, Medida, NormaId, PersonaEquipo, Revision } from './tipos'

/**
 * La capa de datos en modo demo (A4 de app core): todo en memoria, nada sale del móvil.
 * La versión `real` (Supabase, con RLS) tendrá las mismas funciones.
 */
export const YO = 'tu'
/** La hora fija del piloto: jueves 26 de noviembre de 2026, 11:00. */
export const AHORA_DEMO = new Date(2026, 10, 26, 11, 0)

const PERSONAS: PersonaEquipo[] = [
  { id: 'ana', nombrePila: 'Ana', estado: 'activa' },
  { id: 'lucia', nombrePila: 'Lucía', estado: 'activa' },
  { id: 'p-418', nombrePila: 'Marcos', estado: 'pausa_preventiva' },
  { id: 'p-233', nombrePila: 'Irene', estado: 'activa' },
  { id: 'p-307', nombrePila: 'Javi', estado: 'pausa_pareja' },
  { id: 'p-512', nombrePila: 'Nerea', estado: 'activa' },
  { id: YO, nombrePila: 'Tú', estado: 'activa' },
]

const iso = (d: number, h: number, m = 0) => new Date(2026, 10, d, h, m).toISOString()

/** Avisos de ejemplo para /equipo: cuatro abiertos, uno de cada prioridad y uno automático. */
const AVISOS: Aviso[] = [
  { id: 'av-1', categoria: 'violencia', prioridad: 'urgente', estado: 'abierto', sobre: 'p-418', llego: iso(26, 9, 20), planId: 'pl-77', texto: 'Al terminar me siguió hasta el coche y me dijo que sabía dónde vivo.' },
  { id: 'av-2', categoria: 'dinero_datos', prioridad: 'alta', estado: 'abierto', sobre: 'p-307', llego: iso(25, 18, 5), texto: 'Me pidió que le hiciera un Bizum para «reservar» la pista.' },
  { id: 'av-3', categoria: 'insistencia', prioridad: 'normal', estado: 'abierto', sobre: 'p-233', llego: iso(24, 20, 40), texto: 'Le dije que no podía y siguió escribiendo cada día.' },
  { id: 'av-4', categoria: 'filtro_automatico', prioridad: 'normal', estado: 'abierto', sobre: 'p-512', llego: iso(25, 9, 15) },
]

/** La quedada en pareja pendiente del piloto (Mi gente: fuerza con Ana, viernes 8:00). Solo existe en la demo. */
export type QuedadaDemo = { id: string; con: string; estado: 'pendiente' | 'cancelada' }
const QUEDADAS: QuedadaDemo[] = [{ id: 'q-fuerza', con: 'ana', estado: 'pendiente' }]

type Estado = {
  quedadas: QuedadaDemo[]
  personas: PersonaEquipo[]
  avisos: Aviso[]
  bloqueos: Bloqueo[]
  decisiones: Decision[]
  revisiones: Revision[]
  /** Los avisos que mandaste desde este móvil: solo tú lo sabes; el aviso no guarda quién avisó (S4). */
  enviados: string[]
}

const inicial = (): Estado => ({ quedadas: QUEDADAS.map((q) => ({ ...q })), personas: PERSONAS.map((p) => ({ ...p })), avisos: AVISOS.map((a) => ({ ...a })), bloqueos: [], decisiones: [], revisiones: [], enviados: [] })

/** Se guarda en este navegador para que lo que se avisa en el piloto llegue a /equipo en otra pestaña (S6, en demo). */
export const CLAVE_DATOS = 'movi.datos-demo'
export const useDatosDemo = create<Estado>()(
  persist(() => inicial(), { name: CLAVE_DATOS, version: 3, storage: createJSONStorage(() => localStorage) }),
)

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === CLAVE_DATOS) void useDatosDemo.persist.rehydrate()
  })
}

const set = useDatosDemo.setState
const get = useDatosDemo.getState

/** Únicos aunque se recargue o se use desde otra pestaña: el estado se guarda en el navegador. */
const nuevoId = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** La medida del equipo nunca rebaja una suspensión ni una baja que vengan de otra decisión. */
const GRAVEDAD: Record<EstadoCuenta, number> = { activa: 0, pausa_pareja: 1, pausa_preventiva: 1, suspendida: 3, baja: 4 }
const ESTADO_DE: Record<Medida, EstadoCuenta> = { ninguna: 'activa', aviso: 'activa', pausa_pareja_7: 'pausa_pareja', pausa_pareja_30: 'pausa_pareja', suspension: 'suspendida', baja: 'baja' }
function estadoTrasDecision(actual: EstadoCuenta, medida: Medida): EstadoCuenta {
  const nuevo = ESTADO_DE[medida]
  return GRAVEDAD[actual] >= 3 && GRAVEDAD[actual] > GRAVEDAD[nuevo] ? actual : nuevo
}

export const datosDemo = {
  reiniciar: () => set(inicial()),

  /**
   * Bloquear (1.1): nadie se entera; se puede deshacer en Yo › Bloqueos. La quedada en pareja pendiente se cancela
   * (la otra persona solo recibe el aviso neutro de plan cancelado, 11.3) y desbloquear no la devuelve.
   */
  bloquear(a: string) {
    if (get().bloqueos.some((b) => b.de === YO && b.a === a)) return
    set({
      bloqueos: [...get().bloqueos, { de: YO, a, fecha: AHORA_DEMO.toISOString() }],
      quedadas: get().quedadas.map((q) => (q.con === a && q.estado === 'pendiente' ? { ...q, estado: 'cancelada' } : q)),
    })
  },
  desbloquear(a: string) {
    set({ bloqueos: get().bloqueos.filter((b) => !(b.de === YO && b.a === a)) })
  },
  estaBloqueada: (a: string) => get().bloqueos.some((b) => b.de === YO && b.a === a),

  /** Algo no fue bien (1.2): entra en la cola con su prioridad y aplica la medida automática (1.3). */
  avisar({ categoria, texto, sobre, bloquear, planId }: { categoria: CategoriaAviso; texto?: string; sobre: string; bloquear: boolean; planId?: string }): Aviso {
    const prioridad = prioridadDe(categoria)
    const aviso: Aviso = { id: nuevoId('av'), categoria, texto: texto?.trim() || undefined, prioridad, estado: 'abierto', sobre, llego: AHORA_DEMO.toISOString(), planId }
    set({
      avisos: [...get().avisos, aviso],
      enviados: sobre === YO ? get().enviados : [...get().enviados, aviso.id],
      personas: get().personas.map((p) => (p.id === sobre ? { ...p, estado: estadoTrasAviso(p.estado, prioridad) } : p)),
    })
    if (bloquear) datosDemo.bloquear(sobre)
    return aviso
  },

  /** La cola del equipo (12.1). */
  cola: () => cola(get().avisos),

  /** Decisión del equipo (1.3): queda registrada con motivo, quién y cuándo, y cierra el aviso. */
  decidir(avisoId: string, medida: Medida, norma: NormaId | null, motivo: string) {
    const aviso = get().avisos.find((a) => a.id === avisoId)
    if (!aviso) return
    // Toda medida cita una norma de 1.6; «sin medidas» no cita ninguna.
    if ((medida === 'ninguna') !== (norma === null)) return
    set({
      decisiones: [...get().decisiones, { id: nuevoId('de'), avisoId, medida, norma, motivo, equipoId: 'equipo-demo', fecha: AHORA_DEMO.toISOString(), avisoFalso: false }],
      avisos: get().avisos.map((a) => (a.id === avisoId ? { ...a, estado: 'cerrado' } : a)),
      personas: get().personas.map((p) => (p.id === aviso.sobre ? { ...p, estado: estadoTrasDecision(p.estado, medida) } : p)),
    })
  },

  /**
   * «No estoy de acuerdo» (1.3, 11.7): una revisión de la última decisión sobre ti. En la pausa preventiva aún no hay
   * decisión: la revisión apunta a la pausa (`decisionId` vacío). Una por decisión (v0.7): si ya hay una, no se abre otra.
   */
  pedirRevision(texto: string) {
    const id = datosDemo.decisionEnRevision()
    if (!datosDemo.puedePedirRevision(id)) return
    set({ revisiones: [...get().revisiones, { decisionId: id, texto, estado: 'abierta' }] })
  },
  /** A qué apunta «No estoy de acuerdo» ahora: la pausa preventiva (`''`) o la última decisión sobre ti. */
  decisionEnRevision: () => (datosDemo.persona(YO)?.estado === 'pausa_preventiva' ? '' : (datosDemo.misDecisiones().at(-1)?.id ?? '')),
  /** La última revisión pedida de esa decisión (o de la pausa preventiva, con `''`). */
  revisionDe: (decisionId: string) => get().revisiones.filter((r) => r.decisionId === decisionId).at(-1),
  /**
   * Una revisión por decisión (1.3, v0.7). La pausa preventiva no es una decisión: si su revisión se cambió y llega
   * otra pausa, se puede pedir de nuevo.
   */
  puedePedirRevision(decisionId: string) {
    const r = datosDemo.revisionDe(decisionId)
    return !r || (decisionId === '' && r.estado === 'cambiada')
  },

  /**
   * Panel · Revisiones (12.1): mantener la decisión o cambiarla. En la demo las revisiones las pide tu cuenta;
   * cambiarla te devuelve a `activa`.
   */
  resolverRevision(indice: number, resultado: 'mantenida' | 'cambiada') {
    const r = get().revisiones[indice]
    if (!r || r.estado !== 'abierta') return
    set({
      revisiones: get().revisiones.map((x, i) => (i === indice ? { ...x, estado: resultado } : x)),
      personas: resultado === 'cambiada' ? get().personas.map((p) => (p.id === YO ? { ...p, estado: 'activa' } : p)) : get().personas,
    })
  },

  /** Panel · Personas (12.1): pausar (pausa preventiva) o reactivar. */
  ponerEstado: (id: string, e: EstadoCuenta) => set({ personas: get().personas.map((p) => (p.id === id ? { ...p, estado: e } : p)) }),

  /** Las decisiones sobre tu cuenta, en orden: lo que ve la persona afectada (S5). */
  misDecisiones: () => get().decisiones.filter((d) => get().avisos.find((a) => a.id === d.avisoId)?.sobre === YO),
  /** Tus avisos ya revisados: la respuesta general que te llega (1.2), nunca qué sanción hubo. */
  misAvisosCerrados: () => get().avisos.filter((a) => a.estado === 'cerrado' && get().enviados.includes(a.id)),

  /** Panel de demo: poner tu cuenta en un estado. */
  ponerMiEstado: (e: EstadoCuenta) => datosDemo.ponerEstado(YO, e),
  persona: (id: string) => get().personas.find((p) => p.id === id),
}
