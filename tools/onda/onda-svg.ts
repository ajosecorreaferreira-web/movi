// SVG de C · Onda · plan para Paper, con la misma geometría que el componente (src/ds/tramos.ts).
// Uso: node tools/onda/onda-svg.ts <pareja|grupo> <completa|media> [ancho]
import { geometriaPlan, type Tramo } from '../../src/ds/tramos.ts'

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
const [entreno = 'pareja', forma = 'completa', ancho = '390'] = process.argv.slice(2)
const g = geometriaPlan(ENTRENOS[entreno], Number(ancho), forma === 'media' ? 72 : 88, forma as 'completa' | 'media')
const r = (v: number) => Math.round(v * 10) / 10
let svg = `<svg width="${g.ancho}" height="${g.alto}" viewBox="0 0 ${g.ancho} ${g.alto}" xmlns="http://www.w3.org/2000/svg">`
if (g.zona) svg += `<rect x="${r(g.zona.x0)}" y="4" width="${r(g.zona.x1 - g.zona.x0)}" height="${g.alto - 8}" fill="var(--color-aluminio-pulsado)"/>`
svg += `<rect x="0" y="${r(g.linea - 0.5)}" width="${g.ancho}" height="1" fill="var(--color-linea)"/>`
for (const t of g.trozos) svg += `<path d="${t.d}" fill="${t.color}"/>`
for (const m of g.marcadores) svg += `<path d="M${r(m.x - 1)} 0h2v${g.alto}h-2zM${r(m.x - 4)} 0h8v3h-8zM${r(m.x - 4)} ${g.alto - 3}h8v3h-8z" fill="${m.color}"/>`
svg += '</svg>'
console.log(JSON.stringify({ svg, nombres: g.nombres.map((n) => ({ ...n, x: r(n.x) })) }))
