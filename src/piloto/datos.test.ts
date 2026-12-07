import { describe, expect, it } from 'vitest'
import { nombreVisible } from './datos'

describe('R15 de conexión: sin cuenta, iniciales; con cuenta, nombre de pila', () => {
  it('sin cuenta, iniciales', () => {
    expect(nombreVisible('CON ANA', false)).toBe('CON A.')
    expect(nombreVisible('LUCÍA ORGANIZA · 3 DE 6', false)).toBe('L. ORGANIZA · 3 DE 6')
    expect(nombreVisible('Ana', false)).toBe('A.')
  })
  it('con cuenta, el nombre', () => {
    expect(nombreVisible('CON ANA', true)).toBe('CON ANA')
  })
  it('no toca otras palabras', () => {
    expect(nombreVisible('CLASE GUIADA · 8 DE 12', false)).toBe('CLASE GUIADA · 8 DE 12')
    expect(nombreVisible('ANALIZA', false)).toBe('ANALIZA')
  })
})
