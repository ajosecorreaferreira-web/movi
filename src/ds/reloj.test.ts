import { describe, expect, it } from 'vitest'
import { POSES } from './poses'
import { posicionEn } from './figura'
import { repeticionesEn } from './reloj'

const pose = POSES.sentadilla_lado
const N = pose.fotogramas.length
const clave = pose.fotogramaClave
/** El instante en que el muñeco (en bucle) pasa por la pose clave en la repetición k (desde 0). */
const enClave = (k: number) => ((k + clave / N) * pose.duracionMs)

describe('C3 del piloto: la voz cuenta con el reloj del muñeco', () => {
  it('antes de la primera pose clave no cuenta', () => {
    expect(repeticionesEn(pose, 0)).toBe(0)
    expect(repeticionesEn(pose, enClave(0) - 1)).toBe(0)
  })
  it('cuenta justo cuando el muñeco llega a la pose clave', () => {
    for (let k = 0; k < 10; k++) {
      expect(repeticionesEn(pose, enClave(k) + 1)).toBe(k + 1)
      expect(Math.round(posicionEn(pose, enClave(k), 'bucle').x) % N).toBe(clave)
    }
  })
  it('con otra velocidad, los dos cambian a la vez', () => {
    expect(repeticionesEn(pose, enClave(3) / 2 + 1, 2)).toBe(4)
  })
})
