import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Ban, ChevronLeft, Map, MapPin, Phone, Play } from 'lucide-react'
import { AnilloCompartido, Campo, Led, Pantalla, SelloComprobada, SenalEncuentro, suena, TarjetaPlan, Tecla, TeclaSeleccion, vibrar } from '@/ds'
import { GrabacionCorta, ProponerOtraCosa, TeProponen } from './Propuestas'
import { usePiloto } from './estado'
import { useSeguridad } from './seguridadPasos'
import { MARCA } from '@/lib/marca'
import { useDatos } from '@/lib/datos'
import { PATRON_SENAL, PLANES, VIBRACION_SENAL } from './datos'
import { Cabecera, Etiqueta, Lugar, MenuPuntos, Movil, PuntoExacto, Texto, Titulo } from './ui'

const fuerza = PLANES.find((p) => p.id === 'fuerza')!
const caminata = PLANES.find((p) => p.id === 'caminata')!

/** 15 · Identidad comprobada. Sin aviso dibujado (R26 de Instrumento): el contexto va en el panel de demo. */
export function Comprobada() {
  const navegar = useNavigate()
  return (
    <Movil pie={<Tecla variante="principal" onClick={() => navegar('/piloto/2/proximo')}>Ver mi plan</Tecla>}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center', paddingTop: 36 }}>
        <span className="inicial" style={{ width: 64, height: 64, fontSize: 18, borderRadius: 'var(--radio-modulo)' }}>TÚ</span>
        <SelloComprobada grande />
        <Titulo>Ya está.</Titulo>
        <Texto>Vale para todos tus planes. Ana solo ve el sello; tu DNI y tu vídeo se borran a los 7 días.</Texto>
      </div>
      <TarjetaPlan plan={fuerza} onAbrir={() => navegar('/piloto/2/proximo')} />
    </Movil>
  )
}

/**
 * 16 · Apuntarse con poco margen: solo si el plan pide identidad comprobada (R27 de conexión). Si no la pide,
 * «Me apunto» directo.
 */
export function PocoMargen() {
  const navegar = useNavigate()
  const pide = usePiloto((s) => s.pideIdentidad)
  return (
    <Movil
      cabecera={<Cabecera atras={true} tiempo titulo="HOY · 13:00" menu={false} />}
      pie={
        pide ? (
          <>
            <Tecla onClick={() => navegar('/piloto/1/cerca')}>Ver planes en grupo</Tecla>
            <Tecla variante="principal" style={{ letterSpacing: '0.06em', whiteSpace: 'nowrap' }} onClick={() => { usePiloto.getState().set({ pocoMargen: true }); navegar('/piloto/1/consentimiento') }}>Comprobar y apuntarme · 1 min</Tecla>
          </>
        ) : (
          <Tecla variante="principal" onClick={() => { usePiloto.getState().set({ pocoMargen: true, modo: 'pareja' }); navegar('/piloto/1/cuenta') }}>Me apunto</Tecla>
        )
      }
    >
      <Titulo>Caminata con Ana</Titulo>
      <span className="eti eti-10 eti-3">EN PAREJA · DEHESA · 8 MIN</span>
      {pide ? (
        <div className="modulo">
          <Etiqueta led="tiempo">ANA PIDE IDENTIDAD COMPROBADA</Etiqueta>
          <span style={{ fontSize: 17, lineHeight: 1.4 }}>Para quedar hoy a solas, comprueba que eres tú ahora. Es 1 minuto.</span>
          <Texto tenue>Tu sitio se guarda cuando termines. Ni {MARCA} ni Ana ven tu DNI ni tu cara.</Texto>
        </div>
      ) : (
        <Texto>Ana no pide identidad comprobada en este plan. Te apuntas directamente.</Texto>
      )}
    </Movil>
  )
}

