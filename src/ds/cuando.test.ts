import { describe, expect, it } from 'vitest'
import { atajoDeRango, atajosHasta, enRango, horaDesdePosicion, HORAS, horasHasta, proximosDias, rangoEntre, resumen } from './cuando'

describe('selector de cuándo', () => {
  it('la franja va de 7 a 22: 16 horas', () => {
    expect(HORAS[0]).toBe(7)
    expect(HORAS.at(-1)).toBe(22)
    expect(HORAS).toHaveLength(16)
  })

  it('un toque marca la hora más cercana', () => {
    expect(horaDesdePosicion(0, 320)).toBe(7)
    expect(horaDesdePosicion(319, 320)).toBe(22)
    expect(horaDesdePosicion(5000, 320)).toBe(22)
    expect(horaDesdePosicion(-20, 320)).toBe(7)
    expect(horaDesdePosicion(70, 320)).toBe(10)
  })

  it('el arrastre pinta un rango ordenado y acotado', () => {
    expect(rangoEntre(10, 7)).toEqual([7, 10])
    expect(rangoEntre(3, 30)).toEqual([7, 22])
    expect(enRango(9, [7, 10])).toBe(true)
    expect(enRango(11, [7, 10])).toBe(false)
    expect(enRango(9, null)).toBe(false)
  })

  it('reconoce los atajos', () => {
    expect(atajoDeRango([14, 19])).toBe('tarde')
    expect(atajoDeRango([7, 13])).toBe('manana')
    expect(atajoDeRango([7, 10])).toBeNull()
  })

  it('el resumen sigue los cuatro estados de Paper', () => {
    expect(resumen([], null)).toBe('CUALQUIER DÍA Y HORA')
    expect(resumen(['VIE', 'SÁB'], null, 2)).toBe('VIE, SÁB · CUALQUIER HORA · 2 PLANES')
    expect(resumen(['VIE', 'SÁB'], [7, 10], 2)).toBe('VIE, SÁB · 7–10 H · 2 PLANES')
    expect(resumen([], [14, 19], 1)).toBe('CUALQUIER DÍA · 14–19 H · 1 PLAN')
  })

  it('la primera vez, la franja acaba con la puesta de sol (18 h) y sin noche', () => {
    expect(horasHasta(18)).toHaveLength(12)
    expect(atajosHasta(18).map(([k, a]) => [k, a.rango])).toEqual([['manana', [7, 13]], ['tarde', [14, 18]]])
    expect(rangoEntre(9, 21, 18)).toEqual([9, 18])
    expect(atajoDeRango([14, 18], 18)).toBe('tarde')
    expect(resumen([], null, undefined, 'HASTA LA PUESTA DE SOL')).toBe('CUALQUIER DÍA · HASTA LA PUESTA DE SOL')
  })

  it('los 7 días empiezan por HOY', () => {
    const dias = proximosDias(new Date(2026, 10, 26))
    expect(dias.map((d) => d.etiqueta)).toEqual(['HOY', 'VIE', 'SÁB', 'DOM', 'LUN', 'MAR', 'MIÉ'])
    expect(dias.map((d) => d.numero)).toEqual([26, 27, 28, 29, 30, 1, 2])
  })
})

describe('semana fija (Instrumento v0.17)', () => {
  // Jueves 26 de noviembre de 2026, el «hoy» del piloto.
  const hoy = new Date(2026, 10, 26)
  it('va de lunes a domingo, con la letra y el número', async () => {
    const { semanaFija } = await import('./cuando')
    const s = semanaFija(hoy)
    expect(s.map((d) => d.etiqueta).join('')).toBe('LMXJVSD')
    expect(s.map((d) => d.numero)).toEqual([23, 24, 25, 26, 27, 28, 29])
  })
  it('los días pasados se apagan y hoy se marca', async () => {
    const { semanaFija } = await import('./cuando')
    const s = semanaFija(hoy)
    expect(s.filter((d) => d.pasado).map((d) => d.numero)).toEqual([23, 24, 25])
    expect(s.find((d) => d.hoy)?.numero).toBe(26)
    expect(s.find((d) => d.hoy)?.nombre).toBe('HOY')
  })
  it('la flecha lleva a la semana siguiente, sin días pasados', async () => {
    const { semanaFija } = await import('./cuando')
    const s = semanaFija(hoy, 1)
    expect(s[0].numero).toBe(30)
    expect(s.at(-1)!.clave).toBe('2026-12-06')
    expect(s.some((d) => d.pasado || d.hoy)).toBe(false)
  })
})
