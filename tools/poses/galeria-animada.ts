// Galería animada para revisar poses: cada una en bucle (uno de cada dos fotogramas), con el código de la app.
// Uso: node tools/poses/galeria-animada.ts <carpeta de poses> <salida.html> [título]
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { ESCALA_JUNTA, SEPARACION, SUELO, encuadrarTarjeta, figura, luzApoyos, type Pose } from '../../src/ds/figura.ts'
const [dir, dest, titulo = 'Muñecos'] = process.argv.slice(2)
const css = readFileSync(new URL('../../src/index.css', import.meta.url), 'utf8')
const hex = (t: string) => css.match(new RegExp(`--color-${t}:\\s*(#[0-9A-Fa-f]{6})`))![1]
const W = 200, H = 250
const n = (v: number) => String(Math.round(v * 10) / 10)
const discos = (pts: readonly (readonly [number, number])[], radio: number) => {
  const q = Math.round(radio * 10) / 10, d = Math.round(q * 20) / 10
  return pts.map(([x, y]) => `M${n(x - q)} ${n(y)}a${q} ${q} 0 1 0 ${d} 0a${q} ${q} 0 1 0 ${-d} 0`).join('')
}
const camino = (d: string, c: string) => (d ? `<path d="${d}" fill="${hex(c)}"/>` : '')
const extra = (globalThis as any).EXTRA
const poses: { nombre: string; frames: string[]; ms: number; nota: string }[] = []
for (const f of readdirSync(dir).filter((x) => x.endsWith('.pose.json')).sort()) {
  const pose = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Pose & Record<string, any>
  const e = encuadrarTarjeta(pose, W, H, 12)
  const sep = SEPARACION * e.esc, r = Math.max(0.9, sep * 0.3)
  const m = Math.max(2, Math.round((W * 0.84) / (sep * SUELO.separacion)))
  const suelo = discos(Array.from({ length: m + 1 }, (_, i) => [W * 0.08 + (W * 0.84 * i) / m, e.suelo] as const), r * SUELO.radio)
  const apoyos = discos(luzApoyos(pose, e, sep), r * SUELO.radio)
  const frames: string[] = []
  for (let k = 0; k < pose.fotogramas.length; k += 2) {
    const g = figura(pose, k, e)
    let s = camino(suelo + apoyos, 'pantalla-apagado')
    s += camino(discos(g.lejana.luces, r) + discos(g.lejana.juntas, r * ESCALA_JUNTA), 'pantalla-texto-3')
    if (pose.banda) s += `<path d="${discos(bandaLuces(pose, k, e, sep), r * 0.42)}" fill="${hex('gente')}" opacity="0.6"/>`
    s += camino(discos([...g.luces, ...g.cabeza], r) + discos(g.juntas, r * ESCALA_JUNTA), 'pantalla-texto')
    s += camino(discos(g.clave, r * ESCALA_JUNTA), 'gente')
    frames.push(s)
  }
  poses.push({ nombre: f.replace('.pose.json', ''), frames, ms: (pose.duracionMs / pose.fotogramas.length) * 2, nota: pose.lejana ? 'con pierna lejana' : '' })
}
function bandaLuces(pose: any, k: number, e: any, sep: number) {
  const f = pose.fotogramas[k], P = (p: number[]) => [e.ox + p[0] * e.esc, e.oy + p[1] * e.esc] as const
  const out: (readonly [number, number])[] = []
  for (const [a, b] of tramosBanda(pose, f)) {
    const A = P(a), B = P(b), d = Math.hypot(B[0] - A[0], B[1] - A[1]), m = Math.max(1, Math.round(d / (sep * 0.32)))
    for (let i = 0; i <= m; i++) out.push([A[0] + ((B[0] - A[0]) * i) / m, A[1] + ((B[1] - A[1]) * i) / m])
  }
  return out
}
function tramosBanda(pose: any, f: number[][]) {
  const b = pose.banda, c = pose.vista === 'lado' ? pose.ladoCercano : null
  const manos = c === null ? [15, 16] : [15 + c]
  if (b.ancla === 'manos') return [[f[15], f[16]]]
  return manos.map((j) => [f[j], b.punto])
}
writeFileSync(dest, `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titulo}</title>
<style>body{background:#EEEEEC;color:#111;font:15px/1.45 system-ui;margin:0;padding:16px}h1{font-weight:300;font-size:30px;margin:0 0 4px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}.c{background:#0F0E12;border-radius:10px;padding:8px;color:#9A9A96}
.c h2{font:500 10.5px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em;margin:0 0 2px;color:#F2F2F0;word-break:break-all}.c p{margin:0;font:11px ui-monospace,monospace}svg{display:block;margin:auto}</style>
<h1>${titulo}</h1><p>Cada muñeco repite su movimiento en bucle, con el mismo código que la app. En gris, la pierna lejana; los apoyos, en luces apagadas.</p>
<div class="g">${poses.map((p, i) => `<div class="c"><h2>${p.nombre}</h2><p>${p.nota}&nbsp;</p><svg id="s${i}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"></svg></div>`).join('')}</div>
<script>const P=${JSON.stringify(poses.map((p) => ({ f: p.frames, ms: p.ms })))};
P.forEach((p,i)=>{const s=document.getElementById('s'+i);let k=0;s.innerHTML=p.f[0];setInterval(()=>{k=(k+1)%p.f.length;s.innerHTML=p.f[k]},p.ms)})</script></html>`)
console.log(poses.length, 'poses')
