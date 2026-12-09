import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/** Medidas de C · Móvil (Instrumento v0.23): pantalla de 390 × 844 y marco uniforme de 8 px. */
const MOVIL = { ancho: 390, alto: 844, marco: 8, camara: 44 } as const
const ANCHO_TOTAL = MOVIL.ancho + 2 * MOVIL.marco
const ALTO_TOTAL = MOVIL.alto + 2 * MOVIL.marco

/**
 * C · Móvil: el teléfono para enseñar la app fuera de ella (la web). Marco fino y uniforme en tinta, cámara centrada
 * en una franja libre arriba (nunca barra de estado dibujada, R13). Dentro, componentes reales: es una ilustración,
 * así que nada se pulsa (`inert`) y lleva su etiqueta. Se escala entero al ancho de su caja, nunca se recorta.
 */
export function Movil({ etiqueta, children, className }: { etiqueta: string; children: ReactNode; className?: string }) {
  const caja = useRef<HTMLDivElement>(null)
  const [escala, setEscala] = useState(0.8)
  useLayoutEffect(() => {
    const el = caja.current
    if (!el) return
    const medir = () => el.clientWidth && setEscala(el.clientWidth / ANCHO_TOTAL)
    medir()
    if (!('ResizeObserver' in window)) return
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={caja} className={['movil-ds', className ?? ''].filter(Boolean).join(' ')} role="img" aria-label={etiqueta}>
      <div className="movil-ds-marco" style={{ width: ANCHO_TOTAL, height: ALTO_TOTAL, transform: `scale(${escala})` }}>
        <div className="movil-ds-pantalla" inert aria-hidden>
          <span className="movil-ds-camara" />
          <div className="movil-ds-contenido">{children}</div>
        </div>
      </div>
    </div>
  )
}
