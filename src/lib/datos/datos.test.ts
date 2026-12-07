import { beforeEach, describe, expect, it } from 'vitest'
import { AHORA_DEMO, buscarPersonas, cola, datos, limite, normaEnTexto, NORMAS, plazoConfirmacion, plazoTexto, prioridadDe, useDatos } from './index'

beforeEach(() => datos.reiniciar())

describe('app core 1.3: prioridad y medida automática', () => {
  it('violencia y conducta sexual son urgentes; dinero e identidad, altas; lo demás, normal', () => {
    expect(prioridadDe('violencia')).toBe('urgente')
    expect(prioridadDe('sexual')).toBe('urgente')
    expect(prioridadDe('identidad')).toBe('alta')
    expect(prioridadDe('dinero_datos')).toBe('alta')
    for (const c of ['incomodidad', 'insistencia', 'otra'] as const) expect(prioridadDe(c)).toBe('normal')
  })
  it('un aviso urgente pausa la cuenta al momento (S3)', () => {
    datos.avisar({ categoria: 'sexual', sobre: 'ana', bloquear: false })
    expect(datos.persona('ana')?.estado).toBe('pausa_preventiva')
  })
  it('uno alto pausa solo los planes en pareja; uno normal, nada', () => {
    datos.avisar({ categoria: 'identidad', sobre: 'ana', bloquear: false })
    expect(datos.persona('ana')?.estado).toBe('pausa_pareja')
    datos.avisar({ categoria: 'otra', sobre: 'lucia', bloquear: false })
    expect(datos.persona('lucia')?.estado).toBe('activa')
  })
})

describe('app core 1.1 y 1.2: bloquear', () => {
  it('«¿Bloquear también?» bloquea a la vez', () => {
    datos.avisar({ categoria: 'incomodidad', sobre: 'ana', bloquear: true })
    expect(datos.estaBloqueada('ana')).toBe(true)
  })
  it('desbloquear lo deshace', () => {
    datos.bloquear('ana')
    datos.desbloquear('ana')
    expect(useDatos.getState().bloqueos).toHaveLength(0)
  })
  it('el aviso no guarda quién avisó (S4)', () => {
    const a = datos.avisar({ categoria: 'otra', sobre: 'ana', bloquear: false })
    expect(Object.keys(a)).not.toContain('de')
  })
})

describe('app core 12.1: la cola del equipo', () => {
  it('ordena por prioridad y antigüedad, y deja fuera lo cerrado', () => {
    const c = cola(useDatos.getState().avisos)
    expect(c.map((a) => a.prioridad)).toEqual(['urgente', 'alta', 'normal', 'normal'])
    expect(c[2].llego < c[3].llego).toBe(true)
    datos.decidir(c[0].id, 'suspension', 'N6', 'Amenaza')
    expect(datos.cola()).toHaveLength(3)
  })
  it('cada decisión queda registrada y cambia el estado (S5)', () => {
    datos.decidir('av-2', 'pausa_pareja_30', 'N4', 'Pidió dinero')
    const d = useDatos.getState().decisiones[0]
    expect(d).toMatchObject({ avisoId: 'av-2', medida: 'pausa_pareja_30', norma: 'N4' })
    expect(datos.persona('p-307')?.estado).toBe('pausa_pareja')
  })
  it('un urgente de noche cuenta desde las 8:00', () => {
    const l = limite({ prioridad: 'urgente', llego: new Date(2026, 10, 25, 23, 0).toISOString() })
    expect(l.getDate()).toBe(26)
    expect(l.getHours()).toBe(12)
  })
  it('el plazo se lee en horas y minutos', () => {
    expect(plazoTexto({ prioridad: 'urgente', llego: new Date(2026, 10, 26, 9, 20).toISOString() }, AHORA_DEMO)).toBe('QUEDAN 2 H 20 MIN')
    expect(plazoTexto({ prioridad: 'urgente', llego: new Date(2026, 10, 26, 6, 0).toISOString() }, AHORA_DEMO)).toBe('QUEDAN 1 H')
  })
})

