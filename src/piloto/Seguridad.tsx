import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Ban, Phone } from 'lucide-react'
import { Interruptor, Led, suena, Tecla } from '@/ds'
import { MARCA } from '@/lib/marca'
import { datos, MAX_CUENTANOS, NORMAS, normaEnTexto, plazoConfirmacion, useDatos, YO, type Medida } from '@/lib/datos'
import { useNombre } from './estado'
import { hayChat, NOMBRE, QUE_PASO, useSeguridad, volverTrasBloquear } from './seguridadPasos'
import { Cabecera, Movil, Texto, Titulo } from './ui'

/**
 * App core 1.1, 1.2, 9 y 11.7, desde Paper «App core · Seguridad». Todo pasa por la capa de datos en modo demo.
 * Sin navegación de abajo en los pasos con X (NAV).
 */

/** 01 · ¿Bloquear a Ana? */
export function Bloquear() {
  const navegar = useNavigate()
  const n = useNombre()
  const { sobre, desde } = useSeguridad()
  const [avisar, setAvisar] = useState(false)
  const nombre = n(NOMBRE[sobre])
  const bloquear = () => {
    if (avisar) {
      // «AVISAR TAMBIÉN AL EQUIPO» abre «Algo no fue bien» con Ana ya puesta (1.1); el bloqueo se aplica al enviar,
      // con «¿Bloquear también?» encendido por defecto.
      useSeguridad.getState().set({ bloquear: true })
      navegar('/piloto/5/algo/1', { replace: true })
    } else {
      datos.bloquear(sobre)
      navegar('/piloto/5/bloqueada', { replace: true })
    }
  }
  return (
    <Movil
      cabecera={<Cabecera cerrar={desde} titulo="BLOQUEAR" menu={false} />}
      pie={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Tecla onClick={() => navegar(desde)}>Ahora no</Tecla>
          <Tecla variante="principal" icono={<Ban size={18} strokeWidth={1.5} aria-hidden />} onClick={bloquear}>Bloquear</Tecla>
        </div>
      }
    >
      <Titulo>¿Bloquear a {nombre}?</Titulo>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Texto>Dejáis de veros en {MARCA}.</Texto>
        <Texto>{nombre} no lo sabrá.</Texto>
        <Texto>Lo puedes deshacer en Yo › Bloqueos.</Texto>
      </div>
      <div className="modulo fila-interruptor">
        <span className="eti">AVISAR TAMBIÉN<br />AL EQUIPO</span>
        <div style={{ width: 132 }}>
          <Interruptor compacto etiqueta="Avisar también al equipo" opciones={['SÍ', 'NO']} valor={avisar ? 'SÍ' : 'NO'} onCambio={(v) => setAvisar(v === 'SÍ')} />
        </div>
      </div>
    </Movil>
  )
}

/** 01b · Hecho. */
export function Bloqueada() {
  const navegar = useNavigate()
  const desde = useSeguridad((s) => s.desde)
  return (
    <Movil cabecera={<Cabecera titulo="BLOQUEAR" menu={false} />} pie={<Tecla variante="principal" onClick={() => navegar(volverTrasBloquear(desde), { replace: true })}>Volver</Tecla>}>
      <Titulo>Hecho. Ya no os veréis.</Titulo>
    </Movil>
  )
}

