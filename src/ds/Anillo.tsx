import type { ReactNode } from 'react'

/** El tiempo en azul (R17): sobre aluminio, --color-tiempo; sobre pantalla negra, --color-tiempo-pantalla (v0.21). */
const AZUL = 'var(--color-tiempo)'
const AZUL_PANTALLA = 'var(--color-tiempo-pantalla)'

/**
 * C · Anillo de luces. Base de la cuenta atrás (R6), la grabadora (R15),
 * la señal de encuentro (R26 de conexión) y el fin del entreno.
 * Las luces van en el sentido de las agujas del reloj desde arriba.
 */
export function Anillo({
  luces = 48,
  diametro = 160,
  radioLuz,
  superficie = 'aluminio',
  encendida,
  naranja = [],
  tiempo = false,
  children,
  etiqueta,
}: {
  luces?: number
  diametro?: number
  radioLuz?: number
  superficie?: 'aluminio' | 'pantalla'
  /** Qué luces están encendidas (por índice). */
  encendida: (i: number) => boolean
  /** Índices en naranja (el «ahora» o el patrón de la señal). */
  naranja?: number[]
  /** Luces encendidas en azul: el anillo cuenta tiempo (R17 de Instrumento). */
  tiempo?: boolean
  children?: ReactNode
  etiqueta: string
}) {
  const rl = radioLuz ?? Math.max(2, diametro / 64)
  const R = diametro / 2 - rl * 2
  const azul = superficie === 'pantalla' ? AZUL_PANTALLA : AZUL
  const on = tiempo ? azul : superficie === 'pantalla' ? 'var(--color-pantalla-texto)' : 'var(--color-tinta)'
  const off = superficie === 'pantalla' ? 'var(--color-luz-apagada-pantalla)' : 'var(--color-linea)'
  return (
    <div className="anillo" style={{ width: diametro, height: diametro }} role="img" aria-label={etiqueta}>
      <svg width={diametro} height={diametro} viewBox={`0 0 ${diametro} ${diametro}`} aria-hidden>
        {Array.from({ length: luces }, (_, i) => {
          const ang = (i / luces) * Math.PI * 2 - Math.PI / 2
          const esNaranja = naranja.includes(i)
          return (
            <circle
              key={i}
              cx={diametro / 2 + R * Math.cos(ang)}
              cy={diametro / 2 + R * Math.sin(ang)}
              r={esNaranja ? rl * 1.45 : rl}
              fill={esNaranja ? 'var(--color-gente)' : encendida(i) ? on : off}
            />
          )
        })}
      </svg>
      <div className="anillo-centro">{children}</div>
    </div>
  )
}

/** Cuenta atrás: encendidas = tiempo que queda; la naranja marca el ahora (R6). */
export function AnilloCuenta({ total, quedan, diametro = 160, superficie = 'aluminio', luces }: { total: number; quedan: number; diametro?: number; superficie?: 'aluminio' | 'pantalla'; luces?: number }) {
  const n = luces ?? (superficie === 'pantalla' ? 36 : 48)
  const enc = Math.round((quedan / total) * n)
  const ahora = enc - 1
  const s = Math.max(0, Math.ceil(quedan))
  const texto = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  return (
    <Anillo luces={n} diametro={diametro} superficie={superficie} encendida={(i) => i < enc} naranja={enc > 0 && enc < n ? [ahora] : []} etiqueta={`Quedan ${texto}`}>
      <span className="cifra" style={{ fontSize: diametro * 0.24, color: superficie === 'pantalla' ? 'var(--color-pantalla-texto)' : 'var(--color-tinta)' }}>{texto}</span>
    </Anillo>
  )
}

/** Señal de encuentro: 40 luces; esperando, solo la de arriba; juntos, el mismo patrón de 12 (R26 de conexión). */
export function SenalEncuentro({ patron, titulo, subtitulo, diametro = 200 }: { patron: number[] | null; titulo: string; subtitulo: string; diametro?: number }) {
  return (
    <Anillo luces={40} diametro={diametro} radioLuz={4} encendida={() => false} naranja={patron ?? [0]} etiqueta={`${titulo}. ${subtitulo}`}>
      <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, lineHeight: '24px' }}>{titulo}</span>
      <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }}>{subtitulo}</span>
    </Anillo>
  )
}

/** Fin del entreno: el anillo entero se enciende en naranja (sin confeti). */
export function AnilloFin({ cifra, etiqueta, diametro = 200 }: { cifra: string; etiqueta: string; diametro?: number }) {
  return (
    <Anillo luces={40} diametro={diametro} radioLuz={5} encendida={() => true} naranja={Array.from({ length: 40 }, (_, i) => i)} etiqueta={`${cifra} ${etiqueta}`}>
      <span className="cifra" style={{ fontSize: 40 }}>{cifra}</span>
      <span className="eti eti-10 eti-3">{etiqueta}</span>
    </Anillo>
  )
}

/**
 * Anillo compartido de dos mitades (R35 de conexión): entrenar por tu cuenta. Cada mitad de LED se enciende
 * cuando esa persona completa su parte; el anillo se cierra con las dos. A la izquierda, tú; a la derecha, la otra persona.
 */
export function AnilloCompartido({ tu, otra, nombre, diametro = 180 }: { tu: boolean; otra: boolean; nombre: string; diametro?: number }) {
  const mitad = (i: number) => (i < 20 ? otra : tu)
  const hechas = Number(tu) + Number(otra)
  return (
    <Anillo
      luces={40}
      diametro={diametro}
      encendida={mitad}
      naranja={Array.from({ length: 40 }, (_, i) => i).filter(mitad)}
      etiqueta={`Anillo compartido: ${tu ? 'tu parte hecha' : 'tu parte pendiente'}, ${otra ? `la de ${nombre} hecha` : `la de ${nombre} pendiente`}`}
    >
      <span className="eti eti-10 eti-3">TÚ · {nombre.toUpperCase()}</span>
      <span className="cifra" style={{ fontSize: 50 }}>{hechas}/2</span>
    </Anillo>
  )
}

/**
 * Anillo de la semana (conexión v0.13, R37): minutos de la semana sobre los 150 que recomienda la OMS.
 * 40 luces en azul, porque cuenta tiempo (R17 de Instrumento); se llena del todo y no pasa de ahí.
 */
export function AnilloSemana({ minutos, meta = 150, diametro = 96 }: { minutos: number; meta?: number; diametro?: number }) {
  const enc = Math.min(40, Math.round((minutos / meta) * 40))
  return (
    <Anillo luces={40} diametro={diametro} radioLuz={2.6} tiempo encendida={(i) => i < enc} etiqueta={`${minutos} de ${meta} minutos esta semana`}>
      <span className="cifra" style={{ fontSize: 28, lineHeight: '28px' }}>{minutos}</span>
      <span className="eti eti-10 eti-3">/ {meta}</span>
    </Anillo>
  )
}
