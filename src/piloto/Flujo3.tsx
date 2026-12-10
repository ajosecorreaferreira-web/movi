import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Anillo, AnilloFin, AnilloSemana, Canales, FiguraLuces, Interruptor, Led, MedidorLed, Onda, PASO_MEDIDOR, POSES, decir, suena, Tecla, useMovimientoReducido, useRepeticiones } from '@/ds'
import { encuadrar, type Modo, type Pose } from '@/ds/figura'
import { ADELANTO_SILLA, encuadreComo } from '@/ds/poses'
import { POSES_PILOTO } from './poses'
import { usePiloto } from './estado'
import { ENTRENO_PAREJA } from './datos'
import { lecturasDe, medidor, type Lectura, type Sesion } from './lecturas'
import { Cabecera, Movil, Texto, Titulo } from './ui'

const lado = POSES.sentadilla_lado
/** Tu muñeco, solo y grande (conexión v0.13, R22 de Instrumento). */
const GRANDE = { ancho: 280, alto: 240 }
const ENC_GRANDE = encuadrar(lado, GRANDE.ancho, GRANDE.alto)
/** «Ver los dos muñecos»: los dos muñecos, a la misma escala. */
const PAR = { ancho: 150, alto: 220 }
// Encuadre algo más estrecho que el lienzo: deja sitio a la silla de Ana, que queda detrás de la cadera.
const ENC_PAR = encuadrar(lado, PAR.ancho - 24, PAR.alto)
/** «A la silla» (la variante de Ana), con pose propia: la misma escala y el mismo suelo que tu muñeco. */
const silla = POSES.sentadilla_silla
const ENC_SILLA = encuadreComo(ENC_PAR, silla, PAR.ancho - 24)
/** La voz cuenta al ritmo de la pose: una repetición por vuelta del clip (motor de entrenamiento). */
const RITMO = lado.duracionMs

/** Cuenta atrás en segundos; se para con `pausada`. Devuelve también el setter (p. ej. «Un momento · +15 s»). */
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
          setTimeout(() => acabar.current?.(), 0)
          return 0
        }
        return v - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [pausada])
  return [s, setS] as const
}

/** Un latido por repetición: el LED de Ana late con la voz. */
function useLatido(activo = true) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!activo) return
    const id = setInterval(() => setN((v) => v + 1), RITMO)
    return () => clearInterval(id)
  }, [activo])
  return n
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

type Figura = { pose: Pose; nombre: string; silla?: boolean; espejo?: boolean; sinClave?: boolean; modo?: Modo }

/** En pausa, el muñeco se queda en la postura de inicio del ejercicio (de pie, quieto), nunca en la pose clave (v0.20). */
const INICIO = 0

function Muneco({ f, ancho, alto, pausada, inicio, provisional }: { f: Figura; ancho: number; alto: number; pausada?: boolean; inicio?: number; provisional?: boolean }) {
  // Sin reloj compartido (calentar), cada muñeco arranca al aparecer.
  const [montado] = useState(() => performance.now())
  const fotograma = pausada ? INICIO : undefined
  if (f.silla) {
    return (
      <FiguraLuces pose={f.pose} modo="bucle" pausada={pausada} ancho={ancho} alto={alto} encuadre={ENC_SILLA} silla fotograma={fotograma} inicio={(inicio ?? montado) - ADELANTO_SILLA} etiqueta={f.nombre} />
    )
  }
  if (f.pose === lado) {
    const encuadre = ancho === GRANDE.ancho ? ENC_GRANDE : ENC_PAR
    return <FiguraLuces pose={lado} modo="bucle" pausada={pausada} ancho={ancho} alto={alto} encuadre={encuadre} fotograma={fotograma} inicio={inicio ?? montado} etiqueta={f.nombre} />
  }
  return <FiguraLuces pose={f.pose} modo={f.modo ?? 'bucle'} fotograma={fotograma} ancho={ancho} alto={alto} espejo={f.espejo} sinClave={f.sinClave} etiqueta={provisional ? `${f.nombre} (pose provisional)` : f.nombre} />
}

