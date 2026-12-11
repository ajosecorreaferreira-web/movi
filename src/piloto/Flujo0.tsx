import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FiguraLuces, FilaEjercicio, Onda, Pestanas, POSES, suena, Tecla, type Tramo } from '@/ds'
import { POSES_PILOTO } from './poses'
import { encuadrarTarjeta, type Pose } from '@/ds/figura'
import { geometriaOnda } from '@/ds/tramos'
import { usePiloto } from './estado'
import { ENTRENO_GRUPO, ENTRENO_PAREJA, nombreVisible } from './datos'
import { estanterias, nivelDe, proponerSesion, sesion, type Animo, type MinutosHoy, type Sesion } from './sesiones'
import { Cabecera, Movil, Titulo } from './ui'

/**
 * Pestaña Entrenar (app core, sección 14; Paper «Piloto 0 · Entrenar»): lo próximo, «¿Cómo estás hoy?» con una
 * sola sesión propuesta, como mucho 4 estanterías de 10 y «Explorar ejercicios» al final. Se decide en menos de 30 s (E1).
 */

const ANIMOS: Animo[] = ['CON GANAS', 'NORMAL', 'POCA PILA']
const MINUTOS: MinutosHoy[] = [10, 20, 30]

/** El nivel con su nombre (R12 de Instrumento); las de pareja o grupo, con variantes para los cinco. */
const nivelTexto = (s: Sesion) => (s.nivel ? s.nivel.toUpperCase() : '5 NIVELES')

function OndaMini({ tramos, ancho, alto }: { tramos: Tramo[]; ancho: number; alto: number }) {
  const g = geometriaOnda(tramos, ancho, alto)
  return (
    <svg width={g.ancho} height={g.alto} viewBox={`0 0 ${g.ancho} ${g.alto}`} aria-hidden style={{ display: 'block', flexShrink: 0 }}>
      {g.trozos.map((t, i) => <path key={i} d={t.d} fill={t.color} />)}
    </svg>
  )
}

function Figura({ pose, ancho, alto, etiqueta }: { pose: Pose; ancho: number; alto: number; etiqueta: string }) {
  return <FiguraLuces pose={pose} modo="quieta" ancho={ancho} alto={alto} encuadre={encuadrarTarjeta(pose, ancho, alto)} etiqueta={etiqueta} />
}

/** Tecla de «¿Cómo estás hoy?»: enclavada con LED naranja (R19 de Instrumento). */
function TeclaHoy({ on, children, onClick }: { on: boolean; children: string; onClick: () => void }) {
  return (
    <Tecla className="tecla-hoy" role="radio" aria-checked={on} enclavada={on} led={on ? 'gente' : 'apagado'} onClick={onClick}>
      {children}
    </Tecla>
  )
}

/** C · Tarjeta de sesión: la propuesta para hoy, a lo ancho. */
function TarjetaSesion({ s, onAbrir }: { s: Sesion; onAbrir: () => void }) {
  return (
    <button type="button" className="tarjeta-sesion" onClick={() => { suena.tecla(); onAbrir() }}>
      <span className="tarjeta-sesion-figura">
        <Figura pose={s.pose} ancho={112} alto={120} etiqueta={`Ejercicio principal de ${s.titulo}`} />
      </span>
      <span className="tarjeta-sesion-info">
        <span className="tarjeta-sesion-titulo">{s.titulo}</span>
        <span className="eti eti-10 tarjeta-dato"><span aria-hidden className="cuadro" style={{ background: 'var(--color-tiempo)' }} />{s.minutos} MIN · {s.ejercicios.length} {s.ejercicios.length === 1 ? 'EJERCICIO' : 'EJERCICIOS'}</span>
        <span className="eti eti-10 tarjeta-dato" style={{ color: 'var(--color-tinta-2)' }}><span aria-hidden className="cuadro redondo" style={{ background: 'var(--color-nivel)' }} />{nivelTexto(s)}</span>
      </span>
    </button>
  )
}

/**
 * C · Tarjeta de sesión · estantería: muñeco, título, minutos y nivel, como la tarjeta de Cerca. Sin onda: R20 de
 * Instrumento (nunca en la tarjeta de la lista) y R22 (una pantalla, un dibujo); la onda está en la ficha.
 */