/** 03 · Tu próximo plan. */
export function Proximo() {
  const navegar = useNavigate()
  // 1.1 de app core: si bloqueaste a Ana, la quedada se canceló y Ana ya no sale en Mi gente. Nunca vacío (11.4).
  const quedadas = useDatos((s) => s.quedadas)
  if (quedadas.some((q) => q.con === 'ana' && q.estado === 'cancelada')) {
    return (
      <Movil cabecera={<div className="movil-cabecera" style={{ paddingLeft: 20 }}><span className="eti eti-11 eti-3">MI GENTE</span></div>} nav="MI GENTE" pie={<Tecla variante="principal" onClick={() => navegar('/piloto/1/proponer-plan')}>Proponer un plan</Tecla>}>
        <Titulo>Tu próximo plan</Titulo>
        <span className="eti">ESTA SEMANA PUEDES EMPEZAR TÚ</span>
        <Texto>Propón un plan en un punto {MARCA} o únete a la sesión gratis del Ayuntamiento.</Texto>
      </Movil>
    )
  }
  return (
    <Movil cabecera={<div className="movil-cabecera" style={{ paddingLeft: 20 }}><span className="eti eti-11 eti-3">MI GENTE</span></div>} nav="MI GENTE" pie={<Tecla variante="principal" onClick={() => navegar('/piloto/2/chat')}>Abrir el chat</Tecla>}>
      <Titulo>Tu próximo plan</Titulo>
      <Pantalla>
        <span className="eti" style={{ color: 'var(--color-pantalla-texto-3)' }}>FALTAN</span>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <span className="cifra" style={{ fontSize: 50 }}>14 h</span>
          <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
            <span className="eti" style={{ color: 'var(--color-pantalla-texto)', display: 'flex', alignItems: 'center', gap: 6 }}><span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-tiempo-pantalla)' }} />VIE · 8:00</span>
            <span className="eti" style={{ color: 'var(--color-gente)' }}>CON ANA</span>
          </span>
        </div>
      </Pantalla>
      <TarjetaPlan plan={fuerza} onAbrir={() => navegar('/piloto/1/plan-pareja')} />
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 16 }}>Ana</span>
        <SelloComprobada onAbrir={() => navegar('/piloto/1/por-que?sin-plan')} />
        <span className="eti eti-10 eti-3">· CHAT ABIERTO</span>
      </span>
    </Movil>
  )
}

/** 18 · Pospuesta (R27 de conexión). */
export function Pospuesta() {
  const navegar = useNavigate()
  return (
    <Movil cabecera={<Cabecera atras={true} titulo="VIE · 8:00 · CON ANA" />} pie={<Tecla variante="principal" icono="check" onClick={() => navegar('/piloto/2/chat')}>Aceptar el sábado</Tecla>}>
      <Etiqueta led="tiempo">POSPUESTA</Etiqueta>
      <Titulo>Os proponemos otro día</Titulo>
      <Texto>Este plan pide identidad comprobada y el viernes no llegamos a tiempo.</Texto>
      <div className="modulo">
        <span className="eti eti-10 eti-3">OTRA HORA · PROPUESTA POR {MARCA.toUpperCase()}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-tiempo)' }} />Sábado · 9:00</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-lugar)' }} />El mismo sitio · Dehesa</span>
        <Tecla onClick={() => navegar('/piloto/2/otro-dia')}>Otra hora</Tecla>
      </div>
      <span className="eti eti-10 eti-3">O EN GRUPO, A ESA HORA</span>
      <TarjetaPlan plan={{ ...caminata, cuando: 'VIE · 8:30' }} onAbrir={() => navegar('/piloto/1/plan-grupo')} />
    </Movil>
  )
}

type Mensaje = { de: 'ana' | 'tu'; texto?: string; audio?: boolean; hora: string; noSale?: boolean }
const INICIO: Mensaje[] = [
  { de: 'ana', texto: '¡Hola! El viernes a las 8 junto al cartel de las máquinas, ¿te va bien?', hora: '18:42' },
  { de: 'tu', texto: 'Perfecto, allí estaré.', hora: '18:44' },
  { de: 'ana', audio: true, hora: '18:46' },
]
const DATO_PRIVADO = /(\d[\s.-]?){9}|@\S+\./

