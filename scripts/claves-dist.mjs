#!/usr/bin/env node
/**
 * AC3 de app core (2.2): ninguna clave de servidor en lo que se descarga el navegador (`dist/`).
 * Busca los valores de las variables de servidor si están en el entorno (sin enseñarlos nunca), las claves
 * secretas de Supabase (`sb_secret_`), cualquier JWT con el rol `service_role` y los nombres de las variables.
 *
 *   npm run build && npm run audit:claves
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

export const VARIABLES_DE_SERVIDOR = ['SUPABASE_SECRET_KEY', 'BREVO_API_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'POSTGRES_PASSWORD', 'POSTGRES_URL', 'SUPABASE_JWT_SECRET']

const archivos = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const ruta = join(dir, f)
    return statSync(ruta).isDirectory() ? archivos(ruta) : [ruta]
  })

/** ¿Hay un JWT de `service_role` en el texto? Se decodifica la parte central de cada candidato. */
function jwtDeServicio(texto) {
  for (const m of texto.matchAll(/eyJ[\w-]{10,}\.(eyJ[\w-]{10,})\.[\w-]{10,}/g)) {
    try {
      if (/"role"\s*:\s*"service_role"/.test(Buffer.from(m[1], 'base64url').toString('utf8'))) return true
    } catch {
      /* no era un JWT */
    }
  }
  return false
}

/** Devuelve los hallazgos como «archivo: motivo». Nunca incluye el valor encontrado. */
export function buscarClaves(dir, entorno = process.env) {
  const valores = VARIABLES_DE_SERVIDOR.map((n) => [n, entorno[n]]).filter(([, v]) => v && v.length >= 8)
  const hallazgos = []
  for (const ruta of archivos(dir)) {
    if (/\.(png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|mp3|m4a|wav|mp4|webm|wasm)$/i.test(ruta)) continue // binarios
    const texto = readFileSync(ruta, 'utf8')
    const donde = relative(dir, ruta)
    for (const [nombre, valor] of valores) if (texto.includes(valor)) hallazgos.push(`${donde}: el valor de ${nombre}`)
    if (/sb_secret_[\w-]{8,}/.test(texto)) hallazgos.push(`${donde}: una clave secreta de Supabase (sb_secret_)`)
    if (jwtDeServicio(texto)) hallazgos.push(`${donde}: un JWT con el rol service_role`)
    for (const nombre of VARIABLES_DE_SERVIDOR) if (texto.includes(nombre)) hallazgos.push(`${donde}: el nombre ${nombre}`)
  }
  return hallazgos
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? 'dist'
  const hallazgos = buscarClaves(dir)
  if (hallazgos.length) {
    console.error(`AC3 · claves de servidor en ${dir}/:\n${hallazgos.map((h) => `  - ${h}`).join('\n')}`)
    process.exit(1)
  }
  console.log(`AC3 · ninguna clave de servidor en ${dir}/.`)
}
