import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Check, EyeOff, IdCard, Lock, MapPin, Sun, User, X } from 'lucide-react'
import { FilaEjercicio, FiguraLuces, Led, Onda, Pantalla, POSES, suena, Tecla, useMovimientoReducido } from '@/ds'
import { PROVEEDOR_IDENTIDAD, DIAS_BORRADO } from '@/lib/identidad'
import { MARCA } from '@/lib/marca'
import { useNombre, usePiloto } from './estado'
import { EJERCICIOS_PAREJA, ENTRENO_PAREJA } from './datos'
import { calendario } from './calendario'
import { AnilloEncendido, Cabecera, Etiqueta, Lugar, Movil, Texto, Titulo } from './ui'

/**
 * Comprobar la identidad, solo si el plan la pide (specs/conexion/spec.md v0.12, R16, R27, R31, R32, R34).
 * Todo simulado: nunca se abre la cámara ni se pide el DNI. El resultado se elige en el panel de demo.
 */

/** Plazo: 12 h antes de la quedada del viernes a las 8:00 (R27 de conexión). */
const PLAZO = 'HASTA EL JUE · 20:00'

function Plazo() {
  return (
    <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 8, letterSpacing: '0.06em' }}>
      <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-tiempo)' }} />
      {PLAZO}
    </span>
  )
}

function Lineas({ filas }: { filas: [ReactNode, string][] }) {
  return (
    <div className="lineas">
      {filas.map(([icono, texto]) => (
        <div key={texto}>
          {icono}
          <span>{texto}</span>
        </div>
      ))}
    </div>
  )
}

const ICONO = { size: 20, strokeWidth: 1.5, 'aria-hidden': true } as const

/** 08 · Por qué se comprueba (tu sitio está guardado): el último paso, comprobar que eres tú, porque el plan lo pide. */
export function Sitio() {
  const navegar = useNavigate()
  const n = useNombre()
  return (
    <Movil
      cabecera={<Cabecera atras={true} tiempo titulo="VIE · 8:00" derecha={<button type="button" className="tecla-texto-cabecera eti eti-11" onClick={() => navegar('/piloto/2/proximo')}>LUEGO</button>} />}
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/1/en-persona')}>Prefiero hacerlo en persona</Tecla>
          <Tecla variante="principal" onClick={() => navegar('/piloto/1/consentimiento')}>Comprobar · 1 min</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">TU SITIO ESTÁ GUARDADO</Etiqueta>
      <Titulo>Una vez, y para todos tus planes</Titulo>
      <Texto>{n('Ana ha pedido quedar con personas con identidad comprobada. Es lo que querría cualquiera antes de quedar a solas con alguien.')}</Texto>
      <Lineas
        filas={[
          [<IdCard key="i" {...ICONO} />, 'Lo haces una sola vez.'],
          [<EyeOff key="e" {...ICONO} />, n(`Ni Ana ni ${MARCA} ven tu DNI ni tu cara: solo el sello.`)],
          [<Lock key="c" {...ICONO} />, `Lo comprueba ${PROVEEDOR_IDENTIDAD}, en la UE, y se borra en ${DIAS_BORRADO} días.`],
          [<Sun key="s" {...ICONO} />, 'Comprobar no lo garantiza todo. Por eso la primera vez es de día y en un sitio con gente.'],
        ]}
      />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Plazo />
        <button type="button" className="enlace" style={{ fontSize: 15 }} onClick={() => navegar('/piloto/1/por-que')}>¿Por qué?</button>
      </div>
    </Movil>
  )
}

/* ── Por qué: 4 pasos, una pantalla OLED con un dibujo por paso (R22 de Instrumento) ── */

