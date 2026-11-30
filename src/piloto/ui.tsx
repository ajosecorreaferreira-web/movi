import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { Ban, Camera, ChevronLeft, Flag, MoreHorizontal, X } from 'lucide-react'
import { Anillo, Led, Navegacion, suena, useMovimientoReducido, type Destino } from '@/ds'
import { useDemo } from './demoEstado'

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

/** Menú «···»: Bloquear y Algo no fue bien, a un toque (R7 de conexión). El canal privado aún no tiene pantalla en Paper. */
export function MenuPuntos() {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <button type="button" className="boton-icono" aria-label="Más opciones">
          <MoreHorizontal size={20} strokeWidth={1.5} />
        </button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content className="menu-puntos" align="end" sideOffset={4}>
          <Menu.Item onSelect={() => suena.tecla()}>
            <Ban size={18} strokeWidth={1.5} aria-hidden />
            <span className="eti">BLOQUEAR</span>
          </Menu.Item>
          <Menu.Item onSelect={() => suena.tecla()}>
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

/** El marco de una pantalla de Paper (390 × 844). */
export function Movil({ cabecera, children, pie, nav, aviso }: { cabecera?: ReactNode; children: ReactNode; pie?: ReactNode; nav?: Destino; aviso?: ReactNode }) {
  const navegar = useNavigate()
  const destinos: Record<Destino, string> = { CERCA: '/piloto/1/cerca', ENTRENAR: '/piloto/3/a-punto', 'MI GENTE': '/piloto/2/proximo', YO: '/piloto/4/sellos' }
  return (
    <div className="piloto-fondo">
      <div className="movil">
        {aviso}
        {cabecera}
        <main className="movil-contenido">{children}</main>
        {pie && <div className={`movil-pie ${nav ? 'con-nav' : ''}`}>{pie}</div>}
        {nav && (
          <div className="movil-nav">
            <Navegacion activo={nav} onCambio={(d) => navegar(destinos[d])} />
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

/** Notificación simulada dentro de la app («MOVI · AHORA»). */
export function AvisoMovil({ cuando, children, onToque }: { cuando: string; children: ReactNode; onToque?: () => void }) {
  return (
    <button type="button" className="aviso-movil" onClick={onToque} aria-label={`Aviso: ${typeof children === 'string' ? children : ''}`}>
      <span className="eti eti-10">{cuando}</span>
      <span style={{ fontSize: 15, lineHeight: 1.4 }}>{children}</span>
    </button>
  )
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
    <span className="pasos-registro" aria-label={`Paso ${actual} de 2`}>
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
export function AnilloEncendido({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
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
    <Anillo luces={40} diametro={180} encendida={(i) => i < n} naranja={Array.from({ length: n }, (_, i) => i)} etiqueta={etiqueta}>
      {children}
    </Anillo>
  )
}