/**
 * La pantalla del entreno (conexión v0.13): baja hasta las teclas en todas las vistas. Cifra grande y una línea de meta;
 * tu muñeco solo y grande; abajo, Ana en una línea con su LED, «VER LOS DOS MUÑECOS» y lo que viene.
 * `inicio`: el reloj compartido con la voz que cuenta (C3 del piloto).
 */
function PantallaEntreno({
  cifra,
  meta,
  tu,
  ana,
  pausada,
  latido = 0,
  siguiente,
  aviso,
  provisional,
  etiqueta,
  inicio,
}: {
  inicio?: number
  cifra: string
  meta: string
  tu: Figura
  ana?: { variante: string; figura?: Figura }
  pausada?: boolean
  latido?: number
  siguiente?: string
  aviso?: string
  provisional?: boolean
  etiqueta?: string
}) {
  const [dos, setDos] = useState(false)
  const reducido = useMovimientoReducido()
  const otra = ana?.figura
  return (
    <section className="pantalla sobre-pantalla pantalla-entreno" aria-label={etiqueta ?? 'Pantalla del entreno'}>
      <div className="pantalla-entreno-arriba">
        <span style={{ display: 'flex', alignItems: 'flex-end', gap: 8, minWidth: 0 }}>
          <span className="cifra" style={{ fontSize: 56, lineHeight: '52px', color: 'var(--color-pantalla-texto)', whiteSpace: 'nowrap' }}>{cifra}</span>
          <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)', paddingBottom: 4, whiteSpace: 'nowrap' }}>{meta}</span>
        </span>
        {provisional && <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)', whiteSpace: 'nowrap' }}>POSE PROVISIONAL</span>}
      </div>
      {aviso && <span className="eti" style={{ textAlign: 'center', color: 'var(--color-pantalla-texto)' }}>{aviso}</span>}
      <div className="pantalla-entreno-figura">
        {dos && otra ? (
          [tu, otra].map((f) => (
            <span key={f.nombre} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
              <Muneco f={f} ancho={PAR.ancho} alto={PAR.alto} pausada={pausada} inicio={inicio} provisional={provisional} />
              <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>{f.nombre}</span>
            </span>
          ))
        ) : (
          <Muneco f={tu} ancho={GRANDE.ancho} alto={GRANDE.alto} pausada={pausada} inicio={inicio} provisional={provisional} />
        )}
      </div>
      {(ana || siguiente) && (
        <div className="pantalla-entreno-abajo">
          {ana && (
            <div className="fila-ana">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <span key={latido} className={pausada || reducido ? '' : 'late'} style={{ display: 'inline-flex' }}>
                  <Led color={pausada ? 'apagado' : 'gente'} tam={7} />
                </span>
                <span className="eti eti-10">ANA · {ana.variante}{pausada ? '' : ' · A LA VEZ'}</span>
              </span>
              {otra && (
                <button type="button" className="tecla-pantalla" aria-pressed={dos} onClick={() => setDos((d) => !d)}>
                  {dos ? 'VER EL MÍO' : 'VER LOS DOS MUÑECOS'}
                </button>
              )}
            </div>
          )}
          {siguiente && (
            <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-pantalla-texto-3)' }}>
              <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-pantalla-apagado)', flexShrink: 0 }} />
              {siguiente}
            </span>
          )}
        </div>
      )}
    </section>
  )
}

const ANA_SILLA = { variante: 'A LA SILLA', figura: { pose: silla, nombre: 'ANA · A LA SILLA', silla: true } }