function DosFiguras({ sinPlan }: { sinPlan: boolean }) {
  const pose = POSES.sentadilla_frente
  const n = useNombre()
  return (
    <>
      <div style={{ display: 'flex', gap: 10 }} role="img" aria-label={n('Ana y tú, de pie. Ana tiene la identidad comprobada.')}>
        <FiguraLuces pose={pose} fotograma={0} ancho={104} alto={150} suelo={false} sinClave />
        <FiguraLuces pose={pose} fotograma={0} ancho={104} alto={150} suelo={false} sinClave tenue />
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <div className="por-que-columna">
          <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-pantalla-texto)' }}><Led color="gente" tam={7} />{n('ANA')}</span>
          <span className="sello-pantalla encendido"><Check size={10} strokeWidth={2.5} aria-hidden />HECHO</span>
        </div>
        <div className="por-que-columna">
          <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-pantalla-texto-3)' }}><span aria-hidden className="led-apagado-pantalla" />TÚ</span>
          <span className="sello-pantalla">{sinPlan ? 'CUANDO QUIERAS' : 'TE TOCA'}</span>
        </div>
      </div>
    </>
  )
}

/** Quien organiza: solo tu figura, con «TE TOCA» (C2 de conexión). Nadie más sale en el dibujo. */
function TuFigura() {
  const pose = POSES.sentadilla_frente
  return (
    <>
      <div role="img" aria-label="Tú, de pie. Te toca comprobar tu identidad.">
        <FiguraLuces pose={pose} fotograma={0} ancho={104} alto={150} suelo={false} sinClave tenue />
      </div>
      <div className="por-que-columna">
        <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-pantalla-texto-3)' }}><span aria-hidden className="led-apagado-pantalla" />TÚ · ORGANIZAS</span>
        <span className="sello-pantalla">TE TOCA</span>
      </div>
    </>
  )
}

/** Anillo de 60 luces (una por segundo, R6 de Instrumento) en azul tiempo, sobre pantalla. */
function AnilloSesenta({ encendidas, children }: { encendidas: number; children?: ReactNode }) {
  const d = 160
  const R = 74
  return (
    <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} aria-hidden>
      {Array.from({ length: 60 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 60
        return <circle key={i} cx={80 + R * Math.cos(a)} cy={80 + R * Math.sin(a)} r={2.2} fill={i < encendidas ? 'var(--color-tiempo-pantalla)' : 'var(--color-luz-apagada-pantalla)'} />
      })}
      {children}
    </svg>
  )
}

const PUNTEADO = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

function Dni() {
  return (
    <g>
      <rect x="42" y="56" width="76" height="48" rx="6" stroke="var(--color-pantalla-texto)" strokeWidth={2.4} strokeDasharray="0.1 6" {...PUNTEADO} />
      <rect x="50" y="66" width="20" height="26" stroke="var(--color-pantalla-texto)" strokeWidth={2.4} strokeDasharray="0.1 5" {...PUNTEADO} />
      <path d="M79 70h30M79 80h24M79 90h28" stroke="var(--color-pantalla-texto-3)" strokeWidth={2.4} strokeDasharray="0.1 5" {...PUNTEADO} />
    </g>
  )
}

function Candado() {
  return (
    <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Un candado">
      <path d="M52 74V50a28 28 0 0 1 56 0v24" stroke="var(--color-pantalla-texto)" strokeWidth={3} strokeDasharray="0.1 7" {...PUNTEADO} />
      <rect x="34" y="74" width="92" height="74" rx="8" stroke="var(--color-pantalla-texto)" strokeWidth={3} strokeDasharray="0.1 7" {...PUNTEADO} />
      <circle cx="80" cy="104" r="7" stroke="var(--color-pantalla-texto)" strokeWidth={3} strokeDasharray="0.1 5.5" {...PUNTEADO} />
      <path d="M80 113v16" stroke="var(--color-pantalla-texto)" strokeWidth={3} strokeDasharray="0.1 5.5" {...PUNTEADO} />
    </svg>
  )
}

