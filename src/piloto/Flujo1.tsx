import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Lock, Play, Plus, ShieldCheck } from 'lucide-react'
import { Campo, FilaEjercicio, Interruptor, Led, Onda, SelectorCuando, suena, TarjetaEjercicio, TarjetaPlan, Tecla, POSES, type Cuando } from '@/ds'
import { claveDe, enRango } from '@/ds/cuando'
import { usePiloto, HOY } from './estado'
import { MARCA } from '@/lib/marca'
import { EJERCICIOS_GRUPO, EJERCICIOS_PAREJA, ENTRENO_GRUPO, ENTRENO_PAREJA, PLANES } from './datos'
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

/** Cerca (los tres estados): sin filtro, con filtro y sin planes. */
export function Cerca() {
  const navegar = useNavigate()
  const sinPlanes = usePiloto((s) => s.sinPlanes)
  const [cuando, setCuando] = useState<Cuando>({ dias: [], rango: null })
  const filtrando = cuando.dias.length > 0 || !!cuando.rango
  const encaja = (p: (typeof PLANES)[number]) =>
    (!cuando.dias.length || cuando.dias.includes(claveDe(new Date(HOY.getFullYear(), HOY.getMonth(), HOY.getDate() + p.dia)))) && (!cuando.rango || enRango(p.hora, cuando.rango))
  const planes = sinPlanes ? PLANES.filter((p) => p.id === 'funcional') : PLANES
  const ordenados = filtrando ? [...planes.filter(encaja), ...planes.filter((p) => !encaja(p))] : planes
  const n = planes.filter(encaja).length

  return (
    <Movil
      cabecera={CABECERA_CERCA}
      nav="CERCA"
      pie={
        sinPlanes ? (
          <Tecla variante="principal" icono={<Plus size={18} strokeWidth={1.5} />} onClick={() => navegar('/piloto/1/proponer-plan')}>Proponer un plan</Tecla>
        ) : undefined
      }
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Titulo tam={34}>Cerca de ti</Titulo>
        {/* El mapa aún no tiene pantalla en el piloto: «MAPA» se ve, pero no se puede elegir. */}
        <Interruptor compacto etiqueta="Ver como" opciones={['Lista', 'Mapa']} valor="Lista" desactivadas={['Mapa']} onCambio={() => undefined} />
      </div>
      <SelectorCuando hoy={HOY} valor={cuando} onCambio={setCuando} planes={n} horaMax={18} plegado />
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

/** Saludo: fila a todo el ancho, play de 44 × 44, una línea fina y la duración en mono. */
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
  const ejercicios = pareja ? EJERCICIOS_PAREJA : EJERCICIOS_GRUPO
  return (
    <Movil
      cabecera={<Cabecera atras="/piloto/1/cerca" tiempo titulo={pareja ? 'VIE · 8:00' : 'HOY · 16:30'} />}
      pie={
        <>
          {/* En pareja, contrapropuesta (R33 de conexión); en grupo, otro plan nuevo. */}
          <Tecla onClick={() => navegar(pareja ? '/piloto/1/proponer' : '/piloto/1/proponer-plan')}>{pareja ? 'Proponer otra cosa' : 'Proponer otro plan'}</Tecla>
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
        <div className="modulo-fila" style={{ alignItems: 'flex-start', gap: 14 }}>
          <span className="inicial" style={{ width: 40, height: 40, fontSize: 14 }}>{pareja ? 'A' : 'L'}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {pareja ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="eti">ANA</span>
                <button type="button" className="sello-identidad" onClick={() => { suena.tecla(); navegar('/piloto/1/por-que?sin-plan') }} aria-label="Identidad comprobada. Por qué se comprueba">
                  <Check size={12} strokeWidth={2} aria-hidden />IDENTIDAD COMPROBADA
                </button>
              </span>
            ) : (
              <span className="eti" style={{ minHeight: 24, display: 'flex', alignItems: 'center' }}>LUCÍA ORGANIZA</span>
            )}
            <span style={{ fontSize: 16 }}>{pareja ? 'Alondra charlatana · café después' : 'Alondra charlatana · 31 sesiones'}</span>
            <span className="eti eti-10 eti-3" style={{ letterSpacing: '0.02em' }}>{pareja ? '12 SESIONES · 4 REPITEN · PUNTUAL ×5' : '3 DE 6 · ACTIVO'}</span>
          </div>
        </div>
        <Saludo etiqueta={pareja ? 'SU SALUDO' : 'SALUDO DE LUCÍA'} segundos={pareja ? 14 : 11} />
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
            { quien: 'Ana', inicial: 'A', nombre: 'A la silla', consigna: 'Baja hasta rozar la silla y sube empujando el suelo.' },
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
  const seguir = () => navegar('/piloto/1/nivel')
  const teclas = [
    <Tecla key="g" onClick={seguir} style={{ height: 56, justifyContent: 'center' }}><span className="con-logo"><LogoGoogle />Continuar con Google</span></Tecla>,
    <Tecla key="a" onClick={seguir} style={{ height: 56, justifyContent: 'center' }}><span className="con-logo"><LogoApple />Continuar con Apple</span></Tecla>,
  ]
  return (
    <Movil cabecera={<Cabecera atras={true} menu={false} titulo={<PasosRegistro actual={1} />} />}>
      <span className="eti eti-10 eti-3">1 DE 2 · CUENTA</span>
      <Titulo>Entra con un toque</Titulo>
      <Texto>Para guardar tu plan y avisarte. Sin teléfono y sin contraseñas.</Texto>
      {ios ? teclas.reverse() : teclas}
      <p className="texto" style={{ fontSize: 15 }}>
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

/** Registro 2 de 2: el nivel con su nombre (R12). Al elegir pasa sola: en grupo, a «Estás dentro»; en pareja, a «Tu sitio está guardado» si el plan pide identidad, o a «Plan hecho». */
export function Nivel() {
  const navegar = useNavigate()
  const { nivel, set, modo } = usePiloto()
  return (
    <Movil cabecera={<Cabecera atras={true} menu={false} titulo={<PasosRegistro actual={2} />} />}>
      <span className="eti eti-10 eti-3">2 DE 2 · NIVEL</span>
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
                // En grupo, «Estás dentro». En pareja, la comprobación solo si el plan la pide y aún no la tienes (conexión v0.12).
                const { pideIdentidad, identidadComprobada } = usePiloto.getState()
                setTimeout(() => navegar(modo === 'grupo' ? '/piloto/1/dentro' : pideIdentidad && !identidadComprobada ? '/piloto/1/sitio' : '/piloto/1/plan-hecho'), 450)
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


/** Estás dentro (grupo, clase o sesión municipal: sin comprobar la identidad). El anillo se enciende entero con el acorde. */
export function Dentro() {
  return (
    <Movil
      cabecera={<Cabecera atras="/piloto/1/cerca" menu={false} titulo="VOLVER A CERCA" />}
      pie={<Tecla variante="principal" icono="check" onClick={calendario}>Añadir al calendario</Tecla>}
    >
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
