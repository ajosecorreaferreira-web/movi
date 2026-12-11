import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { Ban, Camera, ChevronLeft, Flag, MoreHorizontal, X } from 'lucide-react'
import { Anillo, Led, Navegacion, suena, useMovimientoReducido, type Destino } from '@/ds'
import { useDemo } from './demoEstado'
import { DESTINOS_PILOTO, navDe } from './rutas'
import { personaDe, useSeguridad } from './seguridadPasos'

/** Tres toques en el título abren el panel de demo (R4 del piloto). */
function useTripleToque(accion: () => void) {
  const toques = useRef<number[]>([])
  return () => {
    const ahora = performance.now()
    toques.current = [...toques.current.filter((t) => ahora - t < 700), ahora]
    if (toques.current.length >= 3) {
      toques.current = []
      accion()
    }
  }
}

/** Menú «···» (R7 de conexión; S1 de app core): «Bloquear» y «Algo no fue bien», las dos primeras opciones, sobre la persona de la pantalla. */
export function MenuPuntos() {
  const navegar = useNavigate()
  const { pathname, search } = useLocation()
  const abrir = (ruta: string) => {
    suena.tecla()
    useSeguridad.getState().empezar(personaDe(pathname), pathname + search)
    navegar(ruta)
  }
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <button type="button" className="boton-icono" aria-label="Más opciones">
          <MoreHorizontal size={20} strokeWidth={1.5} />
        </button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content className="menu-puntos" align="end" sideOffset={4}>
          <Menu.Item onSelect={() => abrir('/piloto/5/bloquear')}>
            <Ban size={18} strokeWidth={1.5} aria-hidden />
            <span className="eti">BLOQUEAR</span>
          </Menu.Item>
          <Menu.Item onSelect={() => abrir('/piloto/5/algo/1')}>
            <Flag size={18} strokeWidth={1.5} aria-hidden />
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span className="eti">ALGO NO FUE BIEN</span>
              <span className="eti eti-10 eti-3">SOLO LO VE EL EQUIPO</span>
            </span>
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

export function Cabecera({
  titulo,
  atras,
  cerrar,
  tiempo,
  menu = true,
  izquierda,
  derecha,
}: {
  titulo?: ReactNode
  /** Ruta o `true` para volver atrás en el historial. */
  atras?: string | true
  cerrar?: string
  /** Cuadro azul de tiempo delante del título (R17). */
  tiempo?: boolean
  menu?: boolean
  izquierda?: ReactNode
  derecha?: ReactNode
}) {
  const navegar = useNavigate()
  const abrirDemo = useDemo((s) => s.abrir)
  const toque = useTripleToque(abrirDemo)
  const volver = () => (atras === true ? navegar(-1) : atras && navegar(atras))
  return (
    <header className="movil-cabecera">
      {izquierda ??
        (atras ? (
          <button type="button" className="boton-icono" aria-label="Atrás" onClick={() => { suena.tecla(); volver() }}>
            <ChevronLeft size={20} strokeWidth={1.5} />
          </button>
        ) : cerrar ? (
          <button type="button" className="boton-icono" aria-label="Cerrar" onClick={() => navegar(cerrar)}>
            <X size={20} strokeWidth={1.5} />
          </button>
        ) : (
          <span className="hueco" />
        ))}
      <span className="movil-titulo eti eti-11" onClick={toque}>
        {tiempo && <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-tiempo)' }} />}
        {titulo}
      </span>
      {derecha ?? (menu ? <MenuPuntos /> : <span className="hueco" />)}
    </header>
  )
}

/**
 * El marco de una pantalla de Paper (390 × 844). La navegación de abajo sale sola según la ruta (NAV de app core):
 * `nav` solo hace falta para cambiar el destino encendido.
 */
export function Movil({ cabecera, children, pie, nav }: { cabecera?: ReactNode; children: ReactNode; pie?: ReactNode; nav?: Destino | null }) {
  const navegar = useNavigate()
  const { pathname } = useLocation()
  // `null` esconde la navegación aunque la ruta la tenga (Normas abierta desde el registro).
  const destino = nav === undefined ? navDe(pathname) : nav
  return (
    <div className="piloto-fondo">
      <div className="movil">
        {cabecera}
        <main className="movil-contenido">{children}</main>
        {(pie || destino) && (
          <div className="movil-abajo">
            {pie && <div className={`movil-pie ${destino ? 'con-nav' : ''}`}>{pie}</div>}
            {destino && (
              <div className="movil-nav">
                <Navegacion activo={destino} onCambio={(d) => navegar(DESTINOS_PILOTO[d])} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export function Titulo({ children, tam = 31 }: { children: ReactNode; tam?: number }) {
  return (
    <h1 className="titulo" style={{ fontSize: tam, lineHeight: `${tam + 2}px` }}>
      {children}
    </h1>
  )
}

export function Texto({ children, tenue }: { children: ReactNode; tenue?: boolean }) {
  return <p className={`texto ${tenue ? 'texto-3' : ''}`}>{children}</p>
}


export function PuntoExacto({ sitio, detalle, grande }: { sitio: string; detalle?: string; grande?: boolean }) {
  return (
    <div className={`punto-exacto ${grande ? 'grande' : ''}`}>
      <div className="foto" role="img" aria-label="Foto del punto exacto">
        <Camera size={22} strokeWidth={1.5} aria-hidden />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '12px 14px' }}>
        <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-lugar)' }} />
          PUNTO EXACTO
        </span>
        <span style={{ fontSize: 16, lineHeight: 1.35 }}>{sitio}</span>
        {detalle && <span className="eti eti-10 eti-3">{detalle}</span>}
      </div>
    </div>
  )
}

/** Registro en dos pasos: la cuenta y el nivel (R16 de conexión). */
export function PasosRegistro({ actual }: { actual: 1 | 2 }) {
  return (
    <span className="pasos-registro" role="img" aria-label={`Paso ${actual} de 2`}>
      {[1, 2].map((i) => (
        <span key={i} className={i < actual ? 'hecho' : i === actual ? 'actual' : ''} />
      ))}
    </span>
  )
}

export function Etiqueta({ children, led, color }: { children: ReactNode; led?: 'gente' | 'tiempo' | 'apagado'; color?: string }) {
  return (
    <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6, color }}>
      {led && <Led color={led} tam={7} />}
      {children}
    </span>
  )
}

/** Línea de lugar en ocre (R1: ocre = lugar). */
export function Lugar({ children }: { children: ReactNode }) {
  return (
    <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-lugar)', flexShrink: 0 }} />
      {children}
    </span>
  )
}

/**
 * El anillo de 40 luces se enciende entero, en naranja, y suena el acorde (como el fin del entreno).
 * Con movimiento reducido, aparece ya encendido (R24 de Instrumento).
 */
export function AnilloEncendido({ etiqueta, children, diametro = 180 }: { etiqueta: string; children: ReactNode; diametro?: number }) {
  const reducido = useMovimientoReducido()
  const [n, setN] = useState(reducido ? 40 : 0)
  useEffect(() => {
    if (n >= 40) return
    const id = setTimeout(() => setN((v) => Math.min(40, v + 4)), 40)
    return () => clearTimeout(id)
  }, [n])
  useEffect(() => {
    if (n === 40) suena.acorde()
  }, [n])
  return (
    <Anillo luces={40} diametro={diametro} encendida={(i) => i < n} naranja={Array.from({ length: n }, (_, i) => i)} etiqueta={etiqueta}>
      {children}
    </Anillo>
  )
}
