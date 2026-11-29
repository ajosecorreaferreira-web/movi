import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDown, Play } from 'lucide-react'
import { Campo, FiguraLuces, Led, Onda, Pantalla, POSES, suena, TarjetaPlan, Tecla, type Tramo } from '@/ds'
import { proximosDias } from '@/ds/cuando'
import { MARCA } from '@/lib/marca'
import { PieWeb } from './comun'

const FORMATOS = ['EN PAREJA', 'EN GRUPO', 'CON UNA CLASE', 'AÚN NO LO SÉ'] as const
const FRANJAS = ['MAÑANAS', 'TARDES', 'FINES DE SEMANA'] as const
const ENTRENO: Tramo[] = [
  { nombre: 'Calentar', minutos: 5, intensidad: 2 },
  { nombre: 'Fuerza', minutos: 15, intensidad: 4, principal: true },
  { nombre: 'Reto', minutos: 5, intensidad: 5 },
  { nombre: 'Estirar', minutos: 5, intensidad: 1 },
]

function foto(nombre: string, grande: number) {
  return { src: `/fotos/${nombre}-${grande}.webp`, srcSet: `/fotos/${nombre}-movil-900.webp 900w, /fotos/${nombre}-${grande}.webp ${grande}w` }
}

function Banda({ nombre, alt, pie }: { nombre: string; alt: string; pie: string }) {
  const f = foto(nombre, 2400)
  return (
    <section className="web-banda" aria-label={`Foto: ${alt}`}>
      <img {...f} sizes="100vw" alt={alt} loading="lazy" decoding="async" />
      <div className="degradado" aria-hidden />
      <div aria-hidden>
        <span className="esquina" style={{ top: 24, left: 24, borderTopWidth: 1.5, borderLeftWidth: 1.5 }} />
        <span className="esquina" style={{ top: 24, right: 24, borderTopWidth: 1.5, borderRightWidth: 1.5 }} />
        <span className="esquina" style={{ bottom: 24, left: 24, borderBottomWidth: 1.5, borderLeftWidth: 1.5 }} />
        <span className="esquina" style={{ bottom: 24, right: 24, borderBottomWidth: 1.5, borderRightWidth: 1.5 }} />
      </div>
      <span className="pie eti eti-11" style={{ color: 'var(--color-pantalla-texto)' }}>{pie}</span>
    </section>
  )
}

function Encabezado({ etiqueta, titulo, children }: { etiqueta: string; titulo: string; children?: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: '44em' }}>
      <span className="eti eti-11 eti-3">{etiqueta}</span>
      <h2 className="web-h2">{titulo}</h2>
      {children}
    </div>
  )
}

/** Paso 02: solo los días del selector de cuándo (spec web-lista). */
function DiasDemo() {
  const dias = useMemo(() => proximosDias(new Date()), [])
  const [on, setOn] = useState<string[]>([dias[1].clave, dias[2].clave])
  return (
    <div className="selector-dias" role="group" aria-label="Días que te vienen bien">
      {dias.map((d) => {
        const elegido = on.includes(d.clave)
        return (
          <button
            key={d.clave}
            type="button"
            aria-pressed={elegido}
            aria-label={`${d.etiqueta} ${d.numero}`}
            className={`tecla selector-dia ${elegido ? 'enclavada' : ''}`}
            onClick={() => {
              suena.tecla()
              setOn((a) => (elegido ? a.filter((k) => k !== d.clave) : [...a, d.clave]))
            }}
          >
            <Led color={elegido ? 'tiempo' : 'apagado'} tam={5} />
            <span>{d.etiqueta}</span>
            <span className="num">{d.numero}</span>
          </button>
        )
      })}
    </div>
  )
}

