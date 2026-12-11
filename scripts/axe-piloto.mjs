#!/usr/bin/env node
// scripts/axe-piloto.mjs — accesibilidad del piloto (auditoría «cero barreras», 9 dic).
// Sirve dist/ con `vite preview`, abre Chrome sin ventana y, en cada ruta de /piloto, a 360 y 390 px:
//   · pasa axe-core con las reglas wcag2a, wcag2aa y wcag22aa: 0 errores;
//   · R13 de Instrumento: cada control (tecla, campo, casilla, enlace que no va dentro de un texto) responde al
//     toque en 44 × 44 alrededor de su centro. Se mide tocando: cuenta también la zona ampliada con ::before/::after;
//   · alturas (antes de quedar, 4; R11 y R13 de Instrumento): cada tecla y cada campo se dibuja a 58, 48 o 44, y 58 es
//     solo de la tecla principal (la negra) y de las teclas del flujo 3. No son teclas ni campos, y no se miden: las
//     tarjetas, las filas (ejercicio, saludo, ayuda), la pantalla negra que se toca, la navegación de abajo, el área de
//     texto de «Cuéntanos», la casilla y los enlaces dentro de un texto.
// Uso: npm run build && npm run audit:a11y   (CHROME=/ruta/a/chrome si no está en el sitio de siempre)
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const raiz = path.join(import.meta.dirname, '..')
const PARAMS = { ':id': ['fuerza-entera'], ':paso': ['1', '2', '3'] }
// Las rutas salen de Piloto.tsx, para que una pantalla nueva entre sola.
const RUTAS = [...fs.readFileSync(path.join(raiz, 'src/piloto/Piloto.tsx'), 'utf8').matchAll(/ruta: '([^']+)'/g)]
  .map((m) => m[1])
  .flatMap((r) => {
    const p = Object.keys(PARAMS).find((k) => r.includes(k))
    return p ? PARAMS[p].map((v) => r.replace(p, v)) : [r]
  })
  .map((r) => `/piloto/${r}`)
const ANCHOS = [360, 390]
const PUERTO_WEB = 4392
const PUERTO_CDP = 9392
const AXE = fs.readFileSync(path.join(raiz, 'node_modules/axe-core/axe.min.js'), 'utf8')
const CHROME =
  process.env.CHROME ??
  ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((r) => fs.existsSync(r))
if (!CHROME) {
  console.error('No encuentro Chrome. Pon su ruta en CHROME.')
  process.exit(2)
}

// R13: toca el centro y los cuatro puntos a 21 px (dentro de 44 × 44). Si alguno cae fuera del control, es pequeño.
const TOQUE = `(() => {
  const CONTROLES = 'button, input:not([type=hidden]), textarea, select, summary, [role=radio], [role=checkbox], [role=switch], [role=button], a[href]'
  const fuera = []
  for (const el of document.querySelectorAll(CONTROLES)) {
    if (el.closest('[aria-hidden=true], [inert], .demo-panel')) continue
    // Un enlace dentro de un texto corrido no es una tecla (excepción «en línea» de WCAG 2.5.8).
    if (el.matches('a[href]') && getComputedStyle(el).display === 'inline') continue
    const r0 = el.getBoundingClientRect()
    if (!r0.width || !r0.height || getComputedStyle(el).visibility === 'hidden') continue
    el.scrollIntoView({ block: 'center', inline: 'center' })
    const r = el.getBoundingClientRect()
    const x = r.left + r.width / 2, y = r.top + r.height / 2
    const objetivo = el.matches('input, textarea, select') ? (el.closest('label') ?? el) : el
    const toca = (px, py) => { const e = document.elementFromPoint(px, py); return !!e && objetivo.contains(e) }
    const malos = [[x, y], [x - 21, y], [x + 21, y], [x, y - 21], [x, y + 21]].filter(([px, py]) => !toca(px, py))
    if (malos.length) {
      const n = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || el.tagName).trim().replace(/\\s+/g, ' ').slice(0, 40)
      fuera.push(n + ' (' + Math.round(r.width) + ' × ' + Math.round(r.height) + ')')
    }
  }
  window.scrollTo(0, 0)
  return [...new Set(fuera)]
})()`