function Entreno({ titulo, minuto, children, pie, cabecera }: { titulo: string; minuto: number; children: ReactNode; pie: ReactNode; cabecera?: string }) {
  return (
    <Movil cabecera={<Cabecera titulo={cabecera ?? 'TÚ + ANA · A LA VEZ'} />} pie={pie}>
      <Onda tramos={ENTRENO_PAREJA} modo="durante" minuto={minuto} />
      <Titulo>{titulo}</Titulo>
      {children}
    </Movil>
  )
}

/** Fila «TU VARIANTE · X ›» o «… CAMBIAR»: abre «Tu variante». */
function FilaVariante({ nombre, cambiar }: { nombre: string; cambiar?: boolean }) {
  const navegar = useNavigate()
  return (
    <button type="button" className="fila-variante" onClick={() => navegar('/piloto/3/variante')}>
      <span>TU VARIANTE · {nombre}</span>
      {cambiar ? <span className="eti eti-10 eti-3">CAMBIAR</span> : <ChevronRight size={16} strokeWidth={1.5} aria-hidden />}
    </button>
  )
}

/** 01 · ¿Empezamos? Dos canales con su LED; con los dos, 3-2-1 (una luz por segundo, R6) y arranca solo. */
export function Empezamos() {
  const navegar = useNavigate()
  const { anaAPunto: ana, variante } = usePiloto()
  const [yo, setYo] = useState(false)
  const [quedan, setQuedan] = useState(3)
  const listos = yo && ana
  useEffect(() => {
    if (!listos) return
    if (quedan <= 0) {
      suena.sube()
      navegar('/piloto/3/calentar')
      return
    }
    const id = setTimeout(() => setQuedan((q) => q - 1), 1000)
    return () => clearTimeout(id)
  }, [listos, quedan, navegar])
  return (
    <Movil cabecera={<Cabecera titulo="TÚ + ANA · A LA VEZ" />} pie={<Tecla variante="principal" icono="check" enclavada={yo} onClick={() => setYo(true)}>Empezar</Tecla>}>
      <Titulo>¿Empezamos?</Titulo>
      <Canales canales={[{ nombre: 'TÚ', on: yo, estado: yo ? 'PULSASTE' : 'FALTA TU «EMPEZAR»' }, { nombre: 'ANA', on: ana, estado: ana ? 'PULSÓ' : 'AÚN NO' }]} />
      <FilaVariante nombre={variante} cambiar />
      <section className="pantalla sobre-pantalla pantalla-entreno" style={{ alignItems: 'center', justifyContent: 'center' }} aria-label="Cuenta atrás">
        <Anillo luces={3} diametro={160} radioLuz={7} superficie="pantalla" encendida={(i) => listos && i < quedan} naranja={listos && quedan > 0 ? [quedan - 1] : []} etiqueta={listos ? `Empieza en ${quedan}` : 'Esperando'}>
          {/* Mientras falta alguien: las tres luces apagadas y sin número (conexión v0.14). */}
          {listos && <span className="cifra" style={{ fontSize: 64, lineHeight: '64px', color: 'var(--color-pantalla-texto)' }}>{Math.max(quedan, 1)}</span>}
        </Anillo>
        <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)' }}>{listos ? 'EMPIEZA SOLO · CALENTAR' : 'EMPIEZA CUANDO PULSÉIS TÚ Y ANA'}</span>
      </section>
    </Movil>
  )
}

/** 02 · Calentar: sin contar, voz suave; al acabar, pasa sola a la serie. */
export function Calentar() {
  const navegar = useNavigate()
  const [s] = useCuenta(252, false, () => navegar('/piloto/3/serie'))
  const latido = useLatido()
  return (
    <Entreno titulo="Calentar · sentadilla al aire" minuto={2 + (252 - s) / 60} pie={<><Tecla onClick={() => navegar('/piloto/3/pausa')}>Pausa</Tecla><Tecla variante="principal" icono="check" onClick={() => { suena.sube(); navegar('/piloto/3/serie') }}>Siguiente</Tecla></>}>
      <PantallaEntreno cifra={mmss(s)} meta="QUEDAN · VOZ SUAVE" tu={{ pose: lado, nombre: 'TÚ · LIBRE' }} ana={ANA_SILLA} latido={latido} siguiente="SIGUIENTE · SENTADILLA CON PESO" />
    </Entreno>
  )
}

