import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Gift, RotateCcw, Sun } from 'lucide-react'
import { Campo, decir, FiguraLuces, Led, POSES, SelectorCuando, sonidoLocal, suena, TarjetaPlan, Tecla, type Cuando } from '@/ds'
import { diasSemana } from '@/ds/cuando'
import { encuadrar } from '@/ds/figura'
import { MARCA } from '@/lib/marca'
import { EMAIL, FORMATOS, HORA_MAX } from '@/lib/alta'
import { PLANES } from '@/piloto/datos'
import { CabeceraWeb, PieWeb } from './comun'
import { CLAVE_ALTA, CLAVE_ELECCION, guardar, type Eleccion } from './almacen'

const lado = POSES.sentadilla_lado
const ENCUADRE_SERIE = encuadrar(lado, 150, 180)

function leerRef(): string {
  try {
    return sessionStorage.getItem('movi.ref') ?? ''
  } catch {
    return ''
  }
}

/** Alta con doble confirmación (POST /api/apuntarse). Devuelve la ruta de /gracias o un error. */
async function apuntarse(datos: { email: string; cp?: string; formato?: string; dias?: string[]; rango?: [number, number] | null }): Promise<{ ruta?: string; error?: string }> {
  try {
    const r = await fetch('/api/apuntarse', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...datos, rango: datos.rango ?? undefined, ref: leerRef(), consentimiento: true }),
    })
    const d = (await r.json().catch(() => null)) as { ok: boolean; demo?: boolean; codigo?: string; error?: string } | null
    if (!r.ok || !d?.ok) {
      if (import.meta.env.DEV && r.status === 404) return { ruta: '/gracias?demo=1&nuevo=1&codigo=demo0000' }
      return { error: d?.error ?? 'No hemos podido guardar tu sitio. Prueba otra vez en un rato.' }
    }
    guardar(CLAVE_ALTA, { email: datos.email.trim().toLowerCase(), codigo: d.codigo })
    return { ruta: `/gracias?nuevo=1&codigo=${d.codigo}${d.demo ? '&demo=1' : ''}` }
  } catch {
    return { error: 'Sin conexión. Prueba otra vez en un rato.' }
  }
}

/** 1 · Portada: el correo y GUARDAR MI SITIO guardan el sitio al momento y llevan a /gracias. */
function Portada() {
  const navegar = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  async function enviar(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!EMAIL.test(email.trim())) return setError('Revisa el correo.')
    setEnviando(true)
    guardar(CLAVE_ELECCION, null)
    const r = await apuntarse({ email })
    setEnviando(false)
    if (r.ruta) navegar(r.ruta)
    else setError(r.error ?? '')
  }
  return (
    <section id="inicio" aria-label="Portada" className="web-ancho web-portada">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <span className="eti eti-11" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Led color="gente" tam={7} />PILOTO · LAS ROZAS · ENERO · 100 PLAZAS</span>
        <h1 className="web-h1">Entrena con alguien de tu barrio.</h1>
        <p className="web-p">Ves quién entrena cerca, te apuntas y quedáis de día para entrenar a la vez.</p>
        <form className="web-correo" onSubmit={enviar} noValidate>
          <label className="visualmente-oculto" htmlFor="correo-portada">Tu correo</label>
          <input id="correo-portada" className="web-input" type="email" autoComplete="email" placeholder="tu@correo.es" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Tecla variante="principal" type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar mi sitio'}</Tecla>
        </form>
        {error && <p role="alert" className="campo-error" style={{ margin: 0 }}>{error}</p>}
        <p className="web-nota">
          Gratis y sin instalar nada. Al guardar, aceptas que te escribamos solo para el piloto. <Link to="/privacidad">Política de privacidad</Link>.
        </p>
      </div>
      <div className="web-movil" aria-label="Cerca de ti, en la app">
        <div className="web-movil-pantalla">
          <span className="titulo" style={{ fontSize: 30, lineHeight: '32px' }}>Cerca de ti</span>
          {PLANES.map((p) => <TarjetaPlan key={p.id} plan={p} animada />)}
        </div>
      </div>
    </section>
  )
}

const PASOS = [
  { titulo: 'Ves planes cerca', texto: 'Hoy, mañana o esta semana, a unos minutos andando. Sin registrarte.' },
  { titulo: 'Te apuntas en un toque', texto: 'Tu cuenta y tu nivel de hoy. Nada más.' },
  { titulo: 'Entrenáis a la vez', texto: 'Mismo ritmo, cada cual a su nivel. El muñeco os marca el ejercicio y la voz os lleva la cuenta.' },
]

