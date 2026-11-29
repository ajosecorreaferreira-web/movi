import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, LockOpen } from 'lucide-react'
import { Led, Pantalla, Sello, SelloElegible, SELLOS, suena, TarjetaPlan, Tecla, useSonido, type NombreSello } from '@/ds'
import { usePiloto } from './estado'
import { MARCA } from '@/lib/marca'
import { PLANES } from './datos'
import { AvisoMovil, Cabecera, Movil, Texto, Titulo } from './ui'

const funcional = PLANES.find((p) => p.id === 'funcional')!

function Privado({ children }: { children: string }) {
  return (
    <span className="eti eti-10 eti-3" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <Lock size={12} strokeWidth={1.5} aria-hidden />
      {children}
    </span>
  )
}

function Respuestas({ opciones, elegida, onElegir }: { opciones: string[]; elegida?: string; onElegir: (o: string) => void }) {
  return (
    <div role="radiogroup" style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 8 }}>
      {opciones.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={elegida === o} className={`tecla tecla-nivel ${elegida === o ? 'enclavada' : ''}`} style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500 }} onClick={() => { suena.tecla(); onElegir(o) }}>
          <Led color={elegida === o ? 'gente' : 'nivel'} />
          {o}
        </button>
      ))}
    </div>
  )
}

/** 01 · ¿Repetirías con Ana? La única obligatoria; un toque pasa a la siguiente (R8 y R30 de conexión). */
export function Repetirias() {
  const navegar = useNavigate()
  const [r, setR] = useState<string>()
  return (
    <Movil cabecera={<Cabecera titulo="8:32 · CON ANA" />} pie={<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}><span className="eti eti-10 eti-3">1 TOQUE · LO DEMÁS ES OPCIONAL</span><button type="button" className="enlace">Algo no fue bien</button></div>}>
      <Privado>PRIVADO · ANA NO LO VE</Privado>
      <Titulo>¿Repetirías con Ana?</Titulo>
      <Texto>Si Ana y tú decís «Repetiría», os proponemos otra vez. Si no, nadie se entera.</Texto>
      <Respuestas opciones={['Repetiría', 'Mejor con otra persona', 'No era lo mío']} elegida={r} onElegir={(o) => { setR(o); setTimeout(() => navegar('/piloto/4/mas'), 400) }} />
    </Movil>
  )
}

const GRUPO = ['MARTA', 'CARLOS', 'ROCÍO', 'JAVI', 'LUCÍA']

/** 01b · ¿Volverías a este plan? (grupo, R29 de conexión). */
export function Volverias() {
  const navegar = useNavigate()
  const [r, setR] = useState<string>()
  const [con, setCon] = useState<string[]>([])
  return (
    <Movil
      cabecera={<Cabecera titulo="17:10 · CAMINATA" />}
      pie={
        <>
          <button type="button" className="enlace" style={{ alignSelf: 'center' }}>Algo no fue bien</button>
          <Tecla variante="principal" disabled={!r} onClick={() => navegar('/piloto/4/mas')}>Seguir</Tecla>
        </>
      }
    >
      <Privado>PRIVADO · NADIE VE TU RESPUESTA</Privado>
      <Titulo>¿Volverías a este plan?</Titulo>
      <Texto>Lucía, que lo organiza, solo ve cuántas personas volverían. Nunca quién.</Texto>
      <Respuestas opciones={['Repetiría', 'Mejor otro plan', 'No era lo mío']} elegida={r} onElegir={setR} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 14, borderTop: '1px solid var(--color-linea)', marginTop: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="eti">¿CON QUIÉN REPETIRÍAS?</span>
          <span className="eti eti-10 eti-3">OPCIONAL</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {GRUPO.map((p) => {
            const on = con.includes(p)
            return (
              <button key={p} type="button" aria-pressed={on} className={`tecla ${on ? 'enclavada' : ''}`} style={{ width: 'auto', height: 44, padding: '0 12px 0 6px', gap: 8 }} onClick={() => { suena.tecla(); setCon(on ? con.filter((x) => x !== p) : [...con, p]) }}>
                <span className="inicial" style={{ width: 30, height: 30 }}>{p[0]}</span>
                {p}
                <Led color={on ? 'gente' : 'apagado'} tam={7} />
              </button>
            )
          })}
        </div>
        <Texto tenue>Si alguien también te elige, más adelante os proponemos quedar en pareja.</Texto>
      </div>
    </Movil>
  )
}

