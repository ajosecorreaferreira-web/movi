import { describe, expect, it } from 'vitest'
import { cabezal, duracionTotal, geometriaPlan, inicios, muestras, quedan, tramoEn, type Tramo } from './tramos'

const ENTRENO: Tramo[] = [
  { nombre: 'Calentar', minutos: 5, intensidad: 2 },
  { nombre: 'Fuerza', minutos: 15, intensidad: 4, principal: true },
  { nombre: 'Reto', minutos: 5, intensidad: 5 },
  { nombre: 'Estirar', minutos: 5, intensidad: 1 },
]

describe('onda', () => {
  it('suma los minutos y sabe dónde empieza cada tramo', () => {
    expect(duracionTotal(ENTRENO)).toBe(30)
    expect(inicios(ENTRENO)).toEqual([0, 5, 20, 25])
  })

  it('encuentra el tramo de cada minuto', () => {
    expect(tramoEn(ENTRENO, 0)).toBe(0)
    expect(tramoEn(ENTRENO, 11)).toBe(1)
    expect(tramoEn(ENTRENO, 24.9)).toBe(2)
    expect(tramoEn(ENTRENO, 99)).toBe(3)
  })

  it('el cabezal avanza y, con movimiento reducido, salta de tramo en tramo', () => {
    expect(cabezal(ENTRENO, 11, false)).toBe(11)
    expect(cabezal(ENTRENO, 11, true)).toBe(5)
    expect(cabezal(ENTRENO, 23, true)).toBe(20)
    expect(cabezal(ENTRENO, -3, false)).toBe(0)
    expect(cabezal(ENTRENO, 40, false)).toBe(30)
  })

  it('cuenta lo que queda («QUEDAN 19 MIN» en el minuto 11)', () => {
    expect(quedan(ENTRENO, 11)).toBe(19)
    expect(quedan(ENTRENO, 30)).toBe(0)
  })

  it('las muestras están en [0, 1], son deterministas y siguen la intensidad', () => {
    const a = muestras(ENTRENO, 120)
    expect(a).toHaveLength(120)
    expect(a.every((v) => v >= 0 && v <= 1)).toBe(true)
    expect(muestras(ENTRENO, 120)).toEqual(a)
    const media = (desde: number, hasta: number) => {
      const s = a.slice(desde, hasta)
      return s.reduce((x, y) => x + y, 0) / s.length
    }
    // El reto (4–5) es más alto que el calentar (2); el final se apaga.
    expect(media(84, 98)).toBeGreaterThan(media(2, 18))
    expect(a.at(-1)!).toBeLessThan(0.05)
  })
})

describe('onda sobre aluminio (Instrumento v0.17)', () => {
  const T: Tramo[] = [
    { nombre: 'Calentar', minutos: 5, intensidad: 2 },
    { nombre: 'Fuerza', minutos: 15, intensidad: 4, principal: true },
    { nombre: 'Estirar', minutos: 5, intensidad: 1 },
  ]
  it('de borde a borde: el inicio y el fin llegan a los bordes', () => {
    const g = geometriaPlan(T, 390, 88)
    expect(g.marcadores[0].x).toBeLessThan(8)
    expect(g.marcadores.at(-1)!.x).toBeGreaterThan(382)
  })
  it('la media tiene la base recta abajo: ningún punto baja de la línea', () => {
    const g = geometriaPlan(T, 390, 72, 'media')
    for (const t of g.trozos) {
      const ys = [...t.d.matchAll(/L?[\d.]+ ([\d.]+)/g)].map((m) => Number(m[1]))
      expect(Math.max(...ys)).toBeLessThanOrEqual(g.linea + 0.01)
    }
  })
  it('la completa es simétrica alrededor de la línea central', () => {
    const g = geometriaPlan(T, 390, 88)
    expect(g.linea).toBe(44)
    const ys = [...g.trozos[1].d.matchAll(/L?[\d.]+ ([\d.]+)/g)].map((m) => Number(m[1]))
    expect(Math.min(...ys)).toBeLessThan(44)
    expect(Math.max(...ys)).toBeGreaterThan(44)
  })
})