/** 02 · ¿Estás en peligro ahora? y ¿Qué pasó? (1 de 3). */
export function QuePaso() {
  const navegar = useNavigate()
  const { desde, categoria, set } = useSeguridad()
  return (
    <Movil cabecera={<Cabecera cerrar={desde} titulo="ALGO NO FUE BIEN · 1 DE 3" menu={false} />}>
      <div className="modulo" style={{ gap: 12 }}>
        <span className="texto" style={{ fontSize: 16 }}>¿Estás en peligro ahora?</span>
        {/* Un enlace `tel:` funciona sin datos: llama por la red de voz (S2). */}
        <a className="tecla tecla-principal" href="tel:112" onClick={() => suena.tecla()}>
          <span className="tecla-texto"><Led color="gente" />LLAMAR AL 112</span>
          <Phone size={18} strokeWidth={1.5} aria-hidden />
        </a>
        <span className="texto" style={{ fontSize: 14.5, color: 'var(--color-tinta-3)' }}>La app AlertCops también avisa a la policía.</span>
      </div>
      <Titulo>¿Qué pasó?</Titulo>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {QUE_PASO.map((q) => (
          <button
            key={q.categoria}
            type="button"
            className="tecla-motivo"
            aria-pressed={categoria === q.categoria}
            onClick={() => {
              suena.tecla()
              set({ categoria: q.categoria })
              navegar('/piloto/5/algo/2')
            }}
          >
            {/* R19 de Instrumento: la elegida queda enclavada, con su LED naranja (1.2). */}
            <Led color={categoria === q.categoria ? 'gente' : 'apagado'} tam={5} />
            <span className="eti">{q.texto}</span>
          </button>
        ))}
      </div>
    </Movil>
  )
}

/** 03 · Cuéntanos (2 de 3). Opcional, hasta 1.000 caracteres. */
export function Cuentanos() {
  const navegar = useNavigate()
  const { desde, categoria, texto, set } = useSeguridad()
  const elegida = QUE_PASO.find((q) => q.categoria === categoria)
  if (!elegida) return <IrAlPrincipio />
  return (
    <Movil
      cabecera={<Cabecera cerrar={desde} titulo="ALGO NO FUE BIEN · 2 DE 3" menu={false} />}
      pie={<Tecla variante="principal" onClick={() => navegar('/piloto/5/algo/3')}>Siguiente</Tecla>}
    >
      <Titulo>Cuéntanos</Titulo>
      <span className="eti" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Led color="gente" tam={5} />{elegida.texto}</span>
      <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="eti eti-10 eti-3">OPCIONAL</span>
        <textarea className="cuentanos" aria-label="Cuéntanos (opcional)" maxLength={MAX_CUENTANOS} value={texto} onChange={(e) => set({ texto: e.target.value })} />
      </label>
      <span className="eti eti-10 eti-3" style={{ alignSelf: 'flex-end' }} aria-live="polite">
        {miles(texto.length)} / {miles(MAX_CUENTANOS)}
      </span>
      {hayChat(desde) && <Texto tenue>Guardamos el chat de esta quedada para revisarlo. Nadie más lo ve.</Texto>}
    </Movil>
  )
}

/** 04 · ¿Bloquear también? (3 de 3). Encendido por defecto. */
export function BloquearTambien() {
  const navegar = useNavigate()
  const n = useNombre()
  const { sobre, desde, categoria, texto, bloquear, set } = useSeguridad()
  if (!categoria) return <IrAlPrincipio />
  const enviar = () => {
    datos.avisar({ categoria, texto, sobre, bloquear, planId: hayChat(desde) ? 'pl-fuerza' : undefined })
    navegar('/piloto/5/algo/gracias', { replace: true })
  }
  return (
    <Movil
      cabecera={<Cabecera cerrar={desde} titulo="ALGO NO FUE BIEN · 3 DE 3" menu={false} />}
      pie={<Tecla variante="principal" onClick={enviar}>Enviar al equipo</Tecla>}
    >
      <Titulo>¿Bloquear también?</Titulo>
      <div className="modulo fila-interruptor">
        <span className="eti">BLOQUEAR A {n(NOMBRE[sobre]).toUpperCase()}</span>
        <div style={{ width: 132 }}>
          <Interruptor compacto etiqueta={`Bloquear a ${n(NOMBRE[sobre])}`} opciones={['SÍ', 'NO']} valor={bloquear ? 'SÍ' : 'NO'} onCambio={(v) => set({ bloquear: v === 'SÍ' })} />
        </div>
      </div>
    </Movil>
  )
}

