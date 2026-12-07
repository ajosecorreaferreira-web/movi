import { useEffect, useState } from 'react'
import type { Pose } from './figura'

/**
 * El reloj del entreno (C3 del piloto, v0.5): la voz y el muñeco cuentan con el mismo reloj. Una repetición se cuenta
 * cuando el muñeco pasa por la pose clave (el fondo de la sentadilla), con el mismo `inicio` que la animación.
 */
export function repeticionesEn(pose: Pose, ms: number, velocidad = 1): number {
  const N = pose.fotogramas.length
  if (N <= 1 || pose.duracionMs <= 0) return 0
  const u = (Math.max(0, ms) * velocidad) / pose.duracionMs
  const fase = pose.fotogramaClave / N
  return u < fase ? 0 : Math.floor(u - fase) + 1
}

/** Repeticiones hechas desde `inicio` (un `performance.now()`), al ritmo de la animación. */
export function useRepeticiones(pose: Pose, inicio: number, activo = true, velocidad = 1): number {
  const [n, setN] = useState(() => repeticionesEn(pose, performance.now() - inicio, velocidad))
  useEffect(() => {
    if (!activo) return
    let raf = 0
    const bucle = () => {
      const v = repeticionesEn(pose, performance.now() - inicio, velocidad)
      setN((a) => (a === v ? a : v))
      raf = requestAnimationFrame(bucle)
    }
    raf = requestAnimationFrame(bucle)
    return () => cancelAnimationFrame(raf)
  }, [pose, inicio, activo, velocidad])
  return n
}
