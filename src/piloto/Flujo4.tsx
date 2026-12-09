import { useState } from 'react'
import { useDemo } from './demoEstado'
import { datosReales, errorNombre, limpiarNombre, MAX_NOMBRE, modoDatos, TEXTO_ERROR_NOMBRE, type ErrorNombre } from '@/lib/datos'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight, Lock, LockOpen } from 'lucide-react'
import { AnilloSemana, Canales, Interruptor, Led, Pantalla, Pase, Sello, SelloElegible, SELLOS, suena, TarjetaPlan, Tecla, useSonido, type NombreSello } from '@/ds'
import { lecturaSemanal } from './lecturas'
import { usePiloto, type PreguntaFicha } from './estado'
import { PLANES } from './datos'
import { Cabecera, Movil, Texto, Titulo } from './ui'
import { Campo } from '@/ds'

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
    <Movil cabecera={<Cabecera titulo="8:32 · CON ANA" />} pie={<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}><span className="eti eti-10 eti-3">1 TOQUE · LO DEMÁS ES OPCIONAL</span></div>}>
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

/** 03 · Una pregunta de la ficha (opcional, R17 de conexión). Cuatro teclas, sin campo de texto (R25). */
export function Pregunta() {
  const navegar = useNavigate()
  const [r, setR] = useState<string>()
  return (
    <Movil cabecera={<Cabecera titulo="UNA PREGUNTA · OPCIONAL" />} pie={<Tecla onClick={() => navegar('/piloto/4/hecho')}>Saltar</Tecla>}>
      <Privado>PARA TU FICHA · SE CAMBIA EN «YO»</Privado>
      <Titulo>Después de entrenar…</Titulo>
      <Texto>Así te proponemos gente que lo vive igual.</Texto>
      <Respuestas opciones={['Un café', 'Un paseo', 'Depende', 'A lo mío']} elegida={r} onElegir={(o) => { setR(o); const { ficha, set } = usePiloto.getState(); set({ ficha: { ...ficha, despues: o.toUpperCase() } }); setTimeout(() => navegar('/piloto/4/hecho'), 400) }} />
    </Movil>
  )
}

/**
 * 04 · Hecho. No dice nada de la otra persona. Cifras: sesiones, personas distintas y reencuentros (los minutos de hoy
 * ya están en «Lo que te llevas»); una lectura semanal con el anillo de la semana; y el plan que mejor encaja.
 */
export function Hecho() {
  const navegar = useNavigate()
  const sesiones = usePiloto((s) => s.sesiones)
  const lectura = lecturaSemanal(sesiones)
  // Sin aviso dibujado (R26 de Instrumento): «Ana también repetiría» se abre desde el panel de demo.
  return (
    <Movil
      cabecera={<Cabecera titulo="8:34 · CON ANA" />}
      pie={<><Tecla onClick={() => navegar('/piloto/1/cerca')}>Volver a Cerca</Tecla><Tecla variante="principal" onClick={() => navegar('/piloto/1/cerca')}>Ver el plan</Tecla></>}
    >
      <Titulo>Hecho.</Titulo>
      <Texto>Lo que has contestado solo lo ves tú. Si hay algo, te avisamos.</Texto>
      <div style={{ display: 'flex', gap: 8 }}>
        {[['13', 'SESIONES\nHECHAS'], ['5', 'PERSONAS\nDISTINTAS'], ['3', 'REENCUENTROS']].map(([c, e]) => (
          <div key={e} className="modulo" style={{ flex: 1, padding: 12, gap: 6 }}>
            <span className="cifra" style={{ fontSize: 32, lineHeight: '32px' }}>{c}</span>
            <span className="eti eti-10 eti-3" style={{ whiteSpace: 'pre-line', letterSpacing: '0.02em' }}>{e}</span>
          </div>
        ))}
      </div>
      {lectura && (
        <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <AnilloSemana minutos={105} />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
            <span className="eti eti-10 eti-3">ESTA SEMANA</span>
            <span className="texto" style={{ fontSize: 15, lineHeight: '21px', color: 'var(--color-tinta)' }}>{lectura.texto}</span>
            <a className="de-donde eti eti-10" href={lectura.fuente.url} target="_blank" rel="noopener noreferrer" aria-label={`¿De dónde sale? ${lectura.fuente.cita}`}>
              ¿DE DÓNDE SALE?
              <ChevronRight size={14} strokeWidth={1.5} aria-hidden />
            </a>
          </span>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 4 }}>
        <span className="eti">ESTA SEMANA, CERCA DE TI</span>
        <span className="eti eti-10 eti-3">EN TU HORARIO</span>
      </div>
      <TarjetaPlan plan={funcional} />
    </Movil>
  )
}

