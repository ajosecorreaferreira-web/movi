import { useEffect, useMemo, useRef } from 'react'
import { encuadrar, figura, posicionEn, posicionParcial, SEPARACION, type Encuadre, type Modo, type Pose } from './figura'
import { token, useMovimientoReducido } from './movimiento'

export type FiguraProps = {
  pose: Pose
  /** quieta en la lista, una repetición y parada en la tarjeta, bucle durante el entreno (R21). */
  modo?: Modo
  ancho: number
  alto: number
  /** Separación mínima entre luces en px: en miniaturas reparte menos luces por hueso (fijas en todo el clip). */
  paso?: number
  radio?: number
  /** Fuerza una posición (p. ej. el 55 % de «a la silla»). Si se da, la figura queda quieta. */
  fotograma?: number
  velocidad?: number
  pausada?: boolean
  /** Fuera de horario: todo en luces apagadas. */
  apagada?: boolean
  /** Luces en texto 3 de pantalla: la figura que aún no ha hecho algo (p. ej. «Por qué», paso 1). */
  tenue?: boolean
  /** Sin articulación clave: figuras que no enseñan un ejercicio. */
  sinClave?: boolean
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
  /** Estela de fósforo (alfa 0,58 por imagen). Nunca con movimiento reducido. */
  estela?: boolean
  etiqueta?: string
}

/** Brillo prerenderizado por color y radio: se pinta con drawImage, nunca con shadowBlur. */
const sprites = new Map<string, HTMLCanvasElement>()
function sprite(color: string, r: number, dpr: number, fuerte: boolean): HTMLCanvasElement {
  const clave = `${color}|${r.toFixed(2)}|${dpr}|${fuerte}`
  const hecho = sprites.get(clave)
  if (hecho) return hecho
  const alcance = r * (fuerte ? 2.6 : 2.8)
  const lado = Math.ceil(alcance * 2 * dpr)
  const cv = document.createElement('canvas')
  cv.width = cv.height = lado
  const g = cv.getContext('2d')!
  const c = lado / 2
  g.scale(dpr, dpr)
  g.fillStyle = color
  // Halo: anillos concéntricos con poca opacidad que se suman hacia el centro (solo tokens, sin rgba).
  const pasos = 12
  for (let k = 0; k < pasos; k++) {
    g.globalAlpha = fuerte ? 0.06 : 0.04
    g.beginPath()
    g.arc(c / dpr, c / dpr, r + (alcance - r) * (1 - k / pasos), 0, Math.PI * 2)
    g.fill()
  }
  g.globalAlpha = 1
  g.beginPath()
  g.arc(c / dpr, c / dpr, r, 0, Math.PI * 2)
  g.fill()
  sprites.set(clave, cv)
  return cv
}

