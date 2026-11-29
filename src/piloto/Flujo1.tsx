import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Play, Plus, RotateCcw, User } from 'lucide-react'
import { Anillo, AnilloCuenta, Campo, FilaEjercicio, Led, Onda, SelectorCuando, suena, TarjetaEjercicio, TarjetaPlan, Tecla, POSES, type Cuando } from '@/ds'
import { enRango, proximosDias } from '@/ds/cuando'
import { usePiloto, HOY } from './estado'
import { MARCA } from '@/lib/marca'
import { EJERCICIOS_GRUPO, EJERCICIOS_PAREJA, ENTRENO_GRUPO, ENTRENO_PAREJA, PLANES } from './datos'
import { Cabecera, Lugar, Movil, PasosRegistro, PuntoExacto, Texto, Titulo } from './ui'

const CABECERA_CERCA = (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 10px 0 20px', paddingTop: 'calc(10px + env(safe-area-inset-top))' }}>
    <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>
      <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-lugar)', flexShrink: 0 }} />
      LAS ROZAS · EL PINAR · <a href="#zona" style={{ color: 'var(--color-tinta)', minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>CAMBIAR</a>
    </span>
    <Tecla style={{ width: 'auto', height: 44, padding: '0 12px', whiteSpace: 'nowrap', letterSpacing: '0.06em', fontSize: 10 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-lugar)' }} />VER EN MAPA
      </span>
    </Tecla>
  </div>
)

/** Cerca (los tres estados): sin filtro, con filtro y sin planes. */
export function Cerca() {
  const navegar = useNavigate()
  const sinPlanes = usePiloto((s) => s.sinPlanes)
  const dias = useMemo(() => proximosDias(HOY), [])
  const [cuando, setCuando] = useState<Cuando>({ dias: [], rango: null })
  const filtrando = cuando.dias.length > 0 || !!cuando.rango
  const encaja = (p: (typeof PLANES)[number]) =>
    (!cuando.dias.length || cuando.dias.includes(dias[p.dia].clave)) && (!cuando.rango || enRango(p.hora, cuando.rango))
  const planes = sinPlanes ? PLANES.filter((p) => p.id === 'funcional') : PLANES
  const ordenados = filtrando ? [...planes.filter(encaja), ...planes.filter((p) => !encaja(p))] : planes
  const n = planes.filter(encaja).length

  return (
    <Movil
      cabecera={CABECERA_CERCA}
      nav="CERCA"
      pie={
        sinPlanes ? (
          <Tecla variante="principal" icono={<Plus size={18} strokeWidth={1.5} />}>Proponer un plan</Tecla>
        ) : undefined
      }
    >
      <Titulo tam={34}>Cerca de ti</Titulo>
      <SelectorCuando dias={dias} valor={cuando} onCambio={setCuando} planes={n} horaMax={18} plegado />
      {sinPlanes && (
        <>
          <span className="eti">ESTA SEMANA PUEDES EMPEZAR TÚ</span>
          <Texto>Propón un plan en un punto {MARCA} o únete a la sesión gratis del Ayuntamiento.</Texto>
        </>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 16 }}>
        {ordenados.map((p) => (
          <TarjetaPlan
            key={p.id}
            plan={{ ...p, fuera: filtrando && !encaja(p) }}
            onAbrir={() => {
              if (!p.ruta) return
              usePiloto.getState().set({ modo: p.id === 'caminata' ? 'grupo' : 'pareja' })
              navegar(p.ruta)
            }}
          />
        ))}
      </div>
    </Movil>
  )
}

function Saludo({ etiqueta, segundos }: { etiqueta: string; segundos: number }) {
  const [t, setT] = useState<number | null>(null)
  useEffect(() => {
    if (t === null) return
    if (t >= segundos) return
    const id = setTimeout(() => setT((v) => (v === null ? null : v + 1)), 1000)
    return () => clearTimeout(id)
  }, [t, segundos])
  const sonando = t !== null && t < segundos
  return (
    <button type="button" className="tecla" style={{ justifyContent: 'flex-start', gap: 10 }} onClick={() => { suena.tecla(); setT(0) }} aria-label={`${etiqueta}, ${segundos} segundos`}>
      <Play size={14} strokeWidth={1.5} fill="currentColor" aria-hidden />
      <span>{etiqueta} · 0:{String(segundos).padStart(2, '0')}</span>
      <span aria-hidden style={{ flex: 1, height: 4, background: 'var(--color-pista)', position: 'relative' }}>
        <span style={{ position: 'absolute', inset: 0, width: `${((t ?? 0) / segundos) * 100}%`, background: sonando ? 'var(--color-gente)' : 'var(--color-tinta)' }} />
      </span>
    </button>
  )
}

/** Plan en pareja y en grupo (con su ficha del entreno). */
export function Plan({ modo }: { modo: 'pareja' | 'grupo' }) {
  const navegar = useNavigate()
  const pareja = modo === 'pareja'
  const ejercicios = pareja ? EJERCICIOS_PAREJA : EJERCICIOS_GRUPO
  return (
    <Movil
      cabecera={<Cabecera atras="/piloto/1/cerca" tiempo titulo={pareja ? 'VIE · 8:00' : 'HOY · 16:30'} />}
      pie={<Tecla variante="principal" onClick={() => { usePiloto.getState().set({ modo }); navegar('/piloto/1/cuenta') }}>Me apunto</Tecla>}
    >
      <Titulo>{pareja ? 'Fuerza en las máquinas' : 'Caminata por el pinar'}</Titulo>
      <Lugar>{pareja ? 'DEHESA · GIMNASIO AL AIRE LIBRE · 6 MIN' : 'DEHESA DE NAVALCARBÓN · CAMINO · 8 MIN'}</Lugar>
      <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, color: 'var(--color-tinta-2)' }}>
        <Lock size={14} strokeWidth={1.5} aria-hidden /> El punto exacto lo ves al apuntarte
      </span>
      <div className="modulo">
        <div className="modulo-fila">
          <span className="inicial" style={{ width: 40, height: 40, fontSize: 14 }}>{pareja ? 'A' : 'L'}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span className="eti">{pareja ? 'ANA · FOTO VERIFICADA' : 'LUCÍA · ORGANIZA'}</span>
            <span style={{ fontSize: 16 }}>{pareja ? 'Alondra charlatana · café después' : 'Alondra charlatana · 31 sesiones'}</span>
            {pareja && <span className="eti eti-10 eti-3" style={{ letterSpacing: '0.04em' }}>12 SESIONES · 4 REPITEN · PUNTUAL ×5</span>}
          </div>
        </div>
        <Saludo etiqueta={pareja ? 'SU SALUDO' : 'SALUDO DE LUCÍA'} segundos={pareja ? 14 : 11} />
      </div>
      <Onda tramos={pareja ? ENTRENO_PAREJA : ENTRENO_GRUPO} modo="plan" inicio={pareja ? '8:00' : '16:30'} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 12 }}>
        {ejercicios.map((e) => (
          <FilaEjercicio key={e.nombre} nombre={e.nombre} dosis={e.dosis} pose={e.pose} onAbrir={() => e.pose === POSES.sentadilla_lado && navegar('/piloto/1/ejercicio')} />
        ))}
      </div>
    </Movil>
  )
}