/** Lo que enseña el móvil fijo en cada paso: una sola pantalla negra a la vez. */
function PantallaPaso({ paso }: { paso: number }) {
  if (paso === 0)
    return (
      <>
        <span className="titulo" style={{ fontSize: 30, lineHeight: '32px' }}>Cerca de ti</span>
        {PLANES.slice(0, 2).map((p) => <TarjetaPlan key={p.id} plan={p} />)}
      </>
    )
  if (paso === 1)
    return (
      <>
        <span className="eti eti-10 eti-3">2 DE 2 · NIVEL</span>
        <span className="titulo" style={{ fontSize: 30, lineHeight: '32px' }}>¿Cómo estás hoy?</span>
        {['Activo', 'En marcha', 'En forma', 'Potencia'].map((n) => (
          <span key={n} className={`tecla tecla-nivel ${n === 'En forma' ? 'enclavada' : ''}`} aria-hidden>
            <Led color={n === 'En forma' ? 'gente' : 'nivel'} />
            {n}
          </span>
        ))}
      </>
    )
  return (
    <>
      <span className="titulo" style={{ fontSize: 28, lineHeight: '31px' }}>Sentadilla con peso</span>
      <div className="pantalla sobre-pantalla">
        <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)' }}>02 / 10 · SERIE 2 DE 3 · VOZ 3 S</span>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <FiguraLuces pose={lado} modo="bucle" ancho={150} alto={180} encuadre={ENCUADRE_SERIE} etiqueta="Tú, sentadilla con peso" />
          <FiguraLuces pose={lado} modo="bucle" ancho={150} alto={180} encuadre={ENCUADRE_SERIE} silla profundidad={0.55} etiqueta="Ana, a la silla" />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-around' }}>
          <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>TÚ · CON PESO</span>
          <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>ANA · A LA SILLA</span>
        </div>
      </div>
    </>
  )
}

/** Sonido de cada paso con el Web Audio de Instrumento (solo si está activado). */
function sonarPaso(paso: number): () => void {
  const ids: number[] = []
  if (paso === 0) suena.clic()
  if (paso === 1) {
    suena.tecla()
    ids.push(window.setTimeout(() => suena.acorde(), 350))
  }
  if (paso === 2) {
    decir('uno')
    ids.push(window.setTimeout(() => decir('dos'), 1100))
    ids.push(window.setTimeout(() => suena.fin(), 2400))
  }
  return () => ids.forEach((i) => clearTimeout(i))
}

