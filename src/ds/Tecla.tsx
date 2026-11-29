import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { ArrowRight, Check, Play } from 'lucide-react'
import { suena } from './sonido'

type ColorLed = 'gente' | 'tiempo' | 'nivel' | 'apagado'

/** LED: encendido en el color de su función (R19 de Instrumento); apagado, color línea. */
export function Led({ color = 'apagado', tam = 9, cuadrado = false }: { color?: ColorLed; tam?: 5 | 6 | 7 | 9; cuadrado?: boolean }) {
  const clases = ['led', tam === 5 ? 'led-5' : tam === 7 ? 'led-7' : '', cuadrado ? 'led-cuadrado' : '', color !== 'apagado' ? `led-${color}` : '']
  const estilo = tam === 6 ? { width: 6, height: 6 } : undefined
  return <span aria-hidden className={clases.filter(Boolean).join(' ')} style={estilo} />
}

const ICONOS = {
  flecha: <ArrowRight size={18} strokeWidth={1.5} />,
  check: <Check size={18} strokeWidth={1.5} />,
  play: <Play size={14} strokeWidth={1.5} fill="currentColor" />,
}

export type TeclaProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  /** principal: tinta, una por pantalla (R3). secundaria: aluminio claro. */
  variante?: 'principal' | 'secundaria'
  children: ReactNode
  /** LED a la izquierda. En la principal va encendido en naranja. */
  led?: ColorLed
  /** Tecla enclavada: se queda pulsada, aluminio pulsado y LED encendido (R19). */
  enclavada?: boolean
  icono?: keyof typeof ICONOS | ReactNode
  /** Solo para enseñar el estado en /ds. */
  forzarPulsada?: boolean
  silenciosa?: boolean
}

export function Tecla({ variante = 'secundaria', children, led, enclavada, icono, forzarPulsada, silenciosa, className, onClick, ...resto }: TeclaProps) {
  const principal = variante === 'principal'
  const ico = typeof icono === 'string' ? ICONOS[icono as keyof typeof ICONOS] : icono
  const colorLed: ColorLed | undefined = principal ? (resto.disabled ? 'apagado' : led ?? 'gente') : led
  const clases = [
    'tecla',
    principal ? 'tecla-principal' : '',
    enclavada ? 'enclavada' : '',
    forzarPulsada ? 'pulsada' : '',
    !principal && (led || ico) ? 'con-icono' : '',
    className ?? '',
  ]
  return (
    <button
      type="button"
      className={clases.filter(Boolean).join(' ')}
      aria-pressed={enclavada === undefined ? undefined : enclavada}
      onClick={(e) => {
        if (!silenciosa) suena.tecla()
        onClick?.(e)
      }}
      {...resto}
    >
      {principal ? (
        <>
          <span className="tecla-texto">
            {colorLed && <Led color={colorLed} />}
            {children}
          </span>
          {ico ?? ICONOS.flecha}
        </>
      ) : (
        <>
          {colorLed && <Led color={enclavada && colorLed === 'apagado' ? 'gente' : colorLed} />}
          <span>{children}</span>
          {ico && <span className="tecla-icono">{ico}</span>}
        </>
      )}
    </button>
  )
}
