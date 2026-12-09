/**
 * POST /api/apuntarse — alta en la lista de espera (specs/web-lista/spec.md).
 *
 * Con BREVO_API_KEY: alta con doble confirmación de Brevo (R1 de web-lista). Nadie cuenta como
 * apuntado ni recibe nada más que el correo de confirmación hasta que confirma.
 *   POST https://api.brevo.com/v3/contacts/doubleOptinConfirmation
 *   { email, attributes, includeListIds, templateId, redirectionUrl }
 * Variables en Vercel (nunca en el repo): BREVO_API_KEY, BREVO_LISTA_ID, BREVO_PLANTILLA_ID.
 *
 * Sin BREVO_API_KEY: modo demo. Valida igual, no guarda nada y lo dice.
 */
import { createHash } from 'node:crypto'
import { diasValidos, EMAIL, formatoValido, rangoValido } from '../src/lib/alta'
import { DOMINIO } from '../src/lib/marca'

type Cuerpo = {
  email?: string
  cp?: string
  formato?: string
  /** LUN … DOM (opcional). */
  dias?: string[]
  /** Franja [desde, hasta] de 7 a 19, «de desde hasta hasta» (opcional). */
  rango?: [number, number]
  ref?: string
  consentimiento?: boolean
  web?: string // campo trampa: las personas no lo ven ni lo rellenan
}


const json = (datos: unknown, estado = 200) =>
  new Response(JSON.stringify(datos), { status: estado, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })

/** Código de invitación: los 8 primeros caracteres del SHA-256 del correo. No hace falta guardarlo. */
export function codigoDe(email: string): string {
  return createHash('sha256').update(email.trim().toLowerCase()).digest('hex').slice(0, 8)
}

export async function POST(peticion: Request): Promise<Response> {
  let c: Cuerpo
  try {
    c = (await peticion.json()) as Cuerpo
  } catch {
    return json({ ok: false, error: 'No hemos entendido el formulario.' }, 400)
  }

  const email = (c.email ?? '').trim().toLowerCase()
  if (!EMAIL.test(email) || email.length > 254) return json({ ok: false, error: 'Revisa el correo.' }, 400)
  if (c.consentimiento !== true) return json({ ok: false, error: 'Falta tu consentimiento para escribirte.' }, 400)
  const cp = (c.cp ?? '').trim()
  if (cp && !/^\d{5}$/.test(cp)) return json({ ok: false, error: 'El código postal son 5 cifras.' }, 400)

  const codigo = codigoDe(email)
  // Campo trampa relleno: respondemos como si todo fuera bien y no hacemos nada.
  if (c.web) return json({ ok: true, codigo })

  const formato = formatoValido(c.formato)
  const dias = diasValidos(c.dias).join(', ')
  const r = rangoValido(c.rango)
  const franja = r ? `${r[0]}–${r[1]} H` : ''
  const ref = /^[0-9a-f]{8}$/.test(c.ref ?? '') && c.ref !== codigo ? c.ref! : ''

  const clave = process.env.BREVO_API_KEY
  if (!clave) return json({ ok: true, demo: true, codigo })
  const lista = Number(process.env.BREVO_LISTA_ID)
  const plantilla = Number(process.env.BREVO_PLANTILLA_ID)
  if (!(Number.isInteger(lista) && lista > 0 && Number.isInteger(plantilla) && plantilla > 0)) {
    console.error('apuntarse: faltan BREVO_LISTA_ID o BREVO_PLANTILLA_ID')
    return json({ ok: false, error: 'No hemos podido guardarlo. Prueba otra vez en un rato.' }, 500)
  }

  const respuesta = await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
    method: 'POST',
    headers: { 'api-key': clave, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      email,
      attributes: { CP: cp, FORMATO: formato, DIAS: dias, FRANJA: franja, REF: ref },
      includeListIds: [lista],
      templateId: plantilla,
      // El enlace del correo lleva siempre al dominio (D1 de app core), también desde una preview.
      redirectionUrl: `https://${DOMINIO}/gracias?codigo=${codigo}&confirmado=1`,
    }),
  })

  // 201/204: correo de confirmación enviado. Un contacto que ya existe también es «ok»:
  // no decimos a nadie si un correo está o no en la lista.
  if (respuesta.ok || respuesta.status === 400) {
    if (!respuesta.ok) {
      const error = (await respuesta.json().catch(() => ({}))) as { code?: string }
      if (error.code !== 'duplicate_parameter') return json({ ok: false, error: 'No hemos podido apuntarte. Prueba otra vez en un rato.' }, 502)
    }
    return json({ ok: true, codigo })
  }
  return json({ ok: false, error: 'No hemos podido apuntarte. Prueba otra vez en un rato.' }, 502)
}