function Polaroids() {
  const ref = useRef<HTMLDivElement>(null)
  const [revelado, setRevelado] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setRevelado(true), io.disconnect()), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const fotos = [
    ['p1-selfie', 'LA PRIMERA VEZ', 'Dos personas se hacen un selfie justo después de entrenar, riéndose', -2],
    ['p2-banco', 'MODO ASISTIDO · BANCO DEL PARQUE', 'Dos personas mayores se ríen a carcajadas en un banco del parque', 1.5],
    ['p3-perros', 'CON PERRO · 7:30', 'Dos perros se olisquean mientras las personas que los llevan, agachadas a su lado, se ríen', -1],
    ['p4-familia', 'EN FAMILIA · DOMINGO', 'Una persona adulta y una niña chocan las manos después de un circuito en el parque', 2],
  ] as const
  return (
    <div ref={ref} className={`web-polaroids ${revelado ? 'revelado' : ''}`}>
      {fotos.map(([n, pie, alt, giro], i) => (
        <figure key={n} className="polaroid" style={{ transform: `rotate(${giro}deg)` }}>
          <div className="marco">
            <img src={`/fotos/${n}-640.webp`} srcSet={`/fotos/${n}-640.webp 640w, /fotos/${n}-1200.webp 1200w`} sizes="(max-width: 760px) 90vw, 300px" alt={alt} loading="lazy" decoding="async" style={{ transitionDelay: `${i * 0.35}s` }} />
          </div>
          <figcaption className="eti">{pie}</figcaption>
        </figure>
      ))}
    </div>
  )
}

