import { beforeEach, describe, expect, it } from 'vitest'
import type { PGlite } from '@electric-sql/pglite'
import { baseDeDatos, como, crearPersona, filas, persona } from './base'

/**
 * App core 2.3 (D7 a D10, José, 9 dic): el perfil con nombre y 18 años, la pausa solo entre quien se conoce,
 * 5 avisos al día, los avisos infundados (D13, N1) y lo que se ve de otra persona. Cada test empieza con una base limpia.
 */
let db: PGlite
const ANA = persona(1)
const BEA = persona(2)
const CRIS = persona(3) // no comparte nada con nadie
const EQUIPO = persona(9)
const MANANA = new Date(Date.now() + 86_400_000).toISOString()

async function plan(creadoPor: string, formato: 'grupo_pequeno' | 'pareja' = 'grupo_pequeno'): Promise<string> {
  const r = await db.query<{ id: string }>(
    "insert into public.planes (formato, creado_por, inicio, minutos, entreno_id, plazas, nivel) values ($1, $2, $3, 45, 'caminata', case when $1 = 'pareja' then 2 else 6 end, 'activo') returning id",
    [formato, creadoPor, MANANA],
  )
  return r.rows[0].id
}
async function dentro(planId: string, quien: string, estado = 'dentro') {
  await db.query('insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)', [planId, quien])
  if (estado !== 'dentro') await db.query('update public.inscripciones set estado = $3 where plan_id = $1 and perfil_id = $2', [planId, quien, estado])
}
/** Ana y Bea se conocen: una sesión compartida con la asistencia registrada (D11 y D14). */
const sesionCompartida = async () => dentro(await plan(ANA), BEA, 'ha_venido')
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
    // Una cuenta recién creada, aún sin nivel (el disparador no deja vaciarlo después).
    await db.exec('alter table public.perfiles disable trigger perfil_antes')
    await db.query('update public.perfiles set nivel = null where id = $1', [ANA])
    await db.exec('alter table public.perfiles enable trigger perfil_antes')
    await expect(
      como(db, ANA, (tx) => tx.query("insert into public.planes (formato, creado_por, inicio, minutos, entreno_id, plazas, nivel) values ('grupo_pequeno', $1, $2, 45, 'caminata', 6, 'activo')", [ANA, MANANA])),
    ).rejects.toThrow(/row-level security/)
    const p = await plan(BEA)
    await expect(como(db, ANA, (tx) => tx.query('insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)', [p, ANA]))).rejects.toThrow(/row-level security/)
  })
})

const conocen = async (a: string, b: string) => (await db.query<{ s: boolean }>('select public.se_conocen($1, $2) as s', [a, b])).rows[0].s

describe('D11: qué es conocerse', () => {
  it('apuntarse a un plan en pareja abierto no cuenta, aunque siga dentro o saliera (D14)', async () => {
    const p = await plan(ANA, 'pareja')
    await dentro(p, BEA)
    expect(await conocen(ANA, BEA)).toBe(false)
    await db.query("update public.inscripciones set estado = 'salio' where plan_id = $1", [p])
    expect(await conocen(BEA, ANA)).toBe(false)
  })
  it('una quedada en pareja con la asistencia registrada sí, en los dos sentidos', async () => {
    const p = await plan(ANA, 'pareja')
    await dentro(p, BEA, 'ha_venido')
    expect(await conocen(ANA, BEA)).toBe(true)
    expect(await conocen(BEA, ANA)).toBe(true)
  })
  it('apuntarse al mismo plan de grupo no cuenta', async () => {
    const p = await plan(ANA)
    await dentro(p, BEA)
    await dentro(p, CRIS)
    expect(await conocen(ANA, BEA)).toBe(false)
    expect(await conocen(BEA, CRIS)).toBe(false)
  })
  it('una sesión con asistencia registrada sí: las dos cuentas vinieron, o una vino al plan que la otra organiza', async () => {
    const p = await plan(ANA)
    await dentro(p, BEA, 'ha_venido')
    await dentro(p, CRIS, 'ha_venido')
    expect(await conocen(BEA, CRIS)).toBe(true)
    expect(await conocen(ANA, BEA)).toBe(true)
  })
  it('con una que no vino, no', async () => {
    const p = await plan(ANA)
    await dentro(p, BEA, 'ha_venido')
    await dentro(p, CRIS, 'no_vino')
    expect(await conocen(BEA, CRIS)).toBe(false)
  })
  it('que cada cuenta cree su plan no es conocerse', async () => {
    await plan(ANA)
    await plan(BEA)
    expect(await conocen(ANA, BEA)).toBe(false)
  })
})

