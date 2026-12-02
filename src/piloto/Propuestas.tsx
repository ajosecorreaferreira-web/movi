import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Play, X } from 'lucide-react'
import { Interruptor, Led, SelectorCuando, suena, Tecla, type Cuando } from '@/ds'
import { HOY, usePiloto } from './estado'
import { Cabecera, Etiqueta, Movil, Texto, Titulo } from './ui'

/**
 * Proponer otra cosa (solo en pareja), la propuesta que recibes, «Esta vez no puede» y «Proponer un plan»
 * (specs/conexion/spec.md v0.12, R1 y R33). Lo que hace Ana se elige en el panel de demo.
 */

type Cambia = 'hora' | 'sitio' | 'ejercicio'

const CAMBIOS: { clave: Cambia; etiqueta: string; led: 'tiempo' | 'gente' }[] = [
  { clave: 'hora', etiqueta: 'Otra hora', led: 'tiempo' },
  { clave: 'sitio', etiqueta: 'Otro sitio', led: 'gente' },
  { clave: 'ejercicio', etiqueta: 'Otro ejercicio', led: 'gente' },
]

const SITIOS = ['Parque de Lisboa · calistenia', 'Pinar · biosaludables']
const EJERCICIOS = ['Zancada con peso', 'Peso muerto con mancuerna']

function Cerrar({ titulo, a = '/piloto/1/plan-pareja' }: { titulo: string; a?: string }) {
  const navegar = useNavigate()
  return (
    <Cabecera
      izquierda={<button type="button" className="boton-icono" aria-label="Cerrar" onClick={() => navegar(a)}><X size={20} strokeWidth={1.5} /></button>}
      titulo={titulo}
      menu={false}
    />
  )
}

/** Saludo opcional de 20 s como máximo (C · Grabadora, R15 de Instrumento). En el piloto se simula: nunca abre el micrófono. */
function SaludoOpcional() {
  const [s, setS] = useState<number | null>(null)
  const [guardado, setGuardado] = useState<number | null>(null)
  useEffect(() => {
    if (s === null) return
    // Parada automática en 0:00 (R15 de Instrumento).
    const id = setTimeout(() => {
      if (s + 1 >= 20) {
        setGuardado(20)
        setS(null)
      } else setS(s + 1)
    }, 1000)
    return () => clearTimeout(id)
  }, [s])
  const grabando = s !== null
  return (
    <div className="saludo-opcional">
      <button
        type="button"
        className="tecla saludo-grabar"
        aria-label={grabando ? 'Parar' : 'Grabar un saludo'}
        onClick={() => {
          if (grabando) {
            suena.baja()
            setGuardado(Math.max(1, s))
            setS(null)
          } else {
            suena.sube()
            setGuardado(null)
            setS(0)
          }
        }}
      >
        <span aria-hidden className={grabando ? 'rec parar' : 'rec'} />
      </button>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
        <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {grabando && <Led color="gente" tam={5} />}
          {grabando ? `GRABANDO · 0:${String(20 - s).padStart(2, '0')}` : guardado ? `TU SALUDO · 0:${String(guardado).padStart(2, '0')}` : 'UN SALUDO · OPCIONAL'}
        </span>
        <span className="texto" style={{ fontSize: 14.5 }}>{grabando ? 'En la demo no se graba nada.' : '20 segundos como máximo. Ana lo oye con tu propuesta.'}</span>
      </span>
    </div>
  )
}