/** C · Figura de luces en canvas, a partir de las poses en formato 2 (R16 y R21 de Instrumento). */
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
  tenue,
  sinClave,
  malla,
  suelo = true,
  silla,
  espejo,
  encuadre,
  repeticion = 0,
  profundidad,
  estela = true,
  etiqueta,
}: FiguraProps) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const reducido = useMovimientoReducido()
  const e = useMemo(() => encuadre ?? encuadrar(pose, ancho, alto), [encuadre, pose, ancho, alto])
  const separacion = SEPARACION * e.esc
  // Miniaturas: menos luces por hueso, pero las mismas en todo el clip.
  const escala = paso ? Math.min(1, separacion / paso) : 1
  const sep = separacion / escala
  const r = radio ?? Math.max(0.9, sep * 0.3)
  const modoReal: Modo = reducido || fotograma !== undefined ? 'quieta' : modo
  const conEstela = estela && !reducido

  useEffect(() => {
    const cv = lienzo.current
    if (!cv) return
    const dpr = window.devicePixelRatio || 1
    cv.width = Math.round(ancho * dpr)
    cv.height = Math.round(alto * dpr)
    const g = cv.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const color = {
      luz: token(apagada ? '--color-luz-apagada-pantalla' : tenue ? '--color-pantalla-texto-3' : '--color-pantalla-texto'),
      clave: token(apagada ? '--color-luz-apagada-pantalla' : sinClave ? (tenue ? '--color-pantalla-texto-3' : '--color-pantalla-texto') : '--color-gente'),
      apagado: token('--color-pantalla-apagado'),
      malla: token('--color-luz-apagada-pantalla'),
      fondo: token('--color-pantalla'),
    }
    // En miniaturas (luces de menos de 1,2 px) el halo emborrona: solo el punto.
    const brillo = !apagada && r >= 1.2
    const sLuz = sprite(color.luz, r, dpr, false)
    const sJunta = sprite(color.luz, r * 1.25, dpr, false)
    const rClave = sinClave ? r * 1.25 : r * 1.9
    const sClave = sprite(color.clave, rClave, dpr, !sinClave)
    const pon = (s: HTMLCanvasElement, x: number, y: number) => {
      const w = s.width / dpr
      g.drawImage(s, x - w / 2, y - w / 2, w, w)
    }
    const disco = (x: number, y: number, rr: number) => {
      g.beginPath()
      g.arc(x, y, rr, 0, Math.PI * 2)
      g.fill()
    }

    const dibujar = (x: number, rastro: boolean) => {
      if (rastro) {
        g.globalAlpha = 0.58
        g.fillStyle = color.fondo
        g.fillRect(0, 0, ancho, alto)
        g.globalAlpha = 1
      } else g.clearRect(0, 0, ancho, alto)
      if (malla) {
        g.fillStyle = color.malla
        for (let i = 6; i < ancho; i += 12) for (let j = 6; j < alto; j += 12) g.fillRect(i, j, 2, 2)
      }
      const f = figura(pose, x, e, escala, espejo)
      g.fillStyle = color.apagado
      if (suelo) {
        const n = Math.max(2, Math.round((ancho * 0.84) / (sep * 1.7)))
        for (let i = 0; i <= n; i++) disco(ancho * 0.08 + (ancho * 0.84 * i) / n, e.suelo, r * 0.55)
      }
      if (silla) {
        const [hx, hy] = f.cadera
        const y = hy + 0.16 * e.esc
        const x0 = hx + (espejo ? 0.12 : -0.12) * e.esc
        const x1 = hx + (espejo ? -0.45 : 0.45) * e.esc
        const linea = (ax: number, ay: number, bx: number, by: number) => {
          const k = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / sep))
          for (let i = 0; i <= k; i++) disco(ax + ((bx - ax) * i) / k, ay + ((by - ay) * i) / k, r)
        }
        linea(x0, y, x1, y)
        linea(x0, y + sep, x0, e.suelo - sep * 0.6)
        linea(x1, y + sep, x1, e.suelo - sep * 0.6)
      }
      if (brillo) {
        for (const [px, py] of f.luces) pon(sLuz, px, py)
        for (const [px, py] of f.cabeza) pon(sLuz, px, py)
        for (const [px, py] of f.juntas) pon(sJunta, px, py)
        for (const [px, py] of f.clave) pon(sClave, px, py)
      } else {
        g.fillStyle = color.luz
        for (const [px, py] of [...f.luces, ...f.cabeza]) disco(px, py, r)
        for (const [px, py] of f.juntas) disco(px, py, r * 1.25)
        g.fillStyle = color.clave
        for (const [px, py] of f.clave) disco(px, py, rClave)
      }
    }

    if (modoReal === 'quieta' || pausada) {
      dibujar(fotograma ?? pose.fotogramaClave, false)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const bucle = (t: number) => {
      const ms = t - t0
      if (profundidad !== undefined && modoReal === 'bucle') {
        dibujar(posicionParcial(pose, ms, profundidad, velocidad), conEstela)
      } else {
        const { x, terminada } = posicionEn(pose, ms, modoReal, velocidad)
        if (terminada) {
          // Una repetición: ya en la pose clave; la estela se apaga sola y luego queda limpia (R23).
          const extra = (ms * velocidad) / pose.duracionMs - 1
          if (conEstela && extra < 0.25) {
            dibujar(x, true)
            raf = requestAnimationFrame(bucle)
          } else dibujar(x, false)
          return
        }
        dibujar(x, conEstela)
      }
      raf = requestAnimationFrame(bucle)
    }
    dibujar(modoReal === 'bucle' ? 0 : pose.fotogramaClave, false)
    raf = requestAnimationFrame(bucle)
    return () => cancelAnimationFrame(raf)
  }, [pose, e, escala, sep, r, ancho, alto, modoReal, fotograma, velocidad, pausada, apagada, tenue, sinClave, malla, suelo, silla, espejo, repeticion, profundidad, conEstela])

  return <canvas ref={lienzo} role="img" aria-label={etiqueta ?? `Figura: ${pose.ejercicio}`} style={{ width: ancho, height: alto, display: 'block' }} />
}