describe('S5 y revisiones', () => {
  it('lo que decide el equipo sobre ti llega a tu cuenta, con su id', () => {
    const a = datos.avisar({ categoria: 'violencia', sobre: 'tu', bloquear: false })
    expect(datos.persona('tu')?.estado).toBe('pausa_preventiva')
    datos.decidir(a.id, 'suspension', 'N6', 'Amenazas')
    expect(datos.persona('tu')?.estado).toBe('suspendida')
    expect(datos.misDecisiones()[0].id).toBeTruthy()
    datos.pedirRevision('No fui yo')
    expect(useDatos.getState().revisiones[0].decisionId).toBe(datos.misDecisiones()[0].id)
  })
  it('una decisión leve no rebaja una suspensión anterior', () => {
    const a = datos.avisar({ categoria: 'otra', sobre: 'ana', bloquear: false })
    const b = datos.avisar({ categoria: 'otra', sobre: 'ana', bloquear: false })
    datos.decidir(a.id, 'suspension', 'N6', 'x')
    datos.decidir(b.id, 'ninguna', null, 'y')
    expect(datos.persona('ana')?.estado).toBe('suspendida')
  })
  it('los ids no se repiten', () => {
    const ids = new Set(Array.from({ length: 50 }, () => datos.avisar({ categoria: 'otra', sobre: 'ana', bloquear: false }).id))
    expect(ids.size).toBe(50)
  })
  it('quien avisó recibe la respuesta general cuando se cierra su aviso, y no se guarda en el aviso', () => {
    const a = datos.avisar({ categoria: 'otra', sobre: 'ana', bloquear: false })
    expect(datos.misAvisosCerrados()).toHaveLength(0)
    datos.decidir(a.id, 'aviso', 'N1', 'z')
    expect(datos.misAvisosCerrados().map((x) => x.id)).toEqual([a.id])
  })
})

describe('v0.6: normas, bloquear y panel', () => {
  it('hay ocho normas, N1 a N8, y se citan como en Paper', () => {
    expect(NORMAS.map((n) => n.id)).toEqual(['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8'])
    expect(normaEnTexto('N4')).toBe('N4 · Sin dinero ni datos: no pedir dinero, vender nada ni pedir datos personales.')
  })
  it('toda medida cita una norma; «sin medidas», ninguna', () => {
    datos.decidir('av-2', 'pausa_pareja_30', null, 'x')
    datos.decidir('av-3', 'ninguna', 'N3', 'y')
    expect(useDatos.getState().decisiones).toHaveLength(0)
  })
  it('bloquear cancela la quedada pendiente y desbloquear no la devuelve', () => {
    datos.bloquear('ana')
    expect(useDatos.getState().quedadas.find((q) => q.con === 'ana')?.estado).toBe('cancelada')
    datos.desbloquear('ana')
    expect(useDatos.getState().quedadas.find((q) => q.con === 'ana')?.estado).toBe('cancelada')
  })
  it('se busca por nombre de pila sin tildes o por id', () => {
    const ps = useDatos.getState().personas
    expect(buscarPersonas(ps, 'lucia').map((p) => p.id)).toEqual(['lucia'])
    expect(buscarPersonas(ps, 'p-41').map((p) => p.nombrePila)).toEqual(['Marcos'])
    expect(buscarPersonas(ps, '  ')).toHaveLength(ps.length)
  })
  it('una revisión se mantiene o se cambia; cambiarla reactiva la cuenta', () => {
    const a = datos.avisar({ categoria: 'violencia', sobre: 'tu', bloquear: false })
    datos.decidir(a.id, 'suspension', 'N6', 'Amenazas')
    datos.pedirRevision('')
    datos.resolverRevision(0, 'cambiada')
    expect(useDatos.getState().revisiones[0].estado).toBe('cambiada')
    expect(datos.persona('tu')?.estado).toBe('activa')
    datos.resolverRevision(0, 'mantenida')
    expect(useDatos.getState().revisiones[0].estado).toBe('cambiada')
  })
  it('pausar y reactivar desde el panel', () => {
    datos.ponerEstado('p-233', 'pausa_preventiva')
    expect(datos.persona('p-233')?.estado).toBe('pausa_preventiva')
    datos.ponerEstado('p-233', 'activa')
    expect(datos.persona('p-233')?.estado).toBe('activa')
  })
  it('en una pausa preventiva nueva, la revisión es de la pausa aunque haya decisiones anteriores', () => {
    const a = datos.avisar({ categoria: 'otra', sobre: 'tu', bloquear: false })
    datos.decidir(a.id, 'aviso', 'N1', 'x')
    datos.avisar({ categoria: 'violencia', sobre: 'tu', bloquear: false })
    datos.pedirRevision('')
    expect(useDatos.getState().revisiones[0].decisionId).toBe('')
  })
  it('una revisión por decisión: mantenida, no se puede pedir otra', () => {
    const a = datos.avisar({ categoria: 'dinero_datos', sobre: 'tu', bloquear: false })
    datos.decidir(a.id, 'pausa_pareja_30', 'N4', 'Bizum')
    datos.pedirRevision('')
    datos.pedirRevision('otra')
    expect(useDatos.getState().revisiones).toHaveLength(1)
    datos.resolverRevision(0, 'mantenida')
    expect(datos.puedePedirRevision(datos.decisionEnRevision())).toBe(false)
    datos.pedirRevision('otra más')
    expect(useDatos.getState().revisiones).toHaveLength(1)
  })
  it('la confirmación dice el plazo según la prioridad', () => {
    expect(plazoConfirmacion('violencia')).toBe('Lo revisamos en menos de 24 horas.')
    expect(plazoConfirmacion('identidad')).toBe('Lo revisamos en menos de 24 horas.')
    expect(plazoConfirmacion('incomodidad')).toBe('Lo revisamos en 3 días como mucho.')
  })
})

