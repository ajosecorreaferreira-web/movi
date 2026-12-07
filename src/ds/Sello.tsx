import { Check } from 'lucide-react'
import { suena } from './sonido'
import type { NombreSello } from './constantes'


/**
 * C · Sello comprobada (Instrumento v0.18): fondo naranja, check y «COMPROBADA» en tinta (nunca naranja sobre
 * aluminio, R2). Solo en positivo: quien no ha comprobado su identidad no muestra nada (R18).
 * `grande`: el momento de «Identidad comprobada». Con `onAbrir`, es una tecla que abre el porqué.
 */
export function SelloComprobada({ grande, onAbrir }: { grande?: boolean; onAbrir?: () => void }) {
  const clase = `sello-comprobada ${grande ? 'grande' : ''}`
  const contenido = (
    <>
      <Check size={grande ? 16 : 12} strokeWidth={1.5} aria-hidden />
      COMPROBADA
    </>
  )
  return onAbrir ? (
    <button type="button" className={clase} aria-label="Identidad comprobada. Por qué se comprueba" onClick={() => { suena.tecla(); onAbrir() }}>
      {contenido}
    </button>
  ) : (
    <span className={clase} role="img" aria-label="Identidad comprobada">
      {contenido}
    </span>
  )
}

/** C · Sello público, con su recuento. */
export function Sello({ nombre, recuento }: { nombre: NombreSello; recuento?: number | string }) {
  return (
    <span className="sello">
      <span className="cuadro" aria-hidden />
      {nombre}
      {recuento !== undefined && <span className="cuenta">{typeof recuento === 'number' ? `×${recuento}` : recuento}</span>}
    </span>
  )
}

/** Sello elegible (después de entrenar): tecla enclavada de 44 px. */
export function SelloElegible({ nombre, elegido, onCambio, desactivado }: { nombre: NombreSello; elegido: boolean; onCambio: (v: boolean) => void; desactivado?: boolean }) {
  return (
    <button
      type="button"
      className="sello"
      aria-pressed={elegido}
      disabled={desactivado && !elegido}
      onClick={() => {
        suena.tecla()
        onCambio(!elegido)
      }}
    >
      <span className="cuadro" aria-hidden />
      {nombre}
    </button>
  )
}

export type DatosReputacion = {
  nombre: string
  /** Solo si ha quedado a solas alguna vez (conexión v0.11). */
  identidadComprobada: boolean
  sesiones?: number
  repiten?: number
  sellos?: { nombre: NombreSello; veces: number }[]
}

/**
 * C · Reputación: lo único público. Identidad comprobada, sesiones, personas que repiten y sellos.
 * Nunca medias, estrellas ni ceros: a una persona nueva, «ACABA DE LLEGAR». Sin género (docs/voice.md).
 */
export function Reputacion({ datos }: { datos: DatosReputacion }) {
  const nueva = !datos.sesiones
  return (
    <div className="reputacion">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span className="inicial inicial-fila">{datos.nombre[0]}</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span className="nombre">{datos.nombre}</span>
          {datos.identidadComprobada && <SelloComprobada />}
        </div>
      </div>
      {nueva ? (
        <div style={{ borderTop: '1px solid var(--color-linea)', paddingTop: 12 }}>
          <span className="sello" style={{ border: 0, background: 'transparent', padding: 0 }}>
            <span className="cuadro" aria-hidden style={{ boxShadow: 'var(--brillo-led)' }} />
            ACABA DE LLEGAR
          </span>
        </div>
      ) : (
        <>
          <div className="cifras">
            <div>
              <span className="cifra">{datos.sesiones}</span>
              <span className="eti eti-10 eti-3">SESIONES HECHAS</span>
            </div>
            <div>
              <span className="cifra">{datos.repiten}</span>
              <span className="eti eti-10 eti-3">PERSONAS QUE REPITEN</span>
            </div>
          </div>
          {!!datos.sellos?.length && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {datos.sellos.map((s) => (
                <Sello key={s.nombre} nombre={s.nombre} recuento={s.veces} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
