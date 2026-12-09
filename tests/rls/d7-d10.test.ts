import { beforeEach, describe, expect, it } from 'vitest'
import type { PGlite } from '@electric-sql/pglite'
import { baseDeDatos, como, crearPersona, filas, persona } from './base'

/**
 * App core 2.3 (D7 a D10, José, 9 dic): el perfil con nombre y 18 años, la pausa solo entre quien se conoce,
 * 5 avisos al día, los avisos falsos (N1) y lo que se ve de otra persona. Cada test empieza con una base limpia.
 */
let db: PGlite
const ANA = persona(1)
const BEA = persona(2)
const CRIS = persona(3) // no comparte nada con nadie
const EQUIPO = persona(9)
const MANANA = new Date(Date.now() + 86_400_000).toISOString()

async function plan(creadoPor: string): Promise<string> {
  const r = await db.query<{ id: string }>(
    "insert into public.planes (formato, creado_por, inicio, minutos, entreno_id, plazas, nivel) values ('grupo_pequeno', $1, $2, 45, 'caminata', 6, 'activo') returning id",
    [creadoPor, MANANA],
  )
  return r.rows[0].id
}
async function dentro(planId: string, quien: string) {
  await db.query('insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)', [planId, quien])
}
const estado = async (id: string) => (await db.query<{ estado: string }>('select estado from public.perfiles where id = $1', [id])).rows[0].estado
const avisar = (de: string, sobre: string, categoria: string) =>
  como(db, de, (tx) => tx.query<{ id: string; prioridad: string }>('insert into public.avisos (sobre, categoria) values ($1, $2) returning id, prioridad', [sobre, categoria]), true)

beforeEach(async () => {
  db = await baseDeDatos()
  for (const n of [1, 2, 3]) await crearPersona(db, n)
  await crearPersona(db, 9, { equipo: true })
}, 30_000)

describe('D7 y D8: el perfil nace con nombre de pila y 18 años', () => {
  const crear = (n: number, nombre: string | null) =>
    como(db, persona(n), async (tx) => {
      await tx.exec('reset role')
      await tx.query('insert into auth.users (id) values ($1)', [persona(n)])
      await tx.exec('set local role authenticated')
      await tx.query('insert into public.perfiles (id, nombre_pila, mayor_de_edad) values ($1, $2, true)', [persona(n), nombre])
    })
  it('sin nombre, con más de 20, con espacios a los lados, con números o con emoji no entra', async () => {
    for (const malo of [null, '', 'Maximiliano Sebastián Ru', ' Alex', 'Alex ', 'Alex2', 'a@b', 'Alex 💪']) {
      await expect(crear(20, malo), String(malo)).rejects.toThrow(/null value|check/)
    }
  })
  it('con tilde, guion, apóstrofo o dos nombres sí, y sin nivel', async () => {
    for (const bueno of ['Íñigo', 'Jean-Luc', "D'Arcy", 'María José', 'Zoë']) await crear(21, bueno)
  })
  it('sin mayor_de_edad no hay perfil', async () => {
    await expect(
      como(db, persona(22), async (tx) => {
        await tx.exec('reset role')
        await tx.query('insert into auth.users (id) values ($1)', [persona(22)])
        await tx.exec('set local role authenticated')
        await tx.query("insert into public.perfiles (id, nombre_pila, mayor_de_edad) values ($1, 'Alex', false)", [persona(22)])
      }),
    ).rejects.toThrow(/check/)
  })
  it('sin nivel no se crea un plan ni se apunta (R16 de conexión)', async () => {
    await db.query('update public.perfiles set nivel = null where id = $1', [ANA])
    await expect(
      como(db, ANA, (tx) => tx.query("insert into public.planes (formato, creado_por, inicio, minutos, entreno_id, plazas, nivel) values ('grupo_pequeno', $1, $2, 45, 'caminata', 6, 'activo')", [ANA, MANANA])),
    ).rejects.toThrow(/row-level security/)
    const p = await plan(BEA)
    await expect(como(db, ANA, (tx) => tx.query('insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)', [p, ANA]))).rejects.toThrow(/row-level security/)
  })
})

