import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Gift, Lock, Play, RotateCcw, Sun } from 'lucide-react'
import { Campo, decir, FiguraLuces, FilaEjercicio, Interruptor, Led, Movil, Navegacion, Onda, POSES, SelectorCuando, SelloComprobada, sonidoLocal, suena, TarjetaPlan, Tecla, type Cuando } from '@/ds'
import { encuadreComo } from '@/ds/poses'
import { diasSemana } from '@/ds/cuando'
import { encuadrar } from '@/ds/figura'
import { MARCA } from '@/lib/marca'
import { EMAIL, FORMATOS, HORA_MAX } from '@/lib/alta'
import { EJERCICIOS_PAREJA, ENTRENO_PAREJA, nombreVisible, PLANES, type Plan } from '@/piloto/datos'
import { AnilloFinal, CabeceraWeb, PieWeb } from './comun'
import { CLAVE_ALTA, CLAVE_ELECCION, guardar, type Eleccion } from './almacen'

const lado = POSES.sentadilla_lado
const ENCUADRE_SERIE = encuadrar(lado, 170, 300)
const ENCUADRE_SILLA = encuadreComo(ENCUADRE_SERIE, POSES.sentadilla_silla, 170)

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

const HOY_WEB = new Date()
const SIN_FILTRO: Cuando = { dias: [], rango: null }

/** En la web no hay cuenta: las personas, por su inicial (R15 de conexión). */
const SIN_CUENTA: Plan[] = PLANES.map((p) => ({ ...p, quien: nombreVisible(p.quien, false) }))

/** Cerca entera dentro de un C · Móvil: tres tarjetas y la navegación; componentes reales, nunca capturas (R9 de la web). */
function PantallaCerca({ planes = SIN_CUENTA, animada = false }: { planes?: Plan[]; animada?: boolean }) {
  return (
    <>
      <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6, minHeight: 44, letterSpacing: '0.04em' }}>
        <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-lugar)', flexShrink: 0 }} />
        LAS ROZAS · EL PINAR · <span style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>CAMBIAR</span>
      </span>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <span className="titulo" style={{ fontSize: 34, lineHeight: '34px' }}>Cerca de ti</span>
        <Interruptor compacto etiqueta="Ver como" opciones={['Lista', 'Mapa']} valor="Lista" onCambio={() => undefined} />
      </div>
      <SelectorCuando hoy={HOY_WEB} valor={SIN_FILTRO} onCambio={() => undefined} planes={planes.length} horaMax={18} plegado />
      {planes.map((p) => <TarjetaPlan key={p.id} plan={p} animada={animada} />)}
      <Navegacion activo="CERCA" onCambio={() => undefined} />
    </>
  )
}

/** 1 · Portada: la foto a sangre, el correo en un panel claro (alta y /gracias) y C · Móvil con Cerca. */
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
    <section id="inicio" aria-label="Portada" className="web-portada">
      <div className="web-portada-fondo">
        <picture>
          <source media="(max-width: 759px)" type="image/webp" srcSet="/fotos/08-grupo-movil-900.webp 900w" sizes="100vw" />
          <img
            className="web-portada-foto"
            src="/fotos/08-grupo-1200.webp"
            srcSet="/fotos/08-grupo-1200.webp 1200w, /fotos/08-grupo-2400.webp 2400w"
            sizes="100vw"
            alt="Un grupo de personas entrena a la vez en un parque, de día"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </div>
      <div className="web-ancho web-portada-rejilla">
        <div className="web-portada-texto">
          <span className="eti eti-11" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Led color="gente" tam={7} />PILOTO · LAS ROZAS · ENERO · 100 PLAZAS</span>
          <h1 className="web-h1">Entrena con alguien de tu barrio.</h1>
          <p className="web-p">Ves quién entrena cerca, te apuntas y quedáis de día para entrenar a la vez.</p>
          <form className="web-panel-correo" onSubmit={enviar} noValidate>
            <label className="eti eti-10" htmlFor="correo-portada" style={{ color: 'var(--color-tinta-2)' }}>TU CORREO</label>
            <div className="web-correo">
              <input id="correo-portada" className="web-input" type="email" autoComplete="email" placeholder="tu@correo.es" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Tecla variante="principal" type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar mi sitio'}</Tecla>
            </div>
            {error && <p role="alert" className="campo-error" style={{ margin: 0 }}>{error}</p>}
            <p className="web-nota">
              Gratis y sin instalar nada. Al guardar, aceptas que te escribamos solo para el piloto. <Link to="/privacidad">Política de privacidad</Link>.
            </p>
          </form>
          <span className="eti eti-10 web-aviso-ia">FOTOGRAFÍA GENERADA CON IA, SOLO ILUSTRATIVA</span>
        </div>
        <div className="web-portada-movil">
          <Movil etiqueta="La app: Cerca de ti, con tres planes a unos minutos andando">
            <PantallaCerca animada />
          </Movil>
        </div>
      </div>
    </section>
  )
}

