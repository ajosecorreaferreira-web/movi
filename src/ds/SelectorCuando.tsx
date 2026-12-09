import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { TeclaSeleccion } from './Tecla'
import { suena } from './sonido'
import { atajoDeRango, atajosHasta, enRango, horaDesdePosicion, horasHasta, rangoEntre, resumen, semanaFija, type Dia, type Rango } from './cuando'

export type Cuando = { dias: string[]; rango: Rango | null }

/**
 * C · Selector de cuándo. Días como teclas enclavables con LED azul (R19), franja de 7 a 22
 * en un solo control de 44 px que se arrastra (R17), y atajos como alternativa accesible.
 * `horaMax` 18 = «hasta la puesta de sol» (la primera vez, siempre de día). `plegado`: la franja
 * aparece cuando se elige un día, como en «Cerca» de Paper. Con `hoy`, la semana fija de lunes a domingo
 * (Instrumento v0.17): días pasados apagados y sin pulsar, hoy con punto naranja y flecha a la semana siguiente, arriba a la
 * derecha, junto a «¿CUÁNDO TE VIENE BIEN?» (v0.25: así cada día pulsa en 44 de ancho, R13).
 * `ancho` (v0.23, la web): resumen en azul a la derecha, días en 7 columnas, la franja como secuenciador de un paso
 * por hora (con `horaMax` 19, doce pasos: el de las 7 va de 7 a 8) y la escala 7 · 10 · 13 · 16 · 19 alineada con el
 * borde de cada paso. El rango va «de a hasta b horas»: MAÑANA 7–13 H son seis pasos. Atajos en dos columnas.
 */