function TarjetaEstante({ s, veces, onAbrir }: { s: Sesion; veces?: number; onAbrir: () => void }) {
  return (
    <button type="button" className="tarjeta-estante" onClick={() => { suena.tecla(); onAbrir() }}>
      <span className="tarjeta-estante-figura">
        <Figura pose={s.pose} ancho={112} alto={120} etiqueta={`Ejercicio principal de ${s.titulo}`} />
      </span>
      <span className="tarjeta-estante-info">
        <span className="tarjeta-estante-titulo">{s.titulo}</span>
        {veces !== undefined && <span className="eti eti-10">{veces} VECES</span>}
        <span className="eti eti-10 tarjeta-dato"><span aria-hidden className="cuadro" style={{ background: 'var(--color-tiempo)' }} />{s.minutos} MIN</span>
        <span className="eti eti-10 tarjeta-dato" style={{ color: 'var(--color-tinta-2)' }}><span aria-hidden className="cuadro redondo" style={{ background: 'var(--color-nivel)' }} />{nivelTexto(s)}</span>
      </span>
    </button>
  )
}

/** Lo próximo: solo el siguiente plan; los demás están en Mi gente. */
function LoProximo() {
  const navegar = useNavigate()
  const modo = usePiloto((s) => s.modo)
  const conCuenta = usePiloto((s) => s.nivel !== null)
  const pareja = modo === 'pareja'
  return (
    <section className="seccion-entrenar" aria-label="Lo próximo">
      <span className="eti">LO PRÓXIMO</span>
      <div className="lo-proximo">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="inicial" style={{ width: 22, height: 22 }}>{pareja ? 'A' : 'L'}</span>
            <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)', whiteSpace: 'nowrap' }}>{nombreVisible(pareja ? 'CON ANA · DEHESA' : 'LUCÍA ORGANIZA · DEHESA', conCuenta)}</span>
          </span>
          <span className="chip-tiempo eti eti-10">{pareja ? 'VIE 8:00 · EN 15 H' : 'HOY 16:30'}</span>
        </div>
        <h2 className="titulo" style={{ fontSize: 28, lineHeight: '31px', margin: 0 }}>{pareja ? 'Fuerza en las máquinas' : 'Caminata por el pinar'}</h2>
        <OndaMini tramos={pareja ? ENTRENO_PAREJA : ENTRENO_GRUPO} ancho={324} alto={56} />
        <Tecla onClick={() => navegar(pareja ? '/piloto/1/plan-pareja' : '/piloto/1/plan-grupo')}>Ver la sesión</Tecla>
      </div>
    </section>
  )
}

export function Entrenar() {
  const navegar = useNavigate()
  const { tienePlan, animo, minutosHoy, nivel, posparto, cifrasEjemplo, set } = usePiloto()
  const tuNivel = nivelDe(nivel)
  const propuesta = proponerSesion({ animo, minutos: minutosHoy, nivel: tuNivel, posparto })
  const cabecera = (
    <div className="cabecera-entrenar">
      <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6, height: 44, color: 'var(--color-tinta-2)' }}>
        <span aria-hidden className="cuadro redondo" style={{ background: 'var(--color-nivel)' }} />
        TU NIVEL · {tuNivel.toUpperCase()}
      </span>
      <Titulo tam={34}>Entrenar</Titulo>
    </div>
  )
  return (
    <Movil cabecera={cabecera}>
      {tienePlan && <LoProximo />}

      <section className="seccion-entrenar" aria-label="¿Cómo estás hoy?">
        <h2 className="titulo" style={{ fontSize: 28, lineHeight: '31px', margin: 0 }}>¿Cómo estás hoy?</h2>
        <div role="radiogroup" aria-label="Cómo estás hoy" className="fila-hoy">
          {ANIMOS.map((a) => <TeclaHoy key={a} on={animo === a} onClick={() => set({ animo: a })}>{a}</TeclaHoy>)}
        </div>
        <div role="radiogroup" aria-label="Cuánto tiempo tienes" className="fila-hoy">
          {MINUTOS.map((m) => <TeclaHoy key={m} on={minutosHoy === m} onClick={() => set({ minutosHoy: m })}>{`${m} MIN`}</TeclaHoy>)}
        </div>
        <span className="eti eti-10 eti-3" style={{ paddingTop: 4 }}>PARA HOY, CON TU NIVEL</span>
        <TarjetaSesion s={propuesta} onAbrir={() => navegar(`/piloto/0/sesion/${propuesta.id}`)} />
        {/* «PROPONERLA» es la principal: aquí entrenar es con alguien (sección 14, E3). */}
        <Tecla variante="principal" onClick={() => navegar('/piloto/1/proponer-plan')}>Proponerla</Tecla>
        <Tecla onClick={() => navegar('/piloto/3/calentar')}>Empezar por mi cuenta</Tecla>
      </section>

      {estanterias(tuNivel).map((e) => {
        const conCifras = e.id === 'se-repiten' && cifrasEjemplo
        return (
          <section key={e.id} className="seccion-entrenar" aria-label={e.titulo}>
            <span className="eti" style={{ lineHeight: '15px' }}>{e.titulo}</span>
            {conCifras && <span className="eti eti-10 eti-3">CIFRAS DE EJEMPLO</span>}
            <div className="estanteria">
              {e.sesiones.map((s) => (
                <TarjetaEstante key={s.id} s={s} veces={conCifras ? s.veces : undefined} onAbrir={() => navegar(`/piloto/0/sesion/${s.id}`)} />
              ))}
            </div>
          </section>
        )
      })}

      <button type="button" className="fila-explorar" onClick={() => { suena.tecla(); navegar('/piloto/0/explorar') }}>
        <span className="eti">EXPLORAR EJERCICIOS</span>
        <span className="eti eti-10 eti-3">POR ZONA Y MATERIAL ›</span>
      </button>
    </Movil>
  )
}