describe('D9: la pausa solo entre quien se conoce, 5 al día y los avisos falsos', () => {
  it('un urgente de quien se conoce pausa', async () => {
    await sesionCompartida()
    expect((await avisar(ANA, BEA, 'violencia')).rows[0].prioridad).toBe('urgente')
    expect(await estado(BEA)).toBe('pausa_preventiva')
  })
  it('un urgente de quien solo se apuntó a su quedada en pareja entra como alta, sin pausa (D14)', async () => {
    await dentro(await plan(BEA, 'pareja'), CRIS)
    expect((await avisar(CRIS, BEA, 'violencia')).rows[0].prioridad).toBe('alta')
    expect(await estado(BEA)).toBe('activa')
  })
  it('un urgente de quien solo se apuntó al mismo grupo entra como alta, sin pausa', async () => {
    const p = await plan(BEA)
    await dentro(p, CRIS)
    expect((await avisar(CRIS, BEA, 'sexual')).rows[0].prioridad).toBe('alta')
    expect(await estado(BEA)).toBe('activa')
  })
  it('un urgente de quien no se conoce entra como alta y no cambia el estado (F6)', async () => {
    expect((await avisar(CRIS, BEA, 'violencia')).rows[0].prioridad).toBe('alta')
    expect(await estado(BEA)).toBe('activa')
  })
  it('un alta de quien no se conoce no pausa de pareja (D11)', async () => {
    expect((await avisar(CRIS, BEA, 'identidad')).rows[0].prioridad).toBe('alta')
    expect(await estado(BEA)).toBe('activa')
  })
  it('un alta de quien se conoce sí pausa de pareja (1.3)', async () => {
    await sesionCompartida()
    await avisar(ANA, BEA, 'dinero_datos')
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
    await db.query("update public.avisos set llego = now() - interval '1 day 1 hour', dia = dia - 1")
    await avisar(CRIS, BEA, 'otra')
  })
  it('dos avisos a la vez con 4 en el día: entra uno y el otro no (F8)', async () => {
    for (let i = 0; i < 4; i++) await avisar(CRIS, BEA, 'otra')
    const r = await Promise.allSettled([avisar(CRIS, BEA, 'otra'), avisar(CRIS, ANA, 'otra')])
    expect(r.map((x) => x.status).sort()).toEqual(['fulfilled', 'rejected'])
    expect((await db.query("select count(*)::int as n from public.avisos where de = $1", [CRIS])).rows).toEqual([{ n: 5 }])
  })
  it('aunque dos avisos contaran a la vez, la restricción única no deja dos con el mismo número', async () => {
    // PGlite tiene una sola conexión: aquí se imita lo que dejaría una carrera, dos filas con el mismo número.
    await avisar(CRIS, BEA, 'otra')
    await avisar(CRIS, ANA, 'otra')
    await expect(db.query('update public.avisos set numero = 1 where de = $1', [CRIS])).rejects.toThrow(/avisos_limite_diario/)
    await expect(db.query('update public.avisos set numero = 6 where de = $1 and numero = 2', [CRIS])).rejects.toThrow(/check/)
  })
  it('dos personas que se avisan a la vez no se bloquean entre sí: el candado es de aviso, no de fila', async () => {
    // PGlite no puede abrir dos conexiones: esto comprueba que, mientras se cuenta, hay un candado de aviso y ninguna
    // fila de perfiles queda bloqueada (con `for update`, A sobre B y B sobre A a la vez se interbloquearían).
    const candados = await como(db, CRIS, async (tx) => {
      await tx.query("insert into public.avisos (sobre, categoria) values ($1, 'otra')", [BEA])
      return (await tx.query<{ n: number }>("select count(*)::int as n from pg_locks where locktype = 'advisory' and pid = pg_backend_pid()")).rows[0].n
    })
    expect(candados).toBe(1)
  })
  it('desde el cliente no se crea un aviso de avisos falsos', async () => {
    await expect(como(db, ANA, (tx) => tx.query("insert into public.avisos (sobre, categoria) values ($1, 'avisos_falsos')", [BEA]))).rejects.toThrow(/row-level security/)
  })
  it('infundado solo con «ninguna»', async () => {
    const a = (await avisar(CRIS, BEA, 'otra')).rows[0].id
    await expect(
      como(db, EQUIPO, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, norma, motivo, infundado) values ($1, 'aviso', 'N1', 'x', true)", [a])),
    ).rejects.toThrow(/check/)
  })
})

