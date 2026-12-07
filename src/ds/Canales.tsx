import { useEffect, useState } from 'react'
import { Led } from './Tecla'
import { suena } from './sonido'
import { useMovimientoReducido } from './movimiento'

export type Canal = { nombre: string; on: boolean; estado?: string }

/**
 * C · Canales (Instrumento v0.20): «TÚ» y la otra persona, cada canal con su LED. En «¿Empezamos?», separados.
 * Con `juntar`, ya encendidos, se juntan en uno con el acorde: una sola vez y en menos de 5 s (R23); con movimiento
 * reducido aparecen ya juntos (R24); el acorde sigue el ajuste de sonido (R10).
 */
export function Canales({ canales, juntar = false }: { canales: [Canal, Canal]; juntar?: boolean }) {
  const reducido = useMovimientoReducido()
  const [juntos, setJuntos] = useState(false)
  useEffect(() => {
    if (!juntar || reducido) return
    const id = setTimeout(() => {
      setJuntos(true)
      suena.acorde()
    }, 500)
    return () => clearTimeout(id)
  }, [juntar, reducido])
  const unidos = juntar && (juntos || reducido)
  return (
    <div className={`canales ${unidos ? 'juntos' : ''}`} role="group" aria-label={canales.map((c) => `${c.nombre}: ${c.on ? 'encendido' : 'apagado'}`).join(', ')}>
      {canales.map((c) => (
        <div key={c.nombre} className="canal">
          <Led color={c.on ? 'gente' : 'apagado'} />
          <span className="eti" style={{ fontSize: 13 }}>{c.nombre}</span>
          {c.estado && !unidos && <span className="eti eti-10 eti-3">{c.estado}</span>}
        </div>
      ))}
    </div>
  )
}
