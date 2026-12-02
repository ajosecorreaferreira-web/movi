import type { ReactNode } from 'react'
import { Led } from './Tecla'

/** C · Pantalla: el módulo OLED. Como mucho una por vista (R7 de Instrumento). */
export function Pantalla({
  etiqueta,
  contador,
  contadorNaranja,
  children,
  className,
}: {
  etiqueta?: ReactNode
  contador?: ReactNode
  contadorNaranja?: boolean
  children?: ReactNode
  className?: string
}) {
  return (
    <section className={`pantalla sobre-pantalla ${className ?? ''}`}>
      {(etiqueta || contador) && (
        <header className="pantalla-cabecera">
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Led color="gente" tam={7} cuadrado />
            <span className="eti">{etiqueta}</span>
          </span>
          {contador && (
            <span className="eti pantalla-contador" style={contadorNaranja ? { color: 'var(--color-gente)' } : undefined}>
              {contador}
            </span>
          )}
        </header>
      )}
      {children}
    </section>
  )
}
