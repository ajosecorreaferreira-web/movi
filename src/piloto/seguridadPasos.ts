import { create } from 'zustand'
import type { CategoriaAviso } from '@/lib/datos'

/**
 * El paso a paso de «Algo no fue bien» y de «Bloquear» (app core 1.1 y 1.2): sobre quién, desde dónde y lo elegido.
 * Lo que queda (bloqueos y avisos) vive en la capa de datos (`src/lib/datos`), no aquí.
 */
export type PersonaPiloto = 'ana' | 'lucia'

type Paso = {
  sobre: PersonaPiloto
  /** La pantalla desde la que se abrió, para volver a ella (1.1). */
  desde: string
  categoria: CategoriaAviso | null
  texto: string
  bloquear: boolean
  /** Pulsó «SEGUIR» en el aviso del plan de grupo compartido con alguien que bloqueó (1.1). */
  sigueEnGrupo: boolean
  set: (p: Partial<Omit<Paso, 'set' | 'empezar'>>) => void
  empezar: (sobre: PersonaPiloto, desde: string) => void
}

export const useSeguridad = create<Paso>((set) => ({
  sobre: 'ana',
  desde: '/piloto/2/proximo',
  categoria: null,
  texto: '',
  bloquear: true,
  sigueEnGrupo: false,
  set: (p) => set(p),
  empezar: (sobre, desde) => set({ sobre, desde, categoria: null, texto: '', bloquear: true, sigueEnGrupo: false }),
}))

/** Con quién es la pantalla: en el plan de grupo, quien organiza (Lucía); en todo lo demás, Ana. */
export function personaDe(ruta: string): PersonaPiloto {
  return /\/1\/(plan-grupo|dentro)$/.test(ruta) ? 'lucia' : 'ana'
}

export const NOMBRE: Record<PersonaPiloto, string> = { ana: 'Ana', lucia: 'Lucía' }

/** Paso 1 de 1.2, con el texto de Paper. «No vino» no está: el plantón se registra solo (R28 de conexión). */
export const QUE_PASO: { categoria: CategoriaAviso; texto: string }[] = [
  { categoria: 'incomodidad', texto: 'ME HIZO SENTIR INCOMODIDAD' },
  { categoria: 'insistencia', texto: 'INSISTE O ME ESCRIBE SIN QUERER YO' },
  { categoria: 'sexual', texto: 'COMENTARIOS O CONDUCTA SEXUAL' },
  { categoria: 'dinero_datos', texto: 'ME PIDIÓ DINERO O DATOS' },
  { categoria: 'identidad', texto: 'NO ES QUIEN DICE SER' },
  { categoria: 'violencia', texto: 'VIOLENCIA O AMENAZAS' },
  { categoria: 'otra', texto: 'OTRA COSA' },
]

/** Las pantallas con chat de la quedada con Ana (del chat al después de entrenar). Antes no hay chat (1.2, v0.5). */
const CON_CHAT = /^\/piloto\/(2\/(chat|otro-dia|otro-dia-recibes|llamada|dia-antes|ya-voy|llegar|senal|llega-tarde|no-llega|que-hacemos|que-paso|terminado)|3\/|4\/(repetirias|mas|pregunta|hecho|si-mutuo))/
export const hayChat = (desde: string) => CON_CHAT.test(desde)

/** Tras bloquear se vuelve adonde se estaba; si era el chat, que ya no existe, a Mi gente (1.1). */
export const volverTrasBloquear = (desde: string) => (/\/2\/(chat|llamada|otro-dia)/.test(desde) ? '/piloto/2/proximo' : desde)
