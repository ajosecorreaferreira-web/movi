import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { MARCA } from '@/lib/marca'

/** Hueco que José tiene que rellenar. Nunca se inventan nombres, NIF ni direcciones. */
export function Pendiente({ children = 'PENDIENTE JOSÉ' }: { children?: ReactNode }) {
  return <span className="pendiente">[{children}]</span>
}

export function PieWeb() {
  return (
    <footer className="web-pie">
      <div className="web-ancho">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 300, fontSize: 24, letterSpacing: '-0.02em' }}>{MARCA.toLowerCase()}</span>
          <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }}>EL DEPORTE ES LA EXCUSA. LA CONEXIÓN ES EL PRODUCTO.</span>
        </div>
        <nav aria-label="Legal" className="eti">
          <Link to="/privacidad">PRIVACIDAD</Link>
          <Link to="/aviso-legal">AVISO LEGAL</Link>
          <span style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>CONTACTO: <Pendiente>PENDIENTE JOSÉ · CORREO DE CONTACTO</Pendiente></span>
        </nav>
        <p className="texto texto-3" style={{ fontSize: 13 }}>Fotografías generadas con IA, solo ilustrativas.</p>
      </div>
    </footer>
  )
}

export function CabeceraSimple() {
  return (
    <header className="web-cabecera">
      <div className="web-ancho">
        <Link to="/" className="web-marca">{MARCA.toLowerCase()}</Link>
      </div>
    </header>
  )
}
