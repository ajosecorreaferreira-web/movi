import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Check, MapPin, Phone, Play } from 'lucide-react'
import { Campo, Led, Pantalla, SenalEncuentro, suena, TarjetaPlan, Tecla, vibrar } from '@/ds'
import { usePiloto } from './estado'
import { MARCA } from '@/lib/marca'
import { PATRON_SENAL, PLANES, VIBRACION_SENAL } from './datos'
import { AvisoMovil, Cabecera, Etiqueta, Lugar, MenuPuntos, Movil, PuntoExacto, Texto, Titulo } from './ui'

const fuerza = PLANES.find((p) => p.id === 'fuerza')!
const caminata = PLANES.find((p) => p.id === 'caminata')!

/** 01 · Identidad comprobada (aviso). */
export function Comprobada() {
  const navegar = useNavigate()
  return (
    <Movil aviso={<AvisoMovil cuando={`${MARCA.toUpperCase()} · AHORA`}>Tu identidad está comprobada. Ya puedes quedar en pareja.</AvisoMovil>} pie={<Tecla variante="principal" onClick={() => navegar('/piloto/2/proximo')}>Ver mi plan</Tecla>}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center', paddingTop: 36 }}>
        <span className="inicial" style={{ width: 64, height: 64, fontSize: 18, borderRadius: 'var(--radio-modulo)' }}>TÚ</span>
        <span className="eti" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Check size={14} strokeWidth={2} aria-hidden />IDENTIDAD COMPROBADA</span>
        <Titulo>Ya está.</Titulo>
        <Texto>Ana solo ve «Identidad comprobada». Tu DNI y tu vídeo se borran a los 7 días.</Texto>
      </div>
      <div className="modulo">
        <Etiqueta led="tiempo">VIE · 8:00</Etiqueta>
        <span style={{ fontSize: 20 }}>Fuerza en las máquinas</span>
        <span className="eti eti-10 eti-3">CON ANA · DEHESA · 6 MIN</span>
      </div>
    </Movil>
  )
}

/** 02 · Apuntarse con poco margen: con menos de 12 h, se comprueba ahora y el sitio no se guarda sin comprobar (R27 de conexión). */
export function PocoMargen() {
  const navegar = useNavigate()
  return (
    <Movil
      cabecera={<Cabecera atras={true} tiempo titulo="HOY · 13:00" menu={false} />}
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/1/cerca')}>Ver planes en grupo</Tecla>
          <Tecla variante="principal" style={{ letterSpacing: '0.06em', whiteSpace: 'nowrap' }} onClick={() => { usePiloto.getState().set({ pocoMargen: true }); navegar('/piloto/1/consentimiento') }}>Comprobar y apuntarme · 1 min</Tecla>
        </>
      }
    >
      <Titulo>Caminata con Ana</Titulo>
      <span className="eti eti-10 eti-3">EN PAREJA · DEHESA · 8 MIN</span>
      <div className="modulo">
        <Etiqueta led="tiempo">ANTES DE APUNTARTE</Etiqueta>
        <span style={{ fontSize: 17, lineHeight: 1.4 }}>Para quedar hoy a solas, comprueba que eres tú ahora. Es 1 minuto.</span>
        <Texto tenue>Tu sitio se guarda cuando termines. Ni {MARCA} ni Ana ven tu DNI ni tu cara.</Texto>
      </div>
    </Movil>
  )
}

/** 03 · Tu próximo plan. */
export function Proximo() {
  const navegar = useNavigate()
  return (
    <Movil cabecera={<div className="movil-cabecera" style={{ paddingLeft: 20 }}><span className="eti eti-11 eti-3">MI GENTE</span></div>} nav="MI GENTE" pie={<Tecla variante="principal" onClick={() => navegar('/piloto/2/chat')}>Abrir el chat</Tecla>}>
      <Titulo>Tu próximo plan</Titulo>
      <Pantalla>
        <span className="eti" style={{ color: 'var(--color-pantalla-texto-3)' }}>FALTAN</span>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <span className="cifra" style={{ fontSize: 50 }}>14 h</span>
          <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
            <span className="eti" style={{ color: 'var(--color-pantalla-texto)', display: 'flex', alignItems: 'center', gap: 6 }}><span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-tiempo)' }} />VIE · 8:00</span>
            <span className="eti" style={{ color: 'var(--color-gente)' }}>CON ANA</span>
          </span>
        </div>
      </Pantalla>
      <TarjetaPlan plan={fuerza} />
      <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center', padding: '10px 14px' }}>
        <Check size={14} strokeWidth={2} aria-hidden />
        <span className="eti">IDENTIDAD COMPROBADA · CHAT ABIERTO</span>
      </div>
    </Movil>
  )
}

