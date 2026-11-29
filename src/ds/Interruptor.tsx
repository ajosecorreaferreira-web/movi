import { Led } from './Tecla'
import { suena } from './sonido'

/**
 * C · Interruptor: la variante de un ejercicio por su nombre («A LA SILLA · LIBRE · CON PESO»),
 * nunca «más fácil» (R14). La elegida es una tecla enclavada con LED naranja (R19).
 */
export function Interruptor({ opciones, valor, onCambio, etiqueta }: { opciones: string[]; valor: string; onCambio: (v: string) => void; etiqueta: string }) {
  return (
    <div role="radiogroup" aria-label={etiqueta} className="interruptor">
      {opciones.map((o) => {
        const elegida = o === valor
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={elegida}
            onClick={() => {
              suena.clic()
              onCambio(o)
            }}
          >
            {elegida && <Led color="gente" />}
            {o.toUpperCase()}
          </button>
        )
      })}
    </div>
  )
}
