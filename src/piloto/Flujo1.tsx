import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, Lock, Play, Plus, ShieldCheck } from 'lucide-react'
import { Campo, FilaEjercicio, Interruptor, Led, Onda, SelectorCuando, SelloComprobada, suena, TarjetaEjercicio, TarjetaPlan, Tecla, POSES, type Cuando } from '@/ds'
import { claveDe, enRango } from '@/ds/cuando'
import { guardarVistaCerca, leerVistaCerca, usePiloto, HOY } from './estado'
import { trasApuntarseEnPareja } from './rutas'
import { MARCA } from '@/lib/marca'
import { CIFRAS_CODIGO, datosReales, errorNombre, leerCodigo, limpiarNombre, MAX_NOMBRE, modoDatos, REENVIO_S, TEXTO_ERROR_NOMBRE, useDatos, YO, type ErrorNombre, type Nivel as NivelId, type ResultadoCodigo, type ResultadoEnlace } from '@/lib/datos'
import { EJERCICIOS_PAREJA, ENTRENO_GRUPO, ENTRENO_PAREJA, nombreVisible, PLANES, type Plan } from './datos'
import { EJERCICIOS_GRUPO } from './datos-grupo'
import { AvisoGrupoBloqueo } from './Seguridad'
import { useDemo } from './demoEstado'
import { Mapa } from './mapa/Mapa'
import { AnilloEncendido, Cabecera, Lugar, Movil, PasosRegistro, PuntoExacto, Texto, Titulo } from './ui'
import { LogoApple, LogoGoogle } from './logos'
import { calendario } from './calendario'

