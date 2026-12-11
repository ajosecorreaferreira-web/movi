// SVG de C · Figura de luces para Paper, con el mismo código que la app (src/ds/figura.ts). Es el único camino:
// figura_svg.py está retirado. Los colores salen en hex, leídos de los tokens de src/index.css (Paper no los resuelve
// igual con var()).
//
// Uso: node tools/poses/figura-svg.ts <pose.json | provisional:nombre> <ancho> <alto> [fotograma] [opciones]
//   --tarjeta          encuadre común (encuadrarTarjeta): misma escala de cuerpo y mismo radio en todas las poses
//   --escala=AxB       con --tarjeta, la escala (y el radio) que tendría en una de A × B
//   --miniatura        fila de lista: menos luces por hueso y radio 0,95, como FilaEjercicio
//   --error=25,26      error típico: esas juntas en --color-error y ninguna en naranja (R16 de Instrumento)
//   --sin-clave        sin articulación clave (descanso, beber, «Por qué»)
//   --tono=tenue|apagada   luces en texto 3 de pantalla, o apagadas
//   --sin-suelo  --espejo  --silla
//   --lejana           prototipo: dibuja detrás la pierna lejana si la pose la trae (pierna_lejana.py); --lejana=no
//                      usa el mismo encuadre pero sin dibujarla
import { readFileSync } from 'node:fs'
import { ASIENTO, ESCALA_JUNTA, SEPARACION, alturaDePie, cajaFotograma, encuadrar, encuadrarTarjeta, figura, fotogramaAlPorcentaje, type Pose } from '../../src/ds/figura.ts'
import { PROVISIONALES } from '../../src/ds/provisionales.ts'

type Pt = readonly [number, number]
const args = process.argv.slice(2)
const opcion = (n: string) => args.find((x) => x === `--${n}` || x.startsWith(`--${n}=`))
const valor = (n: string) => opcion(n)?.split('=')[1]
const [archivo, a = '300', b = '240', fr] = args.filter((x) => !x.startsWith('--'))
const css = readFileSync(new URL('../../src/index.css', import.meta.url), 'utf8')
const hex = (t: string) => {
  const m = css.match(new RegExp(`--color-${t}:\\s*(#[0-9A-Fa-f]{6})`))
  if (!m) throw new Error(`No está el token --color-${t} en src/index.css`)
  return m[1]
}

const leida = (archivo.startsWith('provisional:') ? PROVISIONALES[archivo.slice(12) as keyof typeof PROVISIONALES] : JSON.parse(readFileSync(archivo, 'utf8'))) as Pose & { lejana?: number[][][] }
const error = valor('error')?.split(',').map(Number)
const pose: typeof leida = error ? { ...leida, clave: error } : leida
const ancho = Number(a), alto = Number(b)
const k = fr === undefined ? pose.fotogramaClave : Number(fr)
const espejo = !!opcion('espejo')
const mini = !!opcion('miniatura')
let e = opcion('tarjeta') || mini ? encuadrarTarjeta(pose, ancho, alto, mini ? (10 * ancho) / 120 : 10) : encuadrar(pose, ancho, alto)
const [ea, eb] = (valor('escala') ?? '').split('x').map(Number)
if (ea && eb) {
  // Mismo centro y mismo suelo, con la escala de una tarjeta de ea × eb.
  const esc = encuadrarTarjeta(pose, ea, eb).esc
  e = { ...e, esc, ox: ancho / 2 + ((e.ox - ancho / 2) * esc) / e.esc, oy: e.suelo - 4 + ((e.oy - e.suelo + 4) * esc) / e.esc }
}

if (opcion('lejana') && pose.lejana) {
  // Centrada con las dos piernas y en toda la repetición: así el cuerpo no salta entre dos dibujos del mismo ejercicio.
  const xs = pose.lejana.flatMap((q) => q.map(([x]) => x)).concat(pose.fotogramas.flatMap((_, i) => { const c = cajaFotograma(pose, i); return [c.x0, c.x1] }))
  e = { ...e, ox: ancho / 2 - ((Math.min(...xs) + Math.max(...xs)) / 2) * e.esc }
}

