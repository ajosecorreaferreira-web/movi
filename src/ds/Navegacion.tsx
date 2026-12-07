import { Led } from './Tecla'
import { suena } from './sonido'
import { DESTINOS, type Destino } from './constantes'

/** C · Pestañas: solo para navegar dentro de una sección. Siempre hay exactamente una activa. */
export function Pestanas({ items, activa, onCambio, etiqueta }: { items: string[]; activa: string; onCambio: (v: string) => void; etiqueta: string }) {
  return (
    <div role="tablist" aria-label={etiqueta} className="pestanas">
      {items.map((it) => (
        <button
          key={it}
          role="tab"
          type="button"
          aria-selected={it === activa}
          onClick={() => {
            suena.clic()
            onCambio(it)
          }}
        >
          {it === activa ? <Led color="gente" tam={5} cuadrado /> : <span className="led-hueco" aria-hidden />}
          {it}
        </button>
      ))}
    </div>
  )
}


/** CM · Navegación: 4 destinos, 64 de alto más el safe area. El LED naranja marca dónde estás. */
export function Navegacion({ activo, onCambio }: { activo: Destino; onCambio: (d: Destino) => void }) {
  return (
    <nav className="navegacion" aria-label="Principal">
      {DESTINOS.map((d) => (
        <button
          key={d}
          type="button"
          aria-current={d === activo ? 'page' : undefined}
          onClick={() => {
            suena.clic()
            onCambio(d)
          }}
        >
          {d === activo ? <Led color="gente" tam={6} cuadrado /> : <span className="led-hueco" aria-hidden />}
          {d}
        </button>
      ))}
    </nav>
  )
}
