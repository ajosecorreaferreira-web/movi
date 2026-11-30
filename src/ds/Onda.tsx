import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { cabezal, duracionTotal, inicios, muestras, quedan, tramoEn, type Tramo } from './tramos'
import { useMovimientoReducido } from './movimiento'
import { Pantalla } from './Pantalla'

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

export function Onda({ tramos, modo, inicio = '8:00', minuto = 0 }: { tramos: Tramo[]; modo: 'plan' | 'durante'; inicio?: string; minuto?: number }) {
  const [caja, ancho] = useAncho(318)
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

  const pIni = ip >= 0 ? ini[ip] : 0
  const pFin = ip >= 0 ? ini[ip] + tramos[ip].minutos : 0
  const marcador = (m: number, color: string) => (
    <g>
      <line x1={xm(m)} x2={xm(m)} y1={0} y2={alto} stroke={color} strokeWidth={2} />
      <rect x={xm(m) - 4} y={0} width={8} height={3} fill={color} />
      <rect x={xm(m) - 4} y={alto - 3} width={8} height={3} fill={color} />
    </g>
  )
  return (
    <Pantalla etiqueta="EL ENTRENO" contador={`${total} MIN`}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span className="eti" style={{ color: 'var(--color-tiempo)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Play size={10} strokeWidth={1.5} fill="currentColor" aria-label="Empieza" />
          {inicio}
        </span>
        {ip >= 0 && <span className="eti" style={{ color: 'var(--color-gente)' }}>{tramos[ip].nombre.toUpperCase()} {tramos[ip].minutos} MIN</span>}
        <span className="eti" style={{ color: 'var(--color-pantalla-texto-3)' }}>FIN {hora(inicio, total)}</span>
      </div>
      <div ref={caja}>
      <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} role="img" aria-label={`El entreno: ${tramos.map((t) => `${t.nombre} ${t.minutos} min`).join(', ')}`}>
        {ip >= 0 && <rect x={xm(pIni)} y={3} width={xm(pFin) - xm(pIni)} height={alto - 6} fill="var(--color-luz-apagada-pantalla)" />}
        <line x1={0} x2={ancho} y1={cy} y2={cy} stroke="var(--color-pantalla-texto)" strokeWidth={1} />
        <path d={camino(a, 0, im(pIni), x, cy, amp)} fill="var(--color-pantalla-texto)" />
        <path d={camino(a, im(pIni), im(pFin), x, cy, amp)} fill="var(--color-gente)" />
        <path d={camino(a, im(pFin), n, x, cy, amp)} fill="var(--color-pantalla-texto)" />
        <path d={`M${xm(ini.at(-1)!)} 3 L${xm(total)} 3 L${xm(total)} ${alto - 3}Z`} fill="var(--color-luz-apagada-pantalla)" opacity={0.9} />
        {marcador(0.15, 'var(--color-tiempo)')}
        {ip >= 0 && marcador(pIni, 'var(--color-gente)')}
        {ip >= 0 && marcador(pFin, 'var(--color-gente)')}
        {marcador(total - 0.15, 'var(--color-pantalla-texto-3)')}
      </svg>
      </div>
      <div style={{ position: 'relative', height: 14 }}>
        {tramos.map((t, i) => (
          <span
            key={t.nombre}
            className="eti"
            style={{ position: 'absolute', left: xm(ini[i] + t.minutos / 2), transform: 'translateX(-50%)', whiteSpace: 'nowrap', color: t.principal ? 'var(--color-gente)' : 'var(--color-pantalla-texto-3)' }}
          >
            {t.nombre.toUpperCase()}
          </span>
        ))}
      </div>
    </Pantalla>
  )
}