/** La ficha de una sesión: la onda, los ejercicios con su muñeco y su variante, y tres teclas (sección 14). */
export function FichaSesion() {
  const navegar = useNavigate()
  const { id = '' } = useParams()
  const { guardadas, set } = usePiloto()
  const s = sesion(id) ?? sesion('fuerza-entera')!
  const guardada = guardadas.includes(s.id)
  return (
    <Movil
      cabecera={<Cabecera atras={true} menu={false} tiempo titulo={`${s.minutos} MIN · ${nivelTexto(s)}`} />}
      pie={
        <>
          <Tecla enclavada={guardada} led={guardada ? 'gente' : 'apagado'} onClick={() => set({ guardadas: guardada ? guardadas.filter((g) => g !== s.id) : [...guardadas, s.id] })}>
            {guardada ? 'Guardada' : 'Guardar'}
          </Tecla>
          <Tecla onClick={() => navegar('/piloto/3/calentar')}>Empezar por mi cuenta</Tecla>
          <Tecla variante="principal" onClick={() => navegar('/piloto/1/proponer-plan')}>Proponerla</Tecla>
        </>
      }
    >
      <Titulo>{s.titulo}</Titulo>
      <Onda tramos={s.tramos} modo="plan" sinHora />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 12 }}>
        {s.ejercicios.map((e) => (
          <FilaEjercicio
            key={e.nombre}
            nombre={e.nombre}
            dosis={e.variante ? `${e.dosis} · TU VARIANTE: ${e.variante}` : e.dosis}
            pose={e.pose}
            onAbrir={() => e.pose === POSES.sentadilla_lado && navegar('/piloto/1/ejercicio')}
          />
        ))}
      </div>
    </Movil>
  )
}

const POR_ZONA = [
  { nombre: 'Sentadilla', dosis: 'PIERNAS · 5 VARIANTES', pose: POSES.sentadilla_lado },
  { nombre: 'Remo inclinado', dosis: 'ESPALDA · CON BANDA O SIN NADA', pose: POSES_PILOTO.remo },
  { nombre: 'Plancha', dosis: 'CORE · 5 VARIANTES', pose: POSES_PILOTO.plancha },
]
const POR_MATERIAL = [
  { nombre: 'Sentadilla', dosis: 'SIN NADA O CON PESO', pose: POSES.sentadilla_lado },
  { nombre: 'Plancha', dosis: 'SIN NADA', pose: POSES_PILOTO.plancha },
  { nombre: 'Remo inclinado', dosis: 'CON BANDA O SIN NADA', pose: POSES_PILOTO.remo },
]

/** Explorar ejercicios: la biblioteca por zona del cuerpo y por material, para aprender la técnica. */
export function Explorar() {
  const navegar = useNavigate()
  const [pestana, setPestana] = useState('POR ZONA')
  const lista = pestana === 'POR ZONA' ? POR_ZONA : POR_MATERIAL
  return (
    <Movil cabecera={<Cabecera atras={true} menu={false} />}>
      <Titulo>Explorar ejercicios</Titulo>
      <Pestanas etiqueta="Ordenar ejercicios" items={['POR ZONA', 'POR MATERIAL']} activa={pestana} onCambio={setPestana} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 12 }}>
        {lista.map((e) => (
          <FilaEjercicio key={e.nombre} nombre={e.nombre} dosis={e.dosis} pose={e.pose} onAbrir={() => e.pose === POSES.sentadilla_lado && navegar('/piloto/1/ejercicio')} />
        ))}
      </div>
    </Movil>
  )
}
