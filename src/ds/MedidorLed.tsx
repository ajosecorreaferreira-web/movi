import { useEffect, useState } from 'react'
import { useMovimientoReducido } from './movimiento'

/** LED del medidor (Instrumento v0.19). */
export const LEDS_MEDIDOR = 8

/**
 * C · Medidor LED: 8 LED en fila que se encienden una vez, de izquierda a derecha, hasta `nivel`, en menos de 5 s
 * (R23 de Instrumento) y se quedan. Con movimiento reducido, el fotograma final (R24). Es una lectura de lo que ven
 * los estudios, nunca una medida de la persona.
 */
export function MedidorLed({ nivel, etiqueta, paso = 220 }: { nivel: number; etiqueta: string; paso?: number }) {
  const reducido = useMovimientoReducido()
  const tope = Math.max(0, Math.min(LEDS_MEDIDOR, Math.round(nivel)))
  const [n, setN] = useState(0)
  useEffect(() => {
    if (reducido || n >= tope) return
    const id = setTimeout(() => setN((v) => v + 1), paso)
    return () => clearTimeout(id)
  }, [n, tope, paso, reducido])
  const encendidos = reducido ? tope : n
  return (
    <span className="medidor-led" role="img" aria-label={`${etiqueta}: ${tope} de ${LEDS_MEDIDOR}`}>
      {Array.from({ length: LEDS_MEDIDOR }, (_, i) => (
        <span key={i} className={i < encendidos ? 'on' : ''} />
      ))}
    </span>
  )
}
