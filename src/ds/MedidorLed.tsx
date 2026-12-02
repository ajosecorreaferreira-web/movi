import { useEffect, useState } from 'react'
import { useMovimientoReducido } from './movimiento'

/** LED del medidor (Instrumento v0.19). */
export const LEDS_MEDIDOR = 8
/** Paso entre LED: 8 luces en 1,6 s; dos medidores seguidos, 3,2 s (R23: todo en menos de 5 s). */
export const PASO_MEDIDOR = 200

/**
 * C · Medidor LED (Instrumento v0.20): 8 LED en fila que se encienden una vez, de izquierda a derecha, hasta `nivel`,
 * y se quedan. Va sobre pantalla. `retraso` encadena varios medidores, uno tras otro. Con movimiento reducido, el
 * fotograma final (R24). Debajo, su etiqueta visible: la dosis de hoy frente a la del estudio, nunca una medida de
 * la persona.
 */
export function MedidorLed({ nivel, etiqueta, leyenda, retraso = 0, paso = PASO_MEDIDOR }: { nivel: number; etiqueta: string; leyenda?: string; retraso?: number; paso?: number }) {
  const reducido = useMovimientoReducido()
  const tope = Math.max(0, Math.min(LEDS_MEDIDOR, Math.round(nivel)))
  const [n, setN] = useState(0)
  useEffect(() => {
    if (reducido || n >= tope) return
    const id = setTimeout(() => setN((v) => v + 1), n === 0 ? retraso + paso : paso)
    return () => clearTimeout(id)
  }, [n, tope, paso, retraso, reducido])
  const encendidos = reducido ? tope : n
  return (
    <span className="medidor" role="img" aria-label={`${etiqueta}: ${leyenda ?? `${tope} de ${LEDS_MEDIDOR}`}`}>
      <span className="medidor-led" aria-hidden>
        {Array.from({ length: LEDS_MEDIDOR }, (_, i) => (
          <span key={i} className={i < encendidos ? 'on' : ''} />
        ))}
      </span>
      {leyenda && <span className="eti eti-10 medidor-leyenda" aria-hidden>{leyenda}</span>}
    </span>
  )
}
