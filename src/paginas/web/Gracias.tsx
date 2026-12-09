import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Led, SelectorCuando, Tecla, type Cuando } from '@/ds'
import { diasSemana } from '@/ds/cuando'
import { DOMINIO, MARCA } from '@/lib/marca'
import { HORA_MAX, recordatorio } from '@/lib/alta'
import { CabeceraWeb, PieWeb } from './comun'
import { CLAVE_ALTA, CLAVE_ELECCION, CLAVE_PENDIENTE, guardar, leer, type Alta, type Eleccion } from './almacen'

async function enviarPreferencias(email: string, e: Eleccion): Promise<{ ok: boolean; guardado: boolean; demo?: boolean }> {
  try {
    const r = await fetch('/api/preferencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, dias: e.dias, rango: e.rango ?? undefined }),
    })
    const d = (await r.json().catch(() => null)) as { ok: boolean; guardado: boolean; demo?: boolean } | null
    if (!r.ok || !d) return { ok: import.meta.env.DEV && r.status === 404, guardado: false, demo: true }
    return d
  } catch {
    return { ok: false, guardado: false }
  }
}

/**
 * /gracias (specs/web-lista/spec.md v0.2). Si no hay días elegidos (vino del correo de la portada),
 * primero «¿Qué días te vienen bien?»; después, lo que eligió; al final, la invitación por WhatsApp.
 */
export default function Gracias() {
  const [q] = useSearchParams()
  const demo = q.get('demo') === '1'
  const nuevo = q.get('nuevo') === '1'
  const confirmado = q.get('confirmado') === '1'
  const alta = useMemo(() => leer<Alta>(CLAVE_ALTA), [])
  const codigo = /^[0-9a-f]{8}$/.test(q.get('codigo') ?? '') ? q.get('codigo')! : alta?.codigo ?? ''
  const dias = useMemo(() => diasSemana(), [])
  const [eleccion, setEleccion] = useState<Eleccion | null>(() => leer<Eleccion>(CLAVE_ELECCION))
  const [cuando, setCuando] = useState<Cuando>({ dias: [], rango: null })
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    document.title = `${MARCA} · Ya tienes tu sitio`
  }, [])

  // Al volver de la confirmación: si quedaron días sin guardar (el contacto aún no existía), se reintenta.
  useEffect(() => {
    const pendiente = leer<Eleccion>(CLAVE_PENDIENTE)
    if (!confirmado || !pendiente || !alta?.email) return
    void enviarPreferencias(alta.email, pendiente).then((r) => r.guardado && guardar(CLAVE_PENDIENTE, null))
  }, [confirmado, alta])

  async function guardarDias() {
    if (!alta?.email) return
    if (!cuando.dias.length && !cuando.rango) return setError('Elige algún día o alguna hora.')
    setError('')
    setGuardando(true)
    const e: Eleccion = { dias: cuando.dias, rango: cuando.rango ? [cuando.rango[0], cuando.rango[1]] : null }
    const r = await enviarPreferencias(alta.email, e)
    setGuardando(false)
    if (!r.ok) return setError('No hemos podido guardarlo. Prueba otra vez en un rato.')
    if (!r.guardado && !r.demo) guardar(CLAVE_PENDIENTE, e)
    guardar(CLAVE_ELECCION, e)
    setEleccion(e)
  }

  const enlace = `https://${DOMINIO}/${codigo ? `?ref=${codigo}` : ''}`
  const texto = `Me he guardado un sitio en ${MARCA} para entrenar con gente del barrio. ¿Te apuntas y vamos al mismo plan?`
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${texto} ${enlace}`)}`
  const preguntarDias = !eleccion && !!alta?.email

  return (
    <div className="web">
      <CabeceraWeb conTecla={false} />
      <main className="web-ancho web-gracias">
        {demo && <span className="eti eti-10 eti-3 web-demo">DEMO · NO SE HA GUARDADO</span>}
        <span className="eti eti-11" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Led color="gente" tam={7} />TU SITIO ESTÁ GUARDADO</span>
        <h1 className="web-h2">Ya tienes tu sitio.</h1>
        <p className="web-p">Te escribimos en diciembre con el primer plan.</p>
        {nuevo && !demo && (
          <p className="eti eti-10" style={{ margin: 0, color: 'var(--color-tinta-2)' }}>CONFIRMA TU CORREO: TE HEMOS MANDADO UN ENLACE. SIN CONFIRMARLO, NO TE ESCRIBIMOS NADA.</p>
        )}

        {preguntarDias && (
          <div className="web-modulo">
            <span className="eti eti-10">¿QUÉ DÍAS TE VIENEN BIEN? · 10 SEGUNDOS · OPCIONAL</span>
            <SelectorCuando dias={dias} valor={cuando} onCambio={setCuando} horaMax={HORA_MAX} ancho />
            {error && <p role="alert" className="campo-error" style={{ margin: 0 }}>{error}</p>}
            <Tecla onClick={guardarDias} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</Tecla>
          </div>
        )}
        {eleccion && (
          <div className="web-modulo">
            <span className="eti eti-10 eti-3">LO QUE ELEGISTE</span>
            <span className="eti" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
              <span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-tiempo)', flexShrink: 0 }} />
              {recordatorio(eleccion.dias, eleccion.rango, eleccion.formato)}
            </span>
          </div>
        )}

        <hr className="web-raya" />
        <h2 className="web-h3" style={{ fontSize: 'clamp(28px, 3vw, 32px)', fontWeight: 300 }}>¿Con quién te gustaría entrenar?</h2>
        <p className="web-p">Apúntate con alguien y os ponemos en el mismo plan.</p>
        <a className="tecla tecla-principal" href={whatsapp} target="_blank" rel="noopener noreferrer">
          <span className="tecla-texto"><Led color="gente" />INVITAR POR WHATSAPP</span>
        </a>
        <span className="eti eti-10 eti-3" style={{ textAlign: 'center' }}>EL ENLACE OS PONE EN EL MISMO PLAN.</span>
      </main>
      <PieWeb />
    </div>
  )
}