function Audio() {
  const [t, setT] = useState<number | null>(null)
  useEffect(() => {
    if (t === null || t >= 12) return
    const id = setTimeout(() => setT((v) => (v === null ? null : v + 1)), 1000)
    return () => clearTimeout(id)
  }, [t])
  const barras = [6, 10, 5, 14, 8, 6, 11, 9, 13, 7, 12, 6, 9, 14, 7, 10, 5, 8, 11, 6, 9, 7, 5, 6]
  return (
    <div className="burbuja" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8 }}>
      <Tecla aria-label="Escuchar el audio de Ana" style={{ width: 44, height: 44, padding: 0, justifyContent: 'center' }} onClick={() => setT(0)}>
        <Play size={14} strokeWidth={1.5} fill="currentColor" />
      </Tecla>
      <span aria-hidden style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
        {barras.map((h, i) => (
          <span key={i} style={{ width: 2, height: h, background: t !== null && i / barras.length < t / 12 ? 'var(--color-gente)' : 'var(--color-tinta-2)' }} />
        ))}
      </span>
      <span className="eti">0:{String(t === null ? 12 : 12 - Math.min(12, t)).padStart(2, '0')}</span>
    </div>
  )
}

/** 06 · Chat de quedada (con el aviso de teléfono, 07). */
export function Chat() {
  const navegar = useNavigate()
  const propuestaUsada = usePiloto((s) => s.propuestaUsada)
  const [mensajes, setMensajes] = useState<Mensaje[]>(INICIO)
  const [texto, setTexto] = useState('')
  const fin = useRef<HTMLDivElement>(null)
  useEffect(() => { fin.current?.scrollIntoView({ block: 'end' }) }, [mensajes])
  const mandar = (t: string) => {
    if (!t.trim()) return
    suena.tecla()
    setMensajes((m) => [...m, { de: 'tu', texto: t.trim(), hora: '18:50', noSale: DATO_PRIVADO.test(t) }])
    setTexto('')
  }
  const bloqueado = mensajes.find((m) => m.noSale)
  const [tarde, setTarde] = useState(false)
  return (
    <Movil
      cabecera={
        <>
          <header className="movil-cabecera chat-cabecera">
            <button type="button" className="boton-icono" aria-label="Atrás" onClick={() => { suena.tecla(); navegar('/piloto/2/proximo') }}>
              <ChevronLeft size={20} strokeWidth={1.5} />
            </button>
            <span className="inicial" style={{ width: 28, height: 28, fontSize: 11 }}>A</span>
            <span className="chat-quien">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="chat-nombre">Ana</span>
                <SelloComprobada onAbrir={() => navegar('/piloto/1/por-que?sin-plan')} />
              </span>
              <span className="eti eti-10 eti-3" style={{ letterSpacing: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>VIE 27 · 8:00 · DEHESA</span>
            </span>
            <Tecla className="tecla-llamar" icono={null} onClick={() => navegar('/piloto/2/llamada')}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Phone size={16} strokeWidth={1.5} aria-hidden />Llamar</span>
            </Tecla>
            <MenuPuntos />
          </header>
          {/* La quedada, como franja fija. */}
          <button type="button" className="chat-franja" onClick={() => navegar('/piloto/1/plan-pareja')}>
            <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-tiempo)' }} />VIE 27 · 8:00
            <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-lugar)' }} /><span style={{ flex: 1, textAlign: 'left' }}>JUNTO AL CARTEL</span>
            <span style={{ textDecoration: 'underline' }}>VER PLAN ›</span>
          </button>
        </>
      }
      pie={
        <>
          {tarde ? (
            <div className="respuestas" role="group" aria-label="Llego tarde">
              {[5, 10, 15].map((m) => (
                <Tecla key={m} onClick={() => { mandar(`Llego tarde · ${m} min`); setTarde(false) }}>{m} min</Tecla>
              ))}
              <Tecla onClick={() => setTarde(false)}>Cancelar</Tecla>
            </div>
          ) : (
            <div className="respuestas">
              <Tecla onClick={() => setTarde(true)}>Llego tarde</Tecla>
              {['Estoy aquí', '¡Nos vemos!'].map((r) => (
                <Tecla key={r} onClick={() => mandar(r)}>{r}</Tecla>
              ))}
              {/* Una ronda por persona: tras usarla, la tecla desaparece (C13 de conexión). */}
              {!propuestaUsada && <Tecla onClick={() => navegar('/piloto/2/otro-dia')}>Otra cosa</Tecla>}
            </div>
          )}
          <form className="chat-entrada" onSubmit={(e: FormEvent) => { e.preventDefault(); mandar(texto) }}>
            <input aria-label="Escribe a Ana" placeholder="Escribe a Ana" value={texto} onChange={(e) => setTexto(e.target.value)} />
            <Tecla aria-label="Grabar un audio" style={{ width: 44, height: 44, padding: 0, justifyContent: 'center' }}><Led color="gente" /></Tecla>
          </form>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingBottom: 12, paddingTop: 8 }} aria-live="polite">
        {mensajes.map((m, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: m.de === 'tu' ? 'flex-end' : 'flex-start' }}>
            {m.audio ? <Audio /> : <div className={`burbuja ${m.de === 'tu' ? 'mia' : ''} ${m.noSale ? 'no-sale' : ''}`}>{m.texto}</div>}
            <span className="meta-burbuja">{m.de === 'ana' ? `ANA${m.audio ? ' · AUDIO' : ''} · ${m.hora}` : m.noSale ? 'TÚ · NO ENVIADO' : `TÚ · ${m.hora}`}</span>
          </div>
        ))}
        {bloqueado && (
          <div className="modulo">
            <Etiqueta led="gente">ESTE MENSAJE NO SALE</Etiqueta>
            <Texto>Antes de conoceros, los mensajes con teléfono o correo no salen. Después de la primera quedada, si Ana y tú dijisteis «repetiría», podréis compartirlo.</Texto>
            <Tecla onClick={() => setMensajes((ms) => ms.filter((m) => !m.noSale))}>Borrar el número</Tecla>
          </div>
        )}
        <div ref={fin} />
      </div>
    </Movil>
  )
}