const PASOS = [
  { titulo: 'Planes cerca', texto: 'Hoy, mañana o esta semana, a unos minutos andando. Sin registrarte.', etiqueta: 'La app: Cerca de ti, con tres planes a unos minutos andando' },
  { titulo: 'Te apuntas', texto: 'En un toque: tu cuenta y tu nivel de hoy. Nada más.', etiqueta: 'La app: un plan en pareja con su saludo, el entreno y la tecla Me apunto' },
  { titulo: 'Entrenáis a la vez', texto: 'Mismo ritmo, cada cual a su nivel. El muñeco os marca el ejercicio y la voz os lleva la cuenta.', etiqueta: 'La app: la serie en pareja, con los dos muñecos a la vez' },
]

const PAREJA = SIN_CUENTA.find((p) => p.id === 'fuerza')!

/** Lo que enseña cada C · Móvil de «Cómo funciona»: la pantalla del piloto entera, sin huecos; una tecla en tinta por móvil. */
function PantallaPaso({ paso }: { paso: number }) {
  if (paso === 0) return <PantallaCerca />
  if (paso === 1)
    return (
      <>
        <span className="titulo" style={{ fontSize: 31, lineHeight: '33px', paddingTop: 8 }}>{PAREJA.titulo}</span>
        <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span aria-hidden style={{ width: 7, height: 7, background: 'var(--color-lugar)', flexShrink: 0 }} />DEHESA · GIMNASIO AL AIRE LIBRE · 6 MIN
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, color: 'var(--color-tinta-2)' }}>
          <Lock size={14} strokeWidth={1.5} aria-hidden /> El punto exacto lo ves al apuntarte
        </span>
        <div className="modulo quien-va">
          <div className="modulo-fila" style={{ alignItems: 'flex-start', gap: 12 }}>
            <span className="inicial inicial-fila">A</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span className="eti">A.</span><SelloComprobada /></span>
              <span style={{ fontSize: 16 }}>Alondra charlatana · café después</span>
            </div>
          </div>
          <div className="saludo-fila">
            <span className="play"><Play size={14} strokeWidth={1.5} fill="currentColor" aria-hidden /></span>
            <span className="eti eti-10">SU SALUDO</span>
            <span className="linea" aria-hidden><span style={{ width: 0 }} /></span>
            <span className="eti eti-10 eti-3">0:14</span>
          </div>
        </div>
        <Onda tramos={ENTRENO_PAREJA} modo="plan" inicio="8:00" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {EJERCICIOS_PAREJA.map((e) => <FilaEjercicio key={e.nombre} nombre={e.nombre} dosis={e.dosis} pose={e.pose} />)}
        </div>
        <div className="web-movil-pie">
          <Tecla>Proponer otra cosa</Tecla>
          <Tecla variante="principal">Me apunto</Tecla>
        </div>
      </>
    )
  return (
    <>
      <span className="eti eti-10 eti-3" style={{ minHeight: 28, display: 'flex', alignItems: 'center' }}>TÚ + ANA · A LA VEZ</span>
      <Onda tramos={ENTRENO_PAREJA} modo="durante" minuto={12} />
      <span className="titulo" style={{ fontSize: 31, lineHeight: '33px' }}>Sentadilla con peso</span>
      <section className="pantalla sobre-pantalla pantalla-entreno">
        <span style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <span className="cifra" style={{ fontSize: 56, lineHeight: '52px', color: 'var(--color-pantalla-texto)' }}>02</span>
          <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)', paddingBottom: 4 }}>/ 10 · SERIE 2 DE 3</span>
        </span>
        <div className="pantalla-entreno-figura">
          {[['TÚ · CON PESO', false], ['ANA · A LA SILLA', true]].map(([n, silla]) => (
            <span key={String(n)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
              <FiguraLuces pose={silla ? POSES.sentadilla_silla : lado} modo="una_repeticion" ancho={170} alto={300} encuadre={silla ? ENCUADRE_SILLA : ENCUADRE_SERIE} silla={!!silla} etiqueta={String(n)} />
              <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>{n}</span>
            </span>
          ))}
        </div>
        <div className="pantalla-entreno-abajo">
          <span className="eti eti-10" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-pantalla-texto)' }}><Led color="gente" tam={7} />ANA · A LA SILLA · A LA VEZ</span>
        </div>
      </section>
      <div className="web-movil-pie">
        <Tecla>Pausa</Tecla>
        <Tecla variante="principal" icono="check"><span style={{ whiteSpace: 'nowrap' }}>Serie hecha</span></Tecla>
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

