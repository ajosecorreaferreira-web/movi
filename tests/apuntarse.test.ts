import { afterEach, describe, expect, it } from 'vitest'
import { codigoDe, POST } from '../api/apuntarse'

const pedir = (cuerpo: unknown) => POST(new Request('https://movi.test/api/apuntarse', { method: 'POST', body: JSON.stringify(cuerpo) }))

describe('POST /api/apuntarse', () => {
  afterEach(() => {
    delete process.env.BREVO_API_KEY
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