function SelloYPapelera() {
  return (
    <svg width="300" height="162" viewBox="13 0 300 162" role="img" aria-label="El sello se queda y la papelera se lleva el DNI">
      <rect x="40" y="60" width="104" height="42" rx="6" stroke="var(--color-pantalla-texto)" strokeWidth={3} strokeDasharray="0.1 6.5" {...PUNTEADO} />
      <path d="M62 81l10 10 18-20" stroke="var(--color-pantalla-texto)" strokeWidth={3} strokeDasharray="0.1 5.5" {...PUNTEADO} />
      <circle cx="122" cy="81" r="4" fill="var(--color-gente)" />
      <path d="M200 50h86M228 50v-8h30v8M208 60l8 82h54l8-82" stroke="var(--color-pantalla-texto-3)" strokeWidth={3} strokeDasharray="0.1 6.5" {...PUNTEADO} />
      <rect x="224" y="78" width="38" height="26" rx="3" stroke="var(--color-pantalla-apagado)" strokeWidth={2.4} strokeDasharray="0.1 5" {...PUNTEADO} />
      <path d="M230 120h26M234 130h18" stroke="var(--color-luz-apagada-pantalla)" strokeWidth={2.4} strokeDasharray="0.1 5" {...PUNTEADO} />
    </svg>
  )
}

function Leyenda({ children, tiempo }: { children: ReactNode; tiempo?: boolean }) {
  return (
    <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-pantalla-texto-2)' }}>
      {tiempo && <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-tiempo-pantalla)' }} />}
      {children}
    </span>
  )
}

type Paso = { dibujo: ReactNode; titulo: string; texto: string }

function pasos(sinPlan: boolean, organiza = false, n: (t: string) => string = (t) => t): Paso[] {
  return [
    organiza
      ? {
          dibujo: <TuFigura />,
          titulo: 'Quien organiza, comprueba',
          texto: 'Vas a quedar con gente que aún no conoces y respondes por el grupo. Se comprueba una vez y vale para todos tus planes. Apuntarse a un grupo no lo pide.',
        }
      : {
          dibujo: <DosFiguras sinPlan={sinPlan} />,
          titulo: n(sinPlan ? 'Ana ha comprobado su identidad' : 'Ana ya ha comprobado su identidad'),
          texto: n(sinPlan
            ? 'Quien crea un plan a solas puede pedirla. Así sabes con quién quedas. Si algún día te la piden, te llevará 1 minuto.'
            : 'Ana ha pedido quedar con personas con identidad comprobada. Así sabes con quién quedas, y Ana también. Ahora te toca a ti.'),
        },
    {
      dibujo: (
        <>
          <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Un DNI dentro de un anillo de un minuto">
            <AnilloSesenta encendidas={45} />
            <Dni />
          </svg>
          <Leyenda tiempo>DNI · VÍDEO SELFIE · 1 MIN</Leyenda>
        </>
      ),
      titulo: '1 minuto, desde el móvil',
      texto: `Una foto de tu DNI y un vídeo selfie de unos segundos. Si lo prefieres, puedes hacerlo en persona, en la recepción de un sitio ${MARCA}.`,
    },
    {
      dibujo: (
        <>
          <Candado />
          <Leyenda>EMPRESA EUROPEA ESPECIALIZADA</Leyenda>
        </>
      ),
      titulo: 'Lo comprueba una empresa experta',
      texto: `Una empresa europea especializada, como en los bancos. Una máquina compara tu cara con la de tu DNI. ${MARCA} no ve ni tu DNI ni tu cara.`,
    },
    {
      dibujo: (
        <>
          <SelloYPapelera />
          <div style={{ display: 'flex', width: 300, justifyContent: 'space-around' }}>
            <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto)' }}>SE QUEDA EL SELLO</span>
            <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)' }}>BORRADO · {DIAS_BORRADO} DÍAS</span>
          </div>
        </>
      ),
      titulo: 'Después, se borra',
      texto: `El proveedor borra tu foto y tu DNI a los ${DIAS_BORRADO} días. ${MARCA} solo guarda «comprobado» y la fecha. Ana solo ve el sello. Puedes pedir que lo borremos cuando quieras.`.replace('Ana', n('Ana')),
    },
  ]
}

