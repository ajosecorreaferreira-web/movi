#!/usr/bin/env node
// scripts/ancho-360.mjs — R8 de la web de la lista (v0.3): ninguna página se desplaza de lado a 360 px. También a 390 px,
// y en el flujo 3 del piloto la línea de Ana no se solapa con «VER LOS DOS MUÑECOS» (9 dic).
// Sirve dist/ con `vite preview`, abre Chrome sin ventana a 360 × 800 y compara el ancho del documento con el de la ventana.
// Uso: npm run build && npm run audit:ancho   (CHROME=/ruta/a/chrome si no está en el sitio de siempre)
// CAPTURAS=carpeta guarda una captura de cada página del piloto a cada ancho.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const RUTAS = ['/', '/gracias?nuevo=1&demo=1', '/por-que', '/privacidad', '/aviso-legal']
const PILOTO = ['/piloto/3/calentar', '/piloto/3/serie', '/piloto/3/reto', '/piloto/3/estirar']
const ANCHOS = [360, 390]
const CAPTURAS = process.env.CAPTURAS
// Si el texto de Ana y la tecla de la pantalla se cruzan en alguna fila.
const SOLAPE = `[...document.querySelectorAll('.fila-ana')].filter((f) => {
  const e = f.querySelector('.eti'), b = f.querySelector('.tecla-pantalla')
  if (!e || !b) return false
  const a = e.getBoundingClientRect(), c = b.getBoundingClientRect()
  return a.right > c.left && a.left < c.right && a.bottom > c.top && a.top < c.bottom
}).length`
const PUERTO_WEB = 4391
const PUERTO_CDP = 9391
const CHROME =
  process.env.CHROME ??
  ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((r) => fs.existsSync(r))
if (!CHROME) {
  console.error('No encuentro Chrome. Pon su ruta en CHROME.')
  process.exit(2)
}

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
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'ancho-360-'))
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PUERTO_CDP}`, `--user-data-dir=${perfil}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
let fallos = 0
try {
  await hasta(`http://localhost:${PUERTO_WEB}/`)
  await hasta(`http://localhost:${PUERTO_CDP}/json/version`)
  for (const ANCHO of ANCHOS) for (const ruta of [...RUTAS, ...PILOTO]) {
    const t = await (await fetch(`http://localhost:${PUERTO_CDP}/json/new?about:blank`, { method: 'PUT' })).json()
    const ws = new WebSocket(t.webSocketDebuggerUrl)
    await new Promise((r) => ws.addEventListener('open', r))
    let id = 0
    const pend = new Map()
    ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id) } })
    const cdp = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
    await cdp('Emulation.setDeviceMetricsOverride', { width: ANCHO, height: 844, deviceScaleFactor: 2, mobile: true })
    await cdp('Page.enable')
    await cdp('Page.navigate', { url: `http://localhost:${PUERTO_WEB}${ruta}` })
    await espera(1500)
    const r = await cdp('Runtime.evaluate', { expression: 'JSON.stringify([document.documentElement.scrollWidth, document.documentElement.clientWidth])', returnByValue: true })
    const [doc, ventana] = JSON.parse(r.result.result.value)
    const solapes = (await cdp('Runtime.evaluate', { expression: SOLAPE, returnByValue: true })).result.result.value
    const bien = doc <= ventana && solapes === 0
    if (!bien) fallos++
    console.log(`${bien ? '✓' : '✗'} ${ANCHO} ${ruta} — documento ${doc} px, ventana ${ventana} px${solapes ? `, ${solapes} solape(s) en la línea de Ana` : ''}`)
    if (CAPTURAS && PILOTO.includes(ruta)) {
      const { result } = await cdp('Page.captureScreenshot', { format: 'png' })
      fs.mkdirSync(CAPTURAS, { recursive: true })
      fs.writeFileSync(path.join(CAPTURAS, `${ruta.split('/').pop()}-${ANCHO}.png`), Buffer.from(result.data, 'base64'))
    }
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
console.log(fallos ? `✗ ${fallos} página(s) con desplazamiento lateral o la línea de Ana solapada (${ANCHOS.join(' y ')} px).` : `✓ Sin desplazamiento lateral ni solapes a ${ANCHOS.join(' y ')} px.`)
process.exit(fallos ? 1 : 0)
