import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Play } from 'lucide-react'
import { AnilloFin, FiguraLuces, Interruptor, Led, Onda, POSES, decir, suena, Tecla, useMovimientoReducido } from '@/ds'
import { encuadrar, fotogramaAlPorcentaje, type Pose } from '@/ds/figura'
import { PROVISIONALES } from '@/ds/provisionales'
import { usePiloto } from './estado'
import { ENTRENO_PAREJA } from './datos'
import { Cabecera, Movil, Texto, Titulo } from './ui'

const lado = POSES.sentadilla_lado
const ENCUADRE = encuadrar(lado, 150, 170)
/** Pantalla alta (serie): ocupa el hueco hasta las teclas. */
const ENCUADRE_ALTO = encuadrar(lado, 150, 250)
/** «A la silla»: el 55 % de la bajada (R14 de Instrumento, variante de Ana). */
const SILLA = fotogramaAlPorcentaje(lado, 0.55)

/** Cuenta atrás en segundos; se para con `pausada`. */
function useCuenta(desde: number, pausada = false, alAcabar?: () => void) {
  const [s, setS] = useState(desde)
  const acabar = useRef(alAcabar)
  useEffect(() => {
    acabar.current = alAcabar
  })
  useEffect(() => {
    if (pausada) return
    const id = setInterval(() => {
      setS((v) => {
        if (v <= 1) {
          clearInterval(id)
          acabar.current?.()
          return 0
        }
        return v - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [pausada])
  return s
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

type Figura = { pose: Pose; nombre: string; silla?: boolean; espejo?: boolean; quieta?: boolean }

/** La pantalla del entreno: cifra grande, una línea de meta en mono (dos como mucho) y los dos muñecos a la vez (R14). */
function PantallaEntreno({ cifra, meta, figuras, pausada, etiqueta, alta, siguiente }: { cifra: string; meta: string; figuras: Figura[]; pausada?: boolean; etiqueta?: string; alta?: boolean; siguiente?: string }) {
  const alto = alta ? 250 : 170
  const encuadre = alta ? ENCUADRE_ALTO : ENCUADRE
  return (
    <section className="pantalla sobre-pantalla" aria-label={etiqueta ?? 'Pantalla del entreno'} style={alta ? { flex: '1 1 auto', justifyContent: 'space-between' } : undefined}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
        <span className="cifra" style={{ fontSize: 56, lineHeight: '52px', color: 'var(--color-pantalla-texto)' }}>{cifra}</span>
        <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)', whiteSpace: 'pre-line', paddingBottom: 4, minWidth: 0 }}>{meta}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        {figuras.map((f) => (
          <div key={f.nombre} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
            {f.pose === lado ? (
              <FiguraLuces pose={lado} modo="bucle" pausada={pausada || f.quieta} ancho={150} alto={alto} encuadre={encuadre} silla={f.silla} profundidad={f.silla ? 0.55 : undefined} fotograma={f.silla && (pausada || f.quieta) ? SILLA : undefined} />
            ) : (
              <FiguraLuces pose={f.pose} ancho={150} alto={alto} espejo={f.espejo} etiqueta={`${f.nombre} (pose provisional)`} />
            )}
            <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>{f.nombre}</span>
          </div>
        ))}
      </div>
      {/* Lo que viene, dentro de la pantalla y abajo: solo en la última serie del ejercicio (Instrumento v0.18). */}
      {siguiente && (
        <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-pantalla-texto-3)', borderTop: '1px solid var(--color-luz-apagada-pantalla)', paddingTop: 10 }}>
          <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-pantalla-apagado)' }} />
          {siguiente}
        </span>
      )}
    </section>
  )
}

const PAR_SENTADILLA = (tu: string): Figura[] => [
  { pose: lado, nombre: `TÚ · ${tu}` },
  { pose: lado, nombre: 'ANA · A LA SILLA', silla: true },
]

function Entreno({ titulo, minuto, children, pie, cabecera }: { titulo: string; minuto: number; children: ReactNode; pie: ReactNode; cabecera?: string }) {
  return (
    <Movil cabecera={<Cabecera titulo={cabecera ?? 'TÚ + ANA · A LA VEZ'} />} pie={pie}>
      <Onda tramos={ENTRENO_PAREJA} modo="durante" minuto={minuto} />
      <Titulo>{titulo}</Titulo>
      {children}
    </Movil>
  )
}

