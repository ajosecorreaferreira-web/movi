import { describe, expect, it } from 'vitest'
import { cabezal, duracionTotal, geometriaOnda, HUECO_TRAMOS, inicios, muestras, quedan, tramoEn, type Tramo } from './tramos'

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

  it('entra desde la línea igual que sale: la primera muestra vale 0 y la última también (R20, v0.22)', () => {
    for (const n of [2, 60, 150]) {
      const a = muestras(ENTRENO, n)
      expect(a[0]).toBe(0)
      expect(a.at(-1)).toBe(0)
    }
    // Sube durante el primer minuto y medio con la curva coseno: sin grano, a los 0,75 min iría por la mitad.
    const a = muestras(ENTRENO, 301)
    const enMinuto = (m: number) => a[Math.round((m / 30) * 300)]
    expect(enMinuto(0.3)).toBeLessThan(enMinuto(1.5))
    expect(enMinuto(0.75)).toBeLessThanOrEqual(0.5 * (2 / 5) + 1e-9) // como mucho la mitad del nivel del calentar
    // Con un primer tramo corto, la entrada dura el 30 % del tramo.
    const corto: Tramo[] = [{ nombre: 'Calentar', minutos: 2, intensidad: 2 }, { nombre: 'Reto', minutos: 8, intensidad: 5 }]
    const b = muestras(corto, 101)
    expect(b[0]).toBe(0)
    expect(b[6]).toBeGreaterThan(0.2) // 0,6 min = el 30 % de 2: ya arriba
  })
})

describe('onda media cortada por tramos (Instrumento v0.18)', () => {
  const T: Tramo[] = [
    { nombre: 'Calentar', minutos: 5, intensidad: 2 },
    { nombre: 'Fuerza', minutos: 15, intensidad: 4, principal: true },
    { nombre: 'Estirar', minutos: 5, intensidad: 1 },
  ]
  const xs = (d: string) => [...d.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])])
  it('un bloque por tramo, de borde a borde', () => {
    const g = geometriaOnda(T, 390, 64)
    expect(g.trozos).toHaveLength(3)
    expect(Math.min(...xs(g.trozos[0].d).map(([x]) => x))).toBe(0)
    expect(Math.max(...xs(g.trozos[2].d).map(([x]) => x))).toBe(390)
  })
  it('3 px de aluminio entre tramos', () => {
    const g = geometriaOnda(T, 390, 64)
    const fin0 = Math.max(...xs(g.trozos[0].d).map(([x]) => x))
    const ini1 = Math.min(...xs(g.trozos[1].d).map(([x]) => x))
    expect(ini1 - fin0).toBeCloseTo(HUECO_TRAMOS, 1)
  })
  it('base recta abajo: nada baja de la base y la cima está por encima', () => {
    const g = geometriaOnda(T, 390, 64)
    for (const t of g.trozos) {
      const ys = xs(t.d).map(([, y]) => y)
      expect(Math.max(...ys)).toBeLessThanOrEqual(64)
      expect(Math.min(...ys)).toBeLessThan(64)
    }
  })
  it('el principal en naranja y el resto en tinta', () => {
    expect(geometriaOnda(T, 390, 64).trozos.map((t) => t.color)).toEqual(['var(--color-tinta)', 'var(--color-gente)', 'var(--color-tinta)'])
  })
  it('durante: lo hecho en pista, partido en la aguja', () => {
    const g = geometriaOnda(T, 300, 34, 10)
    expect(g.aguja).toBeCloseTo(120, 5)
    expect(g.trozos[0].color).toBe('var(--color-pista)')
    expect(g.trozos.map((t) => t.color)).toEqual(['var(--color-pista)', 'var(--color-pista)', 'var(--color-gente)', 'var(--color-tinta)'])
  })
})