const NUMEROS = ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez']
export const REPETICIONES = 10

/**
 * 03 · Serie en curso: la voz cuenta al ritmo de la pose y, al acabar las 10, pasa sola al descanso
 * (o al cambio de ejercicio tras la última serie). «SERIE HECHA» se queda para terminar antes.
 */
export function Serie() {
  const navegar = useNavigate()
  const reducido = useMovimientoReducido()
  const { serie, variante } = usePiloto()
  const despues = serie >= 3 ? '/piloto/3/cambio' : '/piloto/3/descanso'
  // Un solo reloj para el muñeco y la voz: cada número suena cuando el muñeco pasa por la pose clave (C3 del piloto).
  const [inicio] = useState(() => performance.now())
  const rep = useRepeticiones(lado, inicio)
  useEffect(() => {
    if (rep < 1) return
    if (rep <= REPETICIONES) {
      decir(NUMEROS[rep - 1])
      return
    }
    suena.sube()
    navegar(despues)
  }, [rep, despues, navegar])
  const meta = reducido ? `/ 10 · FOTOGRAMAS CLAVE` : `/ 10 · SERIE ${serie} DE 3`
  return (
    <Entreno
      titulo="Sentadilla con peso"
      minuto={10 + serie}
      pie={
        <>
          <Tecla onClick={() => navegar('/piloto/3/pausa')}>Pausa</Tecla>
          <Tecla variante="principal" icono="check" onClick={() => navegar(despues)}>Serie hecha</Tecla>
        </>
      }
    >
      <PantallaEntreno
        inicio={inicio}
        cifra={String(Math.min(Math.max(rep, 1), REPETICIONES)).padStart(2, '0')}
        meta={meta}
        tu={{ pose: lado, nombre: `TÚ · ${variante}` }}
        ana={ANA_SILLA}
        latido={rep}
        siguiente={serie >= 3 ? 'SIGUIENTE · RETO: PLANCHA · 30 S' : undefined}
      />
    </Entreno>
  )
}

/**
 * 04 · Descanso automático: postura de descanso que respira una vez y se queda quieta (R23). En uno de cada dos,
 * «BEBE UN POCO DE AGUA» con la postura de beber. Al acabar, la serie siguiente empieza sola.
 */
export function Descanso() {
  const navegar = useNavigate()
  const [params] = useSearchParams()
  const { serie, descansos, set } = usePiloto()
  const agua = params.has('agua') || descansos % 2 === 1
  const siguiente = () => {
    set({ serie: serie + 1, descansos: descansos + 1 })
    navegar('/piloto/3/serie')
  }
  const [s, setS] = useCuenta(45, false, siguiente)
  return (
    <Entreno
      titulo="Descanso"
      minuto={10 + serie}
      pie={
        <>
          <Tecla onClick={() => setS((v) => v + 15)}>Un momento · +15 s</Tecla>
          <Tecla variante="principal" icono="check" onClick={siguiente}>Empezar la serie {serie + 1}</Tecla>
        </>
      }
    >
      <PantallaEntreno
        cifra={mmss(s)}
        meta="/ 0:45"
        aviso={agua ? 'BEBE UN POCO DE AGUA' : undefined}
        tu={agua ? { pose: POSES_PILOTO.beber, nombre: 'Beber agua', sinClave: true, modo: 'una_repeticion' } : { pose: POSES_PILOTO.descanso, nombre: 'Descanso', sinClave: true, modo: 'una_repeticion' }}
        siguiente={`SIGUIENTE · SENTADILLA · SERIE ${serie + 1} DE 3`}
      />
    </Entreno>
  )
}