/** Anillo de 4 luces: por dónde vas. Hechas en tinta, la actual en naranja. */
function AnilloPasos({ actual }: { actual: number }) {
  const sitios = [[15, 4], [26, 15], [15, 26], [4, 15]]
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden>
        {sitios.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={3} fill={i === actual ? 'var(--color-gente)' : i < actual ? 'var(--color-tinta)' : 'var(--color-pista)'} />
        ))}
      </svg>
      <span className="eti eti-10 eti-3">{actual + 1} DE 4</span>
    </span>
  )
}

/** Por qué: presentación de 4 pasos. Se pasa con el dedo o con SIGUIENTE; cada paso suena con un clic. */
export function PorQue() {
  const navegar = useNavigate()
  const [params] = useSearchParams()
  const sinPlan = params.has('sin-plan')
  // Quien organiza una quedada de grupo comprueba su identidad, una vez (C2 y R16 de conexión).
  const n = useNombre()
  const lista = pasos(sinPlan, params.has('organiza'), n)
  const [i, setI] = useState(0)
  const x0 = useRef<number | null>(null)
  const ir = (n: number) => {
    const k = Math.max(0, Math.min(lista.length - 1, n))
    if (k !== i) suena.clic()
    setI(k)
  }
  const ultimo = i === lista.length - 1
  const onDown = (e: PointerEvent) => (x0.current = e.clientX)
  const onUp = (e: PointerEvent) => {
    if (x0.current === null) return
    const dx = e.clientX - x0.current
    x0.current = null
    if (Math.abs(dx) > 40) ir(i + (dx < 0 ? 1 : -1))
  }
  const paso = lista[i]
  return (
    <Movil
      cabecera={<Cabecera izquierda={<button type="button" className="boton-icono" aria-label="Cerrar" onClick={() => navegar(-1)}><X size={20} strokeWidth={1.5} /></button>} titulo="POR QUÉ" derecha={ultimo ? <span className="hueco" /> : <button type="button" className="tecla-texto-cabecera eti eti-11" onClick={() => ir(lista.length - 1)}>SALTAR</button>} />}
      pie={
        !ultimo ? (
          <Tecla variante="principal" onClick={() => ir(i + 1)}>Siguiente</Tecla>
        ) : sinPlan ? (
          <Tecla variante="principal" icono="check" onClick={() => navegar(-1)}>Entendido</Tecla>
        ) : (
          <>
            <Tecla onClick={() => navegar('/piloto/1/en-persona')}>Prefiero hacerlo en persona</Tecla>
            <Tecla variante="principal" onClick={() => navegar('/piloto/1/consentimiento')}>Comprobar · 1 min</Tecla>
          </>
        )
      }
    >
      <div onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (x0.current = null)} aria-roledescription="presentación" aria-live="polite">
        <Pantalla className="por-que-pantalla">{paso.dibujo}</Pantalla>
      </div>
      <AnilloPasos actual={i} />
      <Titulo>{paso.titulo}</Titulo>
      <Texto>{paso.texto}</Texto>
    </Movil>
  )
}