const separacion = SEPARACION * e.esc
const reparto = mini ? Math.min(1, separacion / 3) : 1
const sep = separacion / reparto
const r = mini ? 0.95 : Math.max(0.9, sep * 0.3)
const f = figura(pose, k, e, reparto, espejo)
const n = (v: number) => String(Math.round(v * 10) / 10)
// El radio se redondea una sola vez y el diámetro sale de él: si no cuadran, el arco dibuja óvalos.
const discos = (pts: readonly Pt[], radio: number) => {
  const q = Math.round(radio * 10) / 10, d = Math.round(q * 20) / 10
  return pts.map(([x, y]) => `M${n(x - q)} ${n(y)}a${q} ${q} 0 1 0 ${d} 0a${q} ${q} 0 1 0 ${-d} 0`).join('')
}
const linea = ([ax, ay]: Pt, [bx, by]: Pt): Pt[] => {
  const m = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / sep))
  return Array.from({ length: m + 1 }, (_, i) => [ax + ((bx - ax) * i) / m, ay + ((by - ay) * i) / m])
}
const camino = (d: string, color: string) => (d ? `<path d="${d}" fill="${hex(color)}"/>` : '')

const tono = valor('tono')
const luz = tono === 'tenue' ? 'pantalla-texto-3' : tono === 'apagada' ? 'luz-apagada-pantalla' : 'pantalla-texto'
const clave = error ? 'error' : tono || opcion('sin-clave') ? luz : 'gente'
let fondo = ''
if (!opcion('sin-suelo')) {
  const m = Math.max(2, Math.round((ancho * 0.84) / (sep * 1.7)))
  fondo += discos(Array.from({ length: m + 1 }, (_, i): Pt => [ancho * 0.08 + (ancho * 0.84 * i) / m, e.suelo]), r * 0.55)
}
if (opcion('silla')) {
  // La misma silla que FiguraLuces: anclada al suelo, con el asiento al 26 % de la altura de pie.
  const y = e.suelo - ASIENTO * alturaDePie(pose) * e.esc
  const x = figura(pose, fotogramaAlPorcentaje(pose, 0.55), e, 1, espejo).cadera[0], s = espejo ? -1 : 1
  const x0 = x - 0.12 * s * e.esc, x1 = x + 0.45 * s * e.esc
  fondo += discos([...linea([x0, y], [x1, y]), ...linea([x0, y + sep], [x0, e.suelo - sep * 0.6]), ...linea([x1, y + sep], [x1, e.suelo - sep * 0.6])], r)
}
let lejana = ''
if (opcion('lejana') && valor('lejana') !== 'no' && pose.lejana) {
  const p = pose.lejana[k].map(([x, y]): Pt => [espejo ? ancho - (e.ox + x * e.esc) : e.ox + x * e.esc, e.oy + y * e.esc])
  const tramos = pose.huesos!.filter(([, q]) => q === 25 || q === 26 || q === 27 || q === 28 || q === 31 || q === 32).map(([, , t]) => t)
  const luces: Pt[] = []
  for (let i = 0; i < 3; i++) {
    const t = tramos[i]
    for (let j = 1; j < t; j++) luces.push([p[i][0] + ((p[i + 1][0] - p[i][0]) * j) / t, p[i][1] + ((p[i + 1][1] - p[i][1]) * j) / t])
  }
  lejana = discos(luces, r) + discos(p.slice(0, 3), r * ESCALA_JUNTA)
}

let svg = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg">`
svg += camino(fondo, 'pantalla-apagado')
svg += camino(lejana, 'pantalla-texto-3')
svg += camino(discos([...f.luces, ...f.cabeza], r) + discos(f.juntas, r * ESCALA_JUNTA), luz)
svg += camino(discos(f.clave, r * ESCALA_JUNTA), clave)
console.log(svg + '</svg>')