const CABECERA_CERCA = (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px 0', paddingTop: 'calc(10px + env(safe-area-inset-top))' }}>
    <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>
      <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-lugar)', flexShrink: 0 }} />
      LAS ROZAS · EL PINAR · <a href="#zona" style={{ color: 'var(--color-tinta)', minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>CAMBIAR</a>
    </span>
  </div>
)

/** Las zonas del mapa: el centro de cada una, nunca el punto exacto del plan (R15 de conexión). */
const ZONAS: { id: string; nombre: string; x: number; y: number; planes: Plan['id'][] }[] = [
  { id: 'dehesa', nombre: 'DEHESA', x: 147, y: 70, planes: ['caminata', 'fuerza'] },
  { id: 'lisboa', nombre: 'PARQUE DE LISBOA', x: 106, y: 160, planes: ['funcional'] },
]

/** La persona de ejemplo de cada plan (la clase municipal la da el equipo, no una persona del piloto). */
const QUIEN_PLAN: Record<Plan['id'], string | null> = { caminata: 'lucia', fuerza: 'ana', funcional: null }

/** Cerca (los tres estados): sin filtro, con filtro y sin planes; en LISTA o en MAPA (sección 5 de app core). */
export function Cerca() {
  const navegar = useNavigate()
  const sinPlanes = usePiloto((s) => s.sinPlanes)
  // R15 de conexión: sin cuenta, iniciales; con cuenta, el nombre de pila.
  const conCuenta = usePiloto((s) => s.nivel !== null)
  const [cuando, setCuando] = useState<Cuando>({ dias: [], rango: null })
  const [vista, setVista] = useState(leerVistaCerca)
  const [zona, setZona] = useState<string | null>(null)
  const filtrando = cuando.dias.length > 0 || !!cuando.rango
  const encaja = (p: Plan) =>
    (!cuando.dias.length || cuando.dias.includes(claveDe(new Date(HOY.getFullYear(), HOY.getMonth(), HOY.getDate() + p.dia)))) && (!cuando.rango || enRango(p.hora, cuando.rango))
  // 1.1 de app core: lo que organiza o comparte quien bloqueaste no se ve, ni en la lista ni en el mapa.
  const bloqueadas = useDatos((s) => s.bloqueos).filter((b) => b.de === YO).map((b) => b.a)
  const visible = (p: Plan) => !bloqueadas.some((b) => QUIEN_PLAN[p.id] === b)
  const planes = (sinPlanes ? PLANES.filter((p) => p.id === 'funcional') : PLANES).filter(visible).map((p) => ({ ...p, quien: nombreVisible(p.quien, conCuenta) }))
  const ordenados = filtrando ? [...planes.filter(encaja), ...planes.filter((p) => !encaja(p))] : planes
  const n = planes.filter(encaja).length
  const mapa = vista === 'Mapa'
  // En el mapa, solo lo de los días elegidos; las luces, una por zona con su número.
  const enMapa = planes.filter(encaja)
  const zonas = ZONAS.map((z) => ({ ...z, planes: enMapa.filter((p) => z.planes.includes(p.id)).length })).filter((z) => z.planes > 0)
  const zonaTocada = zonas.find((z) => z.id === zona) ?? null
  const hoja = [...enMapa.filter((p) => !zonaTocada || ZONAS.find((z) => z.id === zonaTocada.id)!.planes.includes(p.id))].sort((a, b) => a.minutos - b.minutos)
  const abrir = (p: Plan) => {
    if (!p.ruta) return
    usePiloto.getState().set({ modo: p.id === 'caminata' ? 'grupo' : 'pareja' })
    navegar(p.ruta)
  }
  const proponer = <Tecla variante="principal" icono={<Plus size={18} strokeWidth={1.5} />} onClick={() => navegar('/piloto/1/proponer-plan')}>Proponer un plan</Tecla>

  return (
    <Movil cabecera={CABECERA_CERCA} nav="CERCA" pie={sinPlanes && !mapa ? proponer : undefined}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Titulo tam={34}>Cerca de ti</Titulo>
        <Interruptor
          compacto
          etiqueta="Ver como"
          opciones={['Lista', 'Mapa']}
          valor={vista}
          onCambio={(v) => {
            const elegida = v === 'Mapa' ? 'Mapa' : 'Lista'
            setVista(elegida)
            guardarVistaCerca(elegida)
          }}
        />
      </div>
      <SelectorCuando hoy={HOY} valor={cuando} onCambio={setCuando} planes={n} horaMax={18} plegado />
      {mapa ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 16 }}>
          <Mapa zonas={zonas} tocada={zonaTocada?.id ?? null} onTocar={setZona} />
          {hoja.length ? (
            <>
              <div className="hoja-cabecera">
                <span className="eti">POR CERCANÍA</span>
                <span className="eti eti-10 eti-3">
                  {zonaTocada ? zonaTocada.nombre : 'TODO EL MAPA'} · {hoja.length} {hoja.length === 1 ? 'PLAN' : 'PLANES'}
                </span>
              </div>
              {hoja.map((p) => <TarjetaPlan key={p.id} plan={p} onAbrir={() => abrir(p)} />)}
            </>
          ) : (
            <>
              <div className="hoja-cabecera">
                <span className="eti">PUNTOS {MARCA.toUpperCase()}</span>
                <span className="eti eti-10 eti-3">SIN PLANES ESTOS DÍAS</span>
              </div>
              <Texto>Estos días no hay planes en el mapa. En cualquier punto {MARCA} puedes empezar uno.</Texto>
              <Tecla variante="principal" icono={<span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-lugar)' }} />} onClick={() => navegar('/piloto/1/proponer-plan')}>
                Proponer un plan aquí
              </Tecla>
            </>
          )}
        </div>
      ) : (
        <>
          {sinPlanes && (
            <>
              <span className="eti">ESTA SEMANA PUEDES EMPEZAR TÚ</span>
              <Texto>Propón un plan en un punto {MARCA} o únete a la sesión gratis del Ayuntamiento.</Texto>
            </>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 16 }}>
            {ordenados.map((p) => (
              <TarjetaPlan key={p.id} plan={{ ...p, fuera: filtrando && !encaja(p) }} onAbrir={() => abrir(p)} />
            ))}
          </div>
        </>
      )}
    </Movil>
  )
}