export function EjercicioAbierto() {
  return (
    <Movil cabecera={<Cabecera atras={true} titulo="EL ENTRENO" menu={false} derecha={<span className="eti eti-11" style={{ width: 44, textAlign: 'right', paddingRight: 10 }}>2 / 3</span>} />}>
      <Titulo>Sentadilla con peso</Titulo>
      <span className="eti eti-10 eti-3">3 × 10 · CADA CUAL SU VARIANTE</span>
      <div style={{ paddingBottom: 20 }}>
        <TarjetaEjercicio
          poses={{ lado: POSES.sentadilla_lado, frente: POSES.sentadilla_frente }}
          consigna="Rodilla en la línea del pie"
          variantes={[
            { quien: 'Tú', inicial: 'TÚ', nombre: 'Con peso', consigna: 'Baja como si te sentaras, pecho alto, rodillas en la línea del pie.' },
            { quien: 'Ana', inicial: 'A', nombre: 'A la silla', consigna: 'Baja hasta rozar la silla y sube empujando el suelo.' },
          ]}
        />
      </div>
    </Movil>
  )
}

/** Registro 1 de 3: la cuenta. Primero la tecla de la plataforma (Google en Android, Apple en iOS). */
export function Cuenta() {
  const navegar = useNavigate()
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
  const seguir = () => navegar('/piloto/1/nivel')
  const teclas = [
    <Tecla key="g" led="apagado" onClick={seguir} style={{ height: 56, justifyContent: 'center' }}>Continuar con Google</Tecla>,
    <Tecla key="a" led="apagado" onClick={seguir} style={{ height: 56, justifyContent: 'center' }}>Continuar con Apple</Tecla>,
  ]
  return (
    <Movil cabecera={<Cabecera atras={true} menu={false} titulo={<PasosRegistro actual={1} />} />}>
      <span className="eti eti-10 eti-3">1 DE 3 · CUENTA</span>
      <Titulo>Entra con un toque</Titulo>
      <Texto>Para guardar tu plan y avisarte. Sin teléfono y sin contraseñas.</Texto>
      {ios ? teclas.reverse() : teclas}
      <p className="texto" style={{ fontSize: 15, textAlign: 'center' }}>
        Al seguir aceptas la <a href="/privacidad" style={{ color: 'var(--color-tinta)' }}>política de privacidad</a> y las <a href="/aviso-legal" style={{ color: 'var(--color-tinta)' }}>condiciones</a>
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }} aria-hidden>
        <span style={{ flex: 1, height: 1, background: 'var(--color-linea)' }} />
        <span className="eti eti-10 eti-3">O CON TU CORREO</span>
        <span style={{ flex: 1, height: 1, background: 'var(--color-linea)' }} />
      </div>
      <Campo etiqueta="Correo" type="email" placeholder="tu@correo.es" autoComplete="email" />
      <Tecla onClick={seguir}>Enviarme un enlace</Tecla>
      <Texto tenue>Los avisos de tus planes te llegan por notificación o por correo.</Texto>
    </Movil>
  )
}