/**
 * 05 · Sí mutuo: los canales se juntan con el acorde; la quedada como pase (la única pantalla de la vista); el
 * teléfono y el correo, abiertos (R6). La misma hora y el mismo sitio, a un toque.
 */
export function SiMutuo() {
  const navegar = useNavigate()
  return (
    <Movil cabecera={<Cabecera titulo="CON ANA" />} pie={<><Tecla onClick={() => navegar('/piloto/2/otro-dia')}>Otra hora</Tecla><Tecla variante="principal" onClick={() => { suena.acorde(); navegar('/piloto/2/proximo') }}>Repetir · vie 8:00</Tecla></>}>
      <Canales juntar canales={[{ nombre: 'TÚ', on: true }, { nombre: 'ANA', on: true }]} />
      <Titulo>Ana también repetiría.</Titulo>
      <Pase cabecera="REENCUENTRO Nº 1" con="CON ANA" cuando="VIE 4 · 8:00" sitio="Junto al cartel de las máquinas · Dehesa" entreno="FUERZA EN LAS MÁQUINAS · 30 MIN" />
      <div className="modulo" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
        <LockOpen size={18} strokeWidth={1.5} aria-hidden style={{ flexShrink: 0, marginTop: 2 }} />
        <span className="texto" style={{ fontSize: 15, lineHeight: '21px', color: 'var(--color-tinta)' }}>Teléfono y correo, abiertos. Podéis daros el teléfono en el chat.</span>
      </div>
    </Movil>
  )
}

/** 06 · Sellos en «Yo» (48 h). El sonido vive en «Yo › Ajustes», que se abre con «AJUSTES» arriba (conexión v0.14). */
export function Sellos() {
  const navegar = useNavigate()
  return (
    <Movil
      cabecera={<Cabecera titulo="YO · SELLOS" menu={false} izquierda={<button type="button" className="tecla-cabecera" onClick={() => { suena.tecla(); navegar('/piloto/4/bloqueos') }}>BLOQUEOS</button>} derecha={<button type="button" className="tecla-cabecera" onClick={() => { suena.tecla(); navegar('/piloto/4/ajustes') }}>AJUSTES</button>} />}
      nav="YO"
      pie={<Tecla variante="principal" onClick={() => navegar('/piloto/4/organiza')}>Ver mi perfil</Tecla>}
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
      <FilaFicha />
    </Movil>
  )
}

/** La fila que abre «Yo › Tu ficha» (C3 de conexión). */
function FilaFicha() {
  const navegar = useNavigate()
  const respondidas = usePiloto((s) => Object.values(s.ficha).filter(Boolean).length)
  return (
    <button type="button" className="fila-ficha" onClick={() => { suena.tecla(); navegar('/piloto/4/ficha') }}>
      <span className="eti">TU FICHA</span>
      <span className="eti eti-10 eti-3">{respondidas} DE {PREGUNTAS_FICHA.length} RESPONDIDAS ›</span>
    </button>
  )
}

const PREGUNTAS_FICHA: { id: PreguntaFicha; titulo: string; opciones: string[] }[] = [
  { id: 'tipo', titulo: 'TU TIPO DE COMPAÑERO', opciones: ['ALONDRA', 'BÚHO', 'INTERMEDIO'] },
  { id: 'despues', titulo: 'DESPUÉS DE ENTRENAR', opciones: ['UN CAFÉ', 'UN PASEO', 'DEPENDE', 'A LO MÍO'] },
  { id: 'durante', titulo: 'MIENTRAS ENTRENAS', opciones: ['CHARLA', 'UN POCO', 'EN SILENCIO'] },
  { id: 'hora', titulo: 'LA HORA', opciones: ['PUNTUAL', 'MÁS O MENOS', 'LLEGO CUANDO LLEGO'] },
  { id: 'mueve', titulo: 'LO QUE TE MUEVE', opciones: ['REÍRME', 'SUPERARME', 'DESCONECTAR'] },
]

/**
 * 06c · Yo › Tu ficha: la ficha completa, todo opcional (C3 de conexión). Otro toque en la elegida la deja sin
 * responder. Las otras personas solo ven el tipo de compañero y lo que haces después (C8).
 */
