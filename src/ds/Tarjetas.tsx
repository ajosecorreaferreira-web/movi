import { useState } from 'react'
import { ChevronRight, Play } from 'lucide-react'
import { FiguraLuces } from './FiguraLuces'
import { Led, Tecla } from './Tecla'
import { Interruptor } from './Interruptor'
import type { Pose } from './figura'
import { encuadrarTarjeta } from './figura'
import { suena } from './sonido'

export type PlanResumen = {
  /** Cuándo, con cuadro de tiempo: «HOY · 16:30», «VIE · 8:00». */
  cuando: string
  /** Minutos andando hasta el punto Movi (van con el dónde). */
  minutos: number
  /** El deporte: el título, 2 líneas como máximo. */
  titulo: string
  /** Dónde, corto: «Dehesa». */
  sitio: string
  /** Iniciales de quien va (en naranja: personas). */
  gente: string[]
  /** Quién, con verbo y sin género: «LUCÍA ORGANIZA · 3 DE 6», «CON ANA», «CLASE GUIADA · 8 DE 12». */
  quien: string
  /** El nivel con su nombre (R12 de Instrumento). */
  nivel: string
  pose: Pose
  /** El plan no encaja con tu horario. */
  fuera?: boolean
}

/**
 * C · Tarjeta de plan (Instrumento v0.17): a la izquierda, una pantalla con una sola figura quieta en el
 * fotograma clave (sin onda: R20, R21); a la derecha, cinco datos y en este orden: el deporte (2 líneas como
 * máximo), cuándo (azul), dónde (ocre), quién (naranja) y el nivel con su nombre. Una sola tarjeta, sin variantes
 * de contenido y siempre del mismo alto (Instrumento v0.18).
 * Duración, distancia, descripción, material, onda y saludos van al detalle.
 * Si no encaja: texto en tinta 3, figura apagada y «FUERA DE TU HORARIO» en lugar del nivel. Nunca opacidad.
 * `animada`: el muñeco hace una repetición y se para (portada de la web; R23 de Instrumento). En la lista de la app, siempre quieto (R21).
 */
export function TarjetaPlan({ plan, onAbrir, animada }: { plan: PlanResumen; onAbrir?: () => void; animada?: boolean }) {
  const cuadro = (color: string) => <span aria-hidden style={{ width: 7, height: 7, flexShrink: 0, background: plan.fuera ? 'var(--color-linea)' : color }} />
  return (
    <button type="button" className={`tarjeta-plan ${plan.fuera ? 'fuera' : ''}`} onClick={() => { suena.tecla(); onAbrir?.() }}>
      <div className="tarjeta-plan-figura">
        <FiguraLuces pose={plan.pose} modo={animada ? 'una_repeticion' : 'quieta'} ancho={112} alto={120} encuadre={encuadrarTarjeta(plan.pose, 112, 120)} apagada={plan.fuera} etiqueta={`Ejercicio principal de ${plan.titulo}`} />
      </div>
      <div className="tarjeta-plan-info">
        <h3>{plan.titulo}</h3>
        <span className="tarjeta-plan-dato fuerte">{cuadro('var(--color-tiempo)')}{plan.cuando}</span>
        <span className="tarjeta-plan-dato">{cuadro('var(--color-lugar)')}{plan.sitio.toUpperCase()} · {plan.minutos} MIN</span>
        <span className="tarjeta-plan-dato">
          {plan.gente.map((g) => (
            <span key={g} className="inicial">{g}</span>
          ))}
          <span style={{ paddingLeft: 4 }}>{plan.quien}</span>
        </span>
        {plan.fuera ? (
          <span className="tarjeta-plan-dato fuerte">FUERA DE TU HORARIO</span>
        ) : (
          <span className="tarjeta-plan-dato"><span aria-hidden style={{ width: 7, height: 7, flexShrink: 0, borderRadius: '50%', background: 'var(--color-nivel)' }} />{plan.nivel}</span>
        )}
      </div>
    </button>
  )
}

export type Variante = { quien: string; inicial: string; nombre: string; consigna: string }

/** Lado de la miniatura de una fila de lista (Instrumento v0.22): 48 × 48, como la letra de la persona y el play. */
export const MINIATURA = 48

/**
 * C · Tarjeta de ejercicio · cerrada: fila de lista con el muñeco en miniatura quieto, nombre, dosis y chevron.
 * Miniatura de 48 × 48 con margen; el muñeco con el mismo encuadre que la Tarjeta de plan (márgen a escala: 10 de 120).
 */
export function FilaEjercicio({ nombre, dosis, pose, onAbrir }: { nombre: string; dosis: string; pose: Pose; onAbrir?: () => void }) {
  const e = encuadrarTarjeta(pose, MINIATURA, MINIATURA, (10 * MINIATURA) / 120)
  return (
    <button type="button" className="fila-ejercicio" onClick={() => { suena.tecla(); onAbrir?.() }}>
      <span className="miniatura">
        <FiguraLuces pose={pose} ancho={MINIATURA} alto={MINIATURA} encuadre={e} paso={3} radio={0.95} etiqueta={nombre} />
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
 * repetición y se para abajo. Tocar la repite. Un solo muñeco (R22): «LADO · FRENTE» con el interruptor, la
 * variante de cada persona con su nombre y Cámara lenta (repite a la mitad).
 */
export function TarjetaEjercicio({ poses, consigna, variantes, ritmo = 3 }: { poses: { lado: Pose; frente?: Pose }; consigna: string; variantes: Variante[]; ritmo?: number }) {
  // Vista inicial: la del JSON de la pose (`vistaPrincipal`); después, solo la cambia la persona.
  const [vista, setVista] = useState<'lado' | 'frente'>(poses.frente ? poses.lado.vistaPrincipal ?? 'lado' : 'lado')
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
            <span className="eti">{vista === 'lado' ? 'LADO' : 'FRENTE'}</span>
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
        opciones={['Lado', 'Frente']}
        valor={vista === 'lado' ? 'Lado' : 'Frente'}
        desactivadas={poses.frente ? [] : ['Frente']}
        onCambio={(v) => setVista(v === 'Lado' ? 'lado' : 'frente')}
      />
      {variantes.map((v) => (
        <div key={v.quien} className="persona-variante">
          <span className="inicial inicial-fila">{v.inicial}</span>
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