/** 20 · Proponer otra cosa desde el chat (antes, «¿Otro día?»; R33 de conexión). */
export function OtroDia() {
  return <ProponerOtraCosa enChat />
}

/** 21 · La propuesta que recibes, desde el chat. */
export function OtroDiaRecibes() {
  return <TeProponen enChat />
}

/** 10 · Llamada de voz: en directo, no se graba (R5 de conexión). */
export function Llamada() {
  const navegar = useNavigate()
  const [s, setS] = useState(84)
  const [silencio, setSilencio] = useState(false)
  useEffect(() => {
    const id = setInterval(() => setS((v) => v + 1), 1000)
    return () => clearInterval(id)
  }, [])
  const ondas = Array.from({ length: 60 }, (_, i) => 6 + Math.abs(Math.sin(i * 0.5 + s)) * 26 * (0.4 + 0.6 * Math.abs(Math.sin(i * 0.13))))
  return (
    <Movil
      cabecera={<Cabecera titulo="LLAMADA DE VOZ · ANA" />}
      pie={
        <div className="teclas-fila">
          <Tecla enclavada={silencio} led={silencio ? 'gente' : undefined} onClick={() => setSilencio(!silencio)}>Silenciar</Tecla>
          <Tecla variante="principal" icono={<span />} onClick={() => navegar('/piloto/2/chat')}>Colgar</Tecla>
        </div>
      }
    >
      <Pantalla etiqueta="EN DIRECTO · NO SE GRABA" contador={`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`} className="llamada">
        <div style={{ minHeight: 360, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
          <svg width="300" height="60" viewBox="0 0 300 60" aria-hidden>
            <line x1="0" x2="300" y1="30" y2="30" stroke="var(--color-pantalla-texto)" />
            {ondas.map((h, i) => <rect key={i} x={i * 5} y={30 - h / 2} width={4} height={h} fill="var(--color-gente)" />)}
          </svg>
          <span className="eti" style={{ color: 'var(--color-pantalla-texto)' }}>ANA</span>
        </div>
      </Pantalla>
      <Texto>Opcional, para poneros voz antes de veros. Solo de voz: la cara, en persona. Ana o tú podéis colgar cuando queráis.</Texto>
    </Movil>
  )
}

/** 23 · Para reconoceros: la pista, escrita o grabada (20 s como máximo, R15 de Instrumento). Sin aviso dibujado. */
export function DiaAntes() {
  const navegar = useNavigate()
  const { pista, set } = usePiloto()
  return (
    <Movil
      cabecera={<Cabecera tiempo titulo="VIE · 8:00 · CON ANA" />}
      pie={<Tecla variante="principal" icono="check" onClick={() => navegar('/piloto/2/ya-voy')}>Guardar pista</Tecla>}
    >
      <Titulo>Para reconoceros</Titulo>
      <Texto>No os veréis la cara antes. Al llegar, la señal de encuentro os junta. Si quieres, deja una pista.</Texto>
      <PuntoExacto sitio="Junto al cartel de las máquinas" />
      <Campo etiqueta="Tu pista · opcional" value={pista} onChange={(e) => set({ pista: e.target.value })} />
      <span className="eti eti-10 eti-3">ANA LA VE AL LLEGAR · O GRÁBALA</span>
      <GrabacionCorta etiqueta="GRABAR PISTA · 20 S" guardada="TU PISTA" texto="Si prefieres decirla: «Llevo un carrito azul»." />
    </Movil>
  )
}

/** 12 · Ya voy. La ubicación en directo, solo para tu persona de confianza (R28 de conexión). */
export function YaVoy() {
  const navegar = useNavigate()
  const [ahoraNo, setAhoraNo] = useState(false)
  return (
    <Movil cabecera={<Cabecera tiempo titulo="HOY · 8:00 · CON ANA" />} pie={<Tecla variante="principal" onClick={() => { vibrar(15); navegar('/piloto/2/llegar') }}>Ya voy</Tecla>}>
      <Titulo>¿Sales ya?</Titulo>
      <Texto>Con «Ya voy», Ana recibe el aviso de que vas de camino y cuánto te falta. Nunca tu posición.</Texto>
      <Lugar>JUNTO AL CARTEL DE LAS MÁQUINAS · 6 MIN</Lugar>
      {!ahoraNo && (
        <div className="modulo">
          <span className="eti">ALGUIEN DE CONFIANZA</span>
          <Texto>Comparte tu ubicación con alguien de confianza hasta que terminéis. Caduca sola.</Texto>
          {/* Web Share API: un enlace a una web con un punto en el mapa, sin instalar nada (en la demo, de ejemplo). */}
          <div className="teclas-fila">
            <Tecla
              onClick={() => {
                const datos = { title: 'Mi ubicación en directo (demo)', text: 'Enlace de ejemplo del piloto: no comparte ninguna ubicación.', url: `${location.origin}/piloto` }
                if (navigator.share) navigator.share(datos).catch(() => undefined)
              }}
            >
              Compartir mi ubicación
            </Tecla>
            <Tecla onClick={() => setAhoraNo(true)}>Ahora no</Tecla>
          </div>
        </div>
      )}
    </Movil>
  )
}

/** 25 · Al llegar («Ya casi»): la foto del punto exacto y la tecla «MAPA». */
export function Llegar() {
  const navegar = useNavigate()
  return (
    <Movil cabecera={<Cabecera tiempo titulo="HOY · 8:00 · CON ANA" />} pie={<Tecla variante="principal" icono={<MapPin size={18} strokeWidth={1.5} />} onClick={() => navegar('/piloto/2/senal')}>Estoy aquí</Tecla>}>
      <Titulo>Ya casi</Titulo>
      <PuntoExacto sitio="Junto al cartel de las máquinas" grande />
      {/* En la demo, el mapa no se abre: ningún dato sale del móvil (R1 del piloto). */}
      <Tecla icono={<Map size={16} strokeWidth={1.5} />} led={undefined}>Mapa</Tecla>
      <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="inicial inicial-fila">A</span>
          <span className="eti">ANA · DE CAMINO</span>
        </span>
        <span className="eti">3 MIN</span>
      </div>
      <Etiqueta led="apagado">ANA SOLO VE CUÁNTO TE FALTA · NUNCA TU POSICIÓN</Etiqueta>
    </Movil>
  )
}

/** 14 y 15 · Señal de encuentro: el mismo patrón, el mismo acorde y la misma vibración (R26 de conexión). */
export function Senal() {
  const navegar = useNavigate()
  const { anaLlega, pista } = usePiloto()
  const [encontrados, setEncontrados] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => {
      if (anaLlega === 'llega') {
        setEncontrados(true)
        suena.senal(VIBRACION_SENAL)
      } else navegar(anaLlega === 'tarde' ? '/piloto/2/llega-tarde' : '/piloto/2/no-llega')
    }, 3500)
    return () => clearTimeout(id)
  }, [anaLlega, navegar])
  return (
    <Movil
      cabecera={<Cabecera tiempo titulo="8:01 · JUNTO AL CARTEL" />}
      pie={encontrados ? <Tecla variante="principal" onClick={() => navegar('/piloto/3/empezamos')}>Empezar el entreno</Tecla> : <Tecla onClick={() => navegar('/piloto/2/chat')}>Abrir el chat</Tecla>}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, textAlign: 'center', paddingTop: 16 }}>
        <SenalEncuentro patron={encontrados ? PATRON_SENAL : null} titulo={encontrados ? 'Ana está aquí' : 'Estás aquí'} subtitulo={encontrados ? 'EL MISMO PATRÓN' : 'ESPERANDO A ANA'} diametro={210} />
        <Texto>
          {encontrados
            ? 'Ana ve el mismo patrón, suena el mismo acorde y los dos móviles vibran con el mismo ritmo. Mira alrededor.'
            : 'Cuando Ana pulse «Estoy aquí», vuestros dos móviles encenderán el mismo patrón y sonará el mismo acorde.'}
        </Texto>
      </div>
      <div className="modulo">
        {encontrados && (
          <>
            <span className="eti eti-10 eti-3">PISTA DE ANA</span>
            <span style={{ fontSize: 16 }}>Llevo un carrito azul</span>
            <span style={{ height: 1, background: 'var(--color-linea)', margin: '4px 0' }} />
          </>
        )}
        <span className="eti eti-10 eti-3">TU PISTA</span>
        <span style={{ fontSize: 16 }}>{pista || '—'}</span>
      </div>
    </Movil>
  )
}

