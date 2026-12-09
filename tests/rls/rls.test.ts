import { beforeAll, describe, expect, it } from 'vitest'
import type { PGlite } from '@electric-sql/pglite'
import { baseDeDatos, como, crearPersona, filas, persona } from './base'

/**
 * AC2 de app core: toda tabla con datos de personas tiene RLS y una persona no lee lo de otra.
 * Más las reglas que la base de datos aplica sola (2.2): prioridad, medidas, S4 y F2.
 */
let db: PGlite
const ANA = persona(1)
const BEA = persona(2)
const EQUIPO = persona(9)
const MANANA = new Date(Date.now() + 86_400_000).toISOString()

/** Un aviso abierto de Ana sobre Bea, creado como administrador. */
async function avisoAbierto(categoria = 'otra'): Promise<string> {
  const r = await db.query<{ id: string }>("insert into public.avisos (de, sobre, categoria, prioridad) values ($1, $2, $3, 'normal') returning id", [ANA, BEA, categoria])
  // Fuera del día de hoy, para no gastar el límite de 5 avisos al día de Ana (2.3).
  await db.query("update public.avisos set llego = now() - interval '2 days', dia = null, numero = null where id = $1", [r.rows[0].id])
  return r.rows[0].id
}

/** Un plan creado como administrador. */
async function plan(creadoPor: string, formato = 'grupo_pequeno', extra = ''): Promise<string> {
  const r = await db.query<{ id: string }>(
    `insert into public.planes (formato, creado_por, inicio, minutos, entreno_id, plazas, nivel ${extra ? ', solo_identidad_comprobada' : ''})
     values ($1, $2, $3, 45, 'caminata', case when $1 = 'pareja' then 2 else 6 end, 'activo' ${extra ? ', true' : ''}) returning id`,
    [formato, creadoPor, MANANA],
  )
  return r.rows[0].id
}

/** Ana y Bea se conocen (2.3, D11): una quedada en pareja aceptada. Sin eso, un aviso no pausa (D9). */
/** Ana y Bea se conocen: una sesión compartida con la asistencia registrada (D11 y D14). */
async function conocerse() {
  const p = await plan(ANA, 'pareja')
  await db.query("insert into public.inscripciones (plan_id, perfil_id) values ($1, $2) on conflict do nothing", [p, BEA])
  await db.query("update public.inscripciones set estado = 'ha_venido' where plan_id = $1 and perfil_id = $2", [p, BEA])
}

beforeAll(async () => {
  db = await baseDeDatos()
  await crearPersona(db, 1)
  await crearPersona(db, 2)
  await crearPersona(db, 9, { equipo: true })
}, 30_000)

describe('F1: RLS en todas las tablas de public', () => {
  it('ninguna tabla queda sin RLS', async () => {
    const r = await db.query<{ tabla: string }>(
      "select c.relname as tabla from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity",
    )
    expect(r.rows).toEqual([])
  })
  it('sin sesión solo se leen los locales activos', async () => {
    await db.query("insert into public.locales (nombre, cif, tipo, estado) values ('Box Las Rozas', 'B00000000', 'box', 'activo'), ('Estudio', 'B11111111', 'estudio', 'solicitud')")
    expect((await filas(db, null, 'select nombre from public.locales')).map((l) => l.nombre)).toEqual(['Box Las Rozas'])
    await expect(filas(db, null, 'select * from public.perfiles')).rejects.toThrow(/permission denied/)
    await expect(filas(db, null, 'select * from public.planes')).rejects.toThrow(/permission denied/)
  })
})

