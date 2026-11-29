import { describe, expect, it } from 'vitest'
import { encuadrar, figura, fotogramaAlPorcentaje, fotogramaEn, fotogramaParcial } from './figura'
import { POSES } from './poses'

const lado = POSES.sentadilla_lado
const frente = POSES.sentadilla_frente

describe('figura de luces', () => {
  it('las poses reales traen 90 fotogramas y 33 puntos', () => {
    expect(lado.fotogramas).toHaveLength(90)
    expect(lado.fotogramas[0]).toHaveLength(33)
    expect(lado.fotogramaClave).toBe(33)
  })

  it('quieta = fotograma clave; bucle da vueltas; una repetición se para abajo', () => {
    expect(fotogramaEn(lado, 1234, 'quieta')).toBe(33)
    expect(fotogramaEn(lado, 0, 'bucle')).toBe(0)
    expect(fotogramaEn(lado, 1500, 'bucle')).toBe(45)
    expect(fotogramaEn(lado, 3000, 'bucle')).toBe(0)
    expect(fotogramaEn(lado, 2900, 'una_repeticion')).toBe(33)
    expect(fotogramaEn(lado, 500, 'una_repeticion')).toBe(15)
  })

  it('la cámara lenta va a la mitad', () => {
    expect(fotogramaEn(lado, 1000, 'bucle', 0.5)).toBe(15)
  })

  it('«a la silla» en pareja: el 55 % de la bajada es el fotograma 18', () => {
    expect(fotogramaAlPorcentaje(lado, 0.55)).toBe(18)
    expect(fotogramaAlPorcentaje(lado, 0)).toBe(0)
    expect(fotogramaAlPorcentaje(lado, 1)).toBe(33)
  })

  it('el bucle parcial baja solo hasta el 55 % y vuelve arriba', () => {
    const fondo = fotogramaAlPorcentaje(lado, 0.55)
    const vistos = Array.from({ length: 90 }, (_, i) => fotogramaParcial(lado, (i * 3000) / 90, 0.55))
    expect(Math.max(...vistos)).toBe(fondo)
    expect(vistos[0]).toBe(0)
    expect(fotogramaParcial(lado, 1100, 0.55)).toBe(fondo)
  })

  it('todas las luces caben en el recuadro', () => {
    const e = encuadrar(lado, 256, 320)
    for (let fi = 0; fi < 90; fi += 7) {
      const f = figura(lado, fi, e, 9.5)
      for (const [x, y] of [...f.luces, ...f.clave]) {
        expect(x).toBeGreaterThanOrEqual(-1)
        expect(x).toBeLessThanOrEqual(257)
        expect(y).toBeGreaterThanOrEqual(-1)
        expect(y).toBeLessThanOrEqual(321)
      }
    }
  })

  it('de lado, una articulación clave; de frente, las dos rodillas', () => {
    expect(figura(lado, 33, encuadrar(lado, 256, 320), 9.5).clave).toHaveLength(1)
    expect(figura(frente, 35, encuadrar(frente, 256, 320), 9.5).clave).toHaveLength(2)
  })

  it('no hay luces superpuestas', () => {
    const f = figura(lado, 33, encuadrar(lado, 256, 320), 9.5)
    for (let i = 0; i < f.luces.length; i++)
      for (let j = i + 1; j < f.luces.length; j++)
        expect(Math.hypot(f.luces[i][0] - f.luces[j][0], f.luces[i][1] - f.luces[j][1])).toBeGreaterThan(4)
  })
})
