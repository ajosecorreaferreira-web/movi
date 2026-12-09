import { describe, expect, it } from 'vitest'
import { estanterias, proponerSesion, SESIONES } from './sesiones'

describe('proponerSesion (app core, sección 14)', () => {
  it('propone una sesión que cabe en el tiempo', () => {
    for (const minutos of [10, 20, 30] as const) {
      expect(proponerSesion({ animo: 'NORMAL', minutos, nivel: 'En forma' }).minutos).toBeLessThanOrEqual(minutos)
    }
  })
  it('con tu nivel y un ánimo normal, la de Paper', () => {
    expect(proponerSesion({ animo: 'NORMAL', minutos: 30, nivel: 'En forma' }).id).toBe('fuerza-entera')
  })
  it('con poca pila baja la intensidad', () => {
    const ganas = proponerSesion({ animo: 'CON GANAS', minutos: 30, nivel: 'Activo' })
    const pila = proponerSesion({ animo: 'POCA PILA', minutos: 30, nivel: 'Activo' })
    expect(pila.intensidad).toBeLessThanOrEqual(ganas.intensidad)
  })
  it('después del parto, solo las aptas', () => {
    for (const animo of ['CON GANAS', 'NORMAL', 'POCA PILA'] as const) {
      expect(proponerSesion({ animo, minutos: 30, nivel: 'En forma', posparto: true }).posparto).toBe(true)
    }
  })
  it('nunca propone una de pareja o grupo para empezar por tu cuenta', () => {
    expect(proponerSesion({ animo: 'CON GANAS', minutos: 30, nivel: 'Élite' }).conAlguien).toBeFalsy()
  })
})

describe('estanterias (E1, E2 de app core)', () => {
  const e = estanterias('En forma')
  it('como mucho 4 estanterías de 10', () => {
    expect(e.length).toBeLessThanOrEqual(4)
    for (const s of e) expect(s.sesiones.length).toBeLessThanOrEqual(10)
  })
  it('«se repiten» ordena por veces, de más a menos', () => {
    const v = e.find((s) => s.id === 'se-repiten')!.sesiones.map((s) => s.veces ?? 0)
    expect(v).toEqual([...v].sort((a, b) => b - a))
  })
  it('las cortas duran 10 minutos o menos', () => {
    expect(e.find((s) => s.id === 'cortas')!.sesiones.every((s) => s.minutos <= 10)).toBe(true)
  })
  it('todas las sesiones tienen ids únicos', () => {
    expect(new Set(SESIONES.map((s) => s.id)).size).toBe(SESIONES.length)
  })
})