/** 02 · Compatibilidad (cinco teclas) y sellos: opcional, con «SALTAR». */
export function Mas() {
  const navegar = useNavigate()
  const grupo = usePiloto((s) => s.modo) === 'grupo'
  const [nota, setNota] = useState<number>()
  const [sellos, setSellos] = useState<NombreSello[]>([])
  const seguir = () => navegar('/piloto/4/pregunta')
  return (
    <Movil cabecera={<Cabecera titulo={grupo ? 'OPCIONAL · CAMINATA' : 'OPCIONAL · CON ANA'} />} pie={<><Tecla onClick={seguir}>Saltar</Tecla><Tecla variante="principal" onClick={seguir}>Seguir</Tecla></>}>
      <Titulo>Si quieres, un poco más</Titulo>
      <Texto>Dos toques y listo. O sáltalo.</Texto>
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10 }}>
        <span className="eti">¿CÓMO ENCAJASTEIS?</span>
        <Privado>PRIVADO</Privado>
      </div>
      <div role="radiogroup" aria-label="¿Cómo encajasteis? Del 1 (poco) al 5 (mucho)" style={{ display: 'flex', gap: 8 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={nota === n} className={`tecla ${nota === n ? 'enclavada' : ''}`} style={{ height: 52, flexDirection: 'column', gap: 4, padding: 0, fontSize: 14 }} onClick={() => { suena.tecla(); setNota(n) }}>
            {nota === n && <Led color="gente" tam={7} />}
            {n}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span className="eti eti-10 eti-3">POCO</span>
        <span className="eti eti-10 eti-3">MUCHO</span>
      </div>
      <Texto tenue>Solo sirve para proponerte gente. {grupo ? 'Nadie' : 'Ana no'} lo ve.</Texto>
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 14, borderTop: '1px solid var(--color-linea)' }}>
        <span className="eti">{grupo ? 'UN SELLO PARA LUCÍA' : 'UN SELLO PARA ANA'}</span>
        <span className="eti eti-10 eti-3">{sellos.length} DE 3</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {SELLOS.map((s) => (
          <SelloElegible key={s} nombre={s} elegido={sellos.includes(s)} desactivado={sellos.length >= 3} onCambio={(v) => setSellos((a) => (v ? [...a, s] : a.filter((x) => x !== s)))} />
        ))}
      </div>
      <Texto tenue>Solo en positivo. {grupo ? 'Lucía los ve cuando también valore' : 'Ana los ve cuando también valore'}, o a las 48&nbsp;h.</Texto>
    </Movil>
  )
}

/** 03 · Una pregunta de la ficha (opcional, R17 de conexión). */
export function Pregunta() {
  const navegar = useNavigate()
  const [r, setR] = useState<string>()
  return (
    <Movil cabecera={<Cabecera titulo="UNA PREGUNTA · OPCIONAL" />} pie={<Tecla onClick={() => navegar('/piloto/4/hecho')}>Saltar</Tecla>}>
      <Privado>PARA TU FICHA · SE CAMBIA EN «YO»</Privado>
      <Titulo>Después de entrenar…</Titulo>
      <Texto>Así te proponemos gente que lo vive igual.</Texto>
      <Respuestas opciones={['Un café', 'Depende', 'A lo mío']} elegida={r} onElegir={(o) => { setR(o); setTimeout(() => navegar('/piloto/4/hecho'), 400) }} />
    </Movil>
  )
}

