import { useEffect, useMemo, useRef } from 'react'
import { encuadrar, ESCALA_JUNTA, figura, luzApoyos, posicionEn, posicionParcial, SEPARACION, SUELO, type Encuadre, type Modo, type Pose } from './figura'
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
  espejo?: boolean
  /** Para compartir escala entre dos figuras en pareja. */
  encuadre?: Encuadre
  /** Bucle que baja solo hasta esta fracción de la bajada (0,55 = «a la silla»). */
  profundidad?: number
  /** Cambia para repetir la animación de «una repetición» (▶ OTRA VEZ). */
  repeticion?: number
  /** Reloj compartido (`performance.now()` del inicio): la voz cuenta con el mismo (C3 del piloto). */
  inicio?: number
  etiqueta?: string
}

/**
 * C · Figura de luces en canvas, a partir de las poses en formato 2 (R16 y R21 de Instrumento).
 * Luces planas, sin brillo ni estela: todas del mismo radio; juntas y articulación clave, 1,45 veces.
 */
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
  espejo,
  encuadre,
  repeticion = 0,
  profundidad,
  inicio,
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
      lejana: token(apagada ? '--color-luz-apagada-pantalla' : '--color-pantalla-texto-3'),
      apagado: token('--color-pantalla-apagado'),
      malla: token('--color-luz-apagada-pantalla'),
    }
    const rJunta = r * ESCALA_JUNTA
    const disco = (x: number, y: number, rr: number) => {
      g.beginPath()
      g.arc(x, y, rr, 0, Math.PI * 2)
      g.fill()
    }

    const apoyos = luzApoyos(pose, e, sep, espejo)
    const dibujar = (x: number) => {
      g.clearRect(0, 0, ancho, alto)
      if (malla) {
        g.fillStyle = color.malla
        for (let i = 6; i < ancho; i += 12) for (let j = 6; j < alto; j += 12) g.fillRect(i, j, 2, 2)
      }
      const f = figura(pose, x, e, escala, espejo)
      g.fillStyle = color.apagado
      if (suelo) {
        const n = Math.max(2, Math.round((ancho * 0.84) / (sep * SUELO.separacion)))
        for (let i = 0; i <= n; i++) disco(ancho * 0.08 + (ancho * 0.84 * i) / n, e.suelo, r * SUELO.radio)
      }
      // El banco, el cajón, la silla o la pared: como el suelo, quietos y detrás de la figura (R16 de Instrumento).
      for (const [px, py] of apoyos) disco(px, py, r * SUELO.radio)
      // La pierna lejana, detrás: donde se cruzan manda la cercana (R16 y R21 de Instrumento).
      g.fillStyle = color.lejana
      for (const [px, py] of f.lejana.luces) disco(px, py, r)
      for (const [px, py] of f.lejana.juntas) disco(px, py, rJunta)
      g.fillStyle = color.luz
      for (const [px, py] of f.luces) disco(px, py, r)
      for (const [px, py] of f.cabeza) disco(px, py, r)
      for (const [px, py] of f.juntas) disco(px, py, rJunta)
      g.fillStyle = color.clave
      for (const [px, py] of f.clave) disco(px, py, rJunta)
    }

    if (modoReal === 'quieta' || pausada) {
      dibujar(fotograma ?? pose.fotogramaClave)
      return
    }
    let raf = 0
    const t0 = inicio ?? performance.now()
    const bucle = (t: number) => {
      const ms = t - t0
      if (profundidad !== undefined && modoReal === 'bucle') {
        dibujar(posicionParcial(pose, ms, profundidad, velocidad))
      } else {
        const { x, terminada } = posicionEn(pose, ms, modoReal, velocidad)
        dibujar(x)
        // Una repetición: de la pose clave a la pose clave, y se para ahí (R23).
        if (terminada) return
      }
      raf = requestAnimationFrame(bucle)
    }
    dibujar(modoReal === 'bucle' ? 0 : pose.fotogramaClave)
    raf = requestAnimationFrame(bucle)
    return () => cancelAnimationFrame(raf)
  }, [pose, e, escala, sep, r, ancho, alto, modoReal, fotograma, velocidad, pausada, apagada, tenue, sinClave, malla, suelo, espejo, repeticion, profundidad, inicio])

  return <canvas ref={lienzo} role="img" aria-label={etiqueta ?? `Figura: ${pose.ejercicio}`} style={{ width: ancho, height: alto, display: 'block' }} />
}