export function SelectorCuando({
  dias,
  valor,
  onCambio,
  planes,
  horaMax = 22,
  plegado = false,
  hoy,
  ancho = false,
}: {
  /** Días a mano (la web). Con `hoy` se ignoran y manda la semana fija. */
  dias?: Dia[]
  hoy?: Date
  valor: Cuando
  onCambio: (v: Cuando) => void
  planes?: number
  horaMax?: number
  plegado?: boolean
  ancho?: boolean
}) {
  const [semana, setSemana] = useState(0)
  const lista = hoy ? semanaFija(hoy, semana) : dias ?? []
  const sol = horaMax < 22
  // En la variante ancha cada paso es una hora (de h a h + 1), así que el último paso empieza en horaMax − 1.
  const horas = horasHasta(ancho ? horaMax - 1 : horaMax)
  const atajos: [string, { etiqueta: string; rango: Rango }][] = ancho
    ? [['manana', { etiqueta: 'MAÑANA', rango: [7, 13] }], ['tarde', { etiqueta: 'TARDE', rango: [14, horaMax - 1] }]]
    : atajosHasta(horaMax)
  const marcas = ancho ? [7, 10, 13, 16, horaMax] : sol ? [7, 10, 13, 16] : [7, 10, 13, 16, 19, 22]
  const abierto = !plegado || valor.dias.length > 0 || !!valor.rango
  const franja = useRef<HTMLDivElement>(null)
  const inicio = useRef<number | null>(null)
  const elegidos = (hoy ? [...semanaFija(hoy, 0), ...semanaFija(hoy, 1)] : lista).filter((d) => valor.dias.includes(d.clave)).map((d) => d.nombre ?? d.etiqueta)
  const atajo = ancho ? (atajos.find(([, a]) => valor.rango?.[0] === a.rango[0] && valor.rango?.[1] === a.rango[1])?.[0] ?? null) : atajoDeRango(valor.rango, horaMax)
  const encendido = (h: number) => (ancho ? !!valor.rango && h >= valor.rango[0] && h < valor.rango[1] : enRango(h, valor.rango))
  const extremo = (h: number) => !!valor.rango && (h === valor.rango[0] || h === (ancho ? valor.rango[1] - 1 : valor.rango[1]))

  const horaEn = (clientX: number) => {
    const r = franja.current!.getBoundingClientRect()
    return horaDesdePosicion(clientX - r.left - 6, r.width - 12, ancho ? horaMax - 1 : horaMax)
  }
  const pintar = (h: number) => {
    const desde = inicio.current ?? h
    const nuevo: Rango = ancho ? [Math.min(desde, h), Math.max(desde, h) + 1] : rangoEntre(desde, h, horaMax)
    if (!valor.rango || nuevo[0] !== valor.rango[0] || nuevo[1] !== valor.rango[1]) {
      suena.clic()
      onCambio({ ...valor, rango: nuevo })
    }
  }

  // La flecha de semana va en la cabecera (R13, 9 dic): así los 7 días caben a 44 de ancho también a 360 px.
  const flecha = hoy && (
    <button
      type="button"
      className="tecla selector-semana"
      aria-label={semana === 0 ? 'Semana siguiente' : 'Esta semana'}
      onClick={() => {
        suena.tecla()
        setSemana((s) => (s === 0 ? 1 : 0))
      }}
    >
      {semana === 0 ? <ChevronRight size={18} strokeWidth={1.5} aria-hidden /> : <ChevronLeft size={18} strokeWidth={1.5} aria-hidden />}
    </button>
  )

  return (
    <div className={ancho ? 'selector selector-ancho' : 'selector'}>
      {ancho ? (
        <div className="selector-cabeza">
          <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }}>¿CUÁNDO TE VIENE BIEN?{sol ? ' · HASTA LA PUESTA DE SOL' : ''}</span>
          <span className="eti eti-10" aria-live="polite" style={{ letterSpacing: '0.04em', color: 'var(--color-tiempo)' }}>
            {resumen(elegidos, valor.rango)}
          </span>
        </div>
      ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div className="selector-cabeza-movil">
          <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }}>¿CUÁNDO TE VIENE BIEN?</span>
          {flecha}
        </div>
        <span className="eti eti-10" aria-live="polite" style={{ letterSpacing: '0.04em' }}>
          {resumen(elegidos, valor.rango, elegidos.length || valor.rango ? planes : undefined, sol ? 'HASTA LA PUESTA DE SOL' : 'CUALQUIER HORA')}
        </span>
      </div>
      )}

      <div className="selector-dias">
        {lista.map((d) => {
          const on = valor.dias.includes(d.clave)
          return (
            <TeclaSeleccion
              key={d.clave}
              etiqueta={d.etiqueta}
              numero={d.numero}
              elegida={on}
              hoy={d.hoy}
              apagada={d.pasado}
              ariaLabel={d.numero === undefined ? d.etiqueta : `${d.nombre ?? d.etiqueta} ${d.numero}${d.hoy ? ', hoy' : ''}`}
              onElegir={() => onCambio({ ...valor, dias: on ? valor.dias.filter((k) => k !== d.clave) : [...valor.dias, d.clave] })}
            />
          )
        })}
        {ancho && flecha}
      </div>

      {abierto && (
      <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div
          ref={franja}
          className="franja"
          role="slider"
          tabIndex={0}
          aria-label="Franja de horas"
          aria-valuemin={7}
          aria-valuemax={horaMax}
          aria-valuenow={valor.rango?.[1] ?? 7}
          aria-valuetext={valor.rango ? `de ${valor.rango[0]} a ${valor.rango[1]} horas` : 'cualquier hora'}
          onPointerDown={(e) => {
            ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
            const h = horaEn(e.clientX)
            inicio.current = h
            pintar(h)
          }}
          onPointerMove={(e) => {
            if (inicio.current !== null) pintar(horaEn(e.clientX))
          }}
          onPointerUp={() => (inicio.current = null)}
          onPointerCancel={() => (inicio.current = null)}
          onKeyDown={(e) => {
            const r = valor.rango ?? [7, 7]
            if (ancho && e.shiftKey && valor.rango) {
              // Mayús + flechas mueven el comienzo (C4 de la web: cualquier franja con teclado).
              if (e.key === 'ArrowRight') onCambio({ ...valor, rango: [Math.min(r[1] - 1, r[0] + 1), r[1]] })
              if (e.key === 'ArrowLeft') onCambio({ ...valor, rango: [Math.max(7, r[0] - 1), r[1]] })
            } else if (ancho) {
              if (e.key === 'ArrowRight') onCambio({ ...valor, rango: [r[0], Math.min(horaMax, r[1] + 1)] })
              if (e.key === 'ArrowLeft' && valor.rango) onCambio({ ...valor, rango: [r[0], Math.max(r[0] + 1, r[1] - 1)] })
            } else {
              if (e.key === 'ArrowRight') onCambio({ ...valor, rango: rangoEntre(r[0], r[1] + 1, horaMax) })
              if (e.key === 'ArrowLeft') onCambio({ ...valor, rango: rangoEntre(r[0], Math.max(r[0], r[1] - 1), horaMax) })
            }
            if (e.key === 'Escape' || e.key === 'Delete') onCambio({ ...valor, rango: null })
          }}
        >
          {horas.map((h) => {
            const on = encendido(h)
            const borde = on && extremo(h)
            return <span key={h} className={`${on ? 'on' : ''} ${borde ? 'borde' : ''}`} />
          })}
        </div>
        <div className="franja-horas" aria-hidden>
          {marcas.map((h) => (
            <span key={h} className="eti eti-10 eti-3" style={ancho ? { left: `${((h - 7) / (horaMax - 7)) * 100}%` } : undefined}>{h}</span>
          ))}
          {sol && !ancho && <span className="eti eti-10 eti-3">{horaMax} · PUESTA DE SOL</span>}
        </div>
      </div>

      <div className="selector-atajos">
        {atajos.map(([clave, a]) => {
          const on = atajo === clave
          return (
            <TeclaSeleccion
              key={clave}
              etiqueta={a.etiqueta}
              detalle={`${a.rango[0]}–${a.rango[1]} H`}
              elegida={on}
              style={ancho ? undefined : { flexGrow: a.rango[1] - a.rango[0] + 1 }}
              onElegir={() => onCambio({ ...valor, rango: on ? null : a.rango })}
            />
          )
        })}
      </div>
      </>
      )}
    </div>
  )
}
