import { useEffect, useRef, useState } from 'react'
import { Anillo, Led, useMovimientoReducido } from '@/ds'
import { MARCA } from '@/lib/marca'
import { CabeceraWeb, PieWeb } from './comun'
import { MANIFIESTO } from './manifiesto'

/** El anillo de 40 luces se enciende entero, en naranja, al llegar al final (sin sonido: en la web solo suena «Cómo funciona»). */
function AnilloFinal() {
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
      <Anillo luces={40} diametro={200} radioLuz={4} encendida={(i) => i < n} naranja={Array.from({ length: n }, (_, i) => i)} etiqueta="El anillo, encendido entero" />
    </div>
  )
}

/** /por-que — el manifiesto (specs/web-lista/spec.md v0.2). Frases cortas y mucho aire. */
export default function PorQue() {
  useEffect(() => {
    document.title = `${MARCA} · Por qué existe`
    window.scrollTo(0, 0)
  }, [])
  return (
    <div className="web">
      <CabeceraWeb />
      <main className="web-manifiesto">
        <span className="eti eti-11 eti-3">POR QUÉ EXISTE {MARCA.toUpperCase()}</span>
        {MANIFIESTO.map((b) => (
          <section key={b.titulo} aria-label={b.titulo}>
            <h2 className="web-h2">{b.titulo}</h2>
            <div className={`web-parrafos ${b.lista ? 'lista' : ''}`}>
              {b.parrafos.map((p) => <p key={p}>{p}</p>)}
            </div>
          </section>
        ))}
        <div className="web-firma">
          <div className="web-foto-jose pequena" role="img" aria-label="Foto de José (pendiente)">
            <span className="eti eti-10 eti-3">FOTO · PENDIENTE</span>
          </div>
          <span className="web-h2" style={{ fontSize: 40 }}>José</span>
        </div>
      </main>
      <section className="web-final" aria-label="Guardar mi sitio">
        <AnilloFinal />
        <a href="/#sitio" className="tecla tecla-principal">
          <span className="tecla-texto"><Led color="gente" />GUARDAR MI SITIO</span>
        </a>
      </section>
      <PieWeb />
    </div>
  )
}
