import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Minus, Plus } from 'lucide-react'
import { suena } from '@/ds'
import { CALLES, CALLES_PRINCIPALES, MAPA, VERDES } from './lasRozas'

/**
 * C · Mapa de Las Rozas (app core, sección 5; Instrumento, `C · Mapa`): matriz de puntos y líneas, sin cartografía
 * en color. Zonas verdes en puntos, calles en dos trazos, nombres, puntos Movi en ocre y las sesiones como luces en el
 * centro de su zona, nunca en el punto exacto (R15 de conexión). Nunca personas ni sus posiciones.
 * Zoom con dos dedos y con «+» y «−» de 44 × 44 (R9 de Instrumento). Dibujo desde OpenStreetMap, guardado en el repo.
 */
export type ZonaMapa = { id: string; nombre: string; x: number; y: number; planes: number }
export type EtiquetaMapa = { x: number; y: number; texto: string }

/** Los puntos Movi del piloto, en coordenadas del dibujo (Paper «Piloto 1 · Cerca · Mapa»). */
const PUNTOS_MOVI: [number, number][] = [[131, 85], [110, 176], [173, 115], [312, 150]]

/** Los nombres que se leen, colocados como en Paper (esquina superior izquierda de cada uno). */
const ETIQUETAS: EtiquetaMapa[] = [
  { x: 84, y: 36, texto: 'DEHESA DE NAVALCARBÓN' },
  { x: 32, y: 186, texto: 'PARQUE DE LISBOA' },
  { x: 178, y: 252, texto: 'PARQUE PARÍS' },
]

const ZOOM_MIN = 1
const ZOOM_MAX = 3
const VERDES_PATH = VERDES.map(([x, y]) => `M${x - 1} ${y - 1}h2v2h-2z`).join('')

type Vista = { z: number; cx: number; cy: number }

/** Que la vista no se salga del dibujo. */
function encajar(v: Vista): Vista {
  const z = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, v.z))
  const mx = MAPA.ancho / 2 / z
  const my = MAPA.alto / 2 / z
  return { z, cx: Math.min(MAPA.ancho - mx, Math.max(mx, v.cx)), cy: Math.min(MAPA.alto - my, Math.max(my, v.cy)) }
}