/** 3 · Cómo funciona: un móvil fijo que cambia de pantalla al hacer scroll. El sonido vive solo aquí. */
function ComoFunciona() {
  const [paso, setPaso] = useState(0)
  const [sonido, setSonido] = useState(false)
  const pasos = useRef<(HTMLLIElement | null)[]>([])
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setPaso(Number((e.target as HTMLElement).dataset.paso))
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    pasos.current.forEach((p) => p && io.observe(p))
    return () => io.disconnect()
  }, [])
  // Apagado de inicio; al salir de la portada, vuelve la preferencia de la app.
  useEffect(() => sonidoLocal(sonido), [sonido])
  useEffect(() => (sonido ? sonarPaso(paso) : undefined), [paso, sonido])
  return (
    <section id="como" aria-label="Cómo funciona" className="web-seccion">
      <div className="web-ancho">
        <div className="web-encabezado-fila">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="eti eti-11 eti-3">CÓMO FUNCIONA</span>
            <h2 className="web-h2">Tres pasos.</h2>
          </div>
          <Tecla led={sonido ? 'gente' : 'apagado'} enclavada={sonido} onClick={() => setSonido(!sonido)} silenciosa>
            {sonido ? 'Sonido · activado' : 'Sonido · apagado'}
          </Tecla>
        </div>
        <div className="web-como">
          <div className="web-movil web-movil-fijo" aria-live="polite" aria-label={`Paso ${paso + 1}: ${PASOS[paso].titulo}`}>
            <div className="web-movil-pantalla">
              <PantallaPaso paso={paso} />
            </div>
          </div>
          <ol className="web-pasos">
            {PASOS.map((p, i) => (
              <li key={p.titulo} ref={(el) => { pasos.current[i] = el }} data-paso={i} className={i === paso ? 'activo' : ''}>
                <span className="eti eti-11" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {i === paso && <Led color="gente" tam={7} />}0{i + 1}
                </span>
                <h3 className="web-h3">{p.titulo}</h3>
                <p className="web-p">{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function Polaroids() {
  const ref = useRef<HTMLDivElement>(null)
  const [revelado, setRevelado] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return setRevelado(true)
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setRevelado(true), io.disconnect()), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  // Mismo recorte cuadrado y la gente a la misma escala, más cerca de las personas que del paisaje (revisión del 2 dic).
  // Recorte: [x, y, lado] en fracciones del ancho de la foto, y la proporción ancho / alto de la foto.
  const fotos = [
    ['12-carrito', '/fotos/12-carrito-movil-900.webp', 'Tienes un bebé de cuatro meses y ganas de hablar con alguien adulto', 'Dos personas caminan a buen ritmo por el parque, una empujando un carrito', [0.1, 0.222, 0.444], '900 / 1125'],
    ['p3-perros', '/fotos/p3-perros-1200.webp', 'Has llegado al barrio hace poco', 'Dos personas agachadas junto a sus perros en un camino del pinar, riéndose', [0.172, 0.109, 0.656], '1 / 1'],
    ['p2-banco', '/fotos/p2-banco-1200.webp', 'Te gustaba moverte y lo dejaste', 'Dos personas mayores se ríen en un banco del parque', [0, 0, 1], '1 / 1'],
  ] as const
  return (
    <div ref={ref} className={`web-polaroids ${revelado ? 'revelado' : ''}`}>
      {fotos.map(([n, src, texto, alt, [x, y, lado], proporcion], i) => (
        <figure key={n} className="polaroid">
          <div className="marco">
            <img src={src} alt={alt} loading="lazy" decoding="async" style={{ transitionDelay: `${i * 0.35}s`, aspectRatio: proporcion, width: `${100 / lado}%`, left: `${(-x / lado) * 100}%`, top: `${(-y / lado) * 100}%` }} />
          </div>
          <figcaption>{texto}</figcaption>
        </figure>
      ))}
    </div>
  )
}

const CONFIANZA = [
  [Sun, 'De día, en tu parque', 'La primera vez es siempre de día y en un sitio con gente.'],
  [Check, 'Con alguien que organiza o comprobado', 'En grupo hay alguien que lo lleva. A solas, si quien propone lo pide, con identidad comprobada.'],
  [RotateCcw, 'Tú decides con quién repites', 'Si las dos personas queréis, os proponemos otra vez. Si no, nadie se entera.'],
  [Gift, 'Gratis en el piloto', 'Sin tarjeta y sin instalar nada. Solo tu correo.'],
] as const

/** 6 · Tu sitio: el selector de cuándo real (LUN–DOM, de 7 a la puesta de sol) y el alta completa. */
function TuSitio() {
  const navegar = useNavigate()
  const dias = useMemo(() => diasSemana(), [])
  const [cuando, setCuando] = useState<Cuando>({ dias: [], rango: null })
  const [email, setEmail] = useState('')
  const [cp, setCp] = useState('')
  const [formato, setFormato] = useState('')
  const [acepta, setAcepta] = useState(false)
  const [trampa, setTrampa] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!EMAIL.test(email.trim())) return setError('Revisa el correo.')
    if (cp && !/^\d{5}$/.test(cp)) return setError('El código postal son 5 cifras.')
    if (!acepta) return setError('Para escribirte necesitamos que marques la casilla.')
    if (trampa) return navegar('/gracias')
    setEnviando(true)
    const eleccion: Eleccion = { dias: cuando.dias, rango: cuando.rango ? [cuando.rango[0], cuando.rango[1]] : null, formato }
    const r = await apuntarse({ email, cp, formato, dias: eleccion.dias, rango: eleccion.rango })
    setEnviando(false)
    if (!r.ruta) return setError(r.error ?? '')
    guardar(CLAVE_ELECCION, eleccion.dias.length || eleccion.rango || formato ? eleccion : null)
    navegar(r.ruta)
  }

  return (
    <section id="sitio" aria-label="Tu sitio" className="web-seccion">
      <div className="web-ancho web-dos">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <span className="eti eti-11 eti-3">TU SITIO</span>
          <h2 className="web-h2">¿Qué días y a qué hora te viene bien?</h2>
          <p className="web-p">Con eso buscamos el primer plan que te encaje, en Las Rozas y en enero.</p>
        </div>
        <form className="web-formulario" onSubmit={enviar} noValidate>
          <SelectorCuando dias={dias} valor={cuando} onCambio={setCuando} horaMax={HORA_MAX} />
          <div className="web-campos">
            <Campo etiqueta="Correo" type="email" autoComplete="email" placeholder="tu@correo.es" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Campo etiqueta="Código postal" inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder="28231" value={cp} onChange={(e) => setCp(e.target.value.replace(/\D/g, ''))} />
          </div>
          <fieldset style={{ margin: 0, padding: 0, border: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <legend className="eti eti-10" style={{ padding: 0, marginBottom: 10 }}>¿EN PAREJA O EN GRUPO?</legend>
            <div className="web-teclas">
              {FORMATOS.map((f) => (
                <Tecla key={f} led="apagado" enclavada={formato === f} onClick={() => setFormato(formato === f ? '' : f)}>{f}</Tecla>
              ))}
            </div>
          </fieldset>
          <div className="web-trampa" aria-hidden>
            <label>
              No rellenes esto
              <input tabIndex={-1} autoComplete="off" value={trampa} onChange={(e) => setTrampa(e.target.value)} />
            </label>
          </div>
          <label className="web-consentimiento">
            <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} />
            <span>
              Acepto que me escribáis para el piloto. He leído la <Link to="/privacidad">política de privacidad</Link>.
            </span>
          </label>
          {error && <p role="alert" className="campo-error" style={{ margin: 0 }}>{error}</p>}
          <Tecla variante="principal" type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar mi sitio'}</Tecla>
        </form>
      </div>
    </section>
  )
}

export default function Web() {
  useEffect(() => {
    document.title = `${MARCA} · Entrena con alguien de tu barrio`
    const ref = new URLSearchParams(location.search).get('ref')
    if (ref && /^[0-9a-f]{8}$/.test(ref)) {
      try {
        sessionStorage.setItem('movi.ref', ref)
      } catch {
        /* sin almacenamiento */
      }
    }
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView()
  }, [])

  return (
    <div className="web">
      <CabeceraWeb />
      <main>
        <Portada />

        <section aria-label="El porqué" className="web-seccion">
          <div className="web-ancho" style={{ gap: 28 }}>
            <span className="eti eti-11 eti-3">EL PORQUÉ</span>
            <p className="web-h2 web-cita">Una de cada cinco personas en España se siente sola sin quererlo. No falta gente: faltan excusas para encontrarse. El deporte es la excusa.</p>
            <div className="web-fuente">
              <Link to="/por-que" className="web-enlace">Por qué existe {MARCA} →</Link>
              <span className="eti eti-10 eti-3">FUENTE: BARÓMETRO DE LA SOLEDAD NO DESEADA 2024 · FUNDACIÓN ONCE Y FUNDACIÓN AXA</span>
            </div>
          </div>
        </section>

        <ComoFunciona />

        <section aria-label="Para quién" className="web-seccion">
          <div className="web-ancho">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="eti eti-11 eti-3">PARA QUIÉN</span>
              <h2 className="web-h2">Quizá te suena.</h2>
            </div>
            <Polaroids />
            <span className="eti eti-10 eti-3">FOTOGRAFÍAS GENERADAS CON IA, SOLO ILUSTRATIVAS</span>
          </div>
        </section>

        <section aria-label="Así quedamos" className="web-seccion">
          <div className="web-ancho">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="eti eti-11 eti-3">CON CALMA</span>
              <h2 className="web-h2">Así quedamos.</h2>
            </div>
            <ul className="web-confianza">
              {CONFIANZA.map(([Icono, t, x]) => (
                <li key={t}>
                  <Icono size={24} strokeWidth={1.5} aria-hidden />
                  <h3 className="web-h3">{t}</h3>
                  <p className="web-p web-p-15">{x}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <TuSitio />

        <section aria-label="Quién lo hace" className="web-seccion">
          <div className="web-ancho web-quien">
            <div className="web-foto-jose" role="img" aria-label="Foto de José (pendiente)">
              <span className="eti eti-10 eti-3">FOTO · PENDIENTE JOSÉ</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <p className="web-h2" style={{ margin: 0, fontSize: 'clamp(26px, 3vw, 40px)' }}>Hecho en Las Rozas por José.</p>
              <Link to="/por-que" className="web-enlace">Por qué existe {MARCA} →</Link>
            </div>
          </div>
        </section>
      </main>
      <PieWeb />
    </div>
  )
}
