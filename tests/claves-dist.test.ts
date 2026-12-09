import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
// @ts-expect-error: script de Node sin tipos
import { buscarClaves } from '../scripts/claves-dist.mjs'

/**
 * AC3 de app core (2.2): se compila la app con claves de servidor falsas en el entorno, como en Vercel,
 * y ninguna llega a `dist/`. Las públicas (VITE_*) sí pueden estar.
 */
const FALSAS = {
  SUPABASE_URL: 'https://proyecto-de-prueba.supabase.co',
  SUPABASE_SECRET_KEY: 'sb_secret_PRUEBA_no_es_real_0123456789',
  BREVO_API_KEY: 'xkeysib-PRUEBA-no-es-real-0123456789',
  VITE_SUPABASE_URL: 'https://proyecto-de-prueba.supabase.co',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_PRUEBA_0123456789',
}
const salida = mkdtempSync(join(tmpdir(), 'movi-ac3-'))
afterAll(() => rmSync(salida, { recursive: true, force: true }))

describe('AC3: ninguna clave de servidor en el cliente', () => {
  it('el build con claves de servidor en el entorno no las lleva', () => {
    execFileSync('npx', ['vite', 'build', '--outDir', salida, '--emptyOutDir', '--logLevel', 'error'], {
      env: { ...process.env, ...FALSAS },
      stdio: 'pipe',
    })
    expect(buscarClaves(salida, FALSAS)).toEqual([])
  }, 180_000)

  it('el escáner sí encuentra una clave secreta si se cuela', () => {
    const otra = mkdtempSync(join(tmpdir(), 'movi-ac3-'))
    execFileSync('node', ['-e', `require('fs').writeFileSync(${JSON.stringify(join(otra, 'a.js'))}, 'const k = "${FALSAS.SUPABASE_SECRET_KEY}"')`])
    expect(buscarClaves(otra, FALSAS).length).toBeGreaterThan(0)
    rmSync(otra, { recursive: true, force: true })
  })
})
