import type { Destino } from '@/ds'

export function trasApuntarseEnPareja({ pideIdentidad, identidadComprobada }: { pideIdentidad: boolean; identidadComprobada: boolean }) {
  return pideIdentidad && !identidadComprobada ? '/piloto/1/sitio' : '/piloto/1/plan-hecho'
}

/**
 * C2 de conexión: al proponer un plan en grupo, quien organiza comprueba su identidad si aún no la tiene (una vez).
 * En pareja no se pide a quien propone: lo decide su «Solo con identidad comprobada» para quien se apunte.
 */
export function trasProponerPlan({ formato, identidadComprobada }: { formato: 'pareja' | 'grupo'; identidadComprobada: boolean }) {
  return formato === 'grupo' && !identidadComprobada ? '/piloto/1/por-que?organiza' : '/piloto/1/cerca'
}

/** Los pasos que se cierran con la X: el registro y la comprobación de identidad (NAV de app core, v0.5). */
const PASOS_CON_X = [/^1\/cuenta$/, /^1\/revisa-tu-correo$/, /^1\/como-te-llamamos$/, /^1\/nivel$/, /^1\/por-que$/, /^1\/consentimiento$/, /^1\/didit\//, /^1\/comprobando$/]

/** Yo: tus sellos, tu ficha y los ajustes. El resto del flujo 4 es de tu gente. */
const YO = [/^4\/sellos$/, /^4\/ajustes$/, /^4\/ficha$/, /^4\/bloqueos$/, /^4\/normas$/]

/**
 * NAV de app core: la navegación de abajo está en todas las pantallas de primer nivel y en sus detalles. Se esconde
 * dentro de una sesión en marcha (todo el flujo 3, de «¿Empezamos?» a «Lo que te llevas») y en los pasos con X.
 * Devuelve el destino encendido, o `null` si no hay navegación.
 */
export function navDe(ruta: string): Destino | null {
  const r = ruta.replace(/^\/?piloto\//, '').replace(/^\//, '')
  if (r.startsWith('3/')) return null
  // Seguridad (app core 1): bloquear y «Algo no fue bien» se cierran con la X; la cuenta en pausa no tiene adónde ir.
  if (r.startsWith('5/')) return null
  if (PASOS_CON_X.some((p) => p.test(r))) return null
  if (r.startsWith('0/')) return 'ENTRENAR'
  if (r.startsWith('1/')) return 'CERCA'
  if (YO.some((p) => p.test(r))) return 'YO'
  if (r.startsWith('2/') || r.startsWith('4/')) return 'MI GENTE'
  return null
}

/** ENTRENAR lleva a la pestaña Entrenar, nunca a una sesión en marcha (NAV). */
export const DESTINOS_PILOTO: Record<Destino, string> = { CERCA: '/piloto/1/cerca', ENTRENAR: '/piloto/0/entrenar', 'MI GENTE': '/piloto/2/proximo', YO: '/piloto/4/sellos' }