/** 05 · Cambio de ejercicio: cuenta atrás; el muñeco nuevo hace una repetición; a cero, arranca solo. */
export function Cambio() {
  const navegar = useNavigate()
  const [pausada, setPausada] = useState(false)
  const empezar = () => {
    suena.barrido()
    navegar('/piloto/3/reto')
  }
  const [s] = useCuenta(15, pausada, empezar)
  return (
    <Movil
      cabecera={<Cabecera titulo="EJERCICIO 2 DE 3" />}
      pie={
        <>
          <Tecla enclavada={pausada} onClick={() => setPausada((p) => !p)}>{pausada ? 'Seguir' : 'Pausa'}</Tecla>
          <Tecla variante="principal" icono="check" onClick={empezar}>Ya</Tecla>
        </>
      }
    >
      <span className="eti eti-10 eti-3">SIGUIENTE · 30 S · A LA VEZ</span>
      <Titulo>Reto: plancha chocando manos</Titulo>
      <FilaVariante nombre="RODILLAS APOYADAS" />
      <PantallaEntreno
        cifra={mmss(s)}
        meta={pausada ? 'EN PAUSA' : 'EMPIEZA SOLO'}
        provisional
        pausada={pausada}
        tu={{ pose: POSES_PILOTO.plancha_rodillas, nombre: 'Plancha con rodillas apoyadas', modo: 'una_repeticion' }}
        ana={{ variante: 'LIBRE' }}
      />
    </Movil>
  )
}

/** 06 · Tu variante: cada persona la suya, por su nombre (R14, R19). */
export function Variante() {
  const navegar = useNavigate()
  const { variante, set } = usePiloto()
  return (
    <Movil cabecera={<Cabecera atras="/piloto/3/pausa" titulo="EN PAUSA · SENTADILLA" />} pie={<Tecla variante="principal" onClick={() => navegar(-1)}>Seguir</Tecla>}>
      <Titulo>Tu variante</Titulo>
      <Texto>Tú ajustas la tuya y Ana, la suya. Ana solo ve el nombre de la tuya.</Texto>
      <span className="eti">TÚ</span>
      <Interruptor etiqueta="Tu variante" opciones={['A LA SILLA', 'LIBRE', 'CON PESO']} valor={variante} onCambio={(v) => set({ variante: v })} />
      <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}><span className="inicial inicial-fila">A</span><span className="eti">ANA · A LA SILLA</span></span>
        <span className="eti eti-10 eti-3">LA ELIGE ANA</span>
      </div>
    </Movil>
  )
}

/** 07 · Pausa: Ana lo ve. «EN PAUSA» una sola vez; el LED de Ana, apagado. */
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
      <PantallaEntreno cifra="02" meta={`/ 10 · SERIE ${serie} DE 3`} tu={{ pose: lado, nombre: `TÚ · ${variante}` }} ana={ANA_SILLA} pausada />
    </Entreno>
  )
}

/** 08 · Reto cooperativo: plancha chocando manos, a la vez. El choque sigue sin grabar: pose provisional. */
export function Reto() {
  const navegar = useNavigate()
  const [s] = useCuenta(30, false, () => suena.sube())
  const latido = useLatido()
  return (
    <Entreno titulo="Reto: plancha chocando manos" minuto={21} pie={<><Tecla onClick={() => navegar('/piloto/3/pausa')}>Pausa</Tecla><Tecla variante="principal" icono="check" onClick={() => navegar('/piloto/3/estirar')}>Hecho</Tecla></>}>
      <PantallaEntreno
        cifra={mmss(s)}
        meta="/ 0:30 · RODILLAS APOYADAS"
        provisional
        tu={{ pose: POSES_PILOTO.plancha_rodillas, nombre: 'TÚ · RODILLAS APOYADAS' }}
        ana={{ variante: 'LIBRE', figura: { pose: POSES_PILOTO.plancha_alta, nombre: 'ANA · LIBRE', espejo: true } }}
        latido={latido}
        siguiente="SIGUIENTE · ESTIRAR CON ANA"
      />
    </Entreno>
  )
}