const ALTURAS = `(() => {
  const flujo3 = location.pathname.startsWith('/piloto/3/')
  const TECLAS = '.tecla, .tecla-cabecera, .tecla-pantalla, .tecla-texto-cabecera, .boton-icono, .mapa-tecla, button.sello-comprobada, .interruptor'
  // Los campos: el del chat se dibuja con su caja; los demás, con el propio input.
  const CAMPOS = 'input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=range]):not(.chat-entrada input), select, .chat-entrada'
  const fuera = []
  const mira = (el, tipo) => {
    if (el.closest('[aria-hidden=true], [inert], .demo-panel')) return
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) return
    const h = Math.round(r.height)
    const bien = h === 48 || h === 44 || (h === 58 && (el.matches('.tecla-principal') || flujo3))
    if (!bien) {
      const n = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || el.tagName).trim().replace(/\\s+/g, ' ').slice(0, 40)
      fuera.push(tipo + ' «' + n + '» (' + h + ')')
    }
  }
  document.querySelectorAll(TECLAS).forEach((el) => mira(el, 'tecla'))
  document.querySelectorAll(CAMPOS).forEach((el) => mira(el, 'campo'))
  return [...new Set(fuera)]
})()`

const espera = (ms) => new Promise((r) => setTimeout(r, ms))
async function hasta(url, intentos = 50) {
  for (let i = 0; i < intentos; i++) {
    try {
      const r = await fetch(url)
      if (r.ok) return r
    } catch { /* aún no */ }
    await espera(200)
  }
  throw new Error(`No responde ${url}`)
}

const web = spawn('npx', ['vite', 'preview', '--port', String(PUERTO_WEB), '--strictPort'], { stdio: 'ignore' })
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'axe-piloto-'))
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PUERTO_CDP}`, `--user-data-dir=${perfil}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
let fallos = 0
try {
  await hasta(`http://localhost:${PUERTO_WEB}/`)
  await hasta(`http://localhost:${PUERTO_CDP}/json/version`)
  for (const ancho of ANCHOS) for (const ruta of RUTAS) {
    const t = await (await fetch(`http://localhost:${PUERTO_CDP}/json/new?about:blank`, { method: 'PUT' })).json()
    const ws = new WebSocket(t.webSocketDebuggerUrl)
    await new Promise((r) => ws.addEventListener('open', r))
    let id = 0
    const pend = new Map()
    ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id) } })
    const cdp = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
    const evalua = async (expression) => {
      const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
      if (r.result.exceptionDetails) throw new Error(`${ruta}: ${r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text}`)
      return r.result.result.value
    }
    await cdp('Emulation.setDeviceMetricsOverride', { width: ancho, height: 844, deviceScaleFactor: 1, mobile: true })
    // Movimiento reducido: la página queda quieta (R24 de Instrumento) y axe mide los colores finales.
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await cdp('Page.enable')
    await cdp('Page.navigate', { url: `http://localhost:${PUERTO_WEB}${ruta}` })
    await espera(1200)
    await evalua(AXE)
    // El pie es fijo (sticky): sin desplazar, tapa lo último del contenido. Al final de la página no tapa nada.
    await evalua('window.scrollTo(0, document.documentElement.scrollHeight)')
    await espera(100)
    const axe = await evalua(`axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag22aa'] } })
      .then((r) => r.violations.map((v) => ({ id: v.id, nodos: v.nodes.map((n) => n.target.join(' ') + ' — ' + n.failureSummary.split('\\n').slice(1, 2).join('').trim()).slice(0, 4), n: v.nodes.length })))`)
    const pequenos = await evalua(TOQUE)
    const alturas = await evalua(ALTURAS)
    const mal = axe.length + pequenos.length + alturas.length
    fallos += mal ? 1 : 0
    console.log(`${mal ? '✗' : '✓'} ${ancho} ${ruta}`)
    for (const v of axe) { console.log(`    axe ${v.id} (${v.n})`); for (const n of v.nodos) console.log(`      ${n}`) }
    for (const p of pequenos) console.log(`    R13 menos de 44 × 44: ${p}`)
    for (const a of alturas) console.log(`    Altura fuera de 58 · 48 · 44: ${a}`)
    ws.close()
    await fetch(`http://localhost:${PUERTO_CDP}/json/close/${t.id}`)
  }
} catch (e) {
  console.error(e.message)
  fallos++
} finally {
  const cerrado = new Promise((r) => chrome.once('exit', r))
  chrome.kill()
  web.kill()
  await Promise.race([cerrado, espera(3000)])
  fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
console.log(fallos ? `✗ Accesibilidad del piloto: ${fallos} pantalla(s) con fallos (${RUTAS.length} rutas a ${ANCHOS.join(' y ')} px).` : `✓ Accesibilidad del piloto: ${RUTAS.length} rutas a ${ANCHOS.join(' y ')} px, 0 errores de axe, todo control de 44 × 44 y alturas de 58 · 48 · 44.`)
process.exit(fallos ? 1 : 0)