export function Ficha() {
  const { ficha, set } = usePiloto()
  return (
    <Movil cabecera={<Cabecera atras="/piloto/4/sellos" titulo="YO · TU FICHA" menu={false} />}>
      <Titulo>Tu ficha</Titulo>
      <NombreEnFicha />
      <Texto tenue>Sirve para proponerte gente que lo vive igual. Las preguntas son opcionales y se cambian aquí. Otras personas ven tu tipo de compañero y lo que haces después.</Texto>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 6, paddingBottom: 20 }}>
        {PREGUNTAS_FICHA.map((p) => (
          <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="eti eti-10" style={{ color: 'var(--color-tinta-2)' }} id={`ficha-${p.id}`}>{p.titulo}</span>
            <div role="radiogroup" aria-labelledby={`ficha-${p.id}`} style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {p.opciones.map((o) => {
                const on = ficha[p.id] === o
                return (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    className={`tecla tecla-ficha ${on ? 'enclavada' : ''}`}
                    onClick={() => { suena.tecla(); set({ ficha: { ...ficha, [p.id]: on ? undefined : o } }) }}
                  >
                    {on && <Led color="gente" tam={7} />}
                    {o}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </Movil>
  )
}

/**
 * El nombre de pila en Yo › Tu ficha (app core 2.3). Sin tecla (R3 de Instrumento): se guarda al salir del campo si
 * es válido; si no, sale el error y se queda el nombre anterior.
 */
function NombreEnFicha() {
  const guardado = usePiloto((s) => s.nombrePila)
  const [nombre, setNombre] = useState(guardado)
  const [error, setError] = useState<ErrorNombre | null>(null)
  const demo = useDemo((s) => s.activo)
  const real = modoDatos() === 'real' && !demo
  const guardar = () => {
    const fallo = errorNombre(nombre)
    setError(fallo)
    if (fallo) return
    const limpio = limpiarNombre(nombre)
    setNombre(limpio)
    if (limpio === guardado) return
    usePiloto.getState().set({ nombrePila: limpio })
    // Si no se guarda, vuelve el nombre anterior, en el campo y en la tienda.
    if (real) void datosReales.cambiarNombre(limpio).catch(() => { usePiloto.getState().set({ nombrePila: guardado }); setNombre(guardado) })
  }
  return (
    <Campo
      etiqueta="Nombre de pila"
      autoComplete="given-name"
      maxLength={MAX_NOMBRE}
      value={nombre}
      onChange={(e) => { setNombre(e.target.value); setError(null) }}
      onBlur={guardar}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
      error={error ? TEXTO_ERROR_NOMBRE[error] : undefined}
    />
  )
}

/** 06b · Yo › Ajustes: la fila «SONIDO Y VIBRACIÓN» con su interruptor (R10 de Instrumento; spec del piloto). */
export function Ajustes() {
  const [sonido, setSonido] = useSonido()
  return (
    <Movil cabecera={<Cabecera atras="/piloto/4/sellos" titulo="YO · AJUSTES" menu={false} />} nav="YO">
      <Titulo>Ajustes</Titulo>
      <div className="modulo" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 10px 10px 14px' }}>
        <span className="eti">SONIDO Y VIBRACIÓN</span>
        <div style={{ width: 140 }}>
          <Interruptor compacto etiqueta="Sonido y vibración" opciones={['SÍ', 'NO']} valor={sonido ? 'SÍ' : 'NO'} onCambio={(v) => setSonido(v === 'SÍ')} />
        </div>
      </div>
      <Texto tenue>Clic de las teclas, acordes y la voz que cuenta. Nunca son la única señal. En iPhone, la app no puede vibrar; el sonido sigue.</Texto>
      {/* Yo › Ayuda › Normas (1.6 de app core). */}
      <span className="eti" style={{ paddingTop: 8 }}>AYUDA</span>
      <Link to="/piloto/4/normas" className="modulo fila-ayuda" onClick={() => suena.tecla()}>
        <span style={{ fontSize: 16 }}>Normas</span>
        <ChevronRight size={20} strokeWidth={1.5} aria-hidden />
      </Link>
    </Movil>
  )
}

/** 07 · Quien organiza: un total privado, sin denominador y solo con 4 respuestas o más (R29). */
export function Organiza() {
  return (
    <Movil cabecera={<Cabecera titulo="TU PLAN · CAMINATA" />} pie={<Tecla variante="principal" onClick={() => suena.acorde()}>Repetir · vie 17:10</Tecla>}>
      <Titulo>Caminata por el pinar</Titulo>
      <Texto>Sale con 4 respuestas o más.</Texto>
      <Pantalla etiqueta="SOLO LO VES TÚ" contador="VIE · 17:10">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
          <span className="cifra" style={{ fontSize: 72, color: 'var(--color-pantalla-texto)' }}>6</span>
          <span className="eti eti-11" style={{ color: 'var(--color-pantalla-texto-2)', paddingBottom: 6 }}>VOLVERÍAN</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }} aria-hidden>
          {Array.from({ length: 6 }, (_, i) => <span key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: 'var(--color-gente)', boxShadow: 'var(--brillo-led)' }} />)}
        </div>
      </Pantalla>
    </Movil>
  )
}
