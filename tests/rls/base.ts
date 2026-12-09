import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PGlite, type Transaction } from '@electric-sql/pglite'

/**
 * Postgres en memoria con lo mínimo de Supabase y todas las migraciones de `supabase/migrations/`
 * (app core 2.2, AC2). Sin Docker: PGlite es Postgres compilado a WebAssembly y aplica RLS de verdad.
 */
export async function baseDeDatos(): Promise<PGlite> {
  const db = new PGlite()
  await db.exec(readFileSync(join(import.meta.dirname, 'supabase-minimo.sql'), 'utf8'))
  const carpeta = join(import.meta.dirname, '../../supabase/migrations')
  for (const f of readdirSync(carpeta).filter((f) => f.endsWith('.sql')).sort()) {
    await db.exec(readFileSync(join(carpeta, f), 'utf8'))
  }
  return db
}

/** Ids fijos y legibles: `persona(1)` → 00000000-0000-0000-0000-000000000001. */
export const persona = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`

/** Crea la cuenta y su perfil como administrador (sin RLS). */
export async function crearPersona(db: PGlite, n: number, extra: { estado?: string; equipo?: boolean } = {}) {
  const id = persona(n)
  await db.query('insert into auth.users (id, email) values ($1, $2)', [id, `p${n}@ejemplo.es`])
  await db.query("insert into public.perfiles (id, nombre_pila, nivel, mayor_de_edad, estado) values ($1, $2, 'activo', true, $3)", [id, `P${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[n - 1]}`, extra.estado ?? 'activa'])
  if (extra.equipo) await db.query('insert into public.equipo (perfil_id) values ($1)', [id])
  return id
}

/**
 * Ejecuta `fn` como una cuenta con sesión (rol `authenticated` y `auth.uid()` = `id`) o, con `null`, sin sesión (`anon`).
 * Todo va en una transacción que se deshace: cada consulta empieza desde el mismo estado.
 */
export async function como<T>(db: PGlite, id: string | null, fn: (tx: Transaction) => Promise<T>, guardar = false): Promise<T> {
  let resultado!: T
  let error: unknown
  await db.transaction(async (tx) => {
    await tx.exec(`set local role ${id ? 'authenticated' : 'anon'}`)
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [id ?? ''])
    try {
      resultado = await fn(tx)
    } catch (e) {
      error = e
    }
    if (error || !guardar) await tx.rollback()
  })
  if (error) throw error
  return resultado
}

/** Filas que ve la cuenta. */
export const filas = async (db: PGlite, id: string | null, sql: string, params: unknown[] = []) =>
  como(db, id, async (tx) => (await tx.query(sql, params)).rows as Record<string, unknown>[])