/** 05 · Gracias por avisar. Nunca se dice qué pasará con Ana (S4). */
export function GraciasAviso() {
  const navegar = useNavigate()
  const n = useNombre()
  const { sobre, desde, categoria } = useSeguridad()
  const bloqueada = useDatos((s) => s.bloqueos.some((b) => b.de === YO && b.a === sobre))
  return (
    <Movil cabecera={<Cabecera titulo="ALGO NO FUE BIEN" menu={false} />} pie={<Tecla variante="principal" onClick={() => navegar(bloqueada ? volverTrasBloquear(desde) : desde, { replace: true })}>Volver</Tecla>}>
      <Titulo>Gracias por avisar.</Titulo>
      <Texto>{plazoConfirmacion(categoria)} {n(NOMBRE[sobre])} no sabrá que has sido tú.</Texto>
    </Movil>
  )
}

const MEDIDA: Record<Medida, string> = {
  ninguna: 'Sin medidas',
  aviso: 'Un aviso',
  pausa_pareja_7: 'Sin planes en pareja durante 7 días',
  pausa_pareja_30: 'Sin planes en pareja durante 30 días',
  suspension: 'Cuenta suspendida',
  baja: 'Baja definitiva',
}
const DIAS: Partial<Record<Medida, number>> = { pausa_pareja_7: 7, pausa_pareja_30: 30 }

/**
 * 06 · Tu cuenta (11.7). Sin atrás ni navegación. En la pausa preventiva, el texto de Paper (06). Tras una decisión
 * (06b), la medida, hasta cuándo, la norma de 1.6 y el motivo (S5). «NO ESTOY DE ACUERDO» abre una revisión (1.3) y
 * la respuesta se dice en la misma pantalla, sin tecla (06c). Nunca quién avisó (S4).
 */
export function CuentaEnPausa() {
  const estado = useDatos((s) => s.personas.find((p) => p.id === YO)?.estado ?? 'activa')
  const decisiones = useDatos((s) => s.decisiones)
  const avisos = useDatos((s) => s.avisos)
  useDatos((s) => s.revisiones) // vuelve a pintar al pedir o resolver una revisión
  const ultima = [...decisiones].reverse().find((d) => avisos.find((a) => a.id === d.avisoId)?.sobre === YO)
  const preventiva = estado === 'pausa_preventiva' || !ultima
  const clave = preventiva ? '' : ultima.id
  const revision = datos.revisionDe(clave)
  const puede = datos.puedePedirRevision(clave)
  const hasta = ultima && DIAS[ultima.medida] ? new Date(new Date(ultima.fecha).getTime() + DIAS[ultima.medida]! * 86400000) : null
  return (
    <Movil
      cabecera={<Cabecera titulo="TU CUENTA" menu={false} />}
      pie={puede ? <Tecla variante="principal" onClick={() => datos.pedirRevision('')}>No estoy de acuerdo</Tecla> : undefined}
    >
      {preventiva ? (
        <>
          <Titulo>En pausa</Titulo>
          <Texto>Tu cuenta está en pausa mientras revisamos un aviso. Lo resolvemos en menos de 24 horas.</Texto>
        </>
      ) : (
        <>
          <Titulo>{MEDIDA[ultima.medida]}</Titulo>
          {hasta && <span className="eti" style={{ color: 'var(--color-tiempo)' }}>HASTA EL {fechaCorta(hasta.toISOString())}</span>}
          <div className="modulo">
            {ultima.norma && <><span className="eti eti-10 eti-3">LA NORMA</span><Texto>{normaEnTexto(ultima.norma)}</Texto></>}
            <span className="eti eti-10 eti-3">EL MOTIVO</span>
            <Texto>{ultima.motivo}</Texto>
          </div>
        </>
      )}
      {revision?.estado === 'abierta' && <Texto tenue>Hemos recibido tu petición. La revisamos en 7 días como mucho.</Texto>}
      {/* 1.3 (v0.7): una revisión por decisión; mantenida, es definitiva en la app (DSA, artículos 20 y 21). */}
      {revision?.estado === 'mantenida' && (
        <Texto tenue>Hemos revisado tu petición. La decisión se mantiene y es definitiva en {MARCA}. Si no estás de acuerdo, puedes acudir a un órgano de resolución extrajudicial o a los tribunales.</Texto>
      )}
    </Movil>
  )
}