/**
 * Carrusel con scroll-snap en el móvil (en escritorio, una fila): devuelve la caja, la tarjeta que se ve y las luces.
 * Las luces dicen cuál se ve; no se pulsan.
 */
function useCarrusel<T extends HTMLElement>(total: number) {
  const caja = useRef<T>(null)
  const [actual, setActual] = useState(0)
  useEffect(() => {
    const el = caja.current
    if (!el) return
    const medir = () => {
      const hijo = el.firstElementChild as HTMLElement | null
      if (!hijo || el.scrollWidth <= el.clientWidth + 1) return
      const paso = hijo.offsetWidth + parseFloat(getComputedStyle(el).columnGap || '0')
      setActual(Math.max(0, Math.min(total - 1, Math.round(el.scrollLeft / paso))))
    }
    el.addEventListener('scroll', medir, { passive: true })
    return () => el.removeEventListener('scroll', medir)
  }, [total])
  const luces = (
    <div className="web-luces" aria-hidden>
      {Array.from({ length: total }, (_, i) => <Led key={i} color={i === actual ? 'gente' : 'apagado'} tam={7} />)}
    </div>
  )
  return { caja, actual, luces }
}

/** 3 · Cómo funciona: tres C · Móvil en fila (carrusel en el móvil). El sonido vive solo aquí, apagado de inicio. */
function ComoFunciona() {
  const [sonido, setSonido] = useState(false)
  const { caja, actual, luces } = useCarrusel<HTMLOListElement>(PASOS.length)
  const [mirado, setMirado] = useState<number | null>(null)
  // Apagado de inicio; al salir de la portada, vuelve la preferencia de la app.
  useEffect(() => sonidoLocal(sonido), [sonido])
  // En el móvil suena el que llega en el carrusel; en escritorio, el que se mira (ratón o foco).
  // En escritorio el carrusel no se desplaza: sin nadie mirando, silencio.
  useEffect(() => {
    const desplaza = !!caja.current && caja.current.scrollWidth > caja.current.clientWidth
    return sonido && mirado === null && desplaza ? sonarPaso(actual) : undefined
  }, [actual, sonido, mirado, caja])
  useEffect(() => (sonido && mirado !== null ? sonarPaso(mirado) : undefined), [mirado, sonido])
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
        <div>
          <ol ref={caja} className="web-carrusel web-pasos" aria-label="Los tres pasos">
            {PASOS.map((p, i) => (
              <li key={p.titulo} tabIndex={0} onPointerEnter={() => setMirado(i)} onPointerLeave={() => setMirado(null)} onFocus={() => setMirado(i)} onBlur={() => setMirado(null)}>
                <Movil etiqueta={p.etiqueta}>
                  <PantallaPaso paso={i} />
                </Movil>
                <div className="web-paso-texto">
                  <span className="eti eti-11">0{i + 1}</span>
                  <h3 className="web-h3">{p.titulo}</h3>
                  <p className="web-p web-p-15">{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>
          {luces}
        </div>
      </div>
    </section>
  )
}

/** 4 · Para quién: tres polaroids giradas que se enderezan al pasar el ratón (carrusel en el móvil). */
function Polaroids() {
  const { caja, luces } = useCarrusel<HTMLUListElement>(3)
  const [revelado, setRevelado] = useState(false)
  useEffect(() => {
    const el = caja.current
    if (!el || !('IntersectionObserver' in window)) return setRevelado(true)
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setRevelado(true), io.disconnect()), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [caja])
  // Mismo recorte cuadrado y la gente a la misma escala, más cerca de las personas que del paisaje (revisión del 2 dic).
  // Recorte: [x, y, lado] en fracciones del ancho de la foto, y la proporción ancho / alto de la foto.
  const fotos = [
    ['12-carrito', '/fotos/12-carrito-movil-900.webp', 'CON CARRITO · PINAR', 'Tienes un bebé y ganas de hablar con alguien adulto.', 'Dos personas caminan a buen ritmo por el parque, una empujando un carrito', [0.08, 0.2, 0.9], '900 / 1125', -2.5],
    ['p3-perros', '/fotos/p3-perros-1200.webp', 'CON PERRO · DEHESA', 'Has llegado al barrio y aún no conoces a nadie.', 'Dos personas agachadas junto a sus perros en un camino del pinar, riéndose', [0.172, 0.109, 0.656], '1 / 1', 1.8],
    ['p2-banco', '/fotos/p2-banco-1200.webp', 'VOLVER A MOVERSE', 'Te gustaba moverte y lo dejaste hace tiempo.', 'Dos personas mayores se ríen en un banco del parque', [0, 0, 1], '1 / 1', -1.2],
  ] as const
  return (
    <div>
      <ul
        ref={caja}
        className={`web-carrusel web-polaroids ${revelado ? 'revelado' : ''}`}
        tabIndex={0}
        aria-label="Tres escenas"
      >
        {fotos.map(([n, src, pie, escena, alt, [x, y, lado], proporcion, giro], i) => (
          <li key={n}>
            <figure className="polaroid" style={{ '--giro': `${giro}deg` } as CSSProperties}>
              <div className="marco">
                <img src={src} alt={alt} loading="lazy" decoding="async" style={{ transitionDelay: `${i * 0.35}s`, aspectRatio: proporcion, width: `${100 / lado}%`, left: `${(-x / lado) * 100}%`, top: `${(-y / lado) * 100}%` }} />
              </div>
              <figcaption>
                <span className="eti eti-10">{pie}</span>
                <span className="polaroid-escena">{escena}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {luces}
    </div>
  )
}

const CONFIANZA = [
  [Sun, 'De día y con gente', 'La primera vez, siempre de día y en un sitio con gente alrededor.'],
  [Check, 'Sabes con quién quedas', 'En grupo, alguien lo organiza. A solas, puedes pedir que la otra persona compruebe su identidad.'],
  [RotateCcw, 'Repites si quieres', 'Solo si tú y la otra persona decís que sí, os proponemos repetir. Si no, nadie se entera.'],
  [Gift, 'Gratis en el piloto', 'Sin tarjeta y sin instalar nada. Solo tu correo.'],
] as const

/** 6 · Tu sitio: un módulo con el selector a todo el ancho y el alta completa; al guardar, «Casi está» con el anillo. */
function TuSitio() {
  const dias = useMemo(() => diasSemana(), [])
  const [cuando, setCuando] = useState<Cuando>({ dias: [], rango: null })
  const [email, setEmail] = useState('')
  const [cp, setCp] = useState('')
  const [formato, setFormato] = useState('')
  const [acepta, setAcepta] = useState(false)
  const [trampa, setTrampa] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [hecho, setHecho] = useState<{ ruta: string; demo: boolean } | null>(null)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!EMAIL.test(email.trim())) return setError('Revisa el correo.')
    if (cp && !/^\d{5}$/.test(cp)) return setError('El código postal son 5 cifras.')
    if (!acepta) return setError('Para escribirte necesitamos que marques la casilla.')
    // Campo trampa relleno: como si todo fuera bien, sin enviar nada.
    if (trampa) return setHecho({ ruta: '/gracias', demo: false })
    setEnviando(true)
    const eleccion: Eleccion = { dias: cuando.dias, rango: cuando.rango ? [cuando.rango[0], cuando.rango[1]] : null, formato }
    const r = await apuntarse({ email, cp, formato, dias: eleccion.dias, rango: eleccion.rango })
    setEnviando(false)
    if (!r.ruta) return setError(r.error ?? '')
    guardar(CLAVE_ELECCION, eleccion.dias.length || eleccion.rango ? eleccion : null)
    setHecho({ ruta: r.ruta, demo: r.ruta.includes('demo=1') })
  }

  return (
    <section id="sitio" aria-label="Tu sitio" className="web-seccion">
      <div className="web-ancho web-dos">
        <div className="web-sitio-texto">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <span className="eti eti-11 eti-3">TU SITIO</span>
            <h2 className="web-h2">¿Qué días y a qué hora te viene bien?</h2>
            <p className="web-p">Con eso buscamos el primer plan que te encaje, en Las Rozas y en enero.</p>
          </div>
          <figure className="polaroid web-sitio-polaroid">
            <div className="marco">
              <img src="/fotos/p1-selfie-640.webp" srcSet="/fotos/p1-selfie-640.webp 640w, /fotos/p1-selfie-1200.webp 1200w" sizes="320px" alt="Dos personas se hacen una foto después de entrenar en el parque" loading="lazy" decoding="async" style={{ width: '100%', left: 0, top: 0, aspectRatio: '1 / 1' }} />
            </div>
            <figcaption><span className="eti eti-10">DESPUÉS DE ENTRENAR</span></figcaption>
          </figure>
        </div>
        {hecho ? (
          <div className="web-formulario web-hecho" role="status">
            <AnilloFinal diametro={180} etiqueta="El anillo de 40 luces, encendido entero" />
            {hecho.demo && <span className="eti eti-10 web-demo">DEMO · NO SE HA GUARDADO</span>}
            <h3 className="web-h3">Casi está</h3>
            <p className="web-p">Revisa tu correo. Te hemos enviado un enlace para confirmar. Sin confirmarlo, no te escribiremos nada.</p>
            <Link to={hecho.ruta} className="web-enlace">Invitar a alguien →</Link>
          </div>
        ) : (
        <form className="web-formulario" onSubmit={enviar} noValidate>
          <SelectorCuando dias={dias} valor={cuando} onCambio={setCuando} horaMax={HORA_MAX} ancho />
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
        )}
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
    <div className="web web-con-foto">
      <CabeceraWeb sobreFoto />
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

        <section aria-label="Así te cuidamos" className="web-seccion">
          <div className="web-ancho">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="eti eti-11 eti-3">SEGURIDAD</span>
              <h2 className="web-h2">Así te cuidamos.</h2>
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