/** Saludo: fila a todo el ancho, play de 48 × 48 (alineado con la letra y las miniaturas, Instrumento v0.22), una línea fina y la duración en mono. */
function Saludo({ etiqueta, segundos }: { etiqueta: string; segundos: number }) {
  const [t, setT] = useState<number | null>(null)
  useEffect(() => {
    if (t === null) return
    if (t >= segundos) return
    const id = setTimeout(() => setT((v) => (v === null ? null : v + 1)), 1000)
    return () => clearTimeout(id)
  }, [t, segundos])
  return (
    <button type="button" className="saludo-fila" onClick={() => { suena.tecla(); setT(0) }} aria-label={`${etiqueta}, ${segundos} segundos`}>
      <span className="play"><Play size={14} strokeWidth={1.5} fill="currentColor" aria-hidden /></span>
      <span className="eti eti-10">{etiqueta.toUpperCase()}</span>
      <span className="linea" aria-hidden><span style={{ width: `${((t ?? 0) / segundos) * 100}%` }} /></span>
      <span className="eti eti-10 eti-3">0:{String(segundos).padStart(2, '0')}</span>
    </button>
  )
}

/** Plan en pareja y en grupo (con su ficha del entreno). */
export function Plan({ modo }: { modo: 'pareja' | 'grupo' }) {
  const navegar = useNavigate()
  const pareja = modo === 'pareja'
  const propuestaUsada = usePiloto((s) => s.propuestaUsada)
  // R15 de conexión: sin cuenta, iniciales; con cuenta, el nombre de pila.
  const conCuenta = usePiloto((s) => s.nivel !== null)
  const n = (t: string) => nombreVisible(t, conCuenta)
  const ejercicios = pareja ? EJERCICIOS_PAREJA : EJERCICIOS_GRUPO
  return (
    <Movil
      cabecera={<Cabecera atras="/piloto/1/cerca" tiempo titulo={pareja ? 'VIE · 8:00' : 'HOY · 16:30'} />}
      pie={
        <>
          {/* En pareja, contrapropuesta (R33 de conexión); en grupo, otro plan nuevo. */}
          {/* Una ronda por persona: tras usarla, la tecla desaparece (C13 de conexión). */}
          {!(pareja && propuestaUsada) && <Tecla onClick={() => navegar(pareja ? '/piloto/1/proponer' : '/piloto/1/proponer-plan')}>{pareja ? 'Proponer otra cosa' : 'Proponer otro plan'}</Tecla>}
          <Tecla variante="principal" onClick={() => { usePiloto.getState().set({ modo }); navegar('/piloto/1/cuenta') }}>Me apunto</Tecla>
        </>
      }
    >
      <Titulo>{pareja ? 'Fuerza en las máquinas' : 'Caminata por el pinar'}</Titulo>
      <Lugar>{pareja ? 'DEHESA · GIMNASIO AL AIRE LIBRE · 6 MIN' : 'DEHESA DE NAVALCARBÓN · CAMINO · 8 MIN'}</Lugar>
      <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, color: 'var(--color-tinta-2)' }}>
        <Lock size={14} strokeWidth={1.5} aria-hidden /> El punto exacto lo ves al apuntarte
      </span>
      <div className="modulo quien-va">
        <div className="modulo-fila" style={{ alignItems: 'flex-start', gap: 12 }}>
          <span className="inicial inicial-fila">{pareja ? 'A' : 'L'}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {pareja ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="eti">{n('ANA')}</span>
                <SelloComprobada onAbrir={() => navegar('/piloto/1/por-que?sin-plan')} />
              </span>
            ) : (
              <span className="eti" style={{ minHeight: 24, display: 'flex', alignItems: 'center' }}>{n('LUCÍA ORGANIZA')}</span>
            )}
            <span style={{ fontSize: 16 }}>{pareja ? 'Alondra charlatana · café después' : 'Alondra charlatana · 31 sesiones'}</span>
            <span className="eti eti-10 eti-3 cifras-fila">{(pareja ? ['12 SESIONES', '4 REPITEN', 'PUNTUAL ×5'] : ['3 DE 6', 'ACTIVO']).map((d) => <span key={d}>{d}</span>)}</span>
          </div>
        </div>
        <Saludo etiqueta={pareja ? 'SU SALUDO' : n('SALUDO DE LUCÍA')} segundos={pareja ? 14 : 11} />
      </div>
      <Onda tramos={pareja ? ENTRENO_PAREJA : ENTRENO_GRUPO} modo="plan" inicio={pareja ? '8:00' : '16:30'} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 12 }}>
        {ejercicios.map((e) => (
          <FilaEjercicio key={e.nombre} nombre={e.nombre} dosis={e.dosis} pose={e.pose} onAbrir={() => e.pose === POSES.sentadilla_lado && navegar('/piloto/1/ejercicio')} />
        ))}
        {pareja && (
          <button type="button" className="enlace" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15 }} onClick={() => navegar('/piloto/1/por-que?sin-plan')}>
            <ShieldCheck size={16} strokeWidth={1.5} aria-hidden />Cómo cuidamos los planes en pareja
          </button>
        )}
      </div>
    </Movil>
  )
}

