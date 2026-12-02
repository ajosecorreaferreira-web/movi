import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { cabezal, duracionTotal, geometriaPlan, inicios, muestras, quedan, tramoEn, type FormaOnda, type Tramo } from './tramos'
import { useMovimientoReducido } from './movimiento'

function hora(inicio: string, minutos: number): string {
  const [h, m] = inicio.split(':').map(Number)
  const t = h * 60 + m + minutos
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

/** Polígono simétrico de la onda entre las muestras [i0, i1). */
function camino(a: number[], i0: number, i1: number, x: (i: number) => number, cy: number, amp: number): string {
  if (i1 <= i0) return ''
  let d = `M${x(i0)} ${cy}`
  for (let i = i0; i < i1; i++) d += `L${x(i)} ${cy - a[i] * amp}`
  for (let i = i1 - 1; i >= i0; i--) d += `L${x(i)} ${cy + a[i] * amp}`
  return d + 'Z'
}

/**
 * C · Onda: la sesión como una onda de voz (R20 de Instrumento).
 * - plan: quieta, con marcadores de sampler (inicio en azul, tramo principal en naranja, fin en gris).
 * - durante: en pequeño, lo hecho apagado, el cabezal y los minutos que quedan.
 */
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

export function Onda({ tramos, modo, inicio = '8:00', minuto = 0, forma = 'completa' }: { tramos: Tramo[]; modo: 'plan' | 'durante'; inicio?: string; minuto?: number; forma?: FormaOnda }) {
  const [caja, ancho] = useAncho(modo === 'plan' ? 390 : 318)
  const reducido = useMovimientoReducido()
  const total = duracionTotal(tramos)
  const ini = inicios(tramos)
  const n = modo === 'plan' ? 150 : 110
  const a = useMemo(() => muestras(tramos, n), [tramos, n])
  const ip = tramos.findIndex((t) => t.principal)
  const alto = modo === 'plan' ? 96 : 40
  const cy = alto / 2
  const amp = alto / 2 - (modo === 'plan' ? 6 : 4)
  const x = (i: number) => 4 + ((ancho - 8) * (i + 0.5)) / n
  const xm = (m: number) => 4 + ((ancho - 8) * m) / total
  const im = (m: number) => Math.round((m / total) * n)
  const actual = tramos[tramoEn(tramos, minuto)]

  if (modo === 'durante') {
    const c = cabezal(tramos, minuto, reducido)
    const ic = im(c)
    const p0 = ip >= 0 ? im(ini[ip]) : 0
    const p1 = ip >= 0 ? im(ini[ip] + tramos[ip].minutos) : 0
    // Durante el entreno, sobre aluminio: la pantalla de esa vista es la del muñeco (R7 y R22 de Instrumento).
    return (
      <section className="onda-aluminio" aria-label="La sesión">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-gente)', boxShadow: 'var(--brillo-led)' }} />
            <span className="eti eti-10 eti-3">LA SESIÓN</span>
          </span>
          <span className="eti eti-10" style={{ color: 'var(--color-gente)' }}>{actual.nombre.toUpperCase()}</span>
        </header>
        <div ref={caja}>
        <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} role="img" aria-label={`Sesión: ${actual.nombre}, quedan ${quedan(tramos, minuto)} minutos`}>
          <line x1={0} x2={ancho} y1={cy} y2={cy} stroke="var(--color-linea)" strokeWidth={1} />
          <path d={camino(a, 0, ic, x, cy, amp)} fill="var(--color-pista)" />
          <path d={camino(a, Math.max(ic, p0), p1, x, cy, amp)} fill="var(--color-gente)" />
          <path d={camino(a, Math.max(ic, p1), n, x, cy, amp)} fill="var(--color-tinta)" />
          <path d={camino(a, ic, Math.max(ic, p0), x, cy, amp)} fill="var(--color-tinta)" />
          <line x1={xm(c)} x2={xm(c)} y1={2} y2={alto} stroke="var(--color-tinta)" strokeWidth={1.5} />
          <circle cx={xm(c)} cy={3} r={2.5} fill="var(--color-tinta)" />
        </svg>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="eti eti-10" style={{ color: 'var(--color-tiempo)' }}>{inicio}</span>
          <span className="eti eti-10 eti-3">QUEDAN {quedan(tramos, minuto)} MIN</span>
        </div>
      </section>
    )
  }

  const g = geometriaPlan(tramos, ancho, forma === 'media' ? 72 : 88, forma)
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
          {inicio}
        </span>
        {ip >= 0 && (
          <span className="eti eti-10" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-gente)' }} />
            {tramos[ip].nombre.toUpperCase()} {tramos[ip].minutos} MIN
          </span>
        )}
        <span className="eti eti-10 eti-3">FIN {hora(inicio, total)}</span>
      </div>
      <div ref={caja}>
        <svg width={g.ancho} height={g.alto} viewBox={`0 0 ${g.ancho} ${g.alto}`} role="img" aria-label={`El entreno: ${tramos.map((t) => `${t.nombre} ${t.minutos} min`).join(', ')}`} style={{ display: 'block' }}>
          {g.zona && <rect x={g.zona.x0} y={4} width={g.zona.x1 - g.zona.x0} height={g.alto - 8} fill="var(--color-aluminio-pulsado)" />}
          <line x1={0} x2={g.ancho} y1={g.linea} y2={g.linea} stroke="var(--color-linea)" strokeWidth={1} />
          {g.trozos.map((t, i) => <path key={i} d={t.d} fill={t.color} />)}
          {g.marcadores.map((m, i) => (
            <g key={i} fill={m.color}>
              <rect x={m.x - 1} y={0} width={2} height={g.alto} />
              <rect x={m.x - 4} y={0} width={8} height={3} />
              <rect x={m.x - 4} y={g.alto - 3} width={8} height={3} />
            </g>
          ))}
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
