import { useLayoutEffect, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { cabezal, duracionTotal, geometriaOnda, quedan, tramoEn, type Tramo } from './tramos'
import { useMovimientoReducido } from './movimiento'

function hora(inicio: string, minutos: number): string {
  const [h, m] = inicio.split(':').map(Number)
  const t = h * 60 + m + minutos
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

/**
 * El nombre de cada tramo, si cabe (Instrumento): a 20 px del borde como mínimo y sin pisarse.
 * El principal siempre se queda; si dos chocan, se va el que no lo es.
 */
function nombresQueCaben(nombres: { x: number; nombre: string; principal: boolean }[], ancho: number) {
  const medio = (n: string) => (n.length * 7.4) / 2 + 2
  const colocados = nombres.map((t) => ({ ...t, x: Math.min(Math.max(t.x, 20 + medio(t.nombre)), ancho - 20 - medio(t.nombre)) }))
  const quedan: typeof colocados = []
  for (const t of [...colocados].sort((a, b) => Number(b.principal) - Number(a.principal))) {
    if (quedan.every((o) => Math.abs(o.x - t.x) >= medio(o.nombre) + medio(t.nombre))) quedan.push(t)
  }
  return quedan.sort((a, b) => a.x - b.x)
}

/** Ancho disponible del contenedor (la onda llena su pantalla). */
function useAncho(inicial: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [ancho, setAncho] = useState(inicial)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setAncho(Math.max(120, Math.floor(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, ancho] as const
}

/**
 * C · Onda (Instrumento v0.18, R20): media y cortada por tramos, la única forma. Sobre aluminio y de borde a borde.
 * - plan: quieta, con la cabecera «EL ENTRENO» y los nombres de los tramos debajo.
 * - durante: en el módulo «LA SESIÓN», unos 34 px de alto; lo hecho en pista y la aguja en tinta.
 */
export function Onda({ tramos, modo, inicio = '8:00', minuto = 0, sinHora }: { tramos: Tramo[]; modo: 'plan' | 'durante'; inicio?: string; minuto?: number; sinHora?: boolean }) {
  const [caja, ancho] = useAncho(modo === 'plan' ? 390 : 318)
  const reducido = useMovimientoReducido()
  const total = duracionTotal(tramos)
  const ip = tramos.findIndex((t) => t.principal)
  const actual = tramos[tramoEn(tramos, minuto)]

  if (modo === 'durante') {
    const c = cabezal(tramos, minuto, reducido)
    const g = geometriaOnda(tramos, ancho, 34, c)
    // Durante el entreno, sobre aluminio: la pantalla de esa vista es la del muñeco (R7 y R22 de Instrumento).
    return (
      <section className="onda-aluminio" aria-label="La sesión">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-gente)', boxShadow: 'var(--brillo-led)' }} />
            <span className="eti eti-10 eti-3">LA SESIÓN</span>
          </span>
          <span className="eti eti-10">{actual.nombre.toUpperCase()}</span>
        </header>
        <div ref={caja}>
          <svg width={g.ancho} height={g.alto + 4} viewBox={`0 -4 ${g.ancho} ${g.alto + 4}`} role="img" aria-label={`Sesión: ${actual.nombre}, quedan ${quedan(tramos, minuto)} minutos`} style={{ display: 'block' }}>
            {g.trozos.map((t, i) => <path key={i} d={t.d} fill={t.color} />)}
            {g.aguja !== undefined && (
              <g fill="var(--color-tinta)">
                <rect x={g.aguja - 0.75} y={-2} width={1.5} height={g.alto + 2} />
                <circle cx={g.aguja} cy={-1} r={2.5} />
              </g>
            )}
          </svg>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="eti eti-10" style={{ color: 'var(--color-tiempo)' }}>{inicio}</span>
          <span className="eti eti-10 eti-3">QUEDAN {quedan(tramos, minuto)} MIN</span>
        </div>
      </section>
    )
  }

  const g = geometriaOnda(tramos, ancho, 64)
  return (
    <section className="onda-plan" aria-label="El entreno">
      <header className="onda-plan-cabecera">
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-gente)', boxShadow: 'var(--brillo-led)' }} />
          <span className="eti eti-10 eti-3">EL ENTRENO</span>
        </span>
        <span className="eti eti-10 eti-3">{total} MIN</span>
      </header>
      <div className="onda-plan-cabecera">
        <span className="eti eti-10" style={{ color: 'var(--color-tiempo)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Play size={10} strokeWidth={1.5} fill="currentColor" aria-label="Empieza" />
          {sinHora ? '0 MIN' : inicio}
        </span>
        {ip >= 0 && (
          <span className="eti eti-10" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-gente)' }} />
            {tramos[ip].nombre.toUpperCase()} {tramos[ip].minutos} MIN
          </span>
        )}
        <span className="eti eti-10 eti-3">FIN {sinHora ? `${total} MIN` : hora(inicio, total)}</span>
      </div>
      <div ref={caja}>
        <svg width={g.ancho} height={g.alto} viewBox={`0 0 ${g.ancho} ${g.alto}`} role="img" aria-label={`El entreno: ${tramos.map((t) => `${t.nombre} ${t.minutos} min`).join(', ')}`} style={{ display: 'block' }}>
          {g.trozos.map((t, i) => <path key={i} d={t.d} fill={t.color} />)}
        </svg>
      </div>
      <div className="onda-plan-nombres" aria-hidden>
        {nombresQueCaben(g.nombres, g.ancho).map((t) => (
          <span key={t.nombre} className="eti eti-10" style={{ left: t.x, color: t.principal ? 'var(--color-tinta)' : 'var(--color-tinta-3)' }}>
            {t.nombre}
          </span>
        ))}
      </div>
    </section>
  )
}