/** 04 · Hecho. No dice nada de la otra persona. */
export function Hecho() {
  const navegar = useNavigate()
  const anaRepetiria = usePiloto((s) => s.anaRepetiria && s.modo === 'pareja')
  const [aviso, setAviso] = useState(false)
  useEffect(() => {
    if (!anaRepetiria) return
    const id = setTimeout(() => {
      setAviso(true)
      suena.acorde()
    }, 4000)
    return () => clearTimeout(id)
  }, [anaRepetiria])
  return (
    <Movil
      aviso={aviso ? <AvisoMovil cuando={`${MARCA.toUpperCase()} · AHORA`} onToque={() => navegar('/piloto/4/si-mutuo')}>Ana también repetiría.</AvisoMovil> : undefined}
      cabecera={<Cabecera titulo="8:34 · CON ANA" />}
      pie={<><Tecla onClick={() => navegar('/piloto/1/cerca')}>Volver a Cerca</Tecla><Tecla variante="principal" onClick={() => navegar('/piloto/1/cerca')}>Ver el plan</Tecla></>}
    >
      <Titulo>Hecho.</Titulo>
      <Texto>Lo que has contestado solo lo ves tú. Si hay algo, te avisamos.</Texto>
      <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
        {[['13', 'SESIONES HECHAS'], ['30', 'MINUTOS HOY']].map(([c, e]) => (
          <div key={e} className="modulo" style={{ flex: 1 }}>
            <span className="cifra" style={{ fontSize: 36 }}>{c}</span>
            <span className="eti eti-10 eti-3">{e}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10 }}>
        <span className="eti">ESTA SEMANA, CERCA DE TI</span>
        <span className="eti eti-10 eti-3">EN TU HORARIO</span>
      </div>
      <TarjetaPlan plan={funcional} />
    </Movil>
  )
}

/** 05 · Sí mutuo: la misma hora y el mismo sitio a un toque; ya se puede compartir el teléfono (R6). */
export function SiMutuo() {
  const navegar = useNavigate()
  return (
    <Movil cabecera={<Cabecera titulo="CON ANA" />} pie={<><Tecla onClick={() => navegar('/piloto/2/otro-dia')}>Otra hora</Tecla><Tecla variante="principal" onClick={() => { suena.acorde(); navegar('/piloto/2/proximo') }}>Repetir · vie 8:00</Tecla></>}>
      <Titulo>Ana también repetiría.</Titulo>
      <Texto>Misma hora y mismo sitio, a un toque. Ana lo acepta o propone otra.</Texto>
      <div className="modulo" style={{ gap: 12 }}>
        <span className="eti eti-10 eti-3">LA MISMA QUEDADA, UNA SEMANA DESPUÉS</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-tiempo)' }} />Viernes 4 · 8:00</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-lugar)' }} />Junto al cartel de las máquinas · Dehesa</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15 }}><span aria-hidden style={{ width: 8, height: 8, background: 'var(--color-gente)' }} />Fuerza en las máquinas · 30 min</span>
      </div>
      <span style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <LockOpen size={14} strokeWidth={1.5} aria-hidden style={{ marginTop: 4, flexShrink: 0 }} />
        <Texto>Desde ahora, Ana y tú podéis daros el teléfono o el correo en el chat.</Texto>
      </span>
    </Movil>
  )
}

/** 06 · Sellos en «Yo» (48 h). Aquí vive también la tecla de sonido del piloto. */
export function Sellos() {
  const navegar = useNavigate()
  const [sonido, setSonido] = useSonido()
  return (
    <Movil
      cabecera={<Cabecera titulo="YO · SELLOS" />}
      nav="YO"
      pie={
        <>
          <Tecla led="apagado" enclavada={sonido} onClick={() => setSonido(!sonido)}>{sonido ? 'Sonido' : 'Sin sonido'}</Tecla>
          <Tecla variante="principal" onClick={() => navegar('/piloto/4/organiza')}>Ver mi perfil</Tecla>
        </>
      }
    >
      <Titulo>Tienes dos sellos nuevos</Titulo>
      <Texto>De tu sesión del viernes con Ana. Se publican cuando las dos personas han valorado, o a las&nbsp;48&nbsp;h.</Texto>
      <span className="eti" style={{ paddingTop: 6 }}>NUEVOS</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Sello nombre="PUNTUAL" recuento="+1" />
        <Sello nombre="BUENA CONVERSACIÓN" recuento="+1" />
      </div>
      <span className="eti" style={{ paddingTop: 14, borderTop: '1px solid var(--color-linea)' }}>TUS SELLOS</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Sello nombre="PUNTUAL" recuento={9} />
        <Sello nombre="BUENA CONVERSACIÓN" recuento={4} />
        <Sello nombre="ME MOTIVÓ" recuento={3} />
        <Sello nombre="BUEN HUMOR" recuento={2} />
      </div>
      <Texto tenue>Solo existen sellos en positivo.</Texto>
    </Movil>
  )
}

/** 07 · Quien organiza: un total privado, sin denominador y solo con 4 respuestas o más (R29). */
export function Organiza() {
  return (
    <Movil cabecera={<Cabecera titulo="TU PLAN · CAMINATA" />} pie={<Tecla variante="principal" onClick={() => suena.acorde()}>Repetir el plan</Tecla>}>
      <Titulo>Caminata por el pinar</Titulo>
      <Texto>Solo tú ves este total. Sale cuando han contestado al menos 4 personas, para que no se pueda adivinar quién contestó qué.</Texto>
      <Pantalla etiqueta="SOLO LO VES TÚ" contador="VIE · 17:10">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
          <span className="cifra" style={{ fontSize: 72, color: 'var(--color-pantalla-texto)' }}>6</span>
          <span className="eti eti-11" style={{ color: 'var(--color-pantalla-texto-2)', paddingBottom: 6 }}>VOLVERÍAN</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }} aria-hidden>
          {Array.from({ length: 6 }, (_, i) => <span key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: 'var(--color-gente)', boxShadow: 'var(--brillo-led)' }} />)}
        </div>
      </Pantalla>
      <Texto tenue>«Repetir el plan» lo publica a la misma hora la semana que viene. Te avisamos de quién se apunta, como siempre.</Texto>
    </Movil>
  )
}
