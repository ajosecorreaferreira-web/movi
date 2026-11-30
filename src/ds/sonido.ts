/**
 * Sonido (Web Audio) y vibración en un solo módulo (R10 de Instrumento).
 * Opcionales, cortos (≤ 150 ms salvo el fin del entreno), nunca la única señal.
 * Un solo interruptor general: `activarSonido(false)` lo apaga todo.
 * En iPhone una PWA no puede vibrar: `vibrar` no hace nada y no pasa nada.
 */
import { useSyncExternalStore } from 'react'

const CLAVE = 'movi.sonido'
let activo = leer()
const oyentes = new Set<() => void>()
let ctx: AudioContext | null = null

function leer(): boolean {
  try {
    return localStorage.getItem(CLAVE) !== 'no'
  } catch {
    return true
  }
}

export function sonidoActivo(): boolean {
  return activo
}

export function activarSonido(si: boolean): void {
  activo = si
  try {
    localStorage.setItem(CLAVE, si ? 'si' : 'no')
  } catch {
    /* sin almacenamiento: vale solo para esta sesión */
  }
  oyentes.forEach((f) => f())
}

/**
 * Sonido solo en un trozo de página (la web: «Cómo funciona»), apagado de inicio y sin tocar la
 * preferencia guardada de la app. Al salir, vuelve la preferencia de siempre.
 */
export function sonidoLocal(si: boolean): () => void {
  activo = si
  oyentes.forEach((f) => f())
  return () => {
    activo = leer()
    oyentes.forEach((f) => f())
  }
}

/** Hook para la tecla general de sonido. */
export function useSonido(): [boolean, (si: boolean) => void] {
  const v = useSyncExternalStore(
    (f) => {
      oyentes.add(f)
      return () => oyentes.delete(f)
    },
    sonidoActivo,
    () => true,
  )
  return [v, activarSonido]
}

function audio(): AudioContext | null {
  if (!activo || typeof window === 'undefined') return null
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx ??= new AC()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

type Nota = { f: number; t: number; d: number; tipo?: OscillatorType; vol?: number }

function tocar(notas: Nota[]): void {
  const a = audio()
  if (!a) return
  const ahora = a.currentTime
  for (const n of notas) {
    const o = a.createOscillator()
    const g = a.createGain()
    o.type = n.tipo ?? 'triangle'
    o.frequency.value = n.f
    const v = n.vol ?? 0.18
    g.gain.setValueAtTime(0, ahora + n.t)
    g.gain.linearRampToValueAtTime(v, ahora + n.t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, ahora + n.t + n.d)
    o.connect(g).connect(a.destination)
    o.start(ahora + n.t)
    o.stop(ahora + n.t + n.d + 0.02)
  }
}

/** Ruido muy corto para el «clac» mecánico de una tecla. */
function clacRuido(): void {
  const a = audio()
  if (!a) return
  const n = Math.floor(a.sampleRate * 0.03)
  const buf = a.createBuffer(1, n, a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4)
  const s = a.createBufferSource()
  const f = a.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = 2400
  const g = a.createGain()
  g.gain.value = 0.35
  s.buffer = buf
  s.connect(f).connect(g).connect(a.destination)
  s.start()
}

export function vibrar(patron: number | number[]): void {
  if (!activo) return
  try {
    navigator.vibrate?.(patron)
  } catch {
    /* sin vibración */
  }
}

/** La tabla «Sonido y vibración» de instrumento.md. */
export const suena = {
  /** Mover una rueda o la franja: clic seco por luz + tic. */
  clic() {
    tocar([{ f: 1800, t: 0, d: 0.02, tipo: 'square', vol: 0.06 }])
    vibrar(8)
  },
  /** Pulsar una tecla: «clac» mecánico + tic. */
  tecla() {
    clacRuido()
    tocar([{ f: 180, t: 0, d: 0.04, tipo: 'sine', vol: 0.12 }])
    vibrar(10)
  },
  /** Cambio de ejercicio y empezar a grabar: dos notas que suben. */
  sube() {
    tocar([
      { f: 660, t: 0, d: 0.07 },
      { f: 880, t: 0.08, d: 0.07 },
    ])
    vibrar([15, 60, 15])
  },
  /** Parar de grabar: dos notas que bajan. */
  baja() {
    tocar([
      { f: 880, t: 0, d: 0.07 },
      { f: 660, t: 0.08, d: 0.07 },
    ])
    vibrar(10)
  },
  /** Guardar o enviar, y llegada (señal de encuentro): acorde corto. */
  acorde() {
    tocar([
      { f: 523.25, t: 0, d: 0.15 },
      { f: 659.25, t: 0.01, d: 0.15 },
      { f: 783.99, t: 0.02, d: 0.15 },
    ])
    vibrar([15, 60, 15])
  },
  /** Fin del entreno: acorde largo y tres pulsos. */
  fin() {
    tocar([
      { f: 523.25, t: 0, d: 0.9, vol: 0.14 },
      { f: 659.25, t: 0.03, d: 0.9, vol: 0.14 },
      { f: 783.99, t: 0.06, d: 0.9, vol: 0.14 },
      { f: 1046.5, t: 0.09, d: 0.9, vol: 0.1 },
    ])
    vibrar([40, 80, 40, 80, 40])
  },
  /** Empieza el reto juntos: barrido del anillo y pulso largo. */
  barrido() {
    tocar(Array.from({ length: 8 }, (_, i) => ({ f: 520 + i * 60, t: i * 0.03, d: 0.05, vol: 0.08 })))
    vibrar(200)
  },
  /** Señal de encuentro: el patrón de la quedada en luz, sonido y vibración. */
  senal(patron: number[]) {
    suena.acorde()
    vibrar(patron)
  },
}

/** Voz que cuenta (speechSynthesis en es-ES). */
export function decir(texto: string): void {
  if (!activo || typeof speechSynthesis === 'undefined') return
  const u = new SpeechSynthesisUtterance(texto)
  u.lang = 'es-ES'
  u.rate = 1.05
  speechSynthesis.cancel()
  speechSynthesis.speak(u)
}