/** Consentimiento explícito con casilla sin marcar (R31 de conexión). «Prefiero hacerlo en persona», siempre visible. */
export function Consentimiento() {
  const navegar = useNavigate()
  const [acepto, setAcepto] = useState(false)
  return (
    <Movil
      cabecera={<Cabecera atras={true} menu={false} titulo="COMPROBAR QUE ERES TÚ" />}
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/1/en-persona')}>Prefiero hacerlo en persona</Tecla>
          <Tecla variante="principal" disabled={!acepto} onClick={() => navegar('/piloto/1/didit/1')}>Empezar</Tecla>
        </>
      }
    >
      <span className="eti eti-10 eti-3">ANTES DE EMPEZAR</span>
      <Titulo>Necesitamos tu permiso</Titulo>
      <Texto>
        {PROVEEDOR_IDENTIDAD}, una empresa europea especializada, recibe una foto de tu DNI y un vídeo selfie de unos segundos. Una máquina compara tu cara con la de tu DNI y nos dice solo si eres tú.
      </Texto>
      <div className="tabla-datos">
        <div><span className="eti eti-10 eti-3">QUIÉN LO VE</span><span>Solo el proveedor, para comprobarlo</span></div>
        <div><span className="eti eti-10 eti-3">CUÁNTO DURA</span><span>Se borra a los {DIAS_BORRADO} días</span></div>
        <div><span className="eti eti-10 eti-3">QUÉ GUARDA {MARCA.toUpperCase()}</span><span>«Comprobado» y la fecha</span></div>
      </div>
      <label className="casilla">
        <input type="checkbox" checked={acepto} onChange={(e) => { suena.tecla(); setAcepto(e.target.checked) }} />
        <span>
          Acepto que {PROVEEDOR_IDENTIDAD} compare mi cara con la foto de mi DNI (datos biométricos) solo para comprobar mi identidad. Puedo retirar este permiso cuando quiera.{' '}
          <a href="/privacidad" style={{ color: 'var(--color-tinta)', textDecoration: 'underline' }}>Política de privacidad</a>
        </span>
      </label>
      <SellosDidit />
    </Movil>
  )
}

const DURACION_COMPROBANDO = 4

/** Comprobando (simulado): el resultado lo decide el panel de demo. Nada se mueve más de 5 s (R23 de Instrumento). */
export function Comprobando() {
  const navegar = useNavigate()
  const reducido = useMovimientoReducido()
  const [s, setS] = useState(0)
  useEffect(() => {
    if (s < DURACION_COMPROBANDO) {
      const id = setTimeout(() => {
        suena.clic()
        setS((v) => v + 1)
      }, 1000)
      return () => clearTimeout(id)
    }
    const { comprobacion, set } = usePiloto.getState()
    if (comprobacion === 'aprobada') {
      set({ identidadComprobada: true })
      navegar('/piloto/1/comprobada', { replace: true })
    } else navegar(comprobacion === 'dudas' ? '/piloto/1/dudas' : '/piloto/1/en-persona', { replace: true })
  }, [s, navegar])
  const encendidas = reducido ? 45 : Math.round(15 + (s / DURACION_COMPROBANDO) * 45)
  return (
    <Movil cabecera={<Cabecera menu={false} titulo="COMPROBAR QUE ERES TÚ" />}>
      <Pantalla className="por-que-pantalla">
        <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Comprobando">
          <AnilloSesenta encendidas={encendidas} />
          <Dni />
        </svg>
        <Leyenda tiempo>COMPROBANDO · 0:{String(Math.max(0, 45 - s * 11)).padStart(2, '0')}</Leyenda>
      </Pantalla>
      <span className="eti eti-10 eti-3">PASO 4 DE 4 · EN LA DEMO, SIMULADO</span>
      <Titulo>Comprobando…</Titulo>
      <Texto>Suele tardar menos de un minuto. Si sales, te avisamos cuando esté.</Texto>
      <PasosDidit actual={4} />
      <SellosDidit />
    </Movil>
  )
}

/** 12 · Identidad comprobada: sola, sin más contenido. El anillo entero y el acorde; CONTINUAR lleva a «Plan hecho» (R34). */
export function Comprobada() {
  const navegar = useNavigate()
  return (
    <Movil cabecera={<Cabecera menu={false} titulo="" />} pie={<Tecla variante="principal" onClick={() => { const { trasComprobar, set } = usePiloto.getState(); set({ trasComprobar: null }); navegar(trasComprobar ?? '/piloto/1/plan-hecho') }}>Continuar</Tecla>}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center', marginBlock: 'auto' }}>
        <AnilloEncendido etiqueta="Identidad comprobada">
          <span className="eti eti-10 eti-3">IDENTIDAD</span>
          <Check size={44} strokeWidth={1.5} aria-hidden />
        </AnilloEncendido>
        <Titulo>Ya está.</Titulo>
        <Texto>Tu identidad está comprobada. Una vez, y para todos tus planes.</Texto>
      </div>
    </Movil>
  )
}