export function EjercicioAbierto() {
  const conCuenta = usePiloto((s) => s.nivel !== null)
  return (
    <Movil cabecera={<Cabecera atras={true} titulo="EL ENTRENO" menu={false} derecha={<span className="eti eti-11" style={{ minWidth: 44, textAlign: 'right', paddingRight: 10, whiteSpace: 'nowrap' }}>2 / 3</span>} />}>
      <Titulo>Sentadilla con peso</Titulo>
      <span className="eti eti-10 eti-3">3 × 10 · CADA CUAL SU VARIANTE</span>
      <div style={{ paddingBottom: 20 }}>
        <TarjetaEjercicio
          poses={{ lado: POSES.sentadilla_lado, frente: POSES.sentadilla_frente }}
          consigna="Rodilla en la línea del pie"
          variantes={[
            { quien: 'Tú', inicial: 'TÚ', nombre: 'Con peso', consigna: 'Baja como si te sentaras, pecho alto, rodillas en la línea del pie.' },
            { quien: nombreVisible('Ana', conCuenta), inicial: 'A', nombre: 'A la silla', consigna: 'Baja hasta rozar la silla y sube empujando el suelo.' },
          ]}
        />
      </div>
    </Movil>
  )
}

/** Registro 1 de 2: la cuenta. Primero la tecla de la plataforma (Google en Android, Apple en iOS). */
export function Cuenta() {
  const navegar = useNavigate()
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
  // Después de entrar, «¿Cómo te llamamos?» (app core 2.3). En la demo, Google trae el nombre; Apple y el correo, no.
  const seguir = (nombrePila = '') => {
    usePiloto.getState().set({ nombrePila })
    navegar('/piloto/1/como-te-llamamos')
  }
  const teclas = [
    <Tecla key="g" onClick={() => seguir(NOMBRE_DEMO_GOOGLE)} style={{ justifyContent: 'center' }}><span className="con-logo"><LogoGoogle />Continuar con Google</span></Tecla>,
    <Tecla key="a" onClick={() => seguir()} style={{ justifyContent: 'center' }}><span className="con-logo"><LogoApple />Continuar con Apple</span></Tecla>,
  ]
  return (
    <Movil cabecera={<Cabecera atras={true} menu={false} titulo={<PasosRegistro actual={1} />} />}>
      <span className="eti eti-10 eti-3">1 DE 2 · CUENTA</span>
      <Titulo>Entra con un toque</Titulo>
      <Texto>Para guardar tu plan y avisarte. Sin teléfono y sin contraseñas.</Texto>
      {ios ? teclas.reverse() : teclas}
      <p className="texto" style={{ fontSize: 15 }}>
        Al seguir aceptas la <a href="/privacidad" style={{ color: 'var(--color-tinta)' }}>política de privacidad</a>, las <a href="/aviso-legal" style={{ color: 'var(--color-tinta)' }}>condiciones</a> y las <Link to="/piloto/4/normas?registro" style={{ color: 'var(--color-tinta)' }}>normas</Link>
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }} aria-hidden>
        <span style={{ flex: 1, height: 1, background: 'var(--color-linea)' }} />
        <span className="eti eti-10 eti-3">O CON TU CORREO</span>
        <span style={{ flex: 1, height: 1, background: 'var(--color-linea)' }} />
      </div>
      <EnlaceMagico />
    </Movil>
  )
}

