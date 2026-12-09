import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Anillo, useMovimientoReducido } from '@/ds'
import { CONTACTO, MARCA } from '@/lib/marca'

/** Hueco que José tiene que rellenar. Nunca se inventan nombres, NIF ni direcciones. */
export function Pendiente({ children = 'PENDIENTE JOSÉ' }: { children?: ReactNode }) {
  return <span className="pendiente">[{children}]</span>
}

/** El correo de contacto (R11 de la web: sale de `src/lib/marca.ts`). */
export function Contacto() {
  return <a href={`mailto:${CONTACTO}`}>{CONTACTO}</a>
}

/**
 * Cabecera de la web: marca, «Cómo funciona», «Por qué» y, si se pide, GUARDAR MI SITIO (secundaria).
 * `sobreFoto`: en la portada va encima de la foto, con un degradado suave y la letra clara (web v0.3).
 */
export function CabeceraWeb({ conTecla = true, sobreFoto = false }: { conTecla?: boolean; sobreFoto?: boolean }) {
  return (
    <header className={sobreFoto ? 'web-cabecera sobre-foto' : 'web-cabecera'}>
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
          <span style={{ minHeight: 44, display: 'flex', alignItems: 'center', gap: 4 }}>Contacto: <Contacto /></span>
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

/**
 * El anillo de 40 luces se enciende entero, en naranja, al verse (sin sonido: en la web solo suena «Cómo funciona»).
 * Con movimiento reducido, aparece ya encendido (R24 de Instrumento).
 */
export function AnilloFinal({ diametro = 200, etiqueta = 'El anillo, encendido entero', children }: { diametro?: number; etiqueta?: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reducido = useMovimientoReducido()
  const [n, setN] = useState(reducido ? 40 : 0)
  const [visto, setVisto] = useState(reducido)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return setVisto(true)
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setVisto(true), io.disconnect()), { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!visto || n >= 40) return
    const id = setTimeout(() => setN((v) => Math.min(40, v + 2)), 30)
    return () => clearTimeout(id)
  }, [visto, n])
  return (
    <div ref={ref}>
      <Anillo luces={40} diametro={diametro} radioLuz={4} encendida={(i) => i < n} naranja={Array.from({ length: n }, (_, i) => i)} etiqueta={etiqueta}>
        {children}
      </Anillo>
    </div>
  )
}