/** 01 · ¿A punto? */
export function APunto() {
  const navegar = useNavigate()
  const anaAPunto = usePiloto((s) => s.anaAPunto)
  const [yo, setYo] = useState(false)
  useEffect(() => {
    if (yo && anaAPunto) {
      const id = setTimeout(() => {
        suena.sube()
        navegar('/piloto/3/calentar')
      }, 700)
      return () => clearTimeout(id)
    }
  }, [yo, anaAPunto, navegar])
  const fila = (inicial: string, nombre: string, estado: string, on: boolean) => (
    <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="inicial" style={{ width: 32, height: 32, fontSize: 10.5 }}>{inicial}</span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="eti">{nombre}</span>
          <span className="eti eti-10" style={{ color: on ? 'var(--color-tinta)' : 'var(--color-tinta-3)' }}>{estado}</span>
        </span>
      </span>
      <Led color={on ? 'gente' : 'apagado'} tam={7} />
    </div>
  )
  return (
    <Movil cabecera={<Cabecera titulo="TÚ + ANA · A LA VEZ" />} pie={<Tecla variante="principal" icono="check" enclavada={yo} onClick={() => setYo(true)}>A punto</Tecla>}>
      <Titulo>¿A punto?</Titulo>
      <Texto>Empezamos cuando Ana y tú pulséis «A punto». La voz marca el mismo ritmo para ti y para Ana.</Texto>
      {fila('TÚ', 'TÚ · CON PESO', yo ? 'PULSASTE «A PUNTO»' : 'FALTA TU «A PUNTO»', yo)}
      {fila('A', 'ANA · A LA SILLA', anaAPunto ? 'PULSÓ «A PUNTO»' : 'FALTA SU «A PUNTO»', anaAPunto)}
      <Texto tenue>Tú y Ana veis cada variante con su nombre. Se puede cambiar en cualquier pausa.</Texto>
    </Movil>
  )
}

/** 02 · Calentar: sin contar, voz suave. */
export function Calentar() {
  const navegar = useNavigate()
  const s = useCuenta(252)
  return (
    <Entreno titulo="Calentar · sentadilla al aire" minuto={2 + (252 - s) / 60} pie={<><Tecla onClick={() => navegar('/piloto/3/pausa')}>Pausa</Tecla><Tecla variante="principal" icono="check" onClick={() => { suena.sube(); navegar('/piloto/3/serie') }}>Siguiente</Tecla></>}>
      <PantallaEntreno cifra={mmss(s)} meta={'QUEDAN · SIN CONTAR\nVOZ SUAVE'} figuras={PAR_SENTADILLA('LIBRE')} />
    </Entreno>
  )
}

const NUMEROS = ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez']

/** 03 · Serie en curso: la voz cuenta al ritmo de la repetición (3 s), las dos personas a la vez. */
export function Serie() {
  const navegar = useNavigate()
  const reducido = useMovimientoReducido()
  const { serie, variante } = usePiloto()
  const [rep, setRep] = useState(1)
  useEffect(() => {
    decir(NUMEROS[0])
    const id = setInterval(() => {
      setRep((r) => {
        const n = Math.min(10, r + 1)
        if (n !== r) decir(NUMEROS[n - 1])
        return n
      })
    }, 3000)
    return () => clearInterval(id)
  }, [])
  const meta = reducido ? '/ 10 · MOVIMIENTO REDUCIDO\nQUIETOS' : `/ 10 · SERIE ${serie} DE 3 · VOZ 3 S`
  return (
    <Entreno
      titulo="Sentadilla con peso"
      minuto={10 + serie}
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/3/pausa')}>Pausa</Tecla>
          <Tecla variante="principal" icono="check" onClick={() => navegar(serie >= 3 ? '/piloto/3/cambio' : '/piloto/3/descanso')}>Serie hecha</Tecla>
        </>
      }
    >
      {/* El hueco hasta PAUSA lo llena la pantalla alta (revisión de José, 2 dic). */}
      <PantallaEntreno cifra={String(rep).padStart(2, '0')} meta={meta} figuras={PAR_SENTADILLA(variante)} alta siguiente={serie >= 3 ? 'SIGUIENTE · RETO: PLANCHA · 30 S' : undefined} />
    </Entreno>
  )
}