/** 16 y 17 · Ana no llega. El plantón se registra solo (R28 de conexión). */
export function NoLlega() {
  const navegar = useNavigate()
  const [q] = useSearchParams()
  const { avisoEnviado, set } = usePiloto()
  const enviado = avisoEnviado || q.has('aviso')
  return (
    <Movil
      cabecera={<Cabecera tiempo titulo={enviado ? '8:10 · JUNTO AL CARTEL' : '8:06 · JUNTO AL CARTEL'} />}
      pie={
        enviado ? (
          <>
            <Tecla>Seguir esperando</Tecla>
            <Tecla variante="principal" onClick={() => navegar('/piloto/2/que-hacemos')}>¿Qué hacemos?</Tecla>
          </>
        ) : (
          <>
            <Tecla>Seguir esperando</Tecla>
            <Tecla variante="principal" onClick={() => { set({ avisoEnviado: true }); vibrar(15) }}>Avisar a Ana</Tecla>
          </>
        )
      }
    >
      <Titulo>{enviado ? 'Ana sigue sin llegar' : 'Ana aún no ha llegado'}</Titulo>
      <Texto>{enviado ? 'Ya le has avisado. Puedes esperar un poco más o proponer otro día.' : 'Puede ser el tráfico. Mándale un aviso con un toque.'}</Texto>
      {enviado ? (
        <>
          <Tecla enclavada led="gente" disabled style={{ color: 'var(--color-tinta)' }}>Aviso enviado · 8:06</Tecla>
          <span className="eti eti-10 eti-3">ANA AÚN NO HA CONTESTADO</span>
          <div className="modulo">
            <Etiqueta led="gente">REGISTRADO · ANA NO HA LLEGADO</Etiqueta>
            <Texto>No tienes que hacer nada: como Ana no pulsó «Estoy aquí», queda registrado solo. Ana no ve nada de esto.</Texto>
          </div>
          <p className="texto">¿Ha pasado algo más? <button type="button" className="enlace">Algo no fue bien</button></p>
        </>
      ) : (
        <>
          <span className="eti eti-10 eti-3">LE LLEGA «ESTOY AQUÍ, ¿TODO BIEN?»</span>
          <div className="modulo">
            <Etiqueta led="apagado">SI NO LLEGA</Etiqueta>
            <Texto>Si Ana no pulsa «Estoy aquí», lo registramos solos. No tienes que denunciar nada.</Texto>
          </div>
        </>
      )}
    </Movil>
  )
}

