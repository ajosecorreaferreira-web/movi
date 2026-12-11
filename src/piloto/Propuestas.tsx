import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Play, X } from 'lucide-react'
import { Interruptor, Led, SelectorCuando, suena, Tecla, TarjetaPlan, TeclaSeleccion, type Cuando } from '@/ds'
import { semanaFija } from '@/ds/cuando'
import { PLANES } from './datos'
import { HOY, useNombre, usePiloto } from './estado'
import { trasApuntarseEnPareja, trasProponerPlan } from './rutas'
import { Cabecera, Etiqueta, Movil, Texto, Titulo } from './ui'

/**
 * Proponer otra cosa (solo en pareja), la propuesta que recibes, «Esta vez no puede» y «Proponer un plan»
 * (specs/conexion/spec.md v0.12, R1 y R33). Lo que hace Ana se elige en el panel de demo.
 */

type Cambia = 'hora' | 'sitio' | 'ejercicio'

const CAMBIOS: { clave: Cambia; etiqueta: string; led: 'tiempo' | 'gente' }[] = [
  { clave: 'hora', etiqueta: 'HORA', led: 'tiempo' },
  { clave: 'sitio', etiqueta: 'SITIO', led: 'gente' },
  { clave: 'ejercicio', etiqueta: 'EJERCICIO', led: 'gente' },
]
const HORAS = ['8:00', '9:00', '10:00', '17:00']
const fuerza = PLANES.find((p) => p.id === 'fuerza')!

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

/**
 * Grabación corta de 20 s como máximo (C · Grabadora, R15 de Instrumento): el saludo de una propuesta o la pista.
 * En el piloto se simula: nunca abre el micrófono.
 */
export function GrabacionCorta({ etiqueta = 'UN SALUDO · OPCIONAL', guardada = 'TU SALUDO', texto = '20 segundos como máximo. Ana lo oye con tu propuesta.' }: { etiqueta?: string; guardada?: string; texto?: string }) {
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
          {grabando ? `GRABANDO · 0:${String(20 - s).padStart(2, '0')}` : guardado ? `${guardada} · 0:${String(guardado).padStart(2, '0')}` : etiqueta}
        </span>
        <span className="texto" style={{ fontSize: 14.5 }}>{grabando ? 'En la demo no se graba nada.' : texto}</span>
      </span>
    </div>
  )
}

/**
 * Proponer otra cosa: «¿QUÉ CAMBIAS?» arriba (hora, sitio o ejercicio), días y horas en Teclas de selección y un
 * saludo opcional. `enChat`: desde el chat de una quedada ya aceptada (antes, «¿Otro día?»).
 */
export function ProponerOtraCosa({ enChat }: { enChat?: boolean }) {
  const navegar = useNavigate()
  const respuestaAna = usePiloto((s) => s.respuestaAna)
  const n = useNombre()
  const [cambia, setCambia] = useState<Cambia>('hora')
  const [dia, setDia] = useState('2026-11-28')
  const [hora, setHora] = useState('9:00')
  const [sitio, setSitio] = useState(SITIOS[0])
  const [ejercicio, setEjercicio] = useState(EJERCICIOS[0])
  const enviar = () => {
    const d = semanaFija(HOY).find((x) => x.clave === dia)
    const nombre = d?.fecha ? d.fecha.toLocaleDateString('es-ES', { weekday: 'long' }) : 'sábado'
    const despues = cambia === 'hora' ? `${nombre}, ${hora}` : cambia === 'sitio' ? sitio : ejercicio
    usePiloto.getState().set({ propuesta: { cambia, despues }, modo: 'pareja', propuestaUsada: true })
    if (enChat) navegar(respuestaAna === 'acepta' ? '/piloto/2/chat' : '/piloto/1/esta-vez-no')
    else navegar(respuestaAna === 'acepta' ? '/piloto/1/cuenta' : '/piloto/1/esta-vez-no')
  }
  return (
    <Movil
      cabecera={<Cerrar titulo="PROPONER OTRA COSA" a={enChat ? '/piloto/2/chat' : '/piloto/1/plan-pareja'} />}
      pie={
        <>
          <span className="eti eti-10 eti-3" style={{ textAlign: 'center' }}>UNA PROPUESTA POR PERSONA</span>
          <Tecla variante="principal" onClick={enviar}>{n('Enviar a Ana')}</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">{n('A ANA · FUERZA EN LAS MÁQUINAS · VIE 8:00')}</Etiqueta>
      <Titulo>{enChat ? n('Propón otra cosa a Ana') : '¿Qué cambiarías?'}</Titulo>
      {enChat && <Texto>{n('Sin explicaciones. Ana la acepta o dice «esta vez no». Una propuesta por persona.')}</Texto>}
      <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }}>¿QUÉ CAMBIAS?</span>
      <div role="group" aria-label="Qué cambias" style={{ display: 'flex', gap: 6 }}>
        {CAMBIOS.map((c) => (
          <TeclaSeleccion key={c.clave} etiqueta={c.etiqueta} elegida={cambia === c.clave} led={c.led} onElegir={() => setCambia(c.clave)} />
        ))}
      </div>
      {cambia === 'hora' && (
        <>
          <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }}>DÍA</span>
          <div role="group" aria-label="Día" style={{ display: 'flex', gap: 4 }}>
            {semanaFija(HOY).map((d) => (
              <TeclaSeleccion key={d.clave} etiqueta={d.etiqueta} numero={d.numero} hoy={d.hoy} apagada={d.pasado} elegida={dia === d.clave} ariaLabel={`${d.nombre} ${d.numero}`} onElegir={() => setDia(d.clave)} />
            ))}
          </div>
          <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }}>HORA</span>
          <div role="group" aria-label="Hora" style={{ display: 'flex', gap: 4 }}>
            {HORAS.map((h) => (
              <TeclaSeleccion key={h} etiqueta={h} elegida={hora === h} onElegir={() => setHora(h)} />
            ))}
          </div>
        </>
      )}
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
      <GrabacionCorta texto={n('20 segundos como máximo. Ana lo oye con tu propuesta.')} />
    </Movil>
  )
}

