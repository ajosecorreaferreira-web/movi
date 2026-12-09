import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CONTACTO, MARCA } from '@/lib/marca'

/** Hueco que José tiene que rellenar. Nunca se inventan nombres, NIF ni direcciones. */
export function Pendiente({ children = 'PENDIENTE JOSÉ' }: { children?: ReactNode }) {
  return <span className="pendiente">[{children}]</span>
}

/** El correo de contacto (R11 de la web: sale de `src/lib/marca.ts`). */
export function Contacto() {
  return <a href={`mailto:${CONTACTO}`}>{CONTACTO}</a>
}

/** Cabecera de la web: marca, «Cómo funciona», «Por qué» y, si se pide, GUARDAR MI SITIO (secundaria). */
export function CabeceraWeb({ conTecla = true }: { conTecla?: boolean }) {
  return (
    <header className="web-cabecera">
      <div className="web-ancho">
        <Link to="/" className="web-marca">{MARCA}</Link>
        <nav aria-label="Secciones" className="web-nav">
          <a href="/#como" className="solo-ancho">Cómo funciona</a>
          <Link to="/por-que">Por qué</Link>
          {conTecla && (
            <a href="/#sitio" className="tecla web-tecla-mini solo-ancho">GUARDAR MI SITIO</a>
          )}
        </nav>
      </div>
    </header>
  )
}

export function PieWeb() {
  return (
    <footer className="web-pie">
      <div className="web-ancho">
        <nav aria-label="Legal">
          <Link to="/privacidad">Privacidad</Link>
          <Link to="/aviso-legal">Aviso legal</Link>
          <span style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>Contacto: <Contacto /></span>
        </nav>
        <p className="eti eti-10 eti-3" style={{ margin: 0 }}>FOTOGRAFÍAS GENERADAS CON IA, SOLO ILUSTRATIVAS</p>
      </div>
    </footer>
  )
}

/** Cabecera mínima (páginas legales). */
export function CabeceraSimple() {
  return <CabeceraWeb conTecla={false} />
}