/** 18 · Hemos terminado: se apaga la ubicación y se avisa a la persona de confianza. */
export function Terminado() {
  const navegar = useNavigate()
  const grupo = usePiloto((s) => s.modo) === 'grupo'
  return (
    <Movil cabecera={<Cabecera tiempo titulo="8:32 · CON ANA" />} pie={<Tecla variante="principal" onClick={() => { suena.acorde(); navegar(grupo ? '/piloto/4/volverias' : '/piloto/4/repetirias') }}>Hemos terminado</Tecla>}>
      <Titulo>¿Habéis terminado?</Titulo>
      <Texto>Se apaga tu ubicación y avisamos a quien elegiste de que todo fue bien.</Texto>
      <div className="modulo">
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--color-linea)' }}>
          <span className="eti eti-10 eti-3">ENTRENO</span>
          <span className="eti eti-10">30 MIN · HECHO</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, paddingTop: 4 }}>
          <span className="eti eti-10 eti-3">ALGUIEN DE CONFIANZA</span>
          <span style={{ whiteSpace: 'nowrap' }}><Etiqueta led="gente">AVISAMOS: TODO BIEN</Etiqueta></span>
        </div>
      </div>
    </Movil>
  )
}

/** 26b · Ana llega tarde: «LLEGO TARDE · 10 MIN» en el chat. Al llegar, se une en el bloque en curso. */
export function LlegaTarde() {
  const navegar = useNavigate()
  return (
    <Movil
      cabecera={<Cabecera tiempo titulo="8:00 · JUNTO AL CARTEL" />}
      pie={
        <>
          <Tecla onClick={() => { usePiloto.getState().set({ anaLlega: 'llega' }); navegar('/piloto/2/senal') }}>La espero</Tecla>
          <Tecla variante="principal" onClick={() => navegar('/piloto/3/calentar')}>Voy calentando</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">ANA · LLEGO TARDE · 10 MIN</Etiqueta>
      <Titulo>Ana llega en 10 min</Titulo>
      <Texto>Puedes ir calentando. Al llegar, Ana se une en el bloque en curso.</Texto>
      <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="inicial inicial-fila">A</span>
          <span className="eti">ANA · DE CAMINO</span>
        </span>
        <span className="eti">10 MIN</span>
      </div>
    </Movil>
  )
}

/** 27b · ¿Qué hacemos? A la hora + 10 min sin respuesta. Movi pregunta a Ana en privado si está bien. */
export function QueHacemos() {
  const navegar = useNavigate()
  return (
    <Movil
      cabecera={<Cabecera tiempo titulo="8:10 · JUNTO AL CARTEL" />}
      pie={
        <>
          <div className="teclas-fila">
            <Tecla onClick={() => navegar('/piloto/2/que-paso')}>Irme</Tecla>
            <Tecla onClick={() => navegar('/piloto/2/senal')}>Esperar 10 min más</Tecla>
          </div>
          <Tecla variante="principal" onClick={() => navegar('/piloto/2/por-mi-cuenta')}>Entrenar por mi cuenta</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">ANA NO HA CONTESTADO</Etiqueta>
      <Titulo>¿Qué hacemos?</Titulo>
      <Texto>Le hemos preguntado a Ana, en privado, si está bien. Puedes entrenar por tu cuenta: tu parte cuenta igual.</Texto>
    </Movil>
  )
}

/** Entrenar por tu cuenta · hecho (R35 de conexión): tu mitad del anillo encendida; minutos, series y días seguidos, nunca calorías. */
export function PorMiCuenta() {
  const navegar = useNavigate()
  return (
    <Movil cabecera={<Cabecera tiempo titulo="8:42 · DEHESA" />} pie={<Tecla variante="principal" onClick={() => navegar('/piloto/2/que-paso')}>Hecho</Tecla>}>
      <Etiqueta led="gente">POR TU CUENTA · 1 DE 2</Etiqueta>
      <Titulo>Hecho. Tu parte cuenta.</Titulo>
      <Texto>Ana tiene hasta el lunes para hacer la suya. Cuando la haga, el anillo se cierra.</Texto>
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 8 }}>
        <AnilloCompartido tu otra={false} nombre="Ana" />
      </div>
      <div className="cifras-fila">
        {[['30', 'MINUTOS'], ['8', 'SERIES'], ['3', 'DÍAS SEGUIDOS']].map(([c, e]) => (
          <div key={e}>
            <span className="cifra" style={{ fontSize: 28, fontWeight: 250 }}>{c}</span>
            <span className="eti eti-10 eti-3">{e}</span>
          </div>
        ))}
      </div>
    </Movil>
  )
}

