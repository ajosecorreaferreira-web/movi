// SVG de C · Onda · plan para Paper, con la misma geometría que el componente (src/ds/tramos.ts), entrada incluida
// (R20 de Instrumento, v0.22: sube desde la línea igual que baja al final).
// Uso: node tools/onda/onda-svg.ts <pareja|grupo> <plan|durante> [ancho] [minuto]
import { geometriaOnda, type Tramo } from '../../src/ds/tramos.ts'

const ENTRENOS: Record<string, Tramo[]> = {
  pareja: [
    { nombre: 'Calentar', minutos: 5, intensidad: 2 },
    { nombre: 'Fuerza', minutos: 15, intensidad: 4, principal: true },
    { nombre: 'Reto', minutos: 5, intensidad: 5 },
    { nombre: 'Estirar', minutos: 5, intensidad: 1 },
  ],
  grupo: [
    { nombre: 'Calentar', minutos: 5, intensidad: 2 },
    { nombre: 'Caminar', minutos: 25, intensidad: 3, principal: true },
    { nombre: 'Estirar', minutos: 10, intensidad: 1 },
  ],
}
const [entreno = 'pareja', modo = 'plan', ancho = '390', minuto = '11'] = process.argv.slice(2)
const durante = modo === 'durante'
const g = geometriaOnda(ENTRENOS[entreno], Number(ancho), durante ? 34 : 64, durante ? Number(minuto) : undefined)
const r = (v: number) => Math.round(v * 10) / 10
const alto = durante ? g.alto + 4 : g.alto
let svg = `<svg width="${g.ancho}" height="${alto}" viewBox="0 ${durante ? -4 : 0} ${g.ancho} ${alto}" xmlns="http://www.w3.org/2000/svg">`
for (const t of g.trozos) svg += `<path d="${t.d}" fill="${t.color}"/>`
if (g.aguja !== undefined) svg += `<rect x="${r(g.aguja - 0.75)}" y="-2" width="1.5" height="${g.alto + 2}" fill="var(--color-tinta)"/><circle cx="${r(g.aguja)}" cy="-1" r="2.5" fill="var(--color-tinta)"/>`
svg += '</svg>'
console.log(JSON.stringify({ svg, nombres: g.nombres.map((n) => ({ ...n, x: r(n.x) })) }))