/**
 * Plan hecho (R34 de conexión): después de «Identidad comprobada» o directo si el plan no la pedía.
 * El anillo se enciende una vez en menos de 5 s (R23 de Instrumento), queda fijo con movimiento reducido (R24)
 * y el acorde suena solo con el sonido encendido (R10). «Tú y Ana», nunca «los dos» ni «juntas».
 */
export function PlanHecho() {
  const navegar = useNavigate()
  const { pocoMargen, propuesta } = usePiloto()
  const cuando = propuesta?.cambia === 'hora' ? propuesta.despues : pocoMargen ? 'hoy, 13:00' : 'viernes, 8:00'
  const [dia, hora] = cuando.split(', ')
  return (
    <Movil
      cabecera={<Cabecera menu={false} titulo="" />}
      pie={
        <>
          <Tecla icono="check" onClick={calendario}>Añadir al calendario</Tecla>
          <Tecla variante="principal" onClick={() => navegar('/piloto/2/proximo')}>Ver la sesión</Tecla>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center' }}>
        <AnilloEncendido etiqueta={`Plan hecho: ${dia} a las ${hora}`} diametro={120}>
          <span className="eti eti-10 eti-3">{dia.slice(0, 3).toUpperCase()}</span>
          <span className="cifra" style={{ fontSize: 36 }}>{hora}</span>
        </AnilloEncendido>
        <Titulo>Tú y Ana · {cuando}</Titulo>
        <Texto>Plan hecho. Ana ya lo sabe.</Texto>
      </div>
      {/* El sitio, en una línea y sin foto: el punto exacto con foto queda para «Ya casi» (conexión v0.12). */}
      <Lugar>JUNTO AL CARTEL · DEHESA · 6 MIN</Lugar>
      <Onda tramos={ENTRENO_PAREJA} modo="plan" inicio={hora} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 12 }}>
        {EJERCICIOS_PAREJA.map((e) => (
          <FilaEjercicio key={e.nombre} nombre={e.nombre} dosis={e.dosis} pose={e.pose} onAbrir={() => e.pose === POSES.sentadilla_lado && navegar('/piloto/1/ejercicio')} />
        ))}
      </div>
    </Movil>
  )
}

/** Dudas o rechazo: «Prueba otra vez o hazlo en persona». Nadie del equipo ve imágenes; Ana no se entera. */
export function Dudas() {
  const navegar = useNavigate()
  return (
    <Movil
      cabecera={<Cabecera atras={true} tiempo titulo="VIE · 8:00" derecha={<button type="button" className="tecla-texto-cabecera eti eti-11" onClick={() => navegar('/piloto/2/proximo')}>LUEGO</button>} />}
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/1/en-persona')}>Prefiero hacerlo en persona</Tecla>
          <Tecla variante="principal" onClick={() => { usePiloto.getState().set({ comprobacion: 'aprobada' }); navegar('/piloto/1/comprobando') }}>Probar otra vez</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">NO HA SALIDO ESTA VEZ</Etiqueta>
      <Titulo>Prueba otra vez o hazlo en persona</Titulo>
      <Texto>Suele ser la luz o un reflejo en el DNI. Nadie del equipo ve tus imágenes y Ana no se entera.</Texto>
      <Lineas
        filas={[
          [<IdCard key="i" {...ICONO} />, 'El DNI sobre una mesa, sin reflejos'],
          [<User key="u" {...ICONO} />, 'Mira de frente, sin gafas de sol ni gorra'],
          [<Sun key="s" {...ICONO} />, 'Con buena luz, mejor junto a una ventana'],
        ]}
      />
      <Plazo />
    </Movil>
  )
}

