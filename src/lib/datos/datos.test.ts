import { beforeEach, describe, expect, it } from 'vitest'
import { AHORA_DEMO, cola, datos, limite, plazoTexto, prioridadDe, useDatos } from './index'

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
    datos.decidir(c[0].id, 'suspension', 'Norma 1', 'Amenaza')
    expect(datos.cola()).toHaveLength(3)
  })
  it('cada decisión queda registrada y cambia el estado (S5)', () => {
    datos.decidir('av-2', 'pausa_pareja_30', 'Norma 4', 'Pidió dinero')
    const d = useDatos.getState().decisiones[0]
    expect(d).toMatchObject({ avisoId: 'av-2', medida: 'pausa_pareja_30', norma: 'Norma 4' })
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
    datos.decidir(a.id, 'suspension', 'Norma 1', 'Amenazas')
    expect(datos.persona('tu')?.estado).toBe('suspendida')
    expect(datos.misDecisiones()[0].id).toBeTruthy()
    datos.pedirRevision('No fui yo')
    expect(useDatos.getState().revisiones[0].decisionId).toBe(datos.misDecisiones()[0].id)
  })
  it('una decisión leve no rebaja una suspensión anterior', () => {
    const a = datos.avisar({ categoria: 'otra', sobre: 'ana', bloquear: false })
    const b = datos.avisar({ categoria: 'otra', sobre: 'ana', bloquear: false })
    datos.decidir(a.id, 'suspension', 'Norma 1', 'x')
    datos.decidir(b.id, 'ninguna', '', 'y')
    expect(datos.persona('ana')?.estado).toBe('suspendida')
  })
  it('los ids no se repiten', () => {
    const ids = new Set(Array.from({ length: 50 }, () => datos.avisar({ categoria: 'otra', sobre: 'ana', bloquear: false }).id))
    expect(ids.size).toBe(50)
  })
  it('quien avisó recibe la respuesta general cuando se cierra su aviso, y no se guarda en el aviso', () => {
    const a = datos.avisar({ categoria: 'otra', sobre: 'ana', bloquear: false })
    expect(datos.misAvisosCerrados()).toHaveLength(0)
    datos.decidir(a.id, 'aviso', 'Norma 2', 'z')
    expect(datos.misAvisosCerrados().map((x) => x.id)).toEqual([a.id])
  })
})