export function Mapa({ zonas, tocada, onTocar }: { zonas: ZonaMapa[]; tocada: string | null; onTocar: (id: string | null) => void }) {
  const [vista, setVista] = useState<Vista>({ z: 1, cx: MAPA.ancho / 2, cy: MAPA.alto / 2 })
  const dedos = useRef(new Map<number, { x: number; y: number }>())
  const inicio = useRef<{ vista: Vista; dist: number; x: number; y: number; movido: boolean } | null>(null)
  // El dibujo es de 358 × 300 (Paper); en pantallas más estrechas o más anchas se escala entero (k).
  const caja = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(1)
  useLayoutEffect(() => {
    const el = caja.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setK(Math.min(1.2, e.contentRect.width / MAPA.ancho)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // De coordenadas del dibujo a píxeles en pantalla: así las luces y los nombres no cambian de tamaño al acercar.
  const px = (x: number) => ((x - vista.cx) * vista.z + MAPA.ancho / 2) * k
  const py = (y: number) => ((y - vista.cy) * vista.z + MAPA.alto / 2) * k
  const transformar = `scale(${k}) translate(${MAPA.ancho / 2} ${MAPA.alto / 2}) scale(${vista.z}) translate(${-vista.cx} ${-vista.cy})`

  const zoom = (factor: number) => {
    suena.clic()
    setVista((v) => encajar({ ...v, z: v.z * factor }))
  }

  const distancia = () => {
    const [a, b] = [...dedos.current.values()]
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }
  const centro = () => {
    const ps = [...dedos.current.values()]
    return { x: ps.reduce((s, p) => s + p.x, 0) / ps.length, y: ps.reduce((s, p) => s + p.y, 0) / ps.length }
  }
  const abajo = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const c = centro()
    inicio.current = { vista, dist: distancia(), x: c.x, y: c.y, movido: false }
  }
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (!dedos.current.has(e.pointerId) || !inicio.current) return
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const i = inicio.current
    const c = centro()
    const d = distancia()
    const z = dedos.current.size >= 2 && i.dist > 0 ? i.vista.z * (d / i.dist) : i.vista.z
    const dx = c.x - i.x
    const dy = c.y - i.y
    if (Math.hypot(dx, dy) > 4 || dedos.current.size >= 2) i.movido = true
    setVista(encajar({ z, cx: i.vista.cx - dx / (z * k), cy: i.vista.cy - dy / (z * k) }))
  }
  const arriba = (e: PointerEvent<HTMLDivElement>) => {
    const i = inicio.current
    dedos.current.delete(e.pointerId)
    if (dedos.current.size === 0) {
      // Un toque en el mapa, fuera de las luces, quita la zona tocada.
      if (i && !i.movido && tocada) onTocar(null)
      inicio.current = null
    } else {
      const c = centro()
      inicio.current = { vista, dist: distancia(), x: c.x, y: c.y, movido: true }
    }
  }

  return (
    <div
      ref={caja}
      className="mapa"
      style={{ height: MAPA.alto * k, touchAction: vista.z > 1 ? 'none' : 'pan-y' }}
      onPointerDown={abajo}
      onPointerMove={mover}
      onPointerUp={arriba}
      onPointerCancel={arriba}
      role="group"
      aria-label="Mapa de Las Rozas"
    >
      <svg width={MAPA.ancho * k} height={MAPA.alto * k} aria-hidden style={{ display: 'block' }}>
        <g transform={transformar}>
          <path d={VERDES_PATH} fill="var(--color-nivel)" />
          <path d={CALLES} fill="none" stroke="var(--color-linea)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          <path d={CALLES_PRINCIPALES} fill="none" stroke="var(--color-tinta-3)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        </g>
        {PUNTOS_MOVI.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={px(x) - 4} y={py(y) - 4} width={8} height={8} fill="var(--color-lugar)" />
        ))}
        {zonas.map((z) => (
          <g key={z.id}>
            <circle cx={px(z.x)} cy={py(z.y)} r={z.planes > 1 ? 10 : 5} fill="var(--color-tinta)" />
            {tocada === z.id && <circle cx={px(z.x)} cy={py(z.y)} r={16} fill="none" stroke="var(--color-tinta)" strokeWidth={2} />}
          </g>
        ))}
      </svg>
      {ETIQUETAS.map((t) => (
        <span key={t.texto} className="mapa-nombre eti eti-10" style={{ left: px(t.x), top: py(t.y) }} aria-hidden>
          {t.texto}
        </span>
      ))}
      {zonas.map((z) => (
        <button
          key={z.id}
          type="button"
          className="mapa-luz"
          style={{ left: px(z.x) - 22, top: py(z.y) - 22 }}
          aria-pressed={tocada === z.id}
          aria-label={`${z.nombre}: ${z.planes} ${z.planes === 1 ? 'plan' : 'planes'}`}
          onClick={() => {
            suena.tecla()
            onTocar(tocada === z.id ? null : z.id)
          }}
        >
          {z.planes > 1 && <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto)' }}>{z.planes}</span>}
        </button>
      ))}
      <div className="mapa-zoom">
        <button type="button" className="mapa-tecla" aria-label="Acercar" disabled={vista.z >= ZOOM_MAX} onClick={() => zoom(1.5)}><Plus size={20} strokeWidth={1.5} aria-hidden /></button>
        <button type="button" className="mapa-tecla" aria-label="Alejar" disabled={vista.z <= ZOOM_MIN} onClick={() => zoom(1 / 1.5)}><Minus size={20} strokeWidth={1.5} aria-hidden /></button>
      </div>
      <span className="mapa-atribucion eti eti-10">© OPENSTREETMAP</span>
    </div>
  )
}