/** 04 · Pospuesta por identidad (R27 de conexión). */
export function Pospuesta() {
  const navegar = useNavigate()
  return (
    <Movil cabecera={<Cabecera atras={true} titulo="VIE · 8:00 · CON ANA" menu={false} />} pie={<Tecla variante="principal" icono="check" onClick={() => navegar('/piloto/2/chat')}>Aceptar el sábado</Tecla>}>
      <Etiqueta led="tiempo">POSPUESTA POR IDENTIDAD</Etiqueta>
      <Titulo>Os proponemos otro día</Titulo>
      <Texto>Aún falta comprobar una identidad y el viernes no llegamos a tiempo.</Texto>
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
  return (
    <Movil
      cabecera={
        <Cabecera
          atras="/piloto/2/proximo"
          titulo={
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
              <span className="eti">ANA</span>
              <button type="button" className="sello-identidad" onClick={() => { suena.tecla(); navegar('/piloto/1/por-que?sin-plan') }} aria-label="Identidad comprobada. Por qué se comprueba">
                <Check size={12} strokeWidth={2} aria-hidden />IDENTIDAD COMPROBADA
              </button>
            </span>
          }
          derecha={
            <span style={{ display: 'flex', gap: 4 }}>
              <Tecla aria-label="Llamada de voz" style={{ width: 44, height: 44, padding: 0, justifyContent: 'center' }} onClick={() => navegar('/piloto/2/llamada')}>
                <Phone size={18} strokeWidth={1.5} />
              </Tecla>
              <MenuPuntos />
            </span>
          }
        />
      }
      pie={
        <>
          <div className="respuestas">
            {['Llego en 5', 'Estoy aquí', '¡Nos vemos!'].map((r) => (
              <Tecla key={r} onClick={() => mandar(r)}>{r}</Tecla>
            ))}
            <Tecla onClick={() => navegar('/piloto/2/otro-dia')}>¿Otro día?</Tecla>
          </div>
          <form className="chat-entrada" onSubmit={(e: FormEvent) => { e.preventDefault(); mandar(texto) }}>
            <input aria-label="Escribe a Ana" placeholder="Escribe a Ana" value={texto} onChange={(e) => setTexto(e.target.value)} />
            <Tecla aria-label="Grabar un audio" style={{ width: 40, height: 36, padding: 0, justifyContent: 'center' }}><Led color="gente" /></Tecla>
          </form>
        </>
      }
    >
      <div className="modulo" style={{ marginTop: 8 }}>
        <Etiqueta led="gente">QUEDADA · ACEPTADA POR TI Y POR ANA</Etiqueta>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-tiempo)' }} />Viernes · 8:00</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-lugar)' }} />Junto al cartel de las máquinas · Dehesa</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingBottom: 12 }} aria-live="polite">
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

/** 08 · ¿Otro día? · Propones. */
export function OtroDia() {
  const navegar = useNavigate()
  const [dia, setDia] = useState('SÁB 28')
  const [hora, setHora] = useState('9:00')
  const nombres: Record<string, string> = { 'VIE 27': 'Viernes 27', 'SÁB 28': 'Sábado 28', 'DOM 29': 'Domingo 29', 'LUN 30': 'Lunes 30' }
  return (
    <Movil cabecera={<Cabecera cerrar="/piloto/2/chat" titulo="¿OTRO DÍA?" />} pie={<Tecla variante="principal" onClick={() => navegar('/piloto/2/chat')}>Mandar a Ana</Tecla>}>
      <Titulo>Propón otra hora a Ana</Titulo>
      <Texto>Sin explicaciones. Ana la acepta o propone otra.</Texto>
      <span className="eti eti-10">ESTA SEMANA</span>
      <div style={{ display: 'flex', gap: 6 }}>
        {Object.keys(nombres).map((d) => (
          <Tecla key={d} className="selector-dia" enclavada={dia === d} led={dia === d ? 'tiempo' : undefined} onClick={() => setDia(d)}>
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              {d.split(' ')[0]}
              <span className="num">{d.split(' ')[1]}</span>
            </span>
          </Tecla>
        ))}
      </div>
      <span className="eti eti-10">HORA</span>
      <div style={{ display: 'flex', gap: 6 }}>
        {['8:00', '9:00', '10:00', '17:00'].map((h) => (
          <Tecla key={h} enclavada={hora === h} led={hora === h ? 'tiempo' : undefined} onClick={() => setHora(h)}>{h}</Tecla>
        ))}
      </div>
      <div className="modulo">
        <span className="eti eti-10 eti-3">QUEDADA · PROPONES OTRA HORA</span>
        <span className="tachado" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-tiempo)' }} />Viernes · 8:00</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-tiempo)' }} />{nombres[dia]} · {hora}</span>
        <span className="eti eti-10 eti-3">ASÍ LE LLEGA A ANA</span>
      </div>
    </Movil>
  )
}