const NIVELES = [
  ['Activo', 'CAMINAR, MOVERME'],
  ['En marcha', 'TROTE SUAVE'],
  ['En forma', 'FUNCIONAL'],
  ['Potencia', 'HYROX, PÁDEL'],
  ['Élite', 'CROSSFIT'],
]

/** Registro 2 de 3: el nivel con su nombre (R12). Al elegir pasa sola a la siguiente. */
export function Nivel() {
  const navegar = useNavigate()
  const { nivel, set } = usePiloto()
  return (
    <Movil cabecera={<Cabecera atras={true} menu={false} titulo={<PasosRegistro actual={2} />} />}>
      <span className="eti eti-10 eti-3">2 DE 3 · NIVEL</span>
      <Titulo>¿Cómo estás hoy?</Titulo>
      <Texto>Hoy, no siempre. Lo puedes cambiar cuando quieras.</Texto>
      <div role="radiogroup" aria-label="Tu nivel hoy" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {NIVELES.map(([n, d]) => {
          const on = nivel === n
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={on}
              className={`tecla tecla-nivel ${on ? 'enclavada' : ''}`}
              onClick={() => {
                suena.tecla()
                set({ nivel: n })
                setTimeout(() => navegar('/piloto/1/selfie'), 450)
              }}
            >
              <Led color={on ? 'gente' : 'nivel'} />
              {n}
              <span className="desc">{d}</span>
            </button>
          )
        })}
      </div>
    </Movil>
  )
}

