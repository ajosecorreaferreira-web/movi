import { useEffect, useMemo, useRef } from 'react'
import { encuadrar, figura, fotogramaEn, fotogramaParcial, type Encuadre, type Modo, type Pose } from './figura'
import { token, useMovimientoReducido } from './movimiento'

export type FiguraProps = {
  pose: Pose
  /** quieta en la lista, una repetición y parada en la tarjeta, bucle durante el entreno (R21). */
  modo?: Modo
  ancho: number
  alto: number
  /** Separación entre luces y radio de cada luz, en px. */
  paso?: number
  radio?: number
  /** Fuerza un fotograma (p. ej. el 55 % de «a la silla»). Si se da, la figura queda quieta. */
  fotograma?: number
  velocidad?: number
  pausada?: boolean
  /** Fuera de horario: todo en luces apagadas. */
  apagada?: boolean
  malla?: boolean
  suelo?: boolean
  /** Silla en luces apagadas bajo la cadera (variante «a la silla»). */
  silla?: boolean
  espejo?: boolean
  /** Para compartir escala entre dos figuras en pareja. */
  encuadre?: Encuadre
  /** Bucle que baja solo hasta esta fracción de la bajada (0,55 = «a la silla»). */
  profundidad?: number
  /** Cambia para repetir la animación de «una repetición» (▶ OTRA VEZ). */
  repeticion?: number
  etiqueta?: string
}

/** C · Figura de luces en canvas, a partir de las poses JSON (R16 de Instrumento). */
export function FiguraLuces({
  pose,
  modo = 'quieta',
  ancho,
  alto,
  paso,
  radio,
  fotograma,
  velocidad = 1,
  pausada,
  apagada,
  malla,
  suelo = true,
  silla,
  espejo,
  encuadre,
  repeticion = 0,
  profundidad,
  etiqueta,
}: FiguraProps) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const reducido = useMovimientoReducido()
  const e = useMemo(() => encuadre ?? encuadrar(pose, ancho, alto), [encuadre, pose, ancho, alto])
  const p = paso ?? Math.max(3, e.esc * 0.14)
  const r = radio ?? Math.max(0.9, p * 0.29)
  const modoReal: Modo = reducido || fotograma !== undefined ? 'quieta' : modo

  useEffect(() => {
    const cv = lienzo.current
    if (!cv) return
    const dpr = window.devicePixelRatio || 1
    cv.width = Math.round(ancho * dpr)
    cv.height = Math.round(alto * dpr)
    const g = cv.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const c = {
      luz: token(apagada ? '--color-luz-apagada-pantalla' : '--color-pantalla-texto'),
      clave: token(apagada ? '--color-luz-apagada-pantalla' : '--color-gente'),
      apagado: token('--color-pantalla-apagado'),
      malla: token('--color-luz-apagada-pantalla'),
    }
    const punto = (x: number, y: number, rr: number) => {
      g.beginPath()
      g.arc(x, y, rr, 0, Math.PI * 2)
      g.fill()
    }
    const dibujar = (fi: number) => {
      g.clearRect(0, 0, ancho, alto)
      if (malla) {
        g.fillStyle = c.malla
        for (let x = 6; x < ancho; x += 12) for (let y = 6; y < alto; y += 12) g.fillRect(x, y, 2, 2)
      }
      const f = figura(pose, fi, e, p, espejo)
      g.fillStyle = c.apagado
      if (suelo) {
        const n = Math.max(2, Math.round((ancho * 0.84) / (p * 1.7)))
        for (let i = 0; i <= n; i++) punto(ancho * 0.08 + (ancho * 0.84 * i) / n, e.suelo, r * 0.55)
      }
      if (silla) {
        const [hx, hy] = f.cadera
        const y = hy + 0.16 * e.esc
        const x0 = hx + (espejo ? 0.12 : -0.12) * e.esc
        const x1 = hx + (espejo ? -0.45 : 0.45) * e.esc
        const linea = (ax: number, ay: number, bx: number, by: number) => {
          const k = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / p))
          for (let i = 0; i <= k; i++) punto(ax + ((bx - ax) * i) / k, ay + ((by - ay) * i) / k, r)
        }
        linea(x0, y, x1, y)
        linea(x0, y + p, x0, e.suelo - p * 0.6)
        linea(x1, y + p, x1, e.suelo - p * 0.6)
      }
      g.fillStyle = c.luz
      for (const [x, y] of f.luces) punto(x, y, r)
      g.fillStyle = c.clave
      for (const [x, y] of f.clave) punto(x, y, r * 2)
    }

    if (modoReal === 'quieta' || pausada) {
      dibujar(fotograma ?? pose.fotogramaClave)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const bucle = (t: number) => {
      const fi = profundidad !== undefined && modoReal === 'bucle' ? fotogramaParcial(pose, t - t0, profundidad, velocidad) : fotogramaEn(pose, t - t0, modoReal, velocidad)
      dibujar(fi)
      // Una repetición: se para abajo, en el fotograma clave (R21, R23).
      if (modoReal === 'una_repeticion' && fi >= pose.fotogramaClave) return
      raf = requestAnimationFrame(bucle)
    }
    raf = requestAnimationFrame(bucle)
    return () => cancelAnimationFrame(raf)
  }, [pose, e, p, r, ancho, alto, modoReal, fotograma, velocidad, pausada, apagada, malla, suelo, silla, espejo, repeticion, profundidad])

  return <canvas ref={lienzo} role="img" aria-label={etiqueta ?? `Figura: ${pose.ejercicio}`} style={{ width: ancho, height: alto, display: 'block' }} />
}
