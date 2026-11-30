import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Check, EyeOff, IdCard, Sun, User, X } from 'lucide-react'
import { FiguraLuces, Led, Pantalla, POSES, suena, Tecla, useMovimientoReducido } from '@/ds'
import { PROVEEDOR_IDENTIDAD, DIAS_BORRADO } from '@/lib/identidad'
import { MARCA } from '@/lib/marca'
import { usePiloto } from './estado'
import { PLANES } from './datos'
import { calendario } from './calendario'
import { AnilloEncendido, Cabecera, Etiqueta, Movil, PuntoExacto, Texto, Titulo } from './ui'

/**
 * Comprobar la identidad, solo en pareja (specs/conexion/spec.md v0.11, R16, R27, R31, R32).
 * Todo simulado: nunca se abre la cámara ni se pide el DNI. El resultado se elige en el panel de demo.
 */

const caminata = PLANES.find((p) => p.id === 'caminata')!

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

/** Tu sitio está guardado: el último paso, comprobar que eres tú (paso 1 de «Comprobar la identidad»). */
export function Sitio() {
  const navegar = useNavigate()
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
      <Titulo>Tienes tu sitio el viernes a las 8:00 con Ana.</Titulo>
      <Texto>Último paso: comprobar que eres tú. Ana ya lo ha hecho.</Texto>
      <Lineas
        filas={[
          [<IdCard key="i" {...ICONO} />, '1 minuto con tu DNI y un vídeo selfie'],
          [<EyeOff key="e" {...ICONO} />, `Ni ${MARCA} ni Ana ven tu DNI ni tu cara`],
          [<Check key="c" {...ICONO} />, 'Ana solo ve: Identidad comprobada'],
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
  return (
    <>
      <div style={{ display: 'flex', gap: 10 }} role="img" aria-label="Ana y tú, de pie. Ana tiene la identidad comprobada.">
        <FiguraLuces pose={pose} fotograma={0} ancho={104} alto={150} suelo={false} sinClave />
        <FiguraLuces pose={pose} fotograma={0} ancho={104} alto={150} suelo={false} sinClave tenue />
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <div className="por-que-columna">
          <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-pantalla-texto)' }}><Led color="gente" tam={7} />ANA</span>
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

/** Anillo de 60 luces (una por segundo, R6 de Instrumento) en azul tiempo, sobre pantalla. */
function AnilloSesenta({ encendidas, children }: { encendidas: number; children?: ReactNode }) {
  const d = 160
  const R = 74
  return (
    <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} aria-hidden>
      {Array.from({ length: 60 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 60
        return <circle key={i} cx={80 + R * Math.cos(a)} cy={80 + R * Math.sin(a)} r={2.2} fill={i < encendidas ? 'var(--color-tiempo)' : 'var(--color-luz-apagada-pantalla)'} />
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
      {tiempo && <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-tiempo)' }} />}
      {children}
    </span>
  )
}

type Paso = { dibujo: ReactNode; titulo: string; texto: string }

function pasos(sinPlan: boolean): Paso[] {
  return [
    {
      dibujo: <DosFiguras sinPlan={sinPlan} />,
      titulo: sinPlan ? 'Ana ha comprobado su identidad' : 'Ana ya ha comprobado su identidad',
      texto: sinPlan
        ? 'En los planes a solas, todo el mundo comprueba quién es. Así sabes con quién quedas. Si algún día quedas a solas, te llevará 1 minuto.'
        : 'Cuando quedáis a solas, todo el mundo comprueba quién es. Así sabes con quién quedas, y Ana también. Ahora te toca a ti.',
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
      texto: 'Una foto de tu DNI y un vídeo selfie de unos segundos. Si lo prefieres, puedes hacerlo en persona con quien organiza.',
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
      texto: `El proveedor borra tu foto y tu DNI a los ${DIAS_BORRADO} días. ${MARCA} solo guarda «comprobado» y la fecha. Ana solo ve el sello. Puedes pedir que lo borremos cuando quieras.`,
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
  const lista = pasos(sinPlan)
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
          <Tecla variante="principal" disabled={!acepto} onClick={() => navegar('/piloto/1/comprobando')}>Empezar</Tecla>
        </>
      }
    >
      <span className="eti eti-10 eti-3">ANTES DE EMPEZAR</span>
      <Titulo>Necesitamos tu permiso</Titulo>
      <Texto>
        <span className="proveedor">{PROVEEDOR_IDENTIDAD}</span>, una empresa europea especializada, recibe una foto de tu DNI y un vídeo selfie de unos segundos. Una máquina compara tu cara con la de tu DNI y nos dice solo si eres tú.
      </Texto>
      <div className="tabla-datos">
        <div><span className="eti eti-10 eti-3">QUIÉN LO VE</span><span>Solo el proveedor, para comprobarlo</span></div>
        <div><span className="eti eti-10 eti-3">CUÁNTO DURA</span><span>Se borra a los {DIAS_BORRADO} días</span></div>
        <div><span className="eti eti-10 eti-3">QUÉ GUARDA {MARCA.toUpperCase()}</span><span>«Comprobado» y la fecha</span></div>
      </div>
      <label className="casilla">
        <input type="checkbox" checked={acepto} onChange={(e) => { suena.tecla(); setAcepto(e.target.checked) }} />
        <span>
          Acepto que <span className="proveedor">{PROVEEDOR_IDENTIDAD}</span> compare mi cara con la foto de mi DNI (datos biométricos) solo para comprobar mi identidad. Puedo retirar este permiso cuando quiera.{' '}
          <a href="/privacidad" style={{ color: 'var(--color-tinta)', textDecoration: 'underline' }}>Política de privacidad</a>
        </span>
      </label>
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
  const filas: [string, string, 'tinta' | 'gente'][] = [
    ['Foto del DNI', 'HECHO', 'tinta'],
    ['Vídeo selfie', 'HECHO', 'tinta'],
    ['Comparar tu cara con tu DNI', 'AHORA', 'gente'],
  ]
  return (
    <Movil cabecera={<Cabecera menu={false} titulo="COMPROBAR QUE ERES TÚ" />}>
      <Pantalla className="por-que-pantalla">
        <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Comprobando">
          <AnilloSesenta encendidas={encendidas} />
          <Dni />
        </svg>
        <Leyenda tiempo>COMPROBANDO · 0:{String(Math.max(0, 45 - s * 11)).padStart(2, '0')}</Leyenda>
      </Pantalla>
      <span className="eti eti-10 eti-3">EN LA DEMO, SIMULADO</span>
      <Titulo>Comprobando…</Titulo>
      <Texto>Suele tardar menos de un minuto. Si sales, te avisamos cuando esté.</Texto>
      <div className="lineas">
        {filas.map(([t, e, c]) => (
          <div key={t}>
            {c === 'gente' ? <Led color="gente" tam={7} /> : <span aria-hidden style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-tinta)', flexShrink: 0 }} />}
            <span style={{ flex: 1 }}>{t}</span>
            <span className="eti eti-10 eti-3">{e}</span>
          </div>
        ))}
      </div>
    </Movil>
  )
}

/** Identidad comprobada: el anillo entero y el acorde. «Ya está. Nos vemos el viernes.» */
export function Comprobada() {
  const pocoMargen = usePiloto((s) => s.pocoMargen)
  return (
    <Movil cabecera={<Cabecera atras="/piloto/1/cerca" menu={false} titulo="VOLVER A CERCA" />} pie={<Tecla variante="principal" icono="check" onClick={calendario}>Añadir al calendario</Tecla>}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center', paddingTop: 12 }}>
        <AnilloEncendido etiqueta={pocoMargen ? 'Hoy a las 13:00' : 'Viernes a las 8:00'}>
          <span className="eti eti-10 eti-3">{pocoMargen ? 'HOY' : 'VIE'}</span>
          <span className="cifra" style={{ fontSize: 50 }}>{pocoMargen ? '13:00' : '8:00'}</span>
        </AnilloEncendido>
        <Titulo>Ya está.</Titulo>
        <Texto>{pocoMargen ? 'Tienes tu sitio. Nos vemos hoy a las 13:00.' : 'Nos vemos el viernes. Ana te espera a las 8:00, junto al cartel de las máquinas.'}</Texto>
      </div>
      {!pocoMargen && <PuntoExacto sitio="Junto al cartel de las máquinas" detalle="DEHESA · 6 MIN ANDANDO" />}
      <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, background: 'transparent' }}>
        <span className="sello-identidad" style={{ cursor: 'default', background: 'var(--color-aluminio-claro)' }}><Check size={12} strokeWidth={2} aria-hidden />IDENTIDAD COMPROBADA</span>
        <span style={{ fontSize: 15, color: 'var(--color-tinta-2)' }}>Ana solo ve esto.</span>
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
 * En persona: en un plan con alguien que organiza (grupo, clase o sesión municipal) antes de la quedada.
 * Quien organiza mira el DNI o MiDNI y pulsa «Comprobado». Nunca lo comprueba la otra persona de la pareja.
 */
export function EnPersona() {
  const navegar = useNavigate()
  const sinPlanes = usePiloto((s) => s.sinPlanes)
  return (
    <Movil
      cabecera={<Cabecera atras={true} tiempo titulo="VIE · 8:00" menu={false} />}
      pie={
        sinPlanes ? (
          <>
            <Tecla onClick={() => navegar('/piloto/2/otro-dia')}>Mover la quedada</Tecla>
            <Tecla variante="principal" onClick={() => navegar('/piloto/1/consentimiento')}>Comprobar · 1 min</Tecla>
          </>
        ) : (
          <>
            <Tecla onClick={() => navegar('/piloto/1/consentimiento')}>Mejor desde el móvil</Tecla>
            <Tecla variante="principal" onClick={() => navegar('/piloto/1/cerca')}>Ver planes antes del vie</Tecla>
          </>
        )
      }
    >
      <Etiqueta led="gente">EN PERSONA</Etiqueta>
      <Titulo>En un plan con alguien que organiza</Titulo>
      <Texto>Antes del viernes, en un plan de grupo, una clase o una sesión municipal. Quien organiza mira tu DNI o MiDNI y pulsa «Comprobado». Sin fotos. Nunca lo comprueba Ana.</Texto>
      {sinPlanes ? (
        <div className="sin-planes">
          <span aria-hidden style={{ width: 7, height: 7, marginTop: 8, flexShrink: 0, background: 'var(--color-tiempo)' }} />
          <span>No hay planes con alguien que organice antes del viernes. Puedes hacerlo desde el móvil en 1 minuto o mover la quedada.</span>
        </div>
      ) : (
        <>
          <span className="eti eti-10 eti-3">CABEN ANTES DEL VIE · 8:00</span>
          <div className="modulo" style={{ gap: 10 }}>
            <Etiqueta led="tiempo">{caminata.cuando}</Etiqueta>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 18, lineHeight: '23px' }}>{caminata.titulo}</span>
              <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }}>LUCÍA ORGANIZA · DEHESA DE NAVALCARBÓN</span>
            </span>
            <Tecla led="gente" onClick={() => { usePiloto.getState().set({ modo: 'grupo' }); navegar('/piloto/1/plan-grupo') }}>Me apunto y lo enseño allí</Tecla>
          </div>
        </>
      )}
    </Movil>
  )
}
