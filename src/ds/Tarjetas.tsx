import { useState } from 'react'
import { Check, ChevronRight, Play } from 'lucide-react'
import { FiguraLuces } from './FiguraLuces'
import { Led, Tecla } from './Tecla'
import { Interruptor } from './Interruptor'
import type { Pose } from './figura'
import { encuadrar } from './figura'
import { suena } from './sonido'

export type PlanResumen = {
  cuando: string
  /** Minutos andando hasta el punto Movi. */
  minutos: number
  titulo: string
  sitio: string
  /** Iniciales de quien va (en naranja: personas). */
  gente: string[]
  extra?: string
  /** Etiqueta del tipo de plan, antes de apuntarse (R32 de conexión): «IDENTIDAD COMPROBADA», «CLASE GUIADA»… */
  etiqueta?: string
  /** La etiqueta lleva la marca de comprobado (identidad comprobada). */
  etiquetaMarca?: boolean
  pose: Pose
  /** El plan no encaja con tu horario. */
  fuera?: boolean
}

/**
 * C · Tarjeta de plan: a la izquierda, una pantalla con una sola figura quieta en el fotograma clave
 * (sin onda: R20, R21); a la derecha, cuándo (azul tiempo), título, sitio y quién va.
 * Si no encaja: texto en tinta 3, figura apagada y «FUERA DE TU HORARIO». Nunca opacidad.
 */
/** `animada`: el muñeco en bucle (portada de la web). En la lista de la app, siempre quieto (R21). */
export function TarjetaPlan({ plan, onAbrir, animada }: { plan: PlanResumen; onAbrir?: () => void; animada?: boolean }) {
  return (
    <button type="button" className={`tarjeta-plan ${plan.fuera ? 'fuera' : ''}`} onClick={() => { suena.tecla(); onAbrir?.() }}>
      <div className="tarjeta-plan-figura">
        <FiguraLuces pose={plan.pose} modo={animada ? 'bucle' : 'quieta'} ancho={112} alto={120} apagada={plan.fuera} etiqueta={`Ejercicio principal de ${plan.titulo}`} />
      </div>
      <div className="tarjeta-plan-info">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6, letterSpacing: '0.06em', color: plan.fuera ? 'var(--color-tinta-3)' : undefined }}>
            <span style={{ width: 7, height: 7, background: plan.fuera ? 'var(--color-linea)' : 'var(--color-tiempo)' }} />
            {plan.cuando}
          </span>
          <span className="eti eti-10 eti-3">{plan.minutos} MIN</span>
        </div>
        <h3>{plan.titulo}</h3>
        <span className="sitio">{plan.sitio}</span>
        {plan.etiqueta && (
          <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>
            {plan.etiquetaMarca && <Check size={11} strokeWidth={2.5} aria-hidden />}
            {plan.etiqueta}
          </span>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, paddingTop: 2 }}>
          {plan.gente.map((g) => (
            <span key={g} className="inicial">{g}</span>
          ))}
          {plan.extra && <span className="eti eti-10 eti-3" style={{ marginLeft: 4 }}>{plan.extra}</span>}
        </div>
        {plan.fuera && <span className="eti eti-10">FUERA DE TU HORARIO</span>}
      </div>
    </button>
  )
}

export type Variante = { quien: string; inicial: string; nombre: string; consigna: string }

/** C · Tarjeta de ejercicio · cerrada: fila con el muñeco en miniatura quieto, nombre, dosis y chevron. */
export function FilaEjercicio({ nombre, dosis, pose, onAbrir }: { nombre: string; dosis: string; pose: Pose; onAbrir?: () => void }) {
  const e = encuadrar(pose, 38, 38, 0.06)
  return (
    <button type="button" className="fila-ejercicio" onClick={() => { suena.tecla(); onAbrir?.() }}>
      <span className="miniatura">
        <FiguraLuces pose={pose} ancho={38} alto={38} encuadre={e} paso={3} radio={0.95} suelo={false} etiqueta={nombre} />
      </span>
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <span className="nombre">{nombre}</span>
        <span className="eti eti-10 eti-3">{dosis}</span>
      </span>
      <ChevronRight size={18} strokeWidth={1.5} aria-hidden />
    </button>
  )
}

/**
 * C · Tarjeta de ejercicio · abierta: la pantalla entera es el muñeco grande; al abrir hace una
 * repetición y se para abajo. Tocar la repite. De lado / De frente con el interruptor, la
 * variante de cada persona con su nombre y Cámara lenta (repite a la mitad).
 */
export function TarjetaEjercicio({ poses, consigna, variantes, ritmo = 3 }: { poses: { lado: Pose; frente?: Pose }; consigna: string; variantes: Variante[]; ritmo?: number }) {
  const [vista, setVista] = useState<'lado' | 'frente'>('lado')
  const [lenta, setLenta] = useState(false)
  const [rep, setRep] = useState(0)
  const pose = vista === 'frente' && poses.frente ? poses.frente : poses.lado
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <button
        type="button"
        className="pantalla sobre-pantalla"
        style={{ border: 0, cursor: 'pointer', textAlign: 'left' }}
        onClick={() => setRep((r) => r + 1)}
        aria-label="Otra vez"
      >
        <span className="pantalla-cabecera">
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Led color="gente" tam={7} cuadrado />
            <span className="eti">{vista === 'lado' ? 'DE LADO' : 'DE FRENTE'}</span>
          </span>
          <span className="eti" style={{ color: lenta ? 'var(--color-gente)' : 'var(--color-pantalla-texto-3)' }}>
            {lenta ? `CÁMARA LENTA · ${ritmo * 2} S` : `RITMO ${ritmo} S`}
          </span>
        </span>
        <span style={{ display: 'flex', justifyContent: 'center' }}>
          <FiguraLuces key={`${vista}-${rep}-${lenta}`} pose={pose} modo="una_repeticion" velocidad={lenta ? 0.5 : 1} ancho={300} alto={240} repeticion={rep} />
        </span>
        <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>{variantes[0]?.quien.toUpperCase()} · {variantes[0]?.nombre.toUpperCase()}</span>
            <span className="eti eti-10" style={{ color: 'var(--color-gente)' }}>{consigna.toUpperCase()}</span>
          </span>
          <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)', display: 'inline-flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
            <Play size={10} strokeWidth={1.5} fill="currentColor" aria-hidden /> OTRA VEZ
          </span>
        </span>
      </button>
      <Interruptor
        etiqueta="Vista del ejercicio"
        opciones={['De lado', 'De frente']}
        valor={vista === 'lado' ? 'De lado' : 'De frente'}
        desactivadas={poses.frente ? [] : ['De frente']}
        onCambio={(v) => setVista(v === 'De lado' ? 'lado' : 'frente')}
      />
      {variantes.map((v) => (
        <div key={v.quien} className="persona-variante">
          <span className="inicial">{v.inicial}</span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span className="eti eti-10">{v.quien.toUpperCase()} · {v.nombre.toUpperCase()}</span>
            <span className="texto" style={{ fontSize: 15 }}>{v.consigna}</span>
          </span>
        </div>
      ))}
      <Tecla led="apagado" enclavada={lenta} onClick={() => { setLenta((l) => !l); setRep((r) => r + 1) }}>Cámara lenta</Tecla>
    </div>
  )
}