describe('AC2: una persona no lee lo de otra', () => {
  it('perfiles: solo el suyo; el equipo, todos', async () => {
    expect((await filas(db, ANA, 'select id from public.perfiles')).map((p) => p.id)).toEqual([ANA])
    expect(await filas(db, EQUIPO, 'select id from public.perfiles')).toHaveLength(3)
  })
  it('perfiles_visibles: nombre, nivel y barrio de las demás personas, nunca su estado ni sus preferencias', async () => {
    const p = await plan(BEA) // Bea sale en un plan que Ana ve (D10, 2.3)
    const r = await filas(db, ANA, 'select * from public.perfiles_visibles where id = $1', [BEA])
    await db.query('delete from public.planes where id = $1', [p])
    expect(Object.keys(r[0]).sort()).toEqual(['barrio', 'id', 'identidad_comprobada', 'nivel', 'nombre_pila'])
  })
  it('equipo: cada persona solo sabe si ella es del equipo', async () => {
    expect(await filas(db, ANA, 'select * from public.equipo')).toEqual([])
    expect(await filas(db, EQUIPO, 'select * from public.equipo')).toHaveLength(1)
  })
  it('identidades: la suya', async () => {
    await db.query("insert into public.identidades (perfil_id, via) values ($1, 'proveedor')", [BEA])
    expect(await filas(db, ANA, 'select * from public.identidades')).toEqual([])
    expect(await filas(db, BEA, 'select * from public.identidades')).toHaveLength(1)
  })
  it('bloqueos: solo quien bloquea los ve (S4)', async () => {
    await como(db, ANA, (tx) => tx.query('insert into public.bloqueos (de, a) values ($1, $2)', [ANA, BEA]), true)
    expect(await filas(db, ANA, 'select * from public.bloqueos')).toHaveLength(1)
    expect(await filas(db, BEA, 'select * from public.bloqueos')).toEqual([])
    await expect(como(db, BEA, (tx) => tx.query('insert into public.bloqueos (de, a) values ($1, $2)', [ANA, BEA]))).rejects.toThrow(/row-level security/)
    await db.query('delete from public.bloqueos')
  })
  it('avisos: quien avisó ve el suyo; la persona denunciada, nunca', async () => {
    await como(db, ANA, (tx) => tx.query("insert into public.avisos (sobre, categoria) values ($1, 'otra')", [BEA]), true)
    expect(await filas(db, ANA, 'select id from public.avisos')).toHaveLength(1)
    expect(await filas(db, BEA, 'select id from public.avisos')).toEqual([])
  })
  it('decisiones y revisiones: solo la persona afectada y el equipo', async () => {
    const [aviso] = await filas(db, EQUIPO, 'select id from public.cola_equipo where sobre = $1', [BEA])
    await como(db, EQUIPO, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, norma, motivo) values ($1, 'aviso', 'N2', 'Insistió')", [aviso.id]), true)
    expect(await filas(db, ANA, 'select * from public.decisiones')).toEqual([])
    const [d] = await filas(db, BEA, 'select id from public.decisiones')
    await como(db, BEA, (tx) => tx.query("insert into public.revisiones (decision_id, texto) values ($1, 'No fue así')", [d.id]), true)
    expect(await filas(db, ANA, 'select * from public.revisiones')).toEqual([])
    expect(await filas(db, BEA, 'select * from public.revisiones')).toHaveLength(1)
    expect(await filas(db, EQUIPO, 'select * from public.revisiones')).toHaveLength(1)
  })
  it('inscripciones: las suyas y las de los planes en los que está', async () => {
    const p = await plan(ANA)
    await db.query("insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)", [p, ANA])
    expect(await filas(db, BEA, 'select * from public.inscripciones where plan_id = $1', [p])).toEqual([])
    await como(db, BEA, (tx) => tx.query('insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)', [p, BEA]), true)
    expect(await filas(db, BEA, 'select * from public.inscripciones where plan_id = $1', [p])).toHaveLength(2)
  })
  it('suscripciones, notificaciones y sesiones: las suyas', async () => {
    await db.query("insert into public.suscripciones (endpoint, perfil_id, p256dh, auth) values ('https://push/ana', $1, 'k', 'a')", [ANA])
    await db.query("insert into public.notificaciones (perfil_id, motivo, canal) values ($1, 'dia_antes', 'correo')", [ANA])
    await db.query("insert into public.sesiones (perfil_id, minutos, ritmo) values ($1, 30, 'suave')", [ANA])
    for (const t of ['suscripciones', 'notificaciones', 'sesiones']) {
      expect(await filas(db, BEA, `select * from public.${t}`)).toEqual([])
      expect(await filas(db, ANA, `select * from public.${t}`)).toHaveLength(1)
    }
  })
  it('eventos y avisos_pruebas: solo el equipo los lee', async () => {
    await como(db, ANA, (tx) => tx.query("insert into public.eventos (nombre, perfil_id) values ('plan_hecho', $1)", [ANA]), true)
    expect(await filas(db, ANA, 'select * from public.eventos')).toEqual([])
    expect(await filas(db, EQUIPO, 'select * from public.eventos')).toHaveLength(1)
    const [a] = await db.query<{ id: string }>('select id from public.avisos limit 1').then((r) => r.rows)
    await db.query("insert into public.avisos_pruebas (aviso_id, chat_id) values ($1, 'chat-1')", [a.id])
    expect(await filas(db, ANA, 'select * from public.avisos_pruebas')).toEqual([])
    expect(await filas(db, EQUIPO, 'select * from public.avisos_pruebas')).toHaveLength(1)
  })
})