/** Proponer otra cosa: qué cambia (hora, sitio o ejercicio), con los selectores de siempre y un saludo opcional. */
export function ProponerOtraCosa() {
  const navegar = useNavigate()
  const respuestaAna = usePiloto((s) => s.respuestaAna)
  const [cambia, setCambia] = useState<Cambia>('hora')
  const [cuando, setCuando] = useState<Cuando>({ dias: ['2026-11-28'], rango: [9, 10] })
  const [sitio, setSitio] = useState(SITIOS[0])
  const [ejercicio, setEjercicio] = useState(EJERCICIOS[0])
  const enviar = () => {
    const despues = cambia === 'hora' ? 'sábado, 9:30' : cambia === 'sitio' ? sitio : ejercicio
    usePiloto.getState().set({ propuesta: { cambia, despues }, modo: 'pareja' })
    navegar(respuestaAna === 'acepta' ? '/piloto/1/cuenta' : '/piloto/1/esta-vez-no')
  }
  return (
    <Movil
      cabecera={<Cerrar titulo="PROPONER OTRA COSA" />}
      pie={
        <>
          <span className="eti eti-10 eti-3" style={{ textAlign: 'center' }}>UNA PROPUESTA POR PERSONA</span>
          <Tecla variante="principal" onClick={enviar}>Enviar a Ana</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">A ANA · FUERZA EN LAS MÁQUINAS · VIE 8:00</Etiqueta>
      <Titulo>¿Qué cambiarías?</Titulo>
      <div role="radiogroup" aria-label="Qué cambia" style={{ display: 'flex', gap: 6 }}>
        {CAMBIOS.map((c) => {
          const on = cambia === c.clave
          return (
            <Tecla key={c.clave} role="radio" aria-checked={on} enclavada={on} led={on ? c.led : 'apagado'} className="tecla-cambio" style={{ flex: c.clave === 'ejercicio' ? 1.3 : 1 }} onClick={() => setCambia(c.clave)}>
              {c.etiqueta}
            </Tecla>
          )
        })}
      </div>
      {cambia === 'hora' && <SelectorCuando hoy={HOY} valor={cuando} onCambio={setCuando} horaMax={18} />}
      {cambia !== 'hora' && (
        <div role="radiogroup" aria-label={cambia === 'sitio' ? 'Otro sitio' : 'Otro ejercicio'} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(cambia === 'sitio' ? SITIOS : EJERCICIOS).map((o) => {
            const on = (cambia === 'sitio' ? sitio : ejercicio) === o
            return (
              <Tecla key={o} role="radio" aria-checked={on} enclavada={on} led={on ? 'gente' : 'apagado'} onClick={() => (cambia === 'sitio' ? setSitio(o) : setEjercicio(o))}>
                {o}
              </Tecla>
            )
          })}
        </div>
      )}
      <SaludoOpcional />
    </Movil>
  )
}

/** Quien recibe: «Ana te propone otra hora», el antes tachado y el después con el color de su función. */
export function TeProponen() {
  const navegar = useNavigate()
  const [t, setT] = useState<number | null>(null)
  useEffect(() => {
    if (t === null || t >= 8) return
    const id = setTimeout(() => setT((v) => (v === null ? null : v + 1)), 1000)
    return () => clearTimeout(id)
  }, [t])
  return (
    <Movil
      cabecera={<Cerrar titulo="PROPUESTA DE ANA" a="/piloto/1/cerca" />}
      pie={
        <>
          {/* Manda una respuesta amable ya escrita y no pide motivos (R33 de conexión). */}
          <Tecla onClick={() => navegar('/piloto/1/cerca')}>Esta vez no</Tecla>
          <Tecla variante="principal" onClick={() => { usePiloto.getState().set({ propuesta: { cambia: 'hora', despues: 'sábado, 9:30' }, modo: 'pareja' }); navegar('/piloto/1/plan-hecho') }}>Aceptar</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">FUERZA EN LAS MÁQUINAS · CON ANA</Etiqueta>
      <Titulo>Ana te propone otra hora</Titulo>
      <div className="modulo antes-despues">
        <div className="fila">
          <span className="eti eti-10 eti-3">ANTES</span>
          <s className="cifra" style={{ fontSize: 20, fontWeight: 300, color: 'var(--color-tinta-3)' }}>Vie · 8:00</s>
        </div>
        <div className="fila" style={{ borderTop: '1px solid var(--color-linea)', paddingTop: 12 }}>
          <Etiqueta>
            <span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-tiempo)' }} />
            AHORA
          </Etiqueta>
          <span className="despues-tiempo cifra">Sáb · 9:30</span>
        </div>
        <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)', lineHeight: '14px' }}>MISMO SITIO Y MISMO ENTRENO · SIGUE PIDIENDO IDENTIDAD COMPROBADA</span>
      </div>
      <button type="button" className="saludo-fila" onClick={() => { suena.tecla(); setT(0) }} aria-label="Saludo de Ana, 8 segundos">
        <span className="play"><Play size={14} strokeWidth={1.5} fill="currentColor" aria-hidden /></span>
        <span className="eti eti-10">SALUDO DE ANA</span>
        <span className="linea" aria-hidden><span style={{ width: `${((t ?? 0) / 8) * 100}%` }} /></span>
        <span className="eti eti-10 eti-3">0:08</span>
      </button>
    </Movil>
  )
}