describe('D13: avisos infundados, nunca una sanción sola', () => {
  const infundado = async (de = CRIS, sobre = BEA) => {
    const a = (await avisar(de, sobre, 'otra')).rows[0].id
    await como(db, EQUIPO, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, motivo, infundado) values ($1, 'ninguna', 'Sin base', true)", [a]), true)
    return a
  }
  const revisiones = () => db.query<{ de: string | null; prioridad: string; texto: string }>("select de, prioridad, texto from public.avisos where sobre = $1 and categoria = 'avisos_falsos'", [CRIS])
  /** Al día siguiente, para no pasar de 5 avisos al día (F8). */
  const otroDia = () => db.query("update public.avisos set dia = dia - 1 where de is not null")

  it('dos infundados no abren nada; el tercero en 30 días abre una revisión de quien avisó, sin de; un cuarto no abre otra', async () => {
    await infundado()
    await infundado()
    expect((await revisiones()).rows).toHaveLength(0)
    await infundado()
    expect((await revisiones()).rows).toEqual([{ de: null, prioridad: 'normal', texto: '3 avisos infundados en 30 días (N1).' }])
    await infundado()
    expect((await revisiones()).rows).toHaveLength(1)
  })
  it('los infundados de hace más de 30 días no cuentan', async () => {
    await infundado()
    await infundado()
    await db.query("update public.decisiones set fecha = now() - interval '31 days'")
    await infundado()
    expect((await revisiones()).rows).toHaveLength(0)
  })
  it('la revisión no sale en la cola al momento (S4): llega entre 24 y 72 h después', async () => {
    for (let i = 0; i < 3; i++) await infundado()
    const tarde = Number((await db.query<{ h: string }>("select extract(epoch from llego - now()) / 3600 as h from public.avisos where categoria = 'avisos_falsos'")).rows[0].h)
    expect(tarde).toBeGreaterThanOrEqual(23.9)
    expect(tarde).toBeLessThanOrEqual(72.1)
    const enCola = () => filas(db, EQUIPO, "select sobre, categoria from public.cola_equipo where categoria = 'avisos_falsos'")
    expect(await enCola()).toEqual([])
    await db.query("update public.avisos set llego = now() - interval '1 minute' where categoria = 'avisos_falsos'")
    expect(await enCola()).toEqual([{ sobre: CRIS, categoria: 'avisos_falsos' }])
  })
  it('con medida, la revisión cita N1; sin medidas, ninguna norma', async () => {
    for (let i = 0; i < 3; i++) await infundado()
    const r = (await db.query<{ id: string }>("select id from public.avisos where categoria = 'avisos_falsos'")).rows[0].id
    const decidir = (medida: string, norma: string | null) =>
      como(db, EQUIPO, (tx) => tx.query('insert into public.decisiones (aviso_id, medida, norma, motivo) values ($1, $2, $3, $4)', [r, medida, norma, 'Avisos infundados repetidos']), true)
    await expect(decidir('aviso', 'N2')).rejects.toThrow(/norma_n1/)
    await decidir('aviso', 'N1')
    // Quien avisó ve la decisión con N1 y el id de su caso, nunca los avisos que la causaron.
    expect(await filas(db, CRIS, 'select medida, norma, motivo from public.decisiones')).toEqual([{ medida: 'aviso', norma: 'N1', motivo: 'Avisos infundados repetidos' }])
    expect(await filas(db, CRIS, 'select array_length(public.ids_avisos_sobre_mi(), 1) as n')).toEqual([{ n: 1 }])
  })
  it('la persona sobre la que se avisó no recibe nada nunca (S4): ni la decisión, ni el id, ni una revisión que pedir', async () => {
    const a = await infundado()
    expect(await filas(db, BEA, 'select id from public.decisiones')).toEqual([])
    expect(await filas(db, BEA, 'select public.ids_avisos_sobre_mi() as ids')).toEqual([{ ids: [] }])
    const d = (await db.query<{ id: string }>('select id from public.decisiones where aviso_id = $1', [a])).rows[0].id
    await expect(
      como(db, BEA, (tx) => tx.query("insert into public.revisiones (decision_id, texto) values ($1, 'x')", [d])),
    ).rejects.toThrow(/row-level security/)
    // Un aviso cerrado sin medidas y sin ser infundado sí le llega, como hasta ahora.
    await otroDia()
    const b = (await avisar(CRIS, BEA, 'otra')).rows[0].id
    await como(db, EQUIPO, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, motivo) values ($1, 'ninguna', 'Revisado')", [b]), true)
    expect(await filas(db, BEA, 'select motivo from public.decisiones')).toEqual([{ motivo: 'Revisado' }])
  })
  it('un urgente infundado devuelve la cuenta a activa; el id de la pausa se queda, la decisión no se ve', async () => {
    await sesionCompartida()
    const a = (await avisar(ANA, BEA, 'violencia')).rows[0].id
    expect(await estado(BEA)).toBe('pausa_preventiva')
    await como(db, EQUIPO, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, motivo, infundado) values ($1, 'ninguna', 'Sin base', true)", [a]), true)
    expect(await estado(BEA)).toBe('activa')
    expect(await filas(db, BEA, 'select id from public.decisiones')).toEqual([])
    expect(await filas(db, BEA, 'select public.ids_avisos_sobre_mi() as ids')).toEqual([{ ids: [a] }])
  })
  it('la revisión automática no gasta el límite del equipo ni lleva su id', async () => {
    for (let i = 0; i < 5; i++) await db.query("insert into public.avisos (de, sobre, categoria, prioridad) values ($1, $2, 'otra', 'normal')", [EQUIPO, BEA])
    for (let i = 0; i < 3; i++) await infundado(CRIS, ANA)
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
    await dentro(p, BEA, 'ha_venido')
    await dentro(p, CRIS)
    await db.query('insert into public.bloqueos (de, a) values ($1, $2)', [BEA, CRIS]) // el plan deja de verse para Bea
    expect(await filas(db, BEA, 'select id from public.planes where id = $1', [p])).toEqual([])
    expect(await ve(BEA)).toEqual([ANA, BEA])
  })
  it('quien pausó su perfil o está en pausa preventiva, no; quien sale en un plan que no ves, tampoco', async () => {
    const p = await plan(BEA)
    await dentro(p, CRIS)
    await db.query('update public.perfiles set visible = false where id = $1', [BEA])
    await db.query("update public.perfiles set estado = 'pausa_preventiva' where id = $1", [CRIS])
    expect(await ve(ANA)).toEqual([ANA])
    // Un plan que Ana no ve (lo crea alguien que la bloqueó): quien está dentro no aparece.
    await db.query("update public.perfiles set visible = true, estado = 'activa' where id in ($1, $2)", [BEA, CRIS])
    await db.query('insert into public.bloqueos (de, a) values ($1, $2)', [BEA, ANA])
    expect(await ve(ANA)).toEqual([ANA])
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
    await sesionCompartida()
    expect(await filas(db, ANA, 'select public.nos_conocemos($1) as s', [BEA])).toEqual([{ s: true }])
    expect(await filas(db, CRIS, 'select public.nos_conocemos($1) as s', [BEA])).toEqual([{ s: false }])
  })
})