describe('S4: lo que la persona denunciada puede saber', () => {
  it('ids_avisos_sobre_mi da solo ids, y solo los suyos', async () => {
    const mios = (await filas(db, BEA, 'select public.ids_avisos_sobre_mi() as ids'))[0].ids as string[]
    expect(mios.length).toBeGreaterThan(0)
    expect((await filas(db, ANA, 'select public.ids_avisos_sobre_mi() as ids'))[0].ids).toEqual([])
  })
})

describe('F4: las funciones que se ejecutan con sesión, ni una más', () => {
  it('la lista exacta', async () => {
    const r = await db.query<{ f: string }>(
      `select p.proname as f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and has_function_privilege('authenticated', p.oid, 'execute') order by 1`,
    )
    expect(r.rows.map((x) => x.f)).toEqual([
      'bloqueo_con', 'bloqueo_en_plan', 'es_equipo', 'estoy_en_plan', 'identidad_comprobada', 'ids_avisos_sobre_mi',
      'mi_estado', 'nos_conocemos', 'plan_visible', 'puedo_quedar', 'puedo_ver_planes', 'salir_del_plan', 'sobre_de_aviso',
    ])
  })
  it('el nivel, una vez elegido, no se vacía', async () => {
    await como(db, ANA, (tx) => tx.query('update public.perfiles set nivel = null where id = $1', [ANA]), true)
    expect((await db.query<{ nivel: string }>('select nivel from public.perfiles where id = $1', [ANA])).rows[0].nivel).toBe('activo')
  })
})

