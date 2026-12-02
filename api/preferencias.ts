/**
 * POST /api/preferencias — guarda los días y la franja que se eligen en /gracias (specs/web-lista/spec.md v0.2).
 *
 * Con la doble confirmación de Brevo, el contacto solo existe cuando confirma. Si aún no ha confirmado,
 * Brevo responde 404: devolvemos `guardado: false` y la web lo vuelve a intentar al volver de la
 * confirmación (/gracias?confirmado=1). Nunca se escribe a nadie desde aquí.
 *   PUT https://api.brevo.com/v3/contacts/{email}  { attributes: { DIAS, FRANJA } }
 *
 * Sin BREVO_API_KEY: modo demo (no guarda nada y lo dice).
 */
import { diasValidos, EMAIL, rangoValido } from '../src/lib/alta'

const json = (datos: unknown, estado = 200) =>
  new Response(JSON.stringify(datos), { status: estado, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })

export async function POST(peticion: Request): Promise<Response> {
  let c: { email?: string; dias?: string[]; rango?: [number, number] }
  try {
    c = (await peticion.json()) as typeof c
  } catch {
    return json({ ok: false, error: 'No hemos entendido los datos.' }, 400)
  }
  const email = (c.email ?? '').trim().toLowerCase()
  if (!EMAIL.test(email) || email.length > 254) return json({ ok: false, error: 'Revisa el correo.' }, 400)
  const dias = diasValidos(c.dias)
  const r = rangoValido(c.rango)
  if (!dias.length && !r) return json({ ok: false, error: 'Elige algún día o alguna hora.' }, 400)

  const clave = process.env.BREVO_API_KEY
  if (!clave) return json({ ok: true, demo: true, guardado: false })

  const respuesta = await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`, {
    method: 'PUT',
    headers: { 'api-key': clave, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ attributes: { DIAS: dias.join(', '), FRANJA: r ? `${r[0]}–${r[1]} H` : '' } }),
  })
  if (respuesta.ok) return json({ ok: true, guardado: true })
  if (respuesta.status === 404) return json({ ok: true, guardado: false })
  return json({ ok: false, error: 'No hemos podido guardarlo. Prueba otra vez en un rato.' }, 502)
}
