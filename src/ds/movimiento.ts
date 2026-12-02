import { useSyncExternalStore } from 'react'

const consulta = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null

/** Movimiento reducido del sistema (R24 de Instrumento). */
export function useMovimientoReducido(): boolean {
  return useSyncExternalStore(
    (f) => {
      consulta?.addEventListener('change', f)
      return () => consulta?.removeEventListener('change', f)
    },
    () => consulta?.matches ?? false,
    () => false,
  )
}

/** Lee un token de color de :root para dibujar en canvas. */
export function token(nombre: string): string {
  if (typeof document === 'undefined') return 'transparent'
  return getComputedStyle(document.documentElement).getPropertyValue(nombre).trim() || 'transparent'
}