describe('F2: el cliente no cambia estados ni lo que pone la base de datos', () => {
  it('nadie cambia el estado de su cuenta', async () => {
    await expect(como(db, ANA, (tx) => tx.query("update public.perfiles set estado = 'activa' where id = $1", [ANA]))).rejects.toThrow(/permission denied/)
  })
  it('la prioridad, quién y cuándo de un aviso los pone la base de datos', async () => {
    await conocerse()
    const r = await como(db, ANA, (tx) => tx.query<{ prioridad: string; de: string }>("insert into public.avisos (sobre, categoria) values ($1, 'violencia') returning prioridad, de", [BEA]))
    expect(r.rows[0]).toEqual({ prioridad: 'urgente', de: ANA })
    await expect(como(db, ANA, (tx) => tx.query("insert into public.avisos (sobre, categoria, prioridad) values ($1, 'otra', 'urgente')", [BEA]))).rejects.toThrow(/permission denied/)
  })
  it('nadie abre un aviso automático desde el cliente', async () => {
    await expect(como(db, ANA, (tx) => tx.query("insert into public.avisos (sobre, categoria) values ($1, 'filtro_automatico')", [BEA]))).rejects.toThrow(/row-level security/)
  })
  it('solo el equipo decide', async () => {
    const a = await avisoAbierto()
    await expect(como(db, ANA, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, norma, motivo) values ($1, 'baja', 'N1', 'x')", [a]))).rejects.toThrow(/row-level security/)
  })
})

describe('1.3: lo que hace la base de datos sola', () => {
  it('un aviso urgente de alguien que se conoce pausa la cuenta denunciada al momento (S3)', async () => {
    await conocerse()
    const estado = await como(db, ANA, async (tx) => {
      await tx.query("insert into public.avisos (sobre, categoria) values ($1, 'sexual')", [BEA])
      return (await tx.query<{ estado: string }>('select public.mi_estado() as estado')).rows[0]
    })
    expect(estado.estado).toBe('activa') // el de Ana no cambia
    const r = await como(db, ANA, async (tx) => {
      await tx.query("insert into public.avisos (sobre, categoria) values ($1, 'sexual')", [BEA])
      await tx.exec('reset role')
      return (await tx.query<{ estado: string }>('select estado from public.perfiles where id = $1', [BEA])).rows[0]
    })
    expect(r.estado).toBe('pausa_preventiva')
  })
  it('la cola del equipo no dice quién avisó, pero cuenta cuántas personas distintas (S4, 1.4)', async () => {
    const r = await filas(db, EQUIPO, 'select * from public.cola_equipo')
    expect(r.length).toBeGreaterThan(0)
    expect(Object.keys(r[0])).not.toContain('de')
    expect(r[0]).toHaveProperty('personas_distintas')
    expect(await filas(db, ANA, 'select * from public.cola_equipo')).toEqual([])
  })
  it('una medida sin norma no entra (1.6)', async () => {
    const a = await avisoAbierto()
    await expect(como(db, EQUIPO, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, motivo) values ($1, 'suspension', 'x')", [a]))).rejects.toThrow(/check/)
  })
  it('la decisión cierra el aviso y la suspensión no se rebaja con otra decisión', async () => {
    await db.query("insert into public.avisos (de, sobre, categoria, prioridad) values ($1, $2, 'sexual', 'urgente'), ($1, $2, 'otra', 'normal')", [ANA, BEA])
    const r = await como(db, EQUIPO, async (tx) => {
      const [a, b] = (await tx.query<{ id: string }>("select id from public.cola_equipo where sobre = $1 and estado = 'abierto' limit 2", [BEA])).rows
      await tx.query("insert into public.decisiones (aviso_id, medida, norma, motivo) values ($1, 'suspension', 'N3', 'Conducta sexual')", [a.id])
      await tx.query("insert into public.decisiones (aviso_id, medida, motivo) values ($1, 'ninguna', 'Sin pruebas')", [b.id])
      return {
        estado: (await tx.query<{ estado: string }>('select estado from public.perfiles where id = $1', [BEA])).rows[0].estado,
        aviso: (await tx.query<{ estado: string }>('select estado from public.cola_equipo where id = $1', [a.id])).rows[0].estado,
      }
    })
    expect(r).toEqual({ estado: 'suspendida', aviso: 'cerrado' })
  })
  it('una revisión cambiada devuelve la cuenta a activa, y solo hay una por decisión', async () => {
    await db.query("update public.perfiles set estado = 'pausa_pareja' where id = $1", [BEA])
    const [rev] = await filas(db, EQUIPO, 'select id, decision_id from public.revisiones')
    await como(db, EQUIPO, (tx) => tx.query("update public.revisiones set estado = 'cambiada' where id = $1", [rev.id]), true)
    expect((await db.query<{ estado: string }>('select estado from public.perfiles where id = $1', [BEA])).rows[0].estado).toBe('activa')
    await expect(como(db, BEA, (tx) => tx.query("insert into public.revisiones (decision_id, texto) values ($1, 'Otra vez')", [rev.decision_id]))).rejects.toThrow(/duplicate key/)
  })
})

describe('1.1 y 1.3: planes con bloqueos y pausas', () => {
  it('quien bloquea deja de ver los planes de la otra persona, y al revés', async () => {
    const p = await plan(BEA)
    await db.query('insert into public.bloqueos (de, a) values ($1, $2)', [ANA, BEA])
    expect(await filas(db, ANA, 'select id from public.planes where id = $1', [p])).toEqual([])
    const q = await plan(ANA)
    expect(await filas(db, BEA, 'select id from public.planes where id = $1', [q])).toEqual([])
    await db.query('delete from public.bloqueos')
  })
  it('bloquear cancela la quedada en pareja pendiente', async () => {
    const p = await plan(ANA, 'pareja')
    await db.query("insert into public.inscripciones (plan_id, perfil_id) values ($1, $2), ($1, $3)", [p, ANA, BEA])
    await como(db, BEA, (tx) => tx.query('insert into public.bloqueos (de, a) values ($1, $2)', [BEA, ANA]), true)
    expect((await db.query<{ estado: string }>('select estado from public.planes where id = $1', [p])).rows[0].estado).toBe('cancelado')
    await db.query('delete from public.bloqueos')
  })
  it('con la pausa preventiva no se ven planes ni se apunta nadie', async () => {
    const p = await plan(ANA)
    await db.query("update public.perfiles set estado = 'pausa_preventiva' where id = $1", [BEA])
    expect(await filas(db, BEA, 'select id from public.planes where id = $1', [p])).toEqual([])
    await expect(como(db, BEA, (tx) => tx.query('insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)', [p, BEA]))).rejects.toThrow(/row-level security/)
    await db.query("update public.perfiles set estado = 'activa' where id = $1", [BEA])
  })
  it('un plan que pide identidad solo admite a quien la tiene (R1 de conexión)', async () => {
    const p = await plan(BEA, 'pareja', 'identidad')
    await expect(como(db, ANA, (tx) => tx.query('insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)', [p, ANA]))).rejects.toThrow(/row-level security/)
    await db.query("insert into public.identidades (perfil_id, via) values ($1, 'recepcion')", [ANA])
    await como(db, ANA, (tx) => tx.query('insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)', [p, ANA]))
  })
})

describe('Arreglos de la auditoría', () => {
  it('sin sesión no se ejecuta ninguna función de public (F1)', async () => {
    const r = await db.query<{ nombre: string }>(
      "select p.proname as nombre from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')",
    )
    expect(r.rows).toEqual([])
  })
  it('el equipo no lee avisos.de: ni la tabla ni la cola (S4)', async () => {
    await avisoAbierto()
    expect(await filas(db, EQUIPO, 'select de from public.avisos')).toEqual([])
  })
  it('sobre_de_aviso no dice sobre quién es un aviso ajeno', async () => {
    const a = await avisoAbierto()
    expect((await filas(db, persona(3), 'select public.sobre_de_aviso($1) as s', [a]).catch(() => [{ s: null }]))[0].s).toBeNull()
    expect((await filas(db, ANA, 'select public.sobre_de_aviso($1) as s', [a]))[0].s).toBe(BEA)
  })
  it('una decisión sobre un aviso cerrado no entra', async () => {
    const a = await avisoAbierto()
    await como(db, EQUIPO, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, motivo) values ($1, 'ninguna', 'ok')", [a]), true)
    await expect(como(db, EQUIPO, (tx) => tx.query("insert into public.decisiones (aviso_id, medida, motivo) values ($1, 'ninguna', 'otra')", [a]))).rejects.toThrow(/cerrado/)
  })
  it('una revisión cambiada no rebaja una suspensión que viene de otra decisión', async () => {
    const leve = await avisoAbierto()
    const grave = await avisoAbierto('violencia')
    await como(db, EQUIPO, async (tx) => {
      await tx.query("insert into public.decisiones (aviso_id, medida, norma, motivo) values ($1, 'aviso', 'N2', 'Insistió')", [leve])
      await tx.query("insert into public.decisiones (aviso_id, medida, norma, motivo) values ($1, 'suspension', 'N6', 'Amenazas')", [grave])
    }, true)
    const [d] = await filas(db, BEA, 'select id from public.decisiones where aviso_id = $1', [leve])
    await como(db, BEA, (tx) => tx.query("insert into public.revisiones (decision_id, texto) values ($1, 'No fue así')", [d.id]), true)
    const [r] = await filas(db, EQUIPO, 'select id from public.revisiones where decision_id = $1', [d.id])
    await como(db, EQUIPO, (tx) => tx.query("update public.revisiones set estado = 'cambiada' where id = $1", [r.id]), true)
    expect((await db.query<{ estado: string }>('select estado from public.perfiles where id = $1', [BEA])).rows[0].estado).toBe('suspendida')
    await db.query("update public.perfiles set estado = 'activa' where id = $1", [BEA])
  })
  it('salir de un plan va por salir_del_plan y no se vuelve a entrar por update (7, R28 de conexión)', async () => {
    const p = await plan(ANA)
    await como(db, BEA, (tx) => tx.query('insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)', [p, BEA]), true)
    await expect(como(db, BEA, (tx) => tx.query("update public.inscripciones set estado = 'salio' where plan_id = $1", [p]))).rejects.toThrow(/permission denied/)
    await como(db, BEA, (tx) => tx.query('select public.salir_del_plan($1)', [p]), true)
    await expect(como(db, BEA, (tx) => tx.query("update public.inscripciones set estado = 'dentro' where plan_id = $1", [p]))).rejects.toThrow(/permission denied/)
  })
  it('con la última plaza el plan pasa a lleno y nadie más entra', async () => {
    const p = await plan(ANA, 'pareja')
    await db.query('insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)', [p, ANA])
    await como(db, BEA, (tx) => tx.query('insert into public.inscripciones (plan_id, perfil_id) values ($1, $2)', [p, BEA]), true)
    expect((await db.query<{ estado: string }>('select estado from public.planes where id = $1', [p])).rows[0].estado).toBe('lleno')
  })
  it('quien crea un plan no reabre una quedada cancelada', async () => {
    const p = await plan(ANA)
    await db.query("update public.planes set estado = 'cancelado' where id = $1", [p])
    const r = await como(db, ANA, (tx) => tx.query("update public.planes set estado = 'abierto' where id = $1", [p]))
    expect(r.affectedRows).toBe(0)
  })
  it('los avisos sin medida no se cuentan a la persona denunciada (S4)', async () => {
    const a = await avisoAbierto()
    const ids = (await filas(db, BEA, 'select public.ids_avisos_sobre_mi() as ids'))[0].ids as string[]
    expect(ids).not.toContain(a)
  })
})
