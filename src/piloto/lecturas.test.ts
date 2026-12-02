import { describe, expect, it } from 'vitest'
import { cumple, LECTURAS, LECTURAS_PENDIENTES, lecturaSemanal, lecturasDe, medidor, type Sesion } from './lecturas'

const base: Sesion = { minutos: 30, ritmo: 'moderado', aLaVez: 30, aireLibre: 30, semana: 105, perfil: [] }
const de = (id: string) => LECTURAS.find((x) => x.id === id)!

describe('lecturas de «Lo que te llevas» (R37 de conexión)', () => {
  it('las publicadas traen texto y fuente con URL comprobada', () => {
    for (const l of LECTURAS) {
      expect(l.texto.length).toBeGreaterThan(10)
      expect(l.fuente.url).toMatch(/^https:\/\/(pubmed\.ncbi\.nlm\.nih\.gov|pmc\.ncbi\.nlm\.nih\.gov)\//)
    }
  })
  it('sin enlace comprobado no se publica (Holt-Lunstad, pendiente)', () => {
    expect(LECTURAS.find((l) => l.id === 'relaciones')).toBeUndefined()
    expect(LECTURAS_PENDIENTES.map((l) => l.id)).toContain('relaciones')
  })
  it('nunca calorías ni neuronas creadas', () => {
    for (const l of [...LECTURAS, ...LECTURAS_PENDIENTES]) expect(l.texto.toLowerCase()).not.toMatch(/calor|has creado/)
  })
  it('el medidor compara con la dosis del estudio y lleva su etiqueta', () => {
    expect(medidor(de('endocannabinoides'), base)).toEqual({ nivel: 5, etiqueta: '30 DE 45 MIN' })
    expect(medidor(de('aire-libre'), base)).toEqual({ nivel: 8, etiqueta: '5 DE 5 MIN' })
    expect(medidor(de('a-la-vez'), { ...base, aLaVez: 18 })).toEqual({ nivel: 3, etiqueta: '18 DE 45 MIN' })
    expect(medidor(de('posparto'), base)).toEqual({ nivel: 8, etiqueta: '80 DE 80 MIN' })
  })
  it('BDNF, sin medidor hasta comprobar la dosis', () => {
    expect(medidor(de('bdnf'), base)).toBeNull()
  })
  it('la de después del parto, solo si el perfil lo dice, y siempre primero', () => {
    expect(cumple(de('posparto').condicion, base)).toBe(false)
    for (const v of [0, 1, 2, 3]) expect(lecturasDe({ ...base, perfil: ['posparto'] }, 2, v)[0].id).toBe('posparto')
  })
  it('endocannabinoides, con 30 min o más a ritmo moderado', () => {
    expect(cumple(de('endocannabinoides').condicion, { ...base, minutos: 18 })).toBe(false)
    expect(cumple(de('endocannabinoides').condicion, base)).toBe(true)
  })
  it('dos lecturas, distintas cada vez, y nunca la semanal', () => {
    const a = lecturasDe(base, 2, 0).map((l) => l.id)
    const b = lecturasDe(base, 2, 1).map((l) => l.id)
    expect(a).toHaveLength(2)
    expect(new Set(a).size).toBe(2)
    expect(a).not.toEqual(b)
    expect([...a, ...b]).not.toContain('animo')
  })
  it('la semanal de «Hecho» es la del ánimo', () => {
    expect(lecturaSemanal(0)?.id).toBe('animo')
  })
})