/** 04 · Descanso: la primera persona que pulsa «Serie hecha» lo abre para las dos (motor 1.7). */
export function Descanso() {
  const navegar = useNavigate()
  const { serie, variante, set } = usePiloto()
  const [extra, setExtra] = useState(0)
  const siguiente = () => {
    set({ serie: serie + 1 })
    navegar('/piloto/3/serie')
  }
  const s = useCuenta(45 + extra, false, siguiente)
  return (
    <Entreno
      titulo="Descanso"
      minuto={10 + serie}
      pie={
        <>
          <Tecla onClick={() => setExtra((e) => e + 15)}>Un momento · +15 s</Tecla>
          <Tecla variante="principal" icono="check" onClick={siguiente}>Empezar la serie {serie + 1}</Tecla>
        </>
      }
    >
      <PantallaEntreno cifra={mmss(s)} meta={`SIGUE · SERIE ${serie + 1} DE 3`} figuras={PAR_SENTADILLA(variante).map((f) => ({ ...f, quieta: true }))} />
      <span style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <span style={{ paddingTop: 7 }}><Led color="gente" tam={7} /></span>
        <Texto>Ana terminó la serie: descanso para ti y para Ana. Si lo necesitas, pide un momento.</Texto>
      </span>
    </Entreno>
  )
}

/** 05 · Cambio de ejercicio: una repetición y parada; «▶ OTRA VEZ» aparte. */
export function Cambio() {
  const navegar = useNavigate()
  const [rep, setRep] = useState(0)
  useEffect(() => suena.sube(), [])
  return (
    <Movil cabecera={<Cabecera titulo="EJERCICIO 2 DE 3" />} pie={<Tecla variante="principal" onClick={() => { suena.barrido(); navegar('/piloto/3/reto') }}>Empezar</Tecla>}>
      <span className="eti eti-10 eti-3">SIGUIENTE</span>
      <Titulo>Remo de pie</Titulo>
      <span className="eti eti-10 eti-3">3 × 12 · CADA CUAL SU VARIANTE</span>
      <button type="button" className="pantalla sobre-pantalla" style={{ border: 0, cursor: 'pointer', textAlign: 'left' }} onClick={() => setRep((r) => r + 1)} aria-label="Otra vez">
        <span className="pantalla-cabecera">
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Led color="gente" tam={7} cuadrado /><span className="eti">LADO</span></span>
          <span className="eti">RITMO 3 S</span>
        </span>
        <span style={{ display: 'flex', justifyContent: 'center' }}>
          <FiguraLuces key={rep} pose={PROVISIONALES.remo} modo="una_repeticion" ancho={300} alto={220} etiqueta="Remo de pie (pose provisional)" />
        </span>
        <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto)', whiteSpace: 'pre-line' }}>{'TÚ · CON GOMA\nANA · SENTADA'}</span>
          <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)', display: 'inline-flex', gap: 5, alignItems: 'center' }}><Play size={10} strokeWidth={1.5} fill="currentColor" aria-hidden />OTRA VEZ</span>
        </span>
      </button>
      <Texto>Hace una repetición y se para. Empezáis a la vez cuando suene la voz.</Texto>
    </Movil>
  )
}

/** 06 · Ajustar la variante: cada persona la suya, por su nombre (R14, R19). */
export function Variante() {
  const navegar = useNavigate()
  const { variante, set } = usePiloto()
  return (
    <Movil cabecera={<Cabecera atras="/piloto/3/pausa" titulo="EN PAUSA · SENTADILLA" />} pie={<Tecla variante="principal" onClick={() => navegar('/piloto/3/serie')}>Seguir</Tecla>}>
      <Titulo>Tu variante</Titulo>
      <Texto>Tú ajustas la tuya y Ana, la suya. Ana solo ve el nombre de la tuya.</Texto>
      <span className="eti">TÚ</span>
      <Interruptor etiqueta="Tu variante" opciones={['A LA SILLA', 'LIBRE', 'CON PESO']} valor={variante} onCambio={(v) => set({ variante: v })} />
      <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span className="inicial" style={{ width: 28, height: 28 }}>A</span><span className="eti">ANA · A LA SILLA</span></span>
        <span className="eti eti-10 eti-3">LA ELIGE ANA</span>
      </div>
    </Movil>
  )
}