/** En la demo, el nombre que «trae» Google (piloto v0.6): Ana y Lucía ya son otras personas del piloto. */
const NOMBRE_DEMO_GOOGLE = 'Alex'
const NO_GUARDADO = 'No hemos podido guardarlo. Prueba otra vez en un rato.'

/** ¿Hay sesión de Supabase? Solo en modo `real` y sin el panel de demo (AC4). */
function useSesionReal(): boolean {
  const demo = useDemo((s) => s.activo)
  return modoDatos() === 'real' && !demo
}

/**
 * «¿Cómo te llamamos?» (app core 2.3, D7 y D8): parte de «1 de 2 · Cuenta», no un paso nuevo (R16 de conexión).
 * El nombre de pila y la única tecla en tinta, «TENGO 18 O MÁS · SEGUIR» (R3 de Instrumento). En `real`, es la
 * vuelta del enlace mágico: si ya hay perfil pasa al nivel; si no, al pulsar se crea con `mayor_de_edad`.
 */
export function ComoTeLlamamos() {
  const navegar = useNavigate()
  const real = useSesionReal()
  // En `real`, vacío (Apple y el enlace mágico) o el de Google; el «Alex» de la tienda es solo de la demo (2.3).
  const [nombre, setNombre] = useState(() => (real ? '' : usePiloto.getState().nombrePila))
  const [error, setError] = useState<ErrorNombre | null>(null)
  const [noGuardado, setNoGuardado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  useEffect(() => {
    if (!real) return
    let vivo = true
    void (async () => {
      if (!(await datosReales.cuenta())) return
      if (await datosReales.miPerfil()) return void (vivo && navegar('/piloto/1/nivel', { replace: true }))
      const deGoogle = await datosReales.nombreDeLaCuenta()
      if (vivo && deGoogle) setNombre((n) => n || deGoogle) // no pisa lo que ya se haya escrito
    })().catch(() => {})
    return () => { vivo = false }
  }, [real, navegar])
  const seguir = async (e: FormEvent) => {
    e.preventDefault()
    const fallo = errorNombre(nombre)
    setError(fallo)
    setNoGuardado(false)
    if (fallo) return
    const limpio = limpiarNombre(nombre)
    if (real) {
      setEnviando(true)
      try {
        await datosReales.crearPerfil({ nombrePila: limpio, mayorDeEdad: true })
      } catch {
        setNoGuardado(true)
        return
      } finally {
        setEnviando(false)
      }
    }
    suena.tecla()
    usePiloto.getState().set({ nombrePila: limpio })
    navegar('/piloto/1/nivel')
  }
  return (
    <Movil cabecera={<Cabecera atras={true} menu={false} titulo={<PasosRegistro actual={1} />} />}>
      <form onSubmit={seguir} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'inherit' }}>
        <span className="eti eti-10 eti-3">1 DE 2 · CUENTA</span>
        <Titulo>¿Cómo te llamamos?</Titulo>
        <Texto>Solo tu nombre, sin apellidos. Es lo que ven las personas con las que quedas.</Texto>
        <Campo
          etiqueta="Nombre de pila"
          autoComplete="given-name"
          maxLength={MAX_NOMBRE}
          value={nombre}
          onChange={(e) => { setNombre(e.target.value); setError(null) }}
          error={error ? TEXTO_ERROR_NOMBRE[error] : undefined}
        />
        {/* Un fallo de red no es del nombre: va en su propia zona viva, siempre montada, como en el enlace mágico. */}
        <div role="alert" className={noGuardado ? 'campo-error' : undefined}>
          {noGuardado && <><AlertCircle size={16} strokeWidth={1.5} aria-hidden />{NO_GUARDADO}</>}
        </div>
        <Tecla type="submit" variante="principal" icono={null} disabled={enviando} aria-busy={enviando}>
          {/* En una línea a 360 y a 390 px (app core v0.10). */}
          <span style={{ whiteSpace: 'nowrap' }}>Tengo 18 o más · Seguir</span>
        </Tecla>
        <Texto tenue>{MARCA} es solo para personas adultas.</Texto>
      </form>
    </Movil>
  )
}