/** 09 · Estirar con Ana (de pie, un brazo arriba). */
export function Estirar() {
  const navegar = useNavigate()
  const [s] = useCuenta(40)
  const latido = useLatido()
  return (
    <Entreno titulo="Estirar con Ana" minuto={27} pie={<><Tecla onClick={() => navegar('/piloto/3/pausa')}>Pausa</Tecla><Tecla variante="principal" icono="check" onClick={() => navegar('/piloto/3/fin')}>Siguiente</Tecla></>}>
      <PantallaEntreno
        cifra={mmss(s)}
        meta="POR LADO · RESPIRA LENTO"
        tu={{ pose: POSES_PILOTO.estirar, nombre: 'TÚ' }}
        ana={{ variante: 'DE PIE', figura: { pose: POSES_PILOTO.estirar, nombre: 'ANA · DE PIE' } }}
        latido={latido}
        siguiente="SIGUIENTE · FIN DEL ENTRENO"
      />
    </Entreno>
  )
}

/** 10 · Bien hecho: el anillo entero y el acorde (sin confeti). Después, «Lo que te llevas». */
export function Fin() {
  const navegar = useNavigate()
  useEffect(() => {
    const id = setTimeout(() => suena.fin(), 200)
    return () => clearTimeout(id)
  }, [])
  return (
    <Movil cabecera={<Cabecera titulo="8:30 · TÚ + ANA" />} pie={<Tecla variante="principal" onClick={() => navegar('/piloto/3/lo-que-te-llevas')}>Seguir</Tecla>}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, textAlign: 'center', paddingTop: 36 }}>
        <AnilloFin cifra="30" etiqueta="MINUTOS CON ANA" />
        <Titulo>Bien hecho.</Titulo>
        <Texto>Ahora, en un momento, cómo fue.</Texto>
      </div>
    </Movil>
  )
}

/**
 * «Lo que pasa dentro», sobre pantalla negra (la única de la vista, R7): cada lectura con su medidor de 8 LED y su
 * etiqueta («30 DE 45 MIN»: la dosis de hoy frente a la del estudio) y «¿De dónde sale?», que abre la fuente (R37).
 * Los medidores se encienden uno tras otro, una sola vez y en menos de 5 s.
 */
function Lecturas({ lista, sesion }: { lista: Lectura[]; sesion: Sesion }) {
  const medidores = lista.map((l) => medidor(l, sesion))
  // Uno tras otro: cada medidor empieza cuando el anterior ha encendido sus LED.
  const retrasos = medidores.map((_, i) => medidores.slice(0, i).reduce((t, m) => t + (m ? m.nivel * PASO_MEDIDOR : 0), 0))
  return (
    <section className="pantalla sobre-pantalla" aria-label="Lo que pasa dentro">
      <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)' }}>LO QUE PASA DENTRO</span>
      {lista.map((l, i) => {
        const m = medidores[i]
        return (
          <div key={l.id} className="lectura">
            <p className="lectura-texto">{l.texto}</p>
            <div className="lectura-pie">
              {m ? <MedidorLed nivel={m.nivel} etiqueta={l.texto} leyenda={m.etiqueta} retraso={retrasos[i]} /> : <span />}
              <a className="de-donde eti eti-10" href={l.fuente.url} target="_blank" rel="noopener noreferrer" aria-label={`¿De dónde sale? ${l.fuente.cita}`}>
                ¿DE DÓNDE SALE?
                <ChevronRight size={14} strokeWidth={1.5} aria-hidden />
              </a>
            </div>
          </div>
        )
      })}
    </section>
  )
}

const SESION: Sesion = { minutos: 30, ritmo: 'moderado', aLaVez: 30, aireLibre: 30, semana: 105, perfil: [] }

