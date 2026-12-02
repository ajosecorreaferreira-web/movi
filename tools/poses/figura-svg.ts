// SVG de C · Figura de luces para Paper, con el mismo código que la app (src/ds/figura.ts).
// Uso: node tools/poses/figura-svg.ts <pose.json | provisional:nombre> <ancho> <alto> [fotograma] [--tarjeta]
// --tarjeta: el encuadre común de la Tarjeta de plan (encuadrarTarjeta), para que Paper coincida con la app.
import { readFileSync } from 'node:fs'
import { ESCALA_JUNTA, SEPARACION, encuadrar, encuadrarTarjeta, figura, type Pose } from '../../src/ds/figura.ts'
import { PROVISIONALES } from '../../src/ds/provisionales.ts'

const args = process.argv.slice(2)
const tarjeta = args.includes('--tarjeta')
const [archivo, a = '300', b = '240', fr] = args.filter((x) => x !== '--tarjeta')
const pose = (archivo.startsWith('provisional:') ? PROVISIONALES[archivo.slice(12) as keyof typeof PROVISIONALES] : JSON.parse(readFileSync(archivo, 'utf8'))) as Pose
const ancho = Number(a), alto = Number(b)
const e = tarjeta ? encuadrarTarjeta(pose, ancho, alto) : encuadrar(pose, ancho, alto)
const sep = SEPARACION * e.esc
const r = Math.max(0.9, sep * 0.3)
const f = figura(pose, fr === undefined ? pose.fotogramaClave : Number(fr), e)
const n = (v: number) => Math.round(v * 10) / 10
const discos = (pts: readonly (readonly [number, number])[], rr: number) => pts.map(([x, y]) => `M${n(x - rr)} ${n(y)}a${n(rr)} ${n(rr)} 0 1 0 ${n(2 * rr)} 0a${n(rr)} ${n(rr)} 0 1 0 ${n(-2 * rr)} 0`).join('')
const nS = Math.max(2, Math.round((ancho * 0.84) / (sep * 1.7)))
const suelo = Array.from({ length: nS + 1 }, (_, i) => [ancho * 0.08 + (ancho * 0.84 * i) / nS, e.suelo] as [number, number])
let svg = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg">`
svg += `<path d="${discos(suelo, r * 0.55)}" fill="var(--color-pantalla-apagado)"/>`
svg += `<path d="${discos([...f.luces, ...f.cabeza], r)}${discos(f.juntas, r * ESCALA_JUNTA)}" fill="var(--color-pantalla-texto)"/>`
svg += `<path d="${discos(f.clave, r * ESCALA_JUNTA)}" fill="var(--color-gente)"/>`
svg += '</svg>'
console.log(svg)