/** 07 · Pausa: Ana lo ve. «EN PAUSA» una sola vez. */
export function Pausa() {
  const navegar = useNavigate()
  const { serie, variante } = usePiloto()
  return (
    <Entreno
      titulo="Sentadilla con peso"
      minuto={10 + serie}
      cabecera="EN PAUSA · ANA LO VE"
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/3/variante')}>Ajustar mi variante</Tecla>
          <Tecla onClick={() => navegar('/piloto/3/terminar-antes')}>Terminar antes</Tecla>
          <Tecla variante="principal" icono="check" onClick={() => navegar('/piloto/3/serie')}>Seguir</Tecla>
        </>
      }
    >
      <PantallaEntreno cifra="02" meta={`/ 10 · SERIE ${serie} DE 3`} figuras={PAR_SENTADILLA(variante)} pausada />
    </Entreno>
  )
}

/** 08 · Reto cooperativo: plancha chocando manos, a la vez. */
export function Reto() {
  const navegar = useNavigate()
  const s = useCuenta(30, false, () => suena.sube())
  return (
    <Entreno titulo="Reto: plancha chocando manos" minuto={21} pie={<><Tecla onClick={() => navegar('/piloto/3/pausa')}>Pausa</Tecla><Tecla variante="principal" icono="check" onClick={() => navegar('/piloto/3/estirar')}>Hecho</Tecla></>}>
      <PantallaEntreno
        cifra={mmss(s)}
        meta="/ 0:30 · A LA VEZ"
        figuras={[
          { pose: PROVISIONALES.plancha, nombre: 'TÚ · RODILLAS APOYADAS', espejo: true },
          { pose: PROVISIONALES.plancha, nombre: 'ANA · LIBRE' },
        ]}
      />
    </Entreno>
  )
}

/** 09 · Estirar con Ana (pose provisional: de pie, un brazo arriba). */
export function Estirar() {
  const navegar = useNavigate()
  const s = useCuenta(40)
  return (
    <Entreno titulo="Estirar con Ana" minuto={27} pie={<><Tecla onClick={() => navegar('/piloto/3/pausa')}>Pausa</Tecla><Tecla variante="principal" icono="check" onClick={() => navegar('/piloto/3/fin')}>Siguiente</Tecla></>}>
      <PantallaEntreno
        cifra={mmss(s)}
        meta={'POR LADO · RESPIRA LENTO\nVOZ LENTA'}
        figuras={[
          { pose: PROVISIONALES.estirar, nombre: 'TÚ' },
          { pose: PROVISIONALES.estirar, nombre: 'ANA' },
        ]}
      />
    </Entreno>
  )
}

/** 10 · Fin del entreno: el anillo entero y el acorde (sin confeti). */
export function Fin() {
  const navegar = useNavigate()
  useEffect(() => {
    const id = setTimeout(() => suena.fin(), 200)
    return () => clearTimeout(id)
  }, [])
  return (
    <Movil cabecera={<Cabecera titulo="8:30 · TÚ + ANA" />} pie={<Tecla variante="principal" onClick={() => navegar('/piloto/2/terminado')}>¿Cómo fue?</Tecla>}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, textAlign: 'center', paddingTop: 36 }}>
        <AnilloFin cifra="30" etiqueta="MINUTOS CON ANA" />
        <Titulo>Bien hecho.</Titulo>
        <Texto>Ahora, en un momento, cómo fue.</Texto>
      </div>
    </Movil>
  )
}

/** 11 · Terminar antes. */
export function TerminarAntes() {
  const navegar = useNavigate()
  return (
    <Entreno
      titulo="¿Tienes que irte?"
      minuto={18}
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/3/serie')}>Seguir entrenando</Tecla>
          <Tecla variante="principal" icono="check" onClick={() => navegar('/piloto/2/terminado')}>Terminar aquí</Tecla>
        </>
      }
    >
      <div className="modulo">
        <span style={{ fontSize: 17 }}>Lo hecho cuenta: 18 de 30 minutos.</span>
        <Texto tenue>Ana recibe un aviso sin explicaciones y puede seguir o terminar también.</Texto>
      </div>
    </Entreno>
  )
}