const TEXTO_ENLACE: Record<Exclude<ResultadoEnlace, 'enviado'>, string> = {
  correo: 'Revisa el correo.',
  error: 'No hemos podido mandarlo. Prueba otra vez en un rato.',
}

/**
 * «O con tu correo» (app core 2.2). Con el modo `real`, manda el correo de Supabase (enlace y código, antes de quedar 1)
 * y pasa a «Revisa tu correo». En `demo`, o con el panel de demo activo (`?demo`, AC4), pasa sin mandar nada.
 * Los mensajes van en una zona viva que está siempre montada, para que el lector de pantalla los anuncie.
 */
function EnlaceMagico() {
  const navegar = useNavigate()
  const [correo, setCorreo] = useState('')
  const [resultado, setResultado] = useState<ResultadoEnlace | null>(null)
  const [enviando, setEnviando] = useState(false)
  const real = useSesionReal()
  // Enviado el correo (enlace y código), «Revisa tu correo» (antes de quedar, 1). En `demo` no se manda nada.
  const aRevisar = () => navegar('/piloto/1/revisa-tu-correo', { state: { correo: correo.trim(), enviadoEn: Date.now() } satisfies EstadoRevisa })
  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (!real) return aRevisar()
    setResultado(null)
    setEnviando(true)
    try {
      const r = await datosReales.entrarConCorreo(correo)
      if (r === 'enviado') return aRevisar()
      setResultado(r)
    } finally {
      setEnviando(false)
    }
  }
  return (
    <form onSubmit={enviar} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'inherit' }}>
      <Campo
        etiqueta="Correo"
        type="email"
        placeholder="tu@correo.es"
        autoComplete="email"
        value={correo}
        onChange={(e) => {
          setCorreo(e.target.value)
          setResultado(null)
        }}
        error={resultado === 'correo' ? TEXTO_ENLACE.correo : undefined}
      />
      <Tecla type="submit" disabled={enviando} aria-busy={enviando}>Enviarme un enlace</Tecla>
      <div>
        <div role="alert" className={resultado === 'error' ? 'campo-error' : undefined}>
          {resultado === 'error' && <><AlertCircle size={16} strokeWidth={1.5} aria-hidden />{TEXTO_ENLACE.error}</>}
        </div>
        {!resultado && <Texto tenue>Los avisos de tus planes te llegan por notificación o por correo.</Texto>}
      </div>
    </form>
  )
}