function Formulario() {
  const navegar = useNavigate()
  const [email, setEmail] = useState('')
  const [cp, setCp] = useState('')
  const [formato, setFormato] = useState('')
  const [franja, setFranja] = useState<string[]>([])
  const [acepta, setAcepta] = useState(false)
  const [trampa, setTrampa] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError('Revisa el correo.')
    if (cp && !/^\d{5}$/.test(cp)) return setError('El código postal son 5 cifras.')
    if (!acepta) return setError('Para escribirte necesitamos que marques la casilla.')
    setEnviando(true)
    let ref = ''
    try {
      ref = sessionStorage.getItem('movi.ref') ?? ''
    } catch {
      /* sin almacenamiento */
    }
    try {
      const r = await fetch('/api/apuntarse', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, cp, formato, franja, ref, consentimiento: acepta, web: trampa }),
      })
      const datos = (await r.json().catch(() => null)) as { ok: boolean; demo?: boolean; codigo?: string; error?: string } | null
      if (!r.ok || !datos?.ok) {
        if (import.meta.env.DEV && r.status === 404) return navegar('/gracias?demo=1&codigo=demo0000')
        return setError(datos?.error ?? 'No hemos podido apuntarte. Prueba otra vez en un rato.')
      }
      suena.acorde()
      if (datos.demo) return navegar(`/gracias?demo=1&codigo=${datos.codigo}`)
      setEnviado(true)
    } catch {
      setError('Sin conexión. Prueba otra vez en un rato.')
    } finally {
      setEnviando(false)
    }
  }

  if (enviado)
    return (
      <div role="status">
        <Pantalla etiqueta="CASI ESTÁ">
          <span className="pantalla-titulo" style={{ fontSize: 32 }}>Revisa tu correo.</span>
          <p className="texto">Te hemos enviado un enlace para confirmar. Sin confirmarlo, no te escribiremos nada.</p>
        </Pantalla>
      </div>
    )

  return (
    <form className="web-formulario" onSubmit={enviar} noValidate>
      <Campo etiqueta="Tu correo" type="email" autoComplete="email" placeholder="nombre@correo.es" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <div style={{ maxWidth: 200 }}>
        <Campo etiqueta="Código postal · recomendado" inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder="28230" value={cp} onChange={(e) => setCp(e.target.value.replace(/\D/g, ''))} />
      </div>
      <fieldset style={{ margin: 0, padding: 0, border: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <legend className="eti" style={{ padding: 0, marginBottom: 10 }}>¿Cómo te gustaría empezar? · opcional</legend>
        <div className="web-teclas">
          {FORMATOS.map((f) => (
            <Tecla key={f} led="apagado" enclavada={formato === f} onClick={() => setFormato(formato === f ? '' : f)}>{f}</Tecla>
          ))}
        </div>
      </fieldset>
      <fieldset style={{ margin: 0, padding: 0, border: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <legend className="eti" style={{ padding: 0, marginBottom: 10 }}>¿Cuándo te viene mejor? · opcional</legend>
        <div className="web-teclas">
          {FRANJAS.map((f) => {
            const on = franja.includes(f)
            return (
              <Tecla key={f} led={on ? 'tiempo' : 'apagado'} enclavada={on} onClick={() => setFranja(on ? franja.filter((x) => x !== f) : [...franja, f])}>{f}</Tecla>
            )
          })}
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
          Acepto que me escribáis para avisarme del lanzamiento. He leído la <Link to="/privacidad">política de privacidad</Link>.
        </span>
      </label>
      {error && (
        <p role="alert" className="campo-error" style={{ margin: 0 }}>
          {error}
        </p>
      )}
      <Tecla variante="principal" type="submit" disabled={enviando} icono="play">{enviando ? 'Enviando…' : 'Apúntate'}</Tecla>
      <p className="texto texto-3" style={{ fontSize: 12.5 }}>
        Usamos tu correo solo para avisarte del lanzamiento y tu código postal para saber dónde empezar. Puedes darte de baja cuando quieras desde cualquier correo.
      </p>
    </form>
  )
}

export default function Web() {
  const hero = foto('08-grupo', 2400)
  useEffect(() => {
    document.title = `${MARCA} · Lista de espera`
    const ref = new URLSearchParams(location.search).get('ref')
    if (ref && /^[0-9a-f]{8}$/.test(ref)) {
      try {
        sessionStorage.setItem('movi.ref', ref)
      } catch {
        /* sin almacenamiento */
      }
    }
  }, [])

  return (
    <div className="web">
      <header className="web-cabecera">
        <div className="web-ancho">
          <a href="#inicio" className="web-marca">{MARCA.toLowerCase()}</a>
          <nav aria-label="Secciones" className="web-nav eti eti-11">
            <a href="#como" className="solo-ancho">CÓMO FUNCIONA</a>
            <a href="#seguridad" className="solo-ancho">SEGURIDAD</a>
            <a href="#lista" className="web-tecla-mini"><Led color="gente" tam={7} cuadrado />APÚNTATE</a>
          </nav>
        </div>
      </header>

      <main>
        <section id="inicio" aria-label="Portada" className="web-ancho web-portada">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <span className="eti eti-11 eti-3">{MARCA.toUpperCase()} · LISTA DE ESPERA ABIERTA</span>
            <h1 className="web-h1">El deporte es la excusa. La conexión es el producto.</h1>
            <p className="web-p">Ves quién entrena cerca de ti, te apuntas a un plan y quedáis de día, en un sitio con gente. Caminar, fuerza, funcional.</p>
            <div className="web-acciones">
              <a href="#lista" className="tecla tecla-principal" onClick={() => suena.tecla()}>
                <span className="tecla-texto"><Led color="gente" />APÚNTATE A LA LISTA</span>
                <Play size={14} strokeWidth={1.5} fill="currentColor" aria-hidden />
              </a>
              <a href="#como" className="eti eti-11" style={{ textDecoration: 'none', minHeight: 58, display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px' }}>
                CÓMO FUNCIONA <ArrowDown size={14} strokeWidth={1.5} aria-hidden />
              </a>
            </div>
            <p className="eti eti-3" style={{ margin: 0 }}>GRATIS PARA EMPEZAR · SIN INSTALAR NADA · LAS ROZAS</p>
          </div>
          <div className="web-portada-foto">
            <img {...hero} sizes="(max-width: 860px) 100vw, 560px" alt="Un grupo de distintas edades descansa y se ríe en un claro del pinar, a contraluz" fetchPriority="high" decoding="async" />
          </div>
        </section>

        <section id="como" aria-label="Cómo funciona" className="web-seccion" style={{ background: 'var(--color-aluminio-claro)' }}>
          <div className="web-ancho">
            <Encabezado etiqueta="CÓMO FUNCIONA" titulo="Tres pasos." />
            <ol className="web-pasos">
              <li>
                <span className="web-num">01</span>
                <h3 className="web-h3">Ves planes cerca</h3>
                <p className="web-p web-p-15">Sin registrarte.</p>
                <TarjetaPlan plan={{ cuando: 'VIE · 8:00', minutos: 6, titulo: 'Fuerza en las máquinas', sitio: 'Dehesa · gimnasio al aire libre', gente: ['A'], extra: 'CON ANA · EN FORMA', pose: POSES.sentadilla_lado }} />
              </li>
              <li>
                <span className="web-num">02</span>
                <h3 className="web-h3">Te apuntas en un toque</h3>
                <p className="web-p web-p-15">Cuenta y nivel; si es en pareja, una foto que solo ve el equipo.</p>
                <DiasDemo />
              </li>
              <li>
                <span className="web-num">03</span>
                <h3 className="web-h3">Entrenáis a la vez</h3>
                <p className="web-p web-p-15">Mismo ritmo, cada cual a su nivel.</p>
                <div className="pantalla" style={{ alignItems: 'center', padding: 8 }}>
                  <FiguraLuces pose={POSES.sentadilla_lado} modo="bucle" ancho={240} alto={190} etiqueta="Muñeco de luces haciendo una sentadilla" />
                </div>
                <Onda tramos={ENTRENO} modo="durante" minuto={11} />
              </li>
            </ol>
          </div>
        </section>

        <Banda nombre="09-correr" alt="Cuatro personas corren juntas por un camino de arena entre pinos" pie="GRUPO DE CARRERA · MARTES 19:00" />

        <section aria-label="Para quién" className="web-seccion">
          <div className="web-ancho">
            <Encabezado etiqueta="PARA QUIÉN" titulo="Para quien prefiere no entrenar a solas." />
            <Polaroids />
          </div>
        </section>

        <Banda nombre="10-movil" alt="Dos personas en un banco miran juntas el móvil después de entrenar" pie="DESPUÉS DE ENTRENAR" />

        <section id="seguridad" aria-label="Seguridad" className="web-seccion" style={{ background: 'var(--color-aluminio-claro)' }}>
          <div className="web-ancho">
            <Encabezado etiqueta="SEGURIDAD" titulo="Así cuidamos la primera vez." />
            <ul className="web-seguridad">
              {[
                ['DE DÍA Y CON GENTE', 'La primera vez, siempre de día y en un sitio con gente.'],
                ['SIN CARAS ANTES', 'Nadie ve tu cara antes de conoceros; os reconocéis con la señal de encuentro.'],
                ['TU UBICACIÓN ES TUYA', 'Tu ubicación solo la ve quien tú elijas.'],
                ['NADA NEGATIVO EN PÚBLICO', 'Lo negativo nunca es público.'],
              ].map(([t, x]) => (
                <li key={t}>
                  <span className="eti" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Led color="gente" tam={7} cuadrado />{t}</span>
                  <p className="web-p web-p-15">{x}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Banda nombre="11-box" alt="Entreno en pareja en un box: una persona rema y otra lanza el balón medicinal mientras otras dos animan" pie="CROSS TRAINING EN PAREJA" />

        <section aria-label="El instrumento" className="web-seccion">
          <div className="web-ancho web-dos">
            <Encabezado etiqueta="EL INSTRUMENTO" titulo="Escúchalo.">
              <p className="web-p">Cada gesto suena. Pulsa y escucha cómo responde {MARCA}. Todo el sonido es opcional, no suena nada hasta que tocas algo y se apaga con una tecla.</p>
            </Encabezado>
            <div className="web-escucha">
              <Tecla silenciosa led="tiempo" onClick={() => suena.clic()}>Rueda</Tecla>
              <Tecla silenciosa led="gente" onClick={() => suena.sube()}>Cambio de ejercicio</Tecla>
              <Tecla silenciosa led="gente" onClick={() => suena.fin()}>Fin</Tecla>
            </div>
          </div>
        </section>

        <Banda nombre="12-carrito" alt="Dos personas entrenan juntas a buen ritmo por un camino del parque, una empujando un carrito" pie="CON CARRITO · NIVEL ACTIVO · 10:00" />

        <section id="lista" aria-label="Lista de espera" className="web-seccion">
          <div className="web-ancho web-dos">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <span className="eti eti-11 eti-3">LISTA DE ESPERA</span>
              <h2 className="web-h2" style={{ fontSize: 'clamp(40px, 5.6vw, 72px)' }}>Apúntate.</h2>
              <p className="web-p">Te escribimos solo para avisarte cuando {MARCA} llegue a tu zona. Si nos cuentas dónde vives y cómo te gustaría empezar, sabremos por qué zona arrancar.</p>
            </div>
            <Formulario />
          </div>
        </section>
      </main>

      <PieWeb />
    </div>
  )
}