/**
 * En persona, sin biometría (conexión v0.12): en la recepción de un sitio Movi (un local colaborador o un punto
 * municipal), nunca en un plan. En recepción miran el DNI o MiDNI y pulsan «Comprobado». Nunca lo comprueba Ana.
 */
export function EnPersona() {
  const navegar = useNavigate()
  return (
    <Movil
      cabecera={<Cabecera atras={true} tiempo titulo="VIE · 8:00" menu={false} />}
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/1/consentimiento')}>Mejor desde el móvil</Tecla>
          <Tecla variante="principal" icono={<MapPin size={18} strokeWidth={1.5} />}>Cómo llegar</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">EN PERSONA</Etiqueta>
      <Titulo>En la recepción de un sitio {MARCA}</Titulo>
      <Texto>Un local colaborador o un punto municipal, nunca en un plan. En recepción miran tu DNI o MiDNI y pulsan «Comprobado». Sin fotos. Nunca lo comprueba Ana.</Texto>
      <span className="eti eti-10 eti-3">SITIOS CERCA · SIN CITA</span>
      <div className="modulo" style={{ gap: 10 }}>
        <Etiqueta led="tiempo">LUN A VIE · 8:00–21:00</Etiqueta>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 18, lineHeight: '23px' }}>Polideportivo municipal (ejemplo)</span>
          <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }}>PUNTO MUNICIPAL · RECEPCIÓN · 8 MIN</span>
        </span>
      </div>
      <Plazo />
    </Movil>
  )
}

const PASOS_DIDIT = ['Frente del DNI', 'Reverso del DNI', 'Tu cara · 3 s', 'Comprobando']

/** Los 4 pasos de Didit con su estado: hechos en tinta, el de ahora en naranja, los que faltan apagados. */
function PasosDidit({ actual }: { actual: 1 | 2 | 3 | 4 }) {
  return (
    <div className="lineas">
      {PASOS_DIDIT.map((t, i) => {
        const n = i + 1
        return (
          <div key={t}>
            {n === actual ? <Led color="gente" tam={7} /> : <span aria-hidden style={{ width: 8, height: 8, borderRadius: '50%', background: n < actual ? 'var(--color-tinta)' : 'var(--color-linea)', flexShrink: 0 }} />}
            <span style={{ flex: 1 }}>{t}</span>
            <span className="eti eti-10 eti-3">{n < actual ? 'HECHO' : n === actual ? 'AHORA' : '—'}</span>
          </div>
        )
      })}
    </div>
  )
}

/** Los sellos de Didit en texto, con un candado y sin logos de terceros. */
function SellosDidit() {
  return (
    <p className="sellos-didit">
      <Lock size={16} strokeWidth={1.5} aria-hidden />
      <span>DATOS EN LA UE · CIFRADO AES-256 Y TLS 1.3 · ISO/IEC 27001 · SOC 2 TIPO 2 · PRUEBA DE VIDA CERTIFICADA (IBETA NIVEL 2)</span>
    </p>
  )
}

function DniLineas({ reverso }: { reverso?: boolean }) {
  const linea = { fill: 'none', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label={reverso ? 'Reverso de un DNI genérico, sin datos' : 'Frente de un DNI genérico, sin datos'}>
      <rect x="22" y="40" width="116" height="76" rx="8" stroke="var(--color-pantalla-texto)" strokeDasharray="0.1 6" {...linea} />
      {reverso ? (
        <>
          <rect x="34" y="52" width="22" height="16" rx="3" stroke="var(--color-pantalla-texto)" strokeDasharray="0.1 5" {...linea} />
          <path d="M32 86h96M32 95h96M32 104h96" stroke="var(--color-pantalla-texto-3)" strokeDasharray="0.1 5" {...linea} />
        </>
      ) : (
        <>
          <rect x="32" y="52" width="30" height="40" rx="3" stroke="var(--color-pantalla-texto)" strokeDasharray="0.1 5" {...linea} />
          <path d="M72 58h50M72 70h40M72 82h46M32 104h96" stroke="var(--color-pantalla-texto-3)" strokeDasharray="0.1 5" {...linea} />
        </>
      )}
      <path d="M14 44v-12h12M134 32h12v12M146 112v12h-12M26 124h-12v-12" fill="none" stroke="var(--color-pantalla-texto-3)" strokeWidth={2} />
    </svg>
  )
}