/** 09 · ¿Otro día? · Recibes. */
export function OtroDiaRecibes() {
  const navegar = useNavigate()
  return (
    <Movil cabecera={<Cabecera cerrar="/piloto/2/chat" titulo="¿OTRO DÍA?" />} pie={<Tecla variante="principal" onClick={() => navegar('/piloto/2/chat')}>Aceptar el sábado</Tecla>}>
      <Titulo>Ana propone otra hora</Titulo>
      <Texto>Sin explicaciones. Acéptala o propón otra.</Texto>
      <div className="modulo">
        <span className="eti eti-10 eti-3">QUEDADA · ANA PROPONE OTRA HORA</span>
        <span className="tachado" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-tinta-3)' }} />Viernes · 8:00</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-tiempo)' }} />Sábado 28 · 9:00</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-lugar)' }} />El mismo sitio · Dehesa</span>
        <Tecla onClick={() => navegar('/piloto/2/otro-dia')}>Proponer otra</Tecla>
      </div>
    </Movil>
  )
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
        <div style={{ display: 'flex', gap: 10 }}>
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

/** 11 · El día antes: la pista para reconoceros. */
export function DiaAntes() {
  const navegar = useNavigate()
  const { pista, set } = usePiloto()
  return (
    <Movil
      aviso={<AvisoMovil cuando={`${MARCA.toUpperCase()} · JUE 20:00`}>El viernes a las 8:00 con Ana, junto al cartel de las máquinas.</AvisoMovil>}
      cabecera={<Cabecera tiempo titulo="VIE · 8:00 · CON ANA" />}
      pie={<Tecla variante="principal" icono="check" onClick={() => navegar('/piloto/2/ya-voy')}>Guardar pista</Tecla>}
    >
      <Titulo>Para reconoceros</Titulo>
      <Texto>No os veréis la cara antes. Al llegar, la señal de encuentro os junta. Si quieres, deja una pista.</Texto>
      <PuntoExacto sitio="Junto al cartel de las máquinas" />
      <Campo etiqueta="Tu pista · opcional" value={pista} onChange={(e) => set({ pista: e.target.value })} />
      <span className="eti eti-10 eti-3">ANA LA VE AL LLEGAR</span>
    </Movil>
  )
}

/** 12 · Ya voy. La ubicación en directo, solo para tu persona de confianza (R28 de conexión). */
export function YaVoy() {
  const navegar = useNavigate()
  return (
    <Movil cabecera={<Cabecera tiempo titulo="HOY · 8:00 · CON ANA" />} pie={<Tecla variante="principal" onClick={() => { vibrar(15); navegar('/piloto/2/llegar') }}>Ya voy</Tecla>}>
      <Titulo>¿Sales ya?</Titulo>
      <Texto>Con «Ya voy», Ana recibe el aviso de que vas de camino y cuánto te falta. Nunca tu posición.</Texto>
      <Lugar>JUNTO AL CARTEL DE LAS MÁQUINAS · 6 MIN</Lugar>
      <div className="modulo">
        <span className="eti">ALGUIEN DE CONFIANZA</span>
        <Texto>Si quieres, comparte tu ubicación en directo con quien tú elijas. Se abre el menú de compartir del móvil con un enlace que caduca en 1 hora o con «Hemos terminado». No guardamos su teléfono.</Texto>
        <Tecla
          led="apagado"
          onClick={() => {
            const datos = { title: 'Mi ubicación en directo (demo)', text: 'Enlace de ejemplo del piloto: no comparte ninguna ubicación.', url: `${location.origin}/piloto` }
            if (navigator.share) navigator.share(datos).catch(() => undefined)
          }}
        >
          Compartir mi ubicación
        </Tecla>
      </div>
    </Movil>
  )
}

/** 13 · Al llegar («Ya casi»). */
export function Llegar() {
  const navegar = useNavigate()
  return (
    <Movil cabecera={<Cabecera tiempo titulo="HOY · 8:00 · CON ANA" />} pie={<Tecla variante="principal" icono={<MapPin size={18} strokeWidth={1.5} />} onClick={() => navegar('/piloto/2/senal')}>Estoy aquí</Tecla>}>
      <Titulo>Ya casi</Titulo>
      <PuntoExacto sitio="Junto al cartel de las máquinas" grande />
      <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="inicial" style={{ width: 28, height: 28 }}>A</span>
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
      } else navegar('/piloto/2/no-llega')
    }, 3500)
    return () => clearTimeout(id)
  }, [anaLlega, navegar])
  return (
    <Movil
      cabecera={<Cabecera tiempo titulo="8:01 · JUNTO AL CARTEL" />}
      pie={encontrados ? <Tecla variante="principal" onClick={() => navegar('/piloto/3/a-punto')}>Empezar el entreno</Tecla> : <Tecla onClick={() => navegar('/piloto/2/chat')}>Abrir el chat</Tecla>}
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
            <Tecla variante="principal" onClick={() => navegar('/piloto/2/otro-dia')}>¿Otro día?</Tecla>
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
