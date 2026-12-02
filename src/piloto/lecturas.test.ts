import { describe, expect, it } from 'vitest'
import { cumple, LECTURAS, lecturasDe, type Sesion } from './lecturas'

const base: Sesion = { minutos: 30, ritmo: 'moderado', acompanado: true, aireLibre: true, perfil: [] }

describe('lecturas de «Lo que te llevas» (R37 de conexión)', () => {
  it('cada lectura trae texto, nivel de 0 a 8 y fuente con URL', () => {
    for (const l of LECTURAS) {
      expect(l.texto.length).toBeGreaterThan(10)
      expect(l.nivel).toBeGreaterThanOrEqual(0)
      expect(l.nivel).toBeLessThanOrEqual(8)
      expect(l.fuente.url).toMatch(/^https:\/\//)
    }
  })
  it('nunca calorías ni neuronas creadas', () => {
    for (const l of LECTURAS) expect(l.texto.toLowerCase()).not.toMatch(/calor|has creado/)
  })
  it('la de después del parto, solo si el perfil lo dice', () => {
    const l = LECTURAS.find((x) => x.id === 'posparto')!
    expect(cumple(l.condicion, base)).toBe(false)
    expect(cumple(l.condicion, { ...base, perfil: ['posparto'] })).toBe(true)
  })
  it('endocannabinoides, con 30 min o más a ritmo moderado', () => {
    const l = LECTURAS.find((x) => x.id === 'endocannabinoides')!
    expect(cumple(l.condicion, { ...base, minutos: 18 })).toBe(false)
    expect(cumple(l.condicion, base)).toBe(true)
  })
  it('dos lecturas, distintas cada vez', () => {
    const a = lecturasDe(base, 2, 0).map((l) => l.id)
    const b = lecturasDe(base, 2, 1).map((l) => l.id)
    expect(a).toHaveLength(2)
    expect(new Set(a).size).toBe(2)
    expect(a).not.toEqual(b)
  })
  it('con el perfil «después del parto», esa lectura sale siempre', () => {
    for (const v of [0, 1, 2, 3]) expect(lecturasDe({ ...base, perfil: ['posparto'] }, 2, v)[0].id).toBe('posparto')
  })
})