/** Quien propuso: «Esta vez no puede», nunca «rechazado». El plan de Ana sigue en pie. */
export function EstaVezNo() {
  const navegar = useNavigate()
  const propuesta = usePiloto((s) => s.propuesta)
  return (
    <Movil
      cabecera={<Cerrar titulo="RESPUESTA DE ANA" a="/piloto/1/cerca" />}
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/1/cerca')}>Volver a Cerca</Tecla>
          <Tecla variante="principal" onClick={() => { usePiloto.getState().set({ propuesta: null, modo: 'pareja' }); navegar('/piloto/1/cuenta') }}>Me apunto al viernes</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">TU PROPUESTA · {(propuesta?.cambia === 'hora' || !propuesta ? 'SÁB 9:30' : propuesta.despues).toUpperCase()}</Etiqueta>
      <Titulo>Esta vez no puede</Titulo>
      <div className="modulo" style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
        <span className="inicial" style={{ width: 28, height: 28, fontSize: 11 }}>A</span>
        <span style={{ fontSize: 16, lineHeight: 1.45 }}>«Esta vez no me viene bien. ¡Gracias por proponerlo!»</span>
      </div>
      <Texto>El plan de Ana sigue en pie: el viernes a las 8:00, en la Dehesa.</Texto>
      <div className="modulo" style={{ background: 'transparent', gap: 6 }}>
        <Etiqueta led="tiempo">VIE · 8:00</Etiqueta>
        <span style={{ fontSize: 18, lineHeight: '23px' }}>Fuerza en las máquinas</span>
        <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-tinta-2)' }}>
          <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-lugar)' }} />DEHESA · 6 MIN · CON ANA
        </span>
      </div>
      <span className="eti eti-10 eti-3" style={{ lineHeight: '14px' }}>CADA CUAL PROPONE UNA VEZ. DESPUÉS, HABLAD POR EL CHAT.</span>
    </Movil>
  )
}

/** Proponer un plan: en pareja, «Solo con identidad comprobada» va encendido por defecto (R1 de conexión). */
export function ProponerPlan() {
  const navegar = useNavigate()
  const [formato, setFormato] = useState('En pareja')
  const [soloComprobada, setSoloComprobada] = useState(true)
  const [cuando, setCuando] = useState<Cuando>({ dias: ['2026-11-27'], rango: [8, 9] })
  const pareja = formato === 'En pareja'
  return (
    <Movil cabecera={<Cerrar titulo="PROPONER UN PLAN" a="/piloto/1/cerca" />} pie={<Tecla variante="principal" onClick={() => navegar('/piloto/1/cerca')}>Proponer</Tecla>}>
      <Etiqueta led="gente">NUEVO PLAN · LAS ROZAS · EL PINAR</Etiqueta>
      <Titulo>Proponer un plan</Titulo>
      <Interruptor etiqueta="Formato" opciones={['En pareja', 'En grupo']} valor={formato} onCambio={setFormato} />
      <SelectorCuando hoy={HOY} valor={cuando} onCambio={setCuando} horaMax={18} />
      {pareja && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 12, borderTop: '1px solid var(--color-linea)' }}>
          <Tecla enclavada={soloComprobada} led={soloComprobada ? 'gente' : 'apagado'} onClick={() => setSoloComprobada((v) => !v)}>
            Solo con identidad comprobada
          </Tecla>
          <Texto tenue>
            {soloComprobada
              ? 'Solo podrá apuntarse quien la tenga comprobada. Es lo que querría cualquiera antes de quedar a solas con alguien.'
              : 'Podrá apuntarse cualquiera con cuenta. La primera vez sigue siendo de día y en un sitio con gente.'}
          </Texto>
        </div>
      )}
    </Movil>
  )
}
