#!/usr/bin/env node
// scripts/token-audit.js — auditoría de tokens de Instrumento (specs/foundations/instrumento.md).
// Errores (bloquean con --ci):
//   R1  colores literales (hex, rgb, hsl, oklch) fuera de src/index.css
//   —   radios que no sean --radio-tecla, --radio-modulo o 50% (y los de C · Móvil, excepción de Instrumento v0.24)
//   R13 emoji en el código de interfaz
//   R17 el tiempo sobre pantalla negra usa --color-tiempo-pantalla, nunca --color-tiempo (v0.21)
//   —   tokens obligatorios definidos en src/index.css con su valor
// Uso: node scripts/token-audit.js [--ci]

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.join(raiz, 'src')
const TOKENS = path.join(SRC, 'index.css')
const ci = process.argv.includes('--ci')

const REGLAS = [
  { re: /#[0-9a-fA-F]{3,8}\b(?![-\w])/g, que: 'Color hex literal', regla: 'R1 de Instrumento: usa var(--color-…)' },
  { re: /\b(?:rgba?|hsla?|oklch)\s*\(/g, que: 'Color literal', regla: 'R1 de Instrumento: usa var(--color-…)' },
  { re: /border-?[rR]adius\s*:\s*['"]?\s*(?!var\(--radio-(?:tecla|modulo|movil|movil-pantalla)\)|50%|0\b|inherit)[^\s;,'"}][^;,'"}\n]*/g, que: 'Radio fuera de la escala', regla: 'Solo --radio-tecla (6) y --radio-modulo (10)' },
  { re: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, que: 'Emoji', regla: 'R13 de Instrumento: iconos Lucide con etiqueta' },
]

// R17 sobre pantalla: una línea que pinta sobre pantalla (texto o luces de pantalla) no usa el azul de aluminio.
const SOBRE_PANTALLA = /--color-(?:pantalla|luz-apagada-pantalla)/
const TIEMPO_ALUMINIO = /--color-tiempo(?![-\w])/

// Tokens que deben existir en src/index.css con este valor.
const OBLIGATORIOS = { '--color-tiempo': '#2B4FD8', '--color-tiempo-pantalla': '#6F8BFF' }

function archivos(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name)
    if (d.isDirectory()) return archivos(p)
    return /\.(tsx?|css)$/.test(d.name) && !/\.test\.ts$/.test(d.name) ? [p] : []
  })
}

const errores = []
const css = fs.readFileSync(TOKENS, 'utf8')
for (const [t, v] of Object.entries(OBLIGATORIOS)) {
  const m = css.match(new RegExp(`${t}:\\s*(#[0-9a-fA-F]{6})`))
  if (!m || m[1].toUpperCase() !== v) errores.push(`  src/index.css — Falta ${t}: ${v} — tabla de tokens de Instrumento`)
}
for (const f of archivos(SRC)) {
  if (f === TOKENS) continue
  const lineas = fs.readFileSync(f, 'utf8').split('\n')
  lineas.forEach((l, i) => {
    if (l.includes('sdd-ignore')) return
    for (const r of REGLAS) {
      r.re.lastIndex = 0
      const m = r.re.exec(l)
      if (m) errores.push(`  ${path.relative(raiz, f)}:${i + 1} — ${r.que} («${m[0].trim().slice(0, 40)}») — ${r.regla}`)
    }
    if (SOBRE_PANTALLA.test(l) && TIEMPO_ALUMINIO.test(l)) errores.push(`  ${path.relative(raiz, f)}:${i + 1} — Azul tiempo sobre pantalla — R17 de Instrumento: usa var(--color-tiempo-pantalla)`)
  })
}

if (errores.length) {
  console.log(`✖ ${errores.length} problema(s) de tokens:\n${errores.join('\n')}`)
  if (ci) process.exit(1)
} else {
  console.log('✓ Tokens de Instrumento: 0 problemas.')
}