/** 07 · Yo › Bloqueos (9). */
export function Bloqueos() {
  const bloqueos = useDatos((s) => s.bloqueos).filter((b) => b.de === YO)
  const n = useNombre()
  return (
    <Movil cabecera={<Cabecera atras="/piloto/4/sellos" titulo="YO · BLOQUEOS" menu={false} />} nav="YO">
      <Titulo>Bloqueos</Titulo>
      {bloqueos.length === 0 && <Texto tenue>No has bloqueado a nadie.</Texto>}
      {bloqueos.map((b) => {
        const nombre = n(datos.persona(b.a)?.nombrePila ?? '')
        return (
          <div key={b.a} className="modulo fila-interruptor">
            <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="texto" style={{ fontSize: 16 }}>{nombre}</span>
              <span className="eti eti-10 eti-3">DESDE EL {fechaCorta(b.fecha)}</span>
            </span>
            <button type="button" className="tecla-cabecera" aria-label={`Desbloquear a ${nombre}`} onClick={() => { suena.tecla(); datos.desbloquear(b.a) }}>DESBLOQUEAR</button>
          </div>
        )
      })}
      {bloqueos.length > 0 && <Texto tenue>Desbloquear no devuelve el chat ni la quedada.</Texto>}
    </Movil>
  )
}

/**
 * 1.1: si ya estabas en un plan de grupo con alguien que bloqueaste (en la demo, la caminata de Lucía), solo tú ves
 * este aviso. A la otra persona no le llega nada. Sin tecla negra: la de la pantalla sigue siendo la suya (R3).
 */
export function AvisoGrupoBloqueo({ quien }: { quien: string }) {
  const navegar = useNavigate()
  const bloqueos = useDatos((s) => s.bloqueos)
  const sigue = useSeguridad((s) => s.sigueEnGrupo)
  if (sigue || !bloqueos.some((b) => b.de === YO && b.a === quien)) return null
  return (
    <div className="modulo aviso-grupo" role="status">
      <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Ban size={14} strokeWidth={1.5} aria-hidden />SOLO LO VES TÚ</span>
      <Texto>Alguien que bloqueaste también va a este plan.</Texto>
      <div className="aviso-grupo-teclas">
        <Tecla onClick={() => navegar('/piloto/1/cerca')}>Salir del plan</Tecla>
        <Tecla onClick={() => useSeguridad.getState().set({ sigueEnGrupo: true })}>Seguir</Tecla>
      </div>
    </div>
  )
}

/** 08 · Yo › Ayuda › Normas (1.6): solo lectura, sin pasos (R0). Se vuelve a donde se estaba (Ajustes o el registro). */
export function Normas() {
  // Desde el registro (paso con X, NAV) se abre sin la navegación de abajo.
  const desdeRegistro = new URLSearchParams(useLocation().search).has('registro')
  return (
    <Movil cabecera={<Cabecera atras={true} titulo={desdeRegistro ? 'NORMAS' : 'YO · AYUDA · NORMAS'} menu={false} />} nav={desdeRegistro ? null : 'YO'}>
      <Titulo>Normas</Titulo>
      <Texto tenue>Así cuidamos {MARCA}. Si alguien no las cumple, el equipo lo revisa.</Texto>
      <ul className="modulo lista-normas">
        {NORMAS.map((n) => (
          <li key={n.id}>
            <span className="eti eti-10">{`${n.id} · ${n.nombre.toUpperCase()}`}</span>
            <span className="texto" style={{ fontSize: 15, color: 'var(--color-tinta-2)' }}>{n.texto}</span>
          </li>
        ))}
      </ul>
    </Movil>
  )
}

/** «1.000»: es-ES no agrupa los números de cuatro cifras, y Paper sí. */
const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')

const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']
function fechaCorta(iso: string) {
  const d = new Date(iso)
  return `${d.getDate()} ${MESES[d.getMonth()]}`
}

/** Si se entra a un paso a mitad (recargar la página), se vuelve al primero. */
function IrAlPrincipio() {
  return <Navigate to="/piloto/5/algo/1" replace />
}
