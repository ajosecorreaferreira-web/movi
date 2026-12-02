import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Led } from './Tecla'
import { suena } from './sonido'
import { atajoDeRango, atajosHasta, enRango, horaDesdePosicion, horasHasta, rangoEntre, resumen, semanaFija, type Dia, type Rango } from './cuando'

export type Cuando = { dias: string[]; rango: Rango | null }

/**
 * C · Selector de cuándo. Días como teclas enclavables con LED azul (R19), franja de 7 a 22
 * en un solo control de 44 px que se arrastra (R17), y atajos como alternativa accesible.
 * `horaMax` 18 = «hasta la puesta de sol» (la primera vez, siempre de día). `plegado`: la franja
 * aparece cuando se elige un día, como en «Cerca» de Paper. Con `hoy`, la semana fija de lunes a domingo
 * (Instrumento v0.17): días pasados apagados y sin pulsar, hoy con punto naranja y flecha a la semana siguiente.
 */
export function SelectorCuando({
  dias,
  valor,
  onCambio,
  planes,
  horaMax = 22,
  plegado = false,
  hoy,
}: {
  /** Días a mano (la web). Con `hoy` se ignoran y manda la semana fija. */
  dias?: Dia[]
  hoy?: Date
  valor: Cuando
  onCambio: (v: Cuando) => void
  planes?: number
  horaMax?: number
  plegado?: boolean
}) {
  const [semana, setSemana] = useState(0)
  const lista = hoy ? semanaFija(hoy, semana) : dias ?? []
  const sol = horaMax < 22
  const horas = horasHasta(horaMax)
  const atajos = atajosHasta(horaMax)
  const marcas = sol ? [7, 10, 13, 16] : [7, 10, 13, 16, 19, 22]
  const abierto = !plegado || valor.dias.length > 0 || !!valor.rango
  const franja = useRef<HTMLDivElement>(null)
  const inicio = useRef<number | null>(null)
  const elegidos = (hoy ? [...semanaFija(hoy, 0), ...semanaFija(hoy, 1)] : lista).filter((d) => valor.dias.includes(d.clave)).map((d) => d.nombre ?? d.etiqueta)
  const atajo = atajoDeRango(valor.rango, horaMax)

  const horaEn = (clientX: number) => {
    const r = franja.current!.getBoundingClientRect()
    return horaDesdePosicion(clientX - r.left - 6, r.width - 12, horaMax)
  }
  const pintar = (h: number) => {
    const desde = inicio.current ?? h
    const nuevo = rangoEntre(desde, h, horaMax)
    if (!valor.rango || nuevo[0] !== valor.rango[0] || nuevo[1] !== valor.rango[1]) {
      suena.clic()
      onCambio({ ...valor, rango: nuevo })
    }
  }

  return (
    <div className="selector">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }}>¿CUÁNDO TE VIENE BIEN?</span>
        <span className="eti eti-10" aria-live="polite" style={{ letterSpacing: '0.04em' }}>
          {resumen(elegidos, valor.rango, elegidos.length || valor.rango ? planes : undefined, sol ? 'HASTA LA PUESTA DE SOL' : 'CUALQUIER HORA')}
        </span>
      </div>

      <div className="selector-dias">
        {lista.map((d) => {
          const on = valor.dias.includes(d.clave)
          return (
            <button
              key={d.clave}
              type="button"
              aria-pressed={d.pasado ? undefined : on}
              disabled={d.pasado}
              aria-label={d.numero === undefined ? d.etiqueta : `${d.nombre ?? d.etiqueta} ${d.numero}${d.hoy ? ', hoy' : ''}`}
              className={`tecla selector-dia ${on ? 'enclavada' : ''} ${hoy ? 'semana' : ''}`}
              onClick={() => {
                suena.tecla()
                onCambio({ ...valor, dias: on ? valor.dias.filter((k) => k !== d.clave) : [...valor.dias, d.clave] })
              }}
            >
              {d.pasado ? <span aria-hidden className="led led-5 led-hueco" /> : <Led color={on ? 'tiempo' : d.hoy ? 'gente' : 'apagado'} tam={5} />}
              <span>{d.etiqueta}</span>
              {d.numero !== undefined && <span className="num">{d.numero}</span>}
            </button>
          )
        })}
        {hoy && (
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
        )}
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
            if (e.key === 'ArrowRight') onCambio({ ...valor, rango: rangoEntre(r[0], r[1] + 1, horaMax) })
            if (e.key === 'ArrowLeft') onCambio({ ...valor, rango: rangoEntre(r[0], Math.max(r[0], r[1] - 1), horaMax) })
            if (e.key === 'Escape' || e.key === 'Delete') onCambio({ ...valor, rango: null })
          }}
        >
          {horas.map((h) => {
            const on = enRango(h, valor.rango)
            const borde = on && (h === valor.rango![0] || h === valor.rango![1])
            return <span key={h} className={`${on ? 'on' : ''} ${borde ? 'borde' : ''}`} />
          })}
        </div>
        <div className="franja-horas" aria-hidden>
          {marcas.map((h) => (
            <span key={h} className="eti eti-10 eti-3">{h}</span>
          ))}
          {sol && <span className="eti eti-10 eti-3">{horaMax} · PUESTA DE SOL</span>}
        </div>
      </div>

      <div className="selector-atajos">
        {atajos.map(([clave, a]) => {
          const on = atajo === clave
          return (
            <button
              key={clave}
              type="button"
              aria-pressed={on}
              className={`tecla ${on ? 'enclavada' : ''}`}
              style={{ flexGrow: a.rango[1] - a.rango[0] + 1, flexBasis: 0 }}
              onClick={() => {
                suena.tecla()
                onCambio({ ...valor, rango: on ? null : a.rango })
              }}
            >
              <span className="fila">
                <Led color={on ? 'tiempo' : 'apagado'} tam={5} />
                {a.etiqueta}
              </span>
              <span>{a.rango[0]}–{a.rango[1]} H</span>
            </button>
          )
        })}
      </div>
      </>
      )}
    </div>
  )
}
