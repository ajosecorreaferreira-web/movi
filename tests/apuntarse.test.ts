import { afterEach, describe, expect, it, vi } from 'vitest'
import { DOMINIO } from '../src/lib/marca'
import { codigoDe, POST } from '../api/apuntarse'

const pedir = (cuerpo: unknown) => POST(new Request('https://movi.test/api/apuntarse', { method: 'POST', body: JSON.stringify(cuerpo) }))

describe('POST /api/apuntarse', () => {
  afterEach(() => {
    delete process.env.BREVO_API_KEY
    delete process.env.BREVO_LISTA_ID
    delete process.env.BREVO_PLANTILLA_ID
    vi.unstubAllGlobals()
  })

  it('con Brevo manda los cinco atributos y vuelve al dominio (C8, R11)', async () => {
    process.env.BREVO_API_KEY = 'clave-de-prueba'
    process.env.BREVO_LISTA_ID = '3'
    process.env.BREVO_PLANTILLA_ID = '1'
    const fetch = vi.fn(async () => new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetch)
    const r = await pedir({ email: 'ana@correo.es', cp: '28231', formato: 'EN GRUPO', dias: ['MAR', 'MIÉ'], rango: [7, 10], ref: 'abcdef12', consentimiento: true })
    expect(r.status).toBe(200)
    const cuerpo = JSON.parse((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body as string)
    expect(cuerpo.attributes).toEqual({ CP: '28231', FORMATO: 'EN GRUPO', DIAS: 'MAR, MIÉ', FRANJA: '7–10 H', REF: 'abcdef12' })
    expect(cuerpo.includeListIds).toEqual([3])
    expect(cuerpo.templateId).toBe(1)
    expect(cuerpo.redirectionUrl).toBe(`https://${DOMINIO}/gracias?codigo=${codigoDe('ana@correo.es')}&confirmado=1`)
  })

  it('con la clave pero sin lista ni plantilla no llama a Brevo con NaN', async () => {
    process.env.BREVO_API_KEY = 'clave-de-prueba'
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    expect((await pedir({ email: 'ana@correo.es', consentimiento: true })).status).toBe(500)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('sin BREVO_API_KEY responde en modo demo y no guarda nada', async () => {
    const r = await pedir({ email: 'Hola@Correo.es', consentimiento: true })
    expect(r.status).toBe(200)
    expect(await r.json()).toEqual({ ok: true, demo: true, codigo: codigoDe('hola@correo.es') })
  })

  it('sin consentimiento no apunta (R2 de web-lista)', async () => {
    const r = await pedir({ email: 'hola@correo.es', consentimiento: false })
    expect(r.status).toBe(400)
  })

  it('valida el correo y el código postal', async () => {
    expect((await pedir({ email: 'no-es-correo', consentimiento: true })).status).toBe(400)
    expect((await pedir({ email: 'a@b.es', cp: '282', consentimiento: true })).status).toBe(400)
    expect((await pedir({ email: 'a@b.es', cp: '28230', consentimiento: true })).status).toBe(200)
  })

  it('el campo trampa relleno parece ir bien pero no hace nada', async () => {
    process.env.BREVO_API_KEY = 'no-se-usa'
    const r = await pedir({ email: 'bot@spam.es', consentimiento: true, web: 'http://spam' })
    expect(await r.json()).toEqual({ ok: true, codigo: codigoDe('bot@spam.es') })
  })

  it('el código de invitación es estable y de 8 caracteres', () => {
    expect(codigoDe(' Ana@Correo.es ')).toBe(codigoDe('ana@correo.es'))
    expect(codigoDe('ana@correo.es')).toMatch(/^[0-9a-f]{8}$/)
  })
})

describe('días y franja (web-lista v0.2)', () => {
  it('apuntarse acepta días LUN–DOM, franja 7–19 y EN PAREJA · EN GRUPO · ME DA IGUAL', async () => {
    const r = await pedir({ email: 'a@b.es', consentimiento: true, dias: ['VIE', 'SÁB', 'XXX'], rango: [7, 10], formato: 'EN GRUPO' })
    expect(r.status).toBe(200)
  })

  it('preferencias: sin clave, modo demo; sin días ni horas, error', async () => {
    const { POST: guardar } = await import('../api/preferencias')
    const p = (cuerpo: unknown) => guardar(new Request('https://movi.test/api/preferencias', { method: 'POST', body: JSON.stringify(cuerpo) }))
    expect(await (await p({ email: 'a@b.es', dias: ['LUN'] })).json()).toEqual({ ok: true, demo: true, guardado: false })
    expect((await p({ email: 'a@b.es' })).status).toBe(400)
    expect((await p({ email: 'no', dias: ['LUN'] })).status).toBe(400)
  })
})

describe('datos del alta', () => {
  it('normaliza días, franja y recordatorio', async () => {
    const { diasValidos, rangoValido, recordatorio } = await import('../src/lib/alta')
    expect(diasValidos(['SÁB', 'VIE', 'nope'])).toEqual(['VIE', 'SÁB'])
    expect(rangoValido([7, 10])).toEqual([7, 10])
    expect(rangoValido([6, 10])).toBeNull()
    expect(rangoValido([12, 20])).toBeNull()
    expect(rangoValido([14, 19])).toEqual([14, 19])
    expect(rangoValido([10, 10])).toBeNull()
    expect(recordatorio(['VIE', 'SÁB'], [7, 10], 'EN GRUPO')).toBe('VIE, SÁB · 7–10 H · EN GRUPO')
  })
})
