import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Anillo, Tecla } from '@/ds'
import { MARCA } from '@/lib/marca'
import { CabeceraSimple, PieWeb } from './comun'

/** /gracias — a donde lleva el enlace de confirmación de Brevo (y el modo demo). */
export default function Gracias() {
  const [q] = useSearchParams()
  const demo = q.get('demo') === '1'
  const codigo = /^[0-9a-z]{8}$/.test(q.get('codigo') ?? '') ? q.get('codigo')! : ''
  const [copiado, setCopiado] = useState(false)
  useEffect(() => {
    document.title = `${MARCA} · Estás en la lista`
  }, [])

  const enlace = `${location.origin}/${codigo ? `?ref=${codigo}` : ''}`
  const texto = `Me he apuntado a ${MARCA} para entrenar con gente de la zona. ¿Te apuntas y quedamos?`

  async function invitar() {
    if (navigator.share) {
      try {
        await navigator.share({ title: MARCA, text: texto, url: enlace })
        return
      } catch {
        /* cancelado: no pasa nada */
        return
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${enlace}`)}`, '_blank', 'noopener')
  }

  return (
    <div className="web">
      <CabeceraSimple />
      <main className="web-ancho" style={{ padding: '56px 16px 80px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, textAlign: 'center', maxWidth: 520 }}>
        {demo && <span className="eti eti-10 eti-3" style={{ border: '1px solid var(--color-linea)', borderRadius: 'var(--radio-tecla)', padding: '6px 10px' }}>DEMO · NO SE HA GUARDADO</span>}
        <Anillo luces={40} diametro={180} radioLuz={4.5} encendida={() => true} naranja={Array.from({ length: 40 }, (_, i) => i)} etiqueta="Estás en la lista">
          <Check size={40} strokeWidth={1.5} aria-hidden />
        </Anillo>
        <h1 className="web-h2">Estás en la lista.</h1>
        <p className="web-p">Te avisamos cuando {MARCA} llegue a tu zona. Si conoces a alguien con quien entrenarías, mándale tu enlace.</p>
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Tecla variante="principal" onClick={invitar}>Invita a alguien con quien entrenarías</Tecla>
          <Tecla
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(enlace)
                setCopiado(true)
              } catch {
                setCopiado(false)
              }
            }}
            led={copiado ? 'gente' : 'apagado'}
          >
            {copiado ? 'Enlace copiado' : 'Copiar el enlace'}
          </Tecla>
        </div>
      </main>
      <PieWeb />
    </div>
  )
}
