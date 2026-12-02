import { describe, expect, it } from 'vitest'
import { cuentaLuces, encuadrar, figura, fotogramaAlPorcentaje, MAX_CLAVE, posicionEn, posicionParcial, preparar, type Pose } from './figura'
import { POSES } from './poses'
import { PROVISIONALES } from './provisionales'

const lado = POSES.sentadilla_lado
const frente = POSES.sentadilla_frente
const d = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])

describe('figura de luces · poses en formato 2', () => {
  it('las poses reales vienen preprocesadas: 90 fotogramas, 33 puntos, formato 2', () => {
    expect(lado.formato).toBe(2)
    expect(lado.fotogramas).toHaveLength(90)
    expect(lado.fotogramas[0]).toHaveLength(33)
    expect(lado.cabeza).toHaveLength(90)
    expect(lado.piesFijos).toBe(true)
  })

  it('de lado, los huesos son rígidos y los pies no se mueven', () => {
    const c = lado.ladoCercano!
    const muslo = lado.fotogramas.map((f) => d(f[23 + c], f[25 + c]))
    const tibia = lado.fotogramas.map((f) => d(f[25 + c], f[27 + c]))
    // La pierna mide el percentil 95 de cadera–tobillo: en el 5 % de fotogramas más estirados, la IK llega
    // al tope y la tibia cede menos de un 0,5 % (invisible). El muslo es rígido.
    expect(Math.max(...muslo) - Math.min(...muslo)).toBeLessThan(0.002)
    expect(Math.max(...tibia) - Math.min(...tibia)).toBeLessThan(0.005)
    const tobillos = lado.fotogramas.map((f) => f[27 + c])
    expect(new Set(tobillos.map((t) => t.join())).size).toBe(1)
  })

  it('el número de luces no cambia en todo el clip, ni entre fotogramas', () => {
    const e = encuadrar(lado, 256, 320)
    const n = cuentaLuces(figura(lado, 0, e))
    for (let x = 0; x < 90; x += 0.37) expect(cuentaLuces(figura(lado, x, e))).toBe(n)
    const ef = encuadrar(frente, 256, 320)
    const nf = cuentaLuces(figura(frente, 0, ef))
    for (let x = 0; x < 90; x += 1.3) expect(cuentaLuces(figura(frente, x, ef))).toBe(nf)
  })

  it('pies cortos (55 %, 1 o 2 luces) y pierna recta de pie', () => {
    const c = lado.ladoCercano!
    const pie = preparar(lado).huesos.find(([a, b]) => a === 27 + c && b === 31 + c)!
    expect(pie[2]).toBeGreaterThanOrEqual(1)
    expect(pie[2]).toBeLessThanOrEqual(2)
    const f = lado.fotogramas[0]
    const v1 = [f[25 + c][0] - f[23 + c][0], f[25 + c][1] - f[23 + c][1]]
    const v2 = [f[27 + c][0] - f[25 + c][0], f[27 + c][1] - f[25 + c][1]]
    const angulo = Math.abs(Math.atan2(v1[0] * v2[1] - v1[1] * v2[0], v1[0] * v2[0] + v1[1] * v2[1])) * (180 / Math.PI)
    expect(angulo).toBeLessThan(6)
  })

  it('la cabeza sale del hombro en la dirección del tronco, a 0,34 torsos o más', () => {
    const c = lado.ladoCercano!
    lado.fotogramas.forEach((f, i) => {
      const h = f[11 + c], k = f[23 + c], cab = lado.cabeza![i]
      const cuello = Math.hypot(cab[0] - h[0], cab[1] - h[1])
      expect(cuello).toBeGreaterThanOrEqual(0.34 - 1e-3)
      const t = [h[0] - k[0], h[1] - k[1]], u = [cab[0] - h[0], cab[1] - h[1]]
      const cos = (t[0] * u[0] + t[1] * u[1]) / (Math.hypot(t[0], t[1]) * Math.hypot(u[0], u[1]))
      expect(cos).toBeGreaterThan(0.999)
    })
  })

  it('el lado cercano se decide una vez por pose', () => {
    expect(preparar(lado).cerca).toBe(lado.ladoCercano)
    expect(figura(lado, 33, encuadrar(lado, 256, 320)).clave).toHaveLength(2)
    expect(figura(frente, 35, encuadrar(frente, 256, 320)).clave).toHaveLength(2)
  })

  it('una repetición: de la pose clave al final, del principio a la pose clave, y para ahí', () => {
    expect(posicionEn(lado, 0, 'una_repeticion').x).toBe(33)
    expect(posicionEn(lado, 1000, 'una_repeticion').x).toBeCloseTo(63)
    expect(posicionEn(lado, 2500, 'una_repeticion').x).toBeCloseTo(18)
    expect(posicionEn(lado, 3001, 'una_repeticion')).toEqual({ x: 33, terminada: true })
    expect(posicionEn(lado, 1234, 'quieta').x).toBe(33)
  })

  it('el bucle da vueltas y la cámara lenta va a la mitad', () => {
    expect(posicionEn(lado, 1500, 'bucle').x).toBeCloseTo(45)
    expect(posicionEn(lado, 3000, 'bucle').x).toBeCloseTo(0)
    expect(posicionEn(lado, 1000, 'bucle', 0.5).x).toBeCloseTo(15)
  })

  it('«a la silla»: baja solo hasta el 55 %, de forma continua, y vuelve arriba', () => {
    const fondo = fotogramaAlPorcentaje(lado, 0.55)
    expect(fondo).toBeGreaterThan(10)
    expect(fondo).toBeLessThan(25)
    const vistos = Array.from({ length: 300 }, (_, i) => posicionParcial(lado, (i * 3000) / 300, 0.55))
    expect(Math.max(...vistos)).toBeCloseTo(fondo)
    expect(vistos[0]).toBe(0)
    for (let i = 1; i < vistos.length; i++) expect(Math.abs(vistos[i] - vistos[i - 1])).toBeLessThan(1)
  })

  it('todas las luces caben en el recuadro', () => {
    const e = encuadrar(lado, 256, 320)
    for (let x = 0; x < 90; x += 3.3) {
      const f = figura(lado, x, e)
      for (const [px, py] of [...f.luces, ...f.juntas, ...f.clave, ...f.cabeza]) {
        expect(px).toBeGreaterThanOrEqual(-1)
        expect(px).toBeLessThanOrEqual(257)
        expect(py).toBeGreaterThanOrEqual(-1)
        expect(py).toBeLessThanOrEqual(321)
      }
    }
  })

  it('en naranja, como mucho 3 juntas y nunca las de contrapeso (R16)', () => {
    // Descanso y beber agua no enseñan un ejercicio: van sin articulación clave (conexión v0.13).
    const { descanso, beber, ...ejercicios } = PROVISIONALES
    for (const p of [lado, frente, ...Object.values(ejercicios)] as Pose[]) {
      const c = preparar(p).clave
      expect(c.length).toBeGreaterThan(0)
      expect(c.length).toBeLessThanOrEqual(MAX_CLAVE)
    }
    for (const p of [descanso, beber]) expect(preparar(p).clave).toHaveLength(0)
    // Sentadilla: de lado, cadera y rodilla cercanas; de frente, las dos rodillas. Nunca hombros ni brazos (contrapeso).
    const c = lado.ladoCercano!
    expect(preparar(lado).clave).toEqual([23 + c, 25 + c])
    expect(preparar(frente).clave).toEqual([25, 26])
    for (const p of [lado, frente]) for (const j of preparar(p).clave) expect([11, 12, 13, 14, 15, 16]).not.toContain(j)
    expect(preparar({ ...lado, clave: [25, 23, 27, 11] }).clave).toHaveLength(MAX_CLAVE)
  })

  it('las provisionales se preparan al vuelo con el mismo sistema', () => {
    const p = preparar(PROVISIONALES.plancha)
    expect(p.huesos.length).toBeGreaterThan(4)
    expect(cuentaLuces(figura(PROVISIONALES.plancha, 0, encuadrar(PROVISIONALES.plancha, 150, 170)))).toBeGreaterThan(20)
  })
})

describe('cuello de 2 luces (Instrumento v0.17)', () => {
  it('2 luces entre el hombro y la cabeza, del tamaño del cuerpo y nunca naranjas', () => {
    for (const pose of [lado, frente]) {
      const e = encuadrar(pose, 256, 320)
      const f = figura(pose, pose.fotogramaClave, e)
      const sin = { ...f, luces: f.luces.slice(0, -2) }
      expect(cuentaLuces(f) - cuentaLuces(sin)).toBe(2)
      const [c1, c2] = f.luces.slice(-2)
      for (const k of f.clave) {
        expect(d(k, c1)).toBeGreaterThan(1)
        expect(d(k, c2)).toBeGreaterThan(1)
      }
    }
  })
  it('la cabeza se separa del hombro: queda el hueco de una luz', () => {
    const P = preparar(lado)
    const c = lado.ladoCercano!
    P.F.forEach((f, i) => expect(d(f[11 + c], P.cabeza[i])).toBeGreaterThanOrEqual(0.4 + 0.19 - 1e-6))
  })
})