type EstadoRevisa = { correo: string; enviadoEn: number }
const TEXTO_CODIGO: Record<Exclude<ResultadoCodigo, 'dentro'>, string> = {
  mal: `Ese código no es. Revisa las ${CIFRAS_CODIGO} cifras.`,
  caducado: 'Ese código ya caducó. Te mandamos otro.',
  error: 'No hemos podido comprobarlo. Prueba otra vez en un rato.',
}
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/**
 * «Revisa tu correo» (antes de quedar, 1): el mismo correo trae el enlace y un código. El código entra solo al llegar a
 * sus cifras, sin tecla (en iPhone con Mail aparece encima del teclado: `autocomplete="one-time-code"`). «REENVIAR»,
 * desactivada 60 s con la cuenta atrás en azul (R17 de Instrumento). Un código caducado se reenvía solo.
 * En `demo`, cualquier código de 6 cifras entra.
 */
export function RevisaTuCorreo() {
  const navegar = useNavigate()
  const real = useSesionReal()
  const estado = useLocation().state as EstadoRevisa | null
  const correo = estado?.correo || (real ? '' : 'tu@correo.es')
  const [codigo, setCodigo] = useState('')
  const [fallo, setFallo] = useState<Exclude<ResultadoCodigo, 'dentro'> | null>(null)
  const [comprobando, setComprobando] = useState(false)
  const [enviadoEn, setEnviadoEn] = useState(() => estado?.enviadoEn ?? Date.now())
  const [ahora, setAhora] = useState(() => Date.now())
  const espera = Math.max(0, REENVIO_S - Math.floor((ahora - enviadoEn) / 1000))
  useEffect(() => {
    if (espera === 0) return
    const id = setTimeout(() => setAhora(Date.now()), 1000)
    return () => clearTimeout(id)
  }, [espera, ahora])
  if (!correo) return <Navigate to="/piloto/1/cuenta" replace />

  const dentro = () => {
    usePiloto.getState().set({ nombrePila: '' })
    navegar('/piloto/1/como-te-llamamos')
  }
  const reenviar = async () => {
    suena.tecla()
    if (real && (await datosReales.entrarConCorreo(correo)) !== 'enviado') return setFallo('error')
    const t = Date.now()
    setEnviadoEn(t)
    setAhora(t)
    setCodigo('')
  }
  const probar = async (c: string) => {
    if (!real) return dentro()
    setComprobando(true)
    try {
      const r = await datosReales.entrarConCodigo(correo, c, enviadoEn)
      if (r === 'dentro') return dentro()
      setFallo(r)
      if (r === 'caducado') await reenviar()
    } finally {
      setComprobando(false)
    }
  }
  return (
    <Movil cabecera={<Cabecera atras="/piloto/1/cuenta" menu={false} titulo={<PasosRegistro actual={1} />} />}>
      <span className="eti eti-10 eti-3">1 DE 2 · CUENTA</span>
      <Titulo>Revisa tu correo</Titulo>
      <Texto>Te hemos mandado un código a {correo}. Escríbelo aquí o toca el enlace del correo.</Texto>
      <Campo
        etiqueta="Código"
        autoFocus
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern="[0-9]*"
        className="campo-codigo"
        value={codigo}
        disabled={comprobando}
        aria-busy={comprobando}
        onChange={(e) => {
          const c = leerCodigo(e.target.value)
          setCodigo(c)
          setFallo(null)
          if (c.length === CIFRAS_CODIGO) void probar(c)
        }}
        error={fallo ? TEXTO_CODIGO[fallo] : undefined}
      />
      <span className="eti eti-10 eti-3">¿NO LLEGA? MIRA EN SPAM</span>
      <div className="teclas-fila">
        <Tecla disabled={espera > 0} onClick={() => void reenviar()} aria-label={espera > 0 ? `Reenviar, en ${espera} segundos` : 'Reenviar'}>
          Reenviar{espera > 0 && ' '}{espera > 0 && <span aria-hidden style={{ color: 'var(--color-tiempo)' }}>{mmss(espera)}</span>}
        </Tecla>
        <Tecla onClick={() => navegar('/piloto/1/cuenta')}>Cambiar correo</Tecla>
      </div>
    </Movil>
  )
}