/** Óvalo de la cara y 3 luces, una por segundo (R6 de Instrumento). */
function Cara({ encendidas }: { encendidas: number }) {
  return (
    <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Tu cara, 3 segundos">
      <ellipse cx="80" cy="72" rx="34" ry="44" fill="none" stroke="var(--color-pantalla-texto)" strokeWidth={2.4} strokeDasharray="0.1 6" strokeLinecap="round" />
      {[66, 80, 94].map((x, i) => (
        <circle key={x} cx={x} cy={140} r={4} fill={i < encendidas ? 'var(--color-tiempo-pantalla)' : 'var(--color-luz-apagada-pantalla)'} />
      ))}
    </svg>
  )
}

const DIDIT: Record<1 | 2 | 3, { leyenda: string; titulo: string; texto: string; tecla: string }> = {
  1: { leyenda: 'FRENTE DEL DNI · DENTRO DEL MARCO', titulo: 'Frente del DNI', texto: 'Ponlo sobre una mesa, con buena luz y sin reflejos.', tecla: 'Hacer la foto' },
  2: { leyenda: 'REVERSO DEL DNI · DENTRO DEL MARCO', titulo: 'Reverso del DNI', texto: 'Dale la vuelta. Igual: sobre la mesa y sin reflejos.', tecla: 'Hacer la foto' },
  3: { leyenda: 'TU CARA · 3 S', titulo: 'Tu cara, 3 segundos', texto: 'Nadie la ve; se compara con el DNI y se borra.', tecla: 'Empezar · 3 s' },
}

/**
 * 10–11 · Didit, pasos 1 a 3 (simulados: nunca se abre la cámara). En el paso 3 se encienden 3 luces, una por
 * segundo, y pasa solo a «Comprobando», el último paso.
 */
export function DiditPaso() {
  const navegar = useNavigate()
  const { paso: p } = useParams()
  const paso = (Number(p) === 2 ? 2 : Number(p) === 3 ? 3 : 1) as 1 | 2 | 3
  const d = DIDIT[paso]
  const [segundos, setSegundos] = useState<number | null>(null)
  useEffect(() => {
    if (segundos === null) return
    if (segundos >= 3) {
      navegar('/piloto/1/comprobando', { replace: true })
      return
    }
    const id = setTimeout(() => {
      suena.clic()
      setSegundos((s) => (s === null ? null : s + 1))
    }, 1000)
    return () => clearTimeout(id)
  }, [segundos, navegar])
  const seguir = () => (paso === 3 ? setSegundos(0) : navegar(`/piloto/1/didit/${paso + 1}`))
  return (
    <Movil cabecera={<Cabecera menu={false} titulo="COMPROBAR QUE ERES TÚ" />} pie={<Tecla variante="principal" disabled={segundos !== null} onClick={seguir}>{d.tecla}</Tecla>}>
      <Pantalla className="por-que-pantalla didit-pantalla">
        {paso === 3 ? <Cara encendidas={segundos ?? 0} /> : <DniLineas reverso={paso === 2} />}
        <Leyenda tiempo>{d.leyenda}</Leyenda>
      </Pantalla>
      <span className="eti eti-10 eti-3">PASO {paso} DE 4 · EN LA DEMO, SIMULADO</span>
      <Titulo>{d.titulo}</Titulo>
      <Texto>{d.texto}</Texto>
      <PasosDidit actual={paso} />
      <SellosDidit />
    </Movil>
  )
}