/** Quien recibe: «Ana te propone otra hora», el antes tachado y el después con el color de su función. */
export function TeProponen({ enChat }: { enChat?: boolean }) {
  const navegar = useNavigate()
  const n = useNombre()
  const [t, setT] = useState<number | null>(null)
  useEffect(() => {
    if (t === null || t >= 8) return
    const id = setTimeout(() => setT((v) => (v === null ? null : v + 1)), 1000)
    return () => clearTimeout(id)
  }, [t])
  return (
    <Movil
      cabecera={<Cerrar titulo={n('PROPUESTA DE ANA')} a={enChat ? '/piloto/2/chat' : '/piloto/1/cerca'} />}
      pie={
        <>
          {/* Manda una respuesta amable ya escrita y no pide motivos (R33 de conexión). */}
          <Tecla onClick={() => navegar(enChat ? '/piloto/2/chat' : '/piloto/1/cerca')}>Esta vez no</Tecla>
          <Tecla variante="principal" onClick={() => { usePiloto.getState().set({ propuesta: { cambia: 'hora', despues: 'sábado, 9:30' }, modo: 'pareja' }); navegar(enChat ? '/piloto/2/chat' : trasApuntarseEnPareja(usePiloto.getState())) }}>Aceptar</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">{n('FUERZA EN LAS MÁQUINAS · CON ANA')}</Etiqueta>
      <Titulo>{n('Ana te propone otra hora')}</Titulo>
      <div className="modulo antes-despues">
        <div className="fila">
          <span className="eti eti-10 eti-3">ANTES</span>
          <s className="cifra" style={{ fontSize: 20, fontWeight: 400, color: 'var(--color-tinta-3)' }}>Vie · 8:00</s>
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
      <button type="button" className="saludo-fila" onClick={() => { suena.tecla(); setT(0) }} aria-label={n('Saludo de Ana, 8 segundos')}>
        <span className="play"><Play size={14} strokeWidth={1.5} fill="currentColor" aria-hidden /></span>
        <span className="eti eti-10">{n('SALUDO DE ANA')}</span>
        <span className="linea" aria-hidden><span style={{ width: `${((t ?? 0) / 8) * 100}%` }} /></span>
        <span className="eti eti-10 eti-3">0:08</span>
      </button>
      <span className="eti eti-10 eti-3" style={{ lineHeight: '14px' }}>CADA CUAL PROPONE UNA VEZ. SI NO ENCAJA, OTRO PLAN.</span>
    </Movil>
  )
}

/** Quien propuso: «Esta vez no puede», nunca «rechazado». El plan de Ana sigue en pie. */
export function EstaVezNo() {
  const navegar = useNavigate()
  const n = useNombre()
  const propuesta = usePiloto((s) => s.propuesta)
  return (
    <Movil
      cabecera={<Cerrar titulo={n('RESPUESTA DE ANA')} a="/piloto/1/cerca" />}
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
      <Texto>{n('El plan de Ana sigue en pie: el viernes a las 8:00, en la Dehesa.')}</Texto>
      <TarjetaPlan plan={fuerza} onAbrir={() => navegar('/piloto/1/plan-pareja')} />
      <span className="eti eti-10 eti-3" style={{ lineHeight: '14px' }}>CADA CUAL PROPONE UNA VEZ. SI NO ENCAJA, OTRO PLAN.</span>
    </Movil>
  )
}

/**
 * Proponer un plan: en pareja, «Solo con identidad comprobada» va encendido por defecto (R1 de conexión).
 * En grupo, quien organiza comprueba su identidad, una vez y para todos sus planes (C2 y R16 de conexión).
 */
export function ProponerPlan() {
  const navegar = useNavigate()
  const [formato, setFormato] = useState('En pareja')
  const [soloComprobada, setSoloComprobada] = useState(true)
  const [cuando, setCuando] = useState<Cuando>({ dias: ['2026-11-27'], rango: [8, 9] })
  const pareja = formato === 'En pareja'
  const comprobada = usePiloto((s) => s.identidadComprobada)
  return (
    <Movil cabecera={<Cerrar titulo="PROPONER UN PLAN" a="/piloto/1/cerca" />} pie={<Tecla variante="principal" onClick={() => {
          const { identidadComprobada, set } = usePiloto.getState()
          const ruta = trasProponerPlan({ formato: pareja ? 'pareja' : 'grupo', identidadComprobada })
          if (ruta !== '/piloto/1/cerca') set({ trasComprobar: '/piloto/1/cerca' })
          navegar(ruta)
        }}>Proponer</Tecla>}>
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
      {/* Al pulsar «EN GRUPO»: quien convoca a desconocidos comprueba su identidad (sección 6 de app core, C2 de conexión). */}
      {!pareja && !comprobada && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 12, borderTop: '1px solid var(--color-linea)' }}>
          <Texto tenue>Quien organiza un grupo comprueba su identidad antes de publicarlo. Una vez, y para todos tus planes.</Texto>
        </div>
      )}
    </Movil>
  )
}
