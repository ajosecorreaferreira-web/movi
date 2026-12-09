import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/**
 * Medidas de C · Móvil (Instrumento v0.24), en proporción a su ancho W: bisel de 0,032 W y franja de 0,09 W arriba
 * libre para la cámara. Dentro, la pantalla de la app mide 390 × 844 y se escala al hueco del bisel.
 */
const MOVIL = { pantalla: 390, alto: 844, bisel: 0.032, franja: 0.09 } as const
const W = MOVIL.pantalla / (1 - 2 * MOVIL.bisel) // ancho del teléfono cuando la pantalla mide 390
const ALTO = MOVIL.alto + 2 * MOVIL.bisel * W

/**
 * C · Móvil: el teléfono para enseñar la app fuera de ella (la web). Bisel negro, filo exterior y filo interior,
 * cámara redonda en una franja libre arriba (nunca barra de estado dibujada, R13) y botón lateral. Dentro, la
 * pantalla real de la app entera: es una ilustración, así que nada se pulsa (`inert`) y lleva su etiqueta.
 * El ancho lo pone quien lo usa; todo lo demás sale de él.
 */
export function Movil({ etiqueta, children, className }: { etiqueta: string; children: ReactNode; className?: string }) {
  const caja = useRef<HTMLDivElement>(null)
  const [ancho, setAncho] = useState(270)
  useLayoutEffect(() => {
    const el = caja.current
    if (!el) return
    const medir = () => el.clientWidth && setAncho(el.clientWidth)
    medir()
    if (!('ResizeObserver' in window)) return
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const escala = ancho / W
  return (
    <div
      ref={caja}
      className={['movil-ds', className ?? ''].filter(Boolean).join(' ')}
      style={{ '--w': `${ancho}px`, aspectRatio: `${W} / ${ALTO}` } as CSSProperties}
      role="img"
      aria-label={etiqueta}
    >
      <div className="movil-ds-pantalla" inert aria-hidden>
        <div className="movil-ds-contenido" style={{ width: MOVIL.pantalla, height: MOVIL.alto, paddingTop: MOVIL.franja * W, transform: `scale(${escala})` }}>
          {children}
        </div>
      </div>
      <span className="movil-ds-camara" aria-hidden />
    </div>
  )
}