describe('D9: la pausa solo entre quien se conoce, 5 al día y los avisos falsos', () => {
  it('un urgente de quien comparte plan pausa', async () => {
    await dentro(await plan(ANA), BEA)
    expect((await avisar(ANA, BEA, 'violencia')).rows[0].prioridad).toBe('urgente')
    expect(await estado(BEA)).toBe('pausa_preventiva')
  })
  it('también si compartieron un plan del que una salió', async () => {
    const p = await plan(ANA)
    await dentro(p, BEA)
    await db.query("update public.inscripciones set estado = 'salio' where plan_id = $1", [p])
    await avisar(ANA, BEA, 'sexual')
    expect(await estado(BEA)).toBe('pausa_preventiva')
  })
  it('un urgente de quien no se conoce entra como alta y no cambia el estado (F6)', async () => {
    expect((await avisar(CRIS, BEA, 'violencia')).rows[0].prioridad).toBe('alta')
    expect(await estado(BEA)).toBe('activa')
  })
  it('crear cada una su plan no es conocerse', async () => {
    await plan(ANA)
    await plan(BEA)
    await avisar(ANA, BEA, 'violencia')
    expect(await estado(BEA)).toBe('activa')
  })
  it('un alta por su categoría de quien no se conoce pausa de pareja, como en 1.3 (D11 abierta)', async () => {
    expect((await avisar(CRIS, BEA, 'identidad')).rows[0].prioridad).toBe('alta')
    expect(await estado(BEA)).toBe('pausa_pareja')
  })
  it('el sexto aviso del día no entra (F8)', async () => {
    for (let i = 0; i < 5; i++) await avisar(CRIS, BEA, 'otra')
    await expect(avisar(CRIS, BEA, 'otra')).rejects.toThrow(/limite_avisos/)
    await expect(avisar(CRIS, ANA, 'otra')).rejects.toThrow(/limite_avisos/)
    await avisar(ANA, BEA, 'otra') // el límite es de cada persona
  })
  it('los avisos de ayer no cuentan para hoy', async () => {
    for (let i = 0; i < 5; i++) await avisar(CRIS, BEA, 'otra')
    await db.query("update public.avisos set llego = now() - interval '1 day 1 hour'")
    await avisar(CRIS, BEA, 'otra')
  })
  it('desde el cliente no se crea un aviso de avisos falsos', async () => {
    await expect(como(db, ANA, (tx) => tx.query("insert into public.avisos (sobre, categoria) values ($1, 'avisos_falsos')", [BEA]))).rejects.toThrow(/row-level security/)
  })
  it('aviso_falso solo con «ninguna»', async () => {
    const a = (await avisar(CRIS, BEA, 'otra')).rows[0].id
    await expect(
      como(db, EQUIPO, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, norma, motivo, aviso_falso) values ($1, 'aviso', 'N1', 'x', true)", [a])),
    ).rejects.toThrow(/check/)
  })
  it('dos avisos falsos de la misma persona abren uno sobre ella, sin de; un tercero no abre otro mientras siga abierto', async () => {
    const falso = async () => {
      const a = (await avisar(CRIS, BEA, 'otra')).rows[0].id
      await como(db, EQUIPO, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, motivo, aviso_falso) values ($1, 'ninguna', 'Sin base', true)", [a]), true)
    }
    const automaticos = () => db.query<{ de: string | null; prioridad: string; texto: string }>("select de, prioridad, texto from public.avisos where sobre = $1 and categoria = 'avisos_falsos'", [CRIS])
    await falso()
    expect((await automaticos()).rows).toHaveLength(0)
    await falso()
    expect((await automaticos()).rows).toEqual([{ de: null, prioridad: 'normal', texto: 'Avisos falsos repetidos (N1).' }])
    await falso()
    expect((await automaticos()).rows).toHaveLength(1)
    // El equipo lo ve en su cola sobre Cris, sin saber qué avisos fueron.
    const cola = await filas(db, EQUIPO, "select sobre, categoria from public.cola_equipo where categoria = 'avisos_falsos'")
    expect(cola).toEqual([{ sobre: CRIS, categoria: 'avisos_falsos' }])
  })
  it('el aviso automático no gasta el límite del equipo ni lleva su id', async () => {
    for (let i = 0; i < 5; i++) await db.query("insert into public.avisos (de, sobre, categoria, prioridad) values ($1, $2, 'otra', 'normal')", [EQUIPO, BEA])
    for (let i = 0; i < 2; i++) {
      const a = (await avisar(CRIS, ANA, 'otra')).rows[0].id
      await como(db, EQUIPO, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, motivo, aviso_falso) values ($1, 'ninguna', 'x', true)", [a]), true)
    }
    expect((await db.query("select de from public.avisos where categoria = 'avisos_falsos'")).rows).toEqual([{ de: null }])
  })
})

describe('D10: perfiles_visibles, nunca un listado de todas las cuentas', () => {
  const ve = async (quien: string | null) => (await filas(db, quien, 'select id from public.perfiles_visibles order by id')).map((f) => f.id)
  it('sin relación, solo tu perfil (F7)', async () => {
    expect(await ve(ANA)).toEqual([ANA])
  })
  it('quien sale en un plan que ves: quien lo crea y quien está dentro', async () => {
    const p = await plan(BEA)
    await dentro(p, CRIS)
    expect(await ve(ANA)).toEqual([ANA, BEA, CRIS])
  })
  it('quien se conoce contigo, aunque el plan ya no se vea', async () => {
    const p = await plan(ANA)
    await dentro(p, BEA)
    await db.query("update public.planes set estado = 'hecho' where id = $1", [p])
    await db.query('insert into public.bloqueos (de, a) values ($1, $2)', [CRIS, ANA]) // un bloqueo ajeno no cambia nada
    expect(await ve(BEA)).toEqual([ANA, BEA])
  })
  it('con bloqueo, no; sin sesión, nada', async () => {
    const p = await plan(BEA)
    await dentro(p, ANA)
    await db.query('insert into public.bloqueos (de, a) values ($1, $2)', [ANA, BEA])
    expect(await ve(ANA)).toEqual([ANA])
    await expect(ve(null)).rejects.toThrow(/permission denied/)
  })
  it('nombre de pila con sesión', async () => {
    await plan(BEA)
    expect(await filas(db, ANA, 'select nombre_pila from public.perfiles_visibles where id = $1', [BEA])).toEqual([{ nombre_pila: 'PB' }])
  })
  it('se_conocen no se puede llamar desde el cliente; nos_conocemos solo habla de ti', async () => {
    await expect(filas(db, ANA, 'select public.se_conocen($1, $2)', [BEA, CRIS])).rejects.toThrow(/permission denied/)
    await dentro(await plan(ANA), BEA)
    expect(await filas(db, ANA, 'select public.nos_conocemos($1) as s', [BEA])).toEqual([{ s: true }])
    expect(await filas(db, CRIS, 'select public.nos_conocemos($1) as s', [BEA])).toEqual([{ s: false }])
  })
})