/** Lo medido: si los minutos con Ana o al aire libre coinciden con el total, una sola cifra (conexión v0.14). */
function LoMedido({ s, nombre }: { s: Sesion; nombre: string }) {
  const todo = [s.aLaVez === s.minutos && `TODO CON ${nombre.toUpperCase()}`, s.aireLibre === s.minutos && 'AL AIRE LIBRE'].filter(Boolean) as string[]
  const aparte: [number, string][] = [
    ...(s.aLaVez !== s.minutos ? [[s.aLaVez, `MIN A LA VEZ\nCON ${nombre.toUpperCase()}`] as [number, string]] : []),
    ...(s.aireLibre !== s.minutos ? [[s.aireLibre, 'MIN AL\nAIRE LIBRE'] as [number, string]] : []),
  ]
  return (
    <div className="medido">
      <div style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, flex: aparte.length ? 1 : 'none' }}>
        <span className="cifra" style={{ fontSize: 48, lineHeight: '46px' }}>{s.minutos}</span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 3, paddingBottom: 3 }}>
          <span className="eti eti-10">MIN</span>
          {todo.length > 0 && <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }}>{todo.join(' · ')}</span>}
        </span>
      </div>
      {aparte.map(([c, e]) => (
        <div key={e}>
          <span className="cifra" style={{ fontSize: 36, lineHeight: '36px' }}>{c}</span>
          <span className="eti eti-10" style={{ whiteSpace: 'pre-line', color: 'var(--color-tinta-2)' }}>{e}</span>
        </div>
      ))}
    </div>
  )
}

/** 10b · Lo que te llevas (R37): lo medido y, debajo, 2 lecturas distintas cada vez. Nunca calorías ni tono médico. */
export function LoQueTeLlevas() {
  const navegar = useNavigate()
  const { posparto, sesiones, set } = usePiloto()
  const sesion = { ...SESION, perfil: posparto ? ['posparto'] : [] }
  const lecturas = lecturasDe(sesion, 2, sesiones)
  return (
    <Movil cabecera={<Cabecera titulo="8:30 · TÚ + ANA" />} pie={<Tecla variante="principal" onClick={() => { set({ sesiones: sesiones + 1 }); navegar('/piloto/2/terminado') }}>¿Cómo fue?</Tecla>}>
      <Titulo>Lo que te llevas</Titulo>
      <div className="modulo" style={{ gap: 14 }}>
        <span className="eti eti-10 eti-3">LO MEDIDO</span>
        <LoMedido s={sesion} nombre="Ana" />
        <div className="semana">
          <AnilloSemana minutos={sesion.semana} />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="eti eti-10">MINUTOS ESTA SEMANA</span>
            <span className="texto" style={{ fontSize: 14.5 }}>La OMS recomienda 150 a la semana.</span>
          </span>
        </div>
      </div>
      <Lecturas lista={lecturas} sesion={sesion} />
    </Movil>
  )
}

/** 11 · Terminar antes: lo hecho cuenta, el anillo de la semana y 1 lectura. */
export function TerminarAntes() {
  const navegar = useNavigate()
  const { posparto, sesiones } = usePiloto()
  const sesion: Sesion = { ...SESION, minutos: 18, aLaVez: 18, aireLibre: 18, semana: 93, perfil: posparto ? ['posparto'] : [] }
  const lectura = lecturasDe(sesion, 1, sesiones)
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
      <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <AnilloSemana minutos={sesion.semana} />
        <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 17, lineHeight: '23px' }}>Lo hecho cuenta: 18 minutos.</span>
          <span className="eti eti-10 eti-3">MINUTOS ESTA SEMANA</span>
        </span>
      </div>
      <Lecturas lista={lectura} sesion={sesion} />
      <Texto tenue>Ana recibe un aviso sin explicaciones y puede seguir o terminar también.</Texto>
    </Entreno>
  )
}