const NIVELES: [string, string, NivelId][] = [
  ['Activo', 'CAMINAR, MOVERME', 'activo'],
  ['En marcha', 'TROTE SUAVE', 'en_marcha'],
  ['En forma', 'FUNCIONAL', 'en_forma'],
  ['Potencia', 'HYROX, PÁDEL', 'potencia'],
  ['Élite', 'CROSSFIT', 'elite'],
]

/** Registro 2 de 2: el nivel con su nombre (R12). Al elegir pasa sola: en grupo, a «Estás dentro»; en pareja, a «Tu sitio está guardado» si el plan pide identidad, o a «Plan hecho». */
export function Nivel() {
  const navegar = useNavigate()
  const { nivel, set, modo } = usePiloto()
  const real = useSesionReal()
  const [noGuardado, setNoGuardado] = useState(false)
  const elegir = async (n: string, id: NivelId) => {
    suena.tecla()
    set({ nivel: n })
    setNoGuardado(false)
    // En `real`, el perfil nació sin nivel en «¿Cómo te llamamos?»: aquí se guarda; si no se guarda, no se avanza (2.3).
    if (real) {
      try {
        await datosReales.cambiarNivel(id)
      } catch {
        setNoGuardado(true)
        return
      }
    }
    // En grupo, «Estás dentro». En pareja, la comprobación solo si el plan la pide y aún no la tienes (conexión v0.12).
    setTimeout(() => navegar(modo === 'grupo' ? '/piloto/1/dentro' : trasApuntarseEnPareja(usePiloto.getState())), 450)
  }
  return (
    <Movil cabecera={<Cabecera atras={true} menu={false} titulo={<PasosRegistro actual={2} />} />}>
      <span className="eti eti-10 eti-3">2 DE 2 · NIVEL</span>
      <Titulo>¿Cómo estás hoy?</Titulo>
      <Texto>Hoy, no siempre. Lo puedes cambiar cuando quieras.</Texto>
      <div role="radiogroup" aria-label="Tu nivel hoy" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {NIVELES.map(([n, d, id]) => {
          const on = nivel === n
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={on}
              className={`tecla tecla-nivel ${on ? 'enclavada' : ''}`}
              onClick={() => void elegir(n, id)}
            >
              <Led color={on ? 'gente' : 'nivel'} />
              {n}
              <span className="desc">{d}</span>
            </button>
          )
        })}
      </div>
      <div role="alert" className={noGuardado ? 'campo-error' : undefined}>
        {noGuardado && <><AlertCircle size={16} strokeWidth={1.5} aria-hidden />{NO_GUARDADO}</>}
      </div>
    </Movil>
  )
}


/** Estás dentro (grupo, clase o sesión municipal: sin comprobar la identidad). El anillo se enciende entero con el acorde. */
export function Dentro() {
  return (
    <Movil
      cabecera={<Cabecera atras="/piloto/1/cerca" menu={false} titulo="VOLVER A CERCA" />}
      pie={<Tecla variante="principal" icono="check" onClick={calendario}>Añadir al calendario</Tecla>}
    >
      <AvisoGrupoBloqueo quien={QUIEN_PLAN.caminata!} />
      {/* Sin «Grabar mi saludo» (aún sin pantalla en Paper), el conjunto se centra en el alto: margin-block auto no recorta si no cabe. */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBlock: 'auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center' }}>
          <AnilloEncendido etiqueta="Hoy a las 16:30">
            <span className="eti eti-10 eti-3">HOY</span>
            <span className="cifra" style={{ fontSize: 50 }}>16:30</span>
          </AnilloEncendido>
          <Titulo>Estás dentro.</Titulo>
          <Texto>Lucía te espera hoy a las 16:30, al empezar el camino de la Dehesa de Navalcarbón.</Texto>
        </div>
        <PuntoExacto sitio="Inicio del camino" detalle="DEHESA · 8 MIN ANDANDO" />
      </div>
    </Movil>
  )
}