/** Te guardó tu parte (R35 de conexión): lo recibe la otra persona; la mitad de Ana, encendida. Plazo de 3 días como máximo. */
export function TeGuardo() {
  const navegar = useNavigate()
  return (
    <Movil
      cabecera={<Cabecera tiempo titulo="SÁB · 10:15" />}
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/2/proximo')}>Más tarde</Tecla>
          <Tecla variante="principal" onClick={() => navegar('/piloto/3/calentar')}>Hacerla ahora</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">ANA TE GUARDÓ TU PARTE</Etiqueta>
      <Titulo>Te guardó tu parte</Titulo>
      <Texto>Ana entrenó hoy en la Dehesa y te guardó tu parte. Hazla cuando puedas, hasta el lunes.</Texto>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingTop: 8 }}>
        <AnilloCompartido tu={false} otra nombre="Ana" />
        <Etiqueta led="tiempo">HASTA EL LUN · 3 DÍAS</Etiqueta>
      </div>
    </Movil>
  )
}

/** ¿Qué pasó? Después de un plantón, en privado (R36 de conexión). Nada se ve en público. */
export function QuePaso() {
  const navegar = useNavigate()
  const [que, setQue] = useState<'no_vino' | 'vino_tarde' | 'no_fui_yo'>('no_vino')
  const opciones: [typeof que, string][] = [['no_vino', 'No vino'], ['vino_tarde', 'Vino tarde'], ['no_fui_yo', 'Al final no fui yo']]
  return (
    <Movil
      cabecera={<Cabecera titulo="EN PRIVADO" menu={false} />}
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/1/cerca')}>Prefiero no volver a quedar</Tecla>
          <Tecla variante="principal" onClick={() => navegar('/piloto/2/otro-dia')}>Intentarlo otro día</Tecla>
        </>
      }
    >
      <Etiqueta led="gente">SOLO LO VE EL EQUIPO · ANA NO SE ENTERA</Etiqueta>
      <Titulo>¿Qué pasó?</Titulo>
      <Texto>Nada de esto se ve en público.</Texto>
      <div role="group" aria-label="Qué pasó" style={{ display: 'flex', gap: 6 }}>
        {opciones.map(([k, e]) => (
          <TeclaSeleccion key={k} etiqueta={e.toUpperCase()} led="gente" elegida={que === k} onElegir={() => setQue(k)} style={{ flexGrow: k === 'no_fui_yo' ? 1.3 : 1 }} />
        ))}
      </div>
      <Texto>Si prefieres no volver a quedar, dejáis de veros sin avisos. Bloquear también está a un toque.</Texto>
      <button type="button" className="enlace" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44 }} onClick={() => { useSeguridad.getState().empezar('ana', '/piloto/1/cerca'); navegar('/piloto/5/bloquear') }}>
        <Ban size={16} strokeWidth={1.5} aria-hidden />Bloquear a Ana
      </button>
    </Movil>
  )
}
