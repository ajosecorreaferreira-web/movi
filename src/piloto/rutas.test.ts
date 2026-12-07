import { describe, expect, it } from 'vitest'
import { trasApuntarseEnPareja } from './rutas'

describe('conexión C5: nadie entra sin comprobar en un plan que pide identidad', () => {
  it('si el plan la pide y no la tienes, pasa por la comprobación', () => {
    expect(trasApuntarseEnPareja({ pideIdentidad: true, identidadComprobada: false })).toBe('/piloto/1/sitio')
  })
  it('si ya la tienes, va directo a «Plan hecho»', () => {
    expect(trasApuntarseEnPareja({ pideIdentidad: true, identidadComprobada: true })).toBe('/piloto/1/plan-hecho')
  })
  it('si el plan no la pide, va directo a «Plan hecho»', () => {
    expect(trasApuntarseEnPareja({ pideIdentidad: false, identidadComprobada: false })).toBe('/piloto/1/plan-hecho')
  })
})
