import { Led } from './Tecla'
import { suena } from './sonido'

/**
 * C · Interruptor: dos o tres posiciones con su nombre: la variante de un ejercicio («A LA SILLA · LIBRE · CON PESO»,
 * nunca «más fácil», R14), la vista («LADO · FRENTE») o «LISTA · MAPA». La elegida es una tecla enclavada
 * con LED naranja (R19). `compacto`: 44 px de alto, para cabeceras.
 */
export function Interruptor({
  opciones,
  valor,
  onCambio,
  etiqueta,
  compacto,
  desactivadas = [],
}: {
  opciones: string[]
  valor: string
  onCambio: (v: string) => void
  etiqueta: string
  compacto?: boolean
  desactivadas?: string[]
}) {
  return (
    <div role="radiogroup" aria-label={etiqueta} className={`interruptor ${compacto ? 'compacto' : ''}`}>
      {opciones.map((o) => {
        const elegida = o === valor
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={elegida}
            disabled={desactivadas.includes(o)}
            onClick={() => {
              suena.clic()
              onCambio(o)
            }}
          >
            {elegida ? <Led color="gente" tam={compacto ? 9 : 5} /> : !compacto && <span aria-hidden className="led led-5 led-hueco" />}
            {o.toUpperCase()}
          </button>
        )
      })}
    </div>
  )
}
