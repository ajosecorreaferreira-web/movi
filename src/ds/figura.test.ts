import { describe, expect, it } from 'vitest'
import { cuentaLuces, encuadrar, encuadrarTarjeta, figura, luzApoyos, MAX_CLAVE, SEPARACION, posicionEn, preparar, type Pose } from './figura'
import { POSES } from './poses'
import { POSES_PILOTO } from '../piloto/poses'
import { ADELANTO_SILLA, encuadreComo } from './poses'
import { PROVISIONALES } from './provisionales'

const TODAS = import.meta.glob<Pose>('../../design/instrumento/poses/*.pose.json', { eager: true, import: 'default' })

const lado = POSES.sentadilla_lado
const frente = POSES.sentadilla_frente
const N = lado.fotogramas.length
const K = lado.fotogramaClave
const D = lado.duracionMs
const d = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])

describe('figura de luces · poses en formato 2', () => {
  it('las poses reales vienen preprocesadas: 33 puntos, formato 2', () => {
    expect(lado.formato).toBe(2)
    expect(N / lado.fps).toBeCloseTo(D / 1000)
    expect(lado.fotogramas[0]).toHaveLength(33)
    expect(lado.cabeza).toHaveLength(N)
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
    for (let x = 0; x < N; x += 0.37) expect(cuentaLuces(figura(lado, x, e))).toBe(n)
    const ef = encuadrar(frente, 256, 320)
    const nf = cuentaLuces(figura(frente, 0, ef))
    for (let x = 0; x < frente.fotogramas.length; x += 1.3) expect(cuentaLuces(figura(frente, x, ef))).toBe(nf)
  })

  it('pies cortos (55 %, 1 o 2 luces) y pierna recta de pie', () => {
    const c = lado.ladoCercano!
    const pie = preparar(lado).huesos.find(([a, b]) => a === 27 + c && b === 31 + c)!
    expect(pie[2]).toBeGreaterThanOrEqual(1)
    expect(pie[2]).toBeLessThanOrEqual(2)
    // PENDIENTE: de una toma con la rodilla bien estirada, para volver a 6°.
    const angulos = lado.fotogramas.map((f) => {
      const v1 = [f[25 + c][0] - f[23 + c][0], f[25 + c][1] - f[23 + c][1]]
      const v2 = [f[27 + c][0] - f[25 + c][0], f[27 + c][1] - f[25 + c][1]]
      return Math.abs(Math.atan2(v1[0] * v2[1] - v1[1] * v2[0], v1[0] * v2[0] + v1[1] * v2[1])) * (180 / Math.PI)
    })
    expect(Math.min(...angulos)).toBeLessThan(12)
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
    expect(figura(lado, K, encuadrar(lado, 256, 320)).clave).toHaveLength(2)
    expect(figura(frente, 35, encuadrar(frente, 256, 320)).clave).toHaveLength(2)
  })

  it('una repetición: de la pose clave al final, del principio a la pose clave, y para ahí', () => {
    expect(posicionEn(lado, 0, 'una_repeticion').x).toBe(K)
    expect(posicionEn(lado, 1000, 'una_repeticion').x).toBeCloseTo(K + 30)
    expect(posicionEn(lado, 2500, 'una_repeticion').x).toBeCloseTo(K + 75 - N)
    expect(posicionEn(lado, D + 1, 'una_repeticion')).toEqual({ x: K, terminada: true })
    expect(posicionEn(lado, 1234, 'quieta').x).toBe(K)
  })

  it('el bucle da vueltas y la cámara lenta va a la mitad', () => {
    expect(posicionEn(lado, 1500, 'bucle').x).toBeCloseTo(45)
    expect(posicionEn(lado, D, 'bucle').x).toBeCloseTo(0)
    expect(posicionEn(lado, 1000, 'bucle', 0.5).x).toBeCloseTo(15)
  })

  it('«a la silla»: pose propia, mirando igual que la sentadilla, y las dos llegan abajo a la vez', () => {
    const silla = POSES.sentadilla_silla
    // Hacia dónde miran: de la punta del pie al tobillo.
    const mira = (p: Pose) => Math.sign(p.fotogramas[0][31 + p.ladoCercano!][0] - p.fotogramas[0][27 + p.ladoCercano!][0])
    expect(mira(silla)).toBe(mira(lado))
    const abajo = (K / N) * D
    expect(posicionEn(lado, abajo, 'bucle').x).toBeCloseTo(K)
    expect(posicionEn(silla, abajo + ADELANTO_SILLA, 'bucle').x).toBeCloseTo(silla.fotogramaClave)
    // Misma escala y mismo suelo que el muñeco de al lado.
    const base = encuadrar(lado, 126, 220)
    const e = encuadreComo(base, silla, 126)
    expect(e.esc).toBe(base.esc)
    expect(e.suelo).toBe(base.suelo)
  })

  it('descanso y beber: ida y vuelta sin salto y en menos de 5 s (R23)', () => {
    for (const p of [POSES_PILOTO.descanso, POSES_PILOTO.beber]) {
      expect(p.duracionMs).toBeLessThan(5000)
      const n = p.fotogramas.length
      for (let i = 0; i < n; i++) for (const j of [15, 16, 25, 26]) expect(d(p.fotogramas[i][j], p.fotogramas[(i + 1) % n][j])).toBeLessThan(0.25)
    }
  })

  it('todas las luces caben en el recuadro', () => {
    const e = encuadrar(lado, 256, 320)
    for (let x = 0; x < N; x += 3.3) {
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
    const { descanso, beber, ...ejercicios } = { ...POSES_PILOTO, ...PROVISIONALES }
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
    const p = preparar(PROVISIONALES.caminata)
    expect(p.huesos.length).toBeGreaterThan(4)
    expect(cuentaLuces(figura(PROVISIONALES.caminata, 0, encuadrar(PROVISIONALES.caminata, 150, 170)))).toBeGreaterThan(20)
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

describe('pierna lejana (R16 y R21 de Instrumento)', () => {
  const nombre = (r: string) => r.split('/').pop()!.replace('.pose.json', '')
  const DE_UNA_PIERNA = /^zancada-banco|una-pierna/
  const todas = Object.entries(TODAS).map(([r, p]) => [nombre(r), p] as const)
  const deUna = todas.filter(([n]) => DE_UNA_PIERNA.test(n))

  it('solo la llevan los movimientos de una pierna, y solo de lado', () => {
    expect(deUna.map(([n]) => n).sort()).toEqual([
      'elevacion-talones_una-pierna_lado', 'peso-muerto-una-pierna_apoyo_lado', 'peso-muerto-una-pierna_libre_lado',
      'peso-muerto-una-pierna_peso_lado', 'zancada-banco_estandar_lado',
    ])
    for (const [n, p] of todas) expect(!!p.lejana, n).toBe(DE_UNA_PIERNA.test(n))
    for (const p of [...Object.values(POSES_PILOTO), ...Object.values(PROVISIONALES)] as Pose[]) {
      const f = figura(p, p.fotogramaClave, encuadrar(p, 256, 320))
      expect([...f.lejana.luces, ...f.lejana.juntas]).toEqual([])
    }
    const deFrente = { ...deUna[0][1], vista: 'frente' as const, huesos: undefined }
    expect(preparar(deFrente).lejana).toBeUndefined()
  })

  it('nunca va en naranja: la articulación clave es de la pierna cercana', () => {
    for (const [n, p] of deUna) {
      const P = preparar(p)
      const lejos = 1 - P.cerca
      expect(P.clave.length, n).toBeGreaterThan(0)
      for (const j of P.clave) expect([23 + lejos, 25 + lejos, 27 + lejos, 31 + lejos], n).not.toContain(j)
      const e = encuadrar(p, 256, 320)
      for (let x = 0; x < p.fotogramas.length; x += 7) {
        const f = figura(p, x, e)
        expect(f.clave).toHaveLength(P.clave.length)
        // La cadera es la misma en las dos: la rodilla y el tobillo lejanos nunca entran en la clave.
        for (const j of f.lejana.juntas.slice(1)) expect(f.clave).not.toContain(j)
      }
    }
  })

  it('las mismas luces que la cercana, fijas en todo el clip y dentro del recuadro', () => {
    for (const [n, p] of deUna) {
      const P = preparar(p), c = P.cerca
      const tramos = [[23, 25], [25, 27], [27, 31]].map(([a, b]) => P.huesos.find(([x, y]) => x === a + c && y === b + c)![2])
      expect(P.lejana, n).toHaveLength(p.fotogramas.length)
      const e = encuadrar(p, 256, 320)
      for (let x = 0; x < p.fotogramas.length; x += 3.3) {
        const f = figura(p, x, e)
        expect(f.lejana.luces, n).toHaveLength(tramos.reduce((s, t) => s + t - 1, 0))
        expect(f.lejana.juntas).toHaveLength(3)
        for (const [px, py] of [...f.lejana.luces, ...f.lejana.juntas]) {
          expect(px).toBeGreaterThanOrEqual(-1)
          expect(px).toBeLessThanOrEqual(257)
          expect(py).toBeGreaterThanOrEqual(-1)
          expect(py).toBeLessThanOrEqual(321)
        }
      }
    }
  })
})

describe('apoyos: banco, cajón, silla y pared (R16 y R21 de Instrumento)', () => {
  const todas = Object.entries(TODAS).map(([r, p]) => [r.split('/').pop()!.replace('.pose.json', ''), p] as const)
  const conApoyo = todas.filter(([, p]) => p.apoyos)
  // Una luz, en torsos (su diámetro).
  const PUNTO = 2 * 0.3 * SEPARACION

  it('cada pose lleva el suyo; las demás, ninguno', () => {
    expect(Object.fromEntries(conApoyo.map(([n, p]) => [n, p.apoyos!.map((a) => a.tipo).join()]))).toEqual({
      'elevacion-talones_con-apoyo_lado': 'pared', 'sentadilla-pared_90_lado': 'pared', 'sentadilla-pared_media_lado': 'pared',
      sentadilla_silla_frente: 'silla', sentadilla_silla_lado: 'silla', 'zancada-banco_estandar_lado': 'banco',
    })
    for (const [n, p] of todas) {
      if (p.apoyos) continue
      const e = encuadrar(p, 256, 320)
      expect(luzApoyos(p, e, SEPARACION * e.esc), n).toEqual([])
    }
  })

  it('el pie apoyado queda a 1 punto o menos de la parte de arriba del banco, siempre que está quieto', () => {
    const casos = conApoyo.flatMap(([n, p]) => p.apoyos!.filter((a) => a.tipo === 'banco' || a.tipo === 'cajon').map((a) => [n, p, a] as const))
    expect(casos.length).toBeGreaterThan(0)
    for (const [n, p, a] of casos) {
      const pie = a.pie === 'izq' ? 0 : 1
      const tobillo = p.lejana && pie !== p.ladoCercano ? p.lejana.map((q) => q[2]) : p.fotogramas.map((f) => f[27 + pie])
      const T = tobillo.length
      const quietos = tobillo.filter((t, i) => d(t, tobillo[Math.max(0, i - 1)]) < 0.02 && d(t, tobillo[Math.min(T - 1, i + 1)]) < 0.02)
      expect(quietos.length, n).toBeGreaterThan(0)
      const [x0, y, x1] = a.lineas[0]
      for (const [tx, ty] of quietos) {
        expect(Math.abs(ty - y), n).toBeLessThanOrEqual(PUNTO)
        expect(tx).toBeGreaterThan(x0)
        expect(tx).toBeLessThan(x1)
      }
    }
  })

  it('caben enteros en el recuadro, también en la tarjeta, y llegan al suelo', () => {
    for (const [n, p] of conApoyo) {
      for (const [e, alto] of [[encuadrar(p, 256, 320), 320], [encuadrarTarjeta(p, 112, 120), 120], [encuadrarTarjeta(p, 38, 38, 3), 38]] as const) {
        for (const espejo of [false, true]) {
          const luces = luzApoyos(p, e, SEPARACION * e.esc, espejo)
          expect(Math.max(...luces.map((l) => l[1])), n).toBeCloseTo(e.suelo)
          for (const [x, y] of luces) {
            expect(x, n).toBeGreaterThanOrEqual(0)
            expect(x, n).toBeLessThanOrEqual(e.ancho)
            expect(y, n).toBeGreaterThanOrEqual(0)
            expect(y, n).toBeLessThanOrEqual(alto)
          }
        }
      }
    }
  })

  it('reflejada, «a la silla» tiene la silla detrás', () => {
    const p = POSES.sentadilla_silla
    const [x0, , x1] = p.apoyos![0].lineas[0]
    const respaldo = p.apoyos![0].lineas[3][0]
    // Mira a la izquierda: el respaldo, a la derecha del asiento.
    expect(respaldo).toBeCloseTo(Math.max(x0, x1))
  })
})