/** Registro 3 de 3: el selfie. La cámara se usa de verdad pero nada sale del móvil (R1 del piloto). */
export function Selfie() {
  const navegar = useNavigate()
  const grupo = usePiloto((s) => s.modo) === 'grupo'
  const [fase, setFase] = useState<'listo' | 'cuenta' | 'hecha'>('listo')
  const [quedan, setQuedan] = useState(3)
  const video = useRef<HTMLVideoElement>(null)
  const flujo = useRef<MediaStream | null>(null)

  const parar = () => {
    flujo.current?.getTracks().forEach((t) => t.stop())
    flujo.current = null
  }
  useEffect(() => parar, [])

  async function hacer() {
    setFase('cuenta')
    setQuedan(3)
    try {
      flujo.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      if (video.current) {
        video.current.srcObject = flujo.current
        await video.current.play().catch(() => undefined)
      }
    } catch {
      /* sin cámara: seguimos con la silueta */
    }
  }
  useEffect(() => {
    if (fase !== 'cuenta') return
    suena.clic()
    const id = setTimeout(() => {
      if (quedan > 1) return setQuedan((q) => q - 1)
      video.current?.pause()
      parar()
      suena.acorde()
      setQuedan(0)
      setFase('hecha')
    }, 1000)
    return () => clearTimeout(id)
  }, [fase, quedan])

  const entrar = () => navegar('/piloto/1/dentro')
  return (
    <Movil
      cabecera={<Cabecera atras={true} menu={false} titulo={<PasosRegistro actual={fase === 'hecha' ? 4 : 3} />} />}
      pie={
        fase === 'listo' ? (
          <>
            {grupo && <Tecla onClick={entrar}>Ahora no</Tecla>}
            <Tecla variante="principal" onClick={hacer}>Hacer selfie</Tecla>
          </>
        ) : fase === 'cuenta' ? (
          <Tecla variante="principal" disabled icono={<span />}>Sonríe…</Tecla>
        ) : (
          <>
            <Tecla icono={<RotateCcw size={16} strokeWidth={1.5} />} onClick={hacer}>Repetir</Tecla>
            <Tecla variante="principal" icono="check" onClick={entrar}>Entrar</Tecla>
          </>
        )
      }
    >
      <span className="eti eti-10 eti-3">3 DE 3 · VERIFICACIÓN</span>
      <Titulo>{grupo ? 'Un selfie, si quieres' : 'Comprobamos que eres tú'}</Titulo>
      <Texto>
        {grupo
          ? `Con Lucía, que organiza el plan, no hace falta. Para quedar en pareja, sí. Solo lo ve el equipo de ${MARCA} y luego se borra.`
          : `Un selfie de 3 segundos. Solo lo ve el equipo de ${MARCA}, para verificarte, y luego se borra. Nadie más lo verá nunca.`}
      </Texto>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, paddingTop: 12 }}>
        <div style={{ position: 'relative', width: 196, height: 196, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', inset: 0 }}>
            {fase === 'cuenta' ? <AnilloCuenta total={3} quedan={quedan} diametro={196} luces={40} /> : <Anillo luces={40} diametro={196} encendida={() => true} etiqueta="" />}
          </div>
          <div className="selfie" style={{ position: 'absolute', top: 20, left: 20 }}>
            <video ref={video} muted playsInline style={{ display: fase === 'listo' ? 'none' : 'block' }} />
            {fase === 'listo' && <User size={64} strokeWidth={1.5} aria-hidden />}
            {fase === 'cuenta' && <span className="cifra">{quedan}</span>}
          </div>
        </div>
        <span className="eti eti-10">{fase === 'hecha' ? 'FOTO LISTA · LA REVISAMOS ANTES DEL VIERNES' : 'NADIE MÁS LO VE'}</span>
      </div>
    </Movil>
  )
}

function calendario() {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${MARCA}//Piloto//ES`, 'BEGIN:VEVENT',
    'UID:piloto-fuerza@movi', 'DTSTART:20261127T070000Z', 'DTEND:20261127T073000Z',
    'SUMMARY:Fuerza en las máquinas con Ana', 'LOCATION:Junto al cartel de las máquinas · Dehesa',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'fuerza-con-ana.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/** Estás dentro. El punto exacto y su foto aparecen al apuntarte (C4 de conexión). */
export function Dentro() {
  const grupo = usePiloto((s) => s.modo) === 'grupo'
  return (
    <Movil
      cabecera={<Cabecera atras="/piloto/1/cerca" menu={false} titulo="VOLVER A CERCA" />}
      pie={
        <>
          <Tecla led="gente">Grabar mi saludo · 20 s</Tecla>
          <Tecla variante="principal" icono="check" onClick={calendario}>Añadir al calendario</Tecla>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center', paddingTop: 12 }}>
        <Anillo luces={40} diametro={180} encendida={() => true} naranja={[0]} etiqueta={grupo ? 'Hoy a las 16:30' : 'Viernes a las 8:00'}>
          <span className="eti eti-10 eti-3">{grupo ? 'HOY' : 'VIE'}</span>
          <span className="cifra" style={{ fontSize: 50 }}>{grupo ? '16:30' : '8:00'}</span>
        </Anillo>
        <Titulo>Estás dentro.</Titulo>
        <Texto>
          {grupo ? 'Lucía te espera hoy a las 16:30, al empezar el camino de la Dehesa de Navalcarbón.' : 'Ana te espera el viernes a las 8:00, junto al cartel de las máquinas.'}
        </Texto>
      </div>
      <PuntoExacto sitio={grupo ? 'Inicio del camino' : 'Junto al cartel de las máquinas'} detalle={grupo ? 'DEHESA DE NAVALCARBÓN · 8 MIN ANDANDO' : 'DEHESA · 6 MIN ANDANDO'} />
      {!grupo && (
        <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Led color="tiempo" tam={7} />
          <span style={{ fontSize: 15 }}>Te avisamos cuando tu foto esté verificada</span>
        </div>
      )}
    </Movil>
  )
}
