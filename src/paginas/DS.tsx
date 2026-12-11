import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  AnilloCompartido, AnilloCuenta, AnilloFin, AnilloSemana, Campo, FiguraLuces, FilaEjercicio, Canales, Interruptor, Led, MedidorLed, Navegacion, Pase, Onda, Pantalla, Pestanas,
  POSES, Reputacion, Sello, SelloComprobada, SelloElegible, SELLOS, SelectorCuando, SenalEncuentro, suena, TarjetaEjercicio, TarjetaPlan, Tecla, TeclaSeleccion,
  useMovimientoReducido, useSonido, type Cuando, type Destino, type NombreSello, type Tramo,
} from '@/ds'
import { encuadrar, type Pose } from '@/ds/figura'
import zancadaBanco from '../../design/instrumento/poses/zancada-banco_estandar_lado.pose.json'
import pesoMuertoUnaPierna from '../../design/instrumento/poses/peso-muerto-una-pierna_libre_lado.pose.json'
import { encuadreComo } from '@/ds/poses'
import { MARCA } from '@/lib/marca'

const zancada = zancadaBanco as unknown as Pose
const pesoMuerto = pesoMuertoUnaPierna as unknown as Pose

const ENTRENO: Tramo[] = [
  { nombre: 'Calentar', minutos: 5, intensidad: 2 },
  { nombre: 'Fuerza', minutos: 15, intensidad: 4, principal: true },
  { nombre: 'Reto', minutos: 5, intensidad: 5 },
  { nombre: 'Estirar', minutos: 5, intensidad: 1 },
]
const PATRON = [0, 1, 5, 9, 13, 14, 19, 22, 25, 30, 33, 36]

function Seccion({ id, titulo, codigo, children, nota }: { id: string; titulo: string; codigo: string; children: ReactNode; nota?: string }) {
  return (
    <section id={id} style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 28, borderTop: '1px solid var(--color-linea)' }}>
      <header style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <h2 className="titulo" style={{ fontSize: 28, lineHeight: '30px' }}>{titulo}</h2>
        <span className="eti eti-10 eti-3">{codigo}</span>
      </header>
      {children}
      {nota && <p className="texto texto-3">{nota}</p>}
    </section>
  )
}

function Estado({ nombre, children }: { nombre: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {children}
      <span className="eti eti-10 eti-3" style={{ borderTop: '1px solid var(--color-linea)', paddingTop: 6, textAlign: 'center' }}>{nombre}</span>
    </div>
  )
}

const Rejilla = ({ children, min = 150 }: { children: ReactNode; min?: number }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))`, gap: 16 }}>{children}</div>
)

const COLORES = [
  ['--color-aluminio', 'Aluminio · fondo'], ['--color-aluminio-claro', 'Aluminio claro'], ['--color-aluminio-pulsado', 'Aluminio pulsado'],
  ['--color-linea', 'Línea'], ['--color-pista', 'Pista'], ['--color-tinta', 'Tinta'], ['--color-tinta-2', 'Tinta 2'], ['--color-tinta-3', 'Tinta 3'],
  ['--color-pantalla', 'Pantalla'], ['--color-pantalla-texto', 'Luz de pantalla'], ['--color-luz-apagada-pantalla', 'Luz apagada'],
  ['--color-tiempo', 'Tiempo'], ['--color-tiempo-pantalla', 'Tiempo sobre pantalla'], ['--color-lugar', 'Lugar'], ['--color-nivel', 'Nivel'], ['--color-gente', 'Gente · ahora'], ['--color-error', 'Error'],
] as const

export default function DS() {
  const [sonido, setSonido] = useSonido()
  const reducido = useMovimientoReducido()
  const hoy = useMemo(() => new Date(), [])
  const [cuando, setCuando] = useState<Cuando>({ dias: [], rango: null })
  const [variante, setVariante] = useState('LIBRE')
  const [pestana, setPestana] = useState('VIE')
  const [destino, setDestino] = useState<Destino>('CERCA')
  const [minuto, setMinuto] = useState(11)
  const [sellos, setSellos] = useState<NombreSello[]>(['PUNTUAL'])
  const [senal, setSenal] = useState(false)
  const [cuenta, setCuenta] = useState(18)
  const [corre, setCorre] = useState(false)
  const [eleccion, setEleccion] = useState('HORA')
  const [mitades, setMitades] = useState<[boolean, boolean]>([true, false])
  const [repMedidor, setRepMedidor] = useState(0)

  useEffect(() => {
    if (!corre) return
    const id = setInterval(() => {
      setCuenta((c) => {
        if (c <= 1) {
          setCorre(false)
          suena.fin()
          return 0
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [corre])

  const lado = POSES.sentadilla_lado
  const frente = POSES.sentadilla_frente
  const ePareja = encuadrar(lado, 150, 170)
  const silla = POSES.sentadilla_silla
  const eSilla = encuadreComo(ePareja, silla, 150)
  const planes = (cuando.dias.length ? 2 : 3) - (cuando.rango ? 1 : 0)

  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: '24px 16px 120px', display: 'flex', flexDirection: 'column', gap: 28 }}>
      <header style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Link to="/" className="eti eti-10 eti-3" style={{ textDecoration: 'none', minHeight: 44, display: 'flex', alignItems: 'center' }}>← {MARCA.toUpperCase()}</Link>
        <h1 className="titulo" style={{ fontSize: 56, lineHeight: '56px', letterSpacing: '-0.03em' }}>Instrumento</h1>
        <p className="texto">El sistema de diseño en código, para comparar con la página «DS · Instrumento» de Paper. Todo se puede tocar y suena.</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ width: 180 }}>
            <Tecla led="apagado" enclavada={sonido} onClick={() => setSonido(!sonido)}>{sonido ? 'Sonido' : 'Sin sonido'}</Tecla>
          </div>
          <span className="eti eti-10 eti-3">{reducido ? 'MOVIMIENTO REDUCIDO · ACTIVO' : 'MOVIMIENTO · NORMAL'}</span>
        </div>
      </header>

      <Seccion id="tokens" titulo="Tokens" codigo="F · TOKENS · UN COLOR, UNA FUNCIÓN · R1">
        <Rejilla min={120}>
          {COLORES.map(([t, n]) => (
            <div key={t} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ height: 56, background: `var(${t})`, border: '1px solid var(--color-linea)', borderRadius: 'var(--radio-tecla)' }} />
              <span className="eti eti-10">{n}</span>
              <span className="eti eti-10 eti-3" style={{ textTransform: 'none' }}>{t}</span>
            </div>
          ))}
        </Rejilla>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="titulo" style={{ fontSize: 56, lineHeight: '56px' }}>Título 56</span>
          <span className="titulo">Título 31 · Archivo 250</span>
          <span className="cifra" style={{ fontSize: 76 }}>0:18</span>
          <p className="texto">Texto 16 · Archivo 400 · interlineado 1,45. Ves quién entrena cerca de ti.</p>
          <span className="eti eti-11">ETIQUETA · MARTIAN MONO 500</span>
        </div>
      </Seccion>

      <Seccion id="tecla" titulo="Tecla" codigo="C · TECLA · RADIO 6 · AL PULSAR BAJA 3 PX EN 60 MS" nota="Una sola tecla negra por pantalla. Foco con el teclado (Tab): anillo de 2 px en tinta. Enclavada: aluminio pulsado y LED en el color de su función.">
        <Rejilla>
          <Estado nombre="PRINCIPAL · REPOSO"><Tecla variante="principal">Empezar</Tecla></Estado>
          <Estado nombre="PRINCIPAL · PULSADA"><Tecla variante="principal" forzarPulsada>Empezar</Tecla></Estado>
          <Estado nombre="PRINCIPAL · DESACTIVADA"><Tecla variante="principal" disabled>Empezar</Tecla></Estado>
          <Estado nombre="SECUNDARIA · REPOSO"><Tecla>Otro</Tecla></Estado>
          <Estado nombre="SECUNDARIA · PULSADA"><Tecla forzarPulsada>Otro</Tecla></Estado>
          <Estado nombre="SECUNDARIA · DESACTIVADA"><Tecla disabled>Otro</Tecla></Estado>
          <Estado nombre="CON LED"><Tecla led="gente">Voz</Tecla></Estado>
          <Estado nombre="ENCLAVADA · NARANJA"><Tecla led="apagado" enclavada>Libre</Tecla></Estado>
          <Estado nombre="ENCLAVADA · TIEMPO"><Tecla led="tiempo" enclavada>Tarde</Tecla></Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="tecla-seleccion" titulo="Tecla de selección" codigo="C · TECLA DE SELECCIÓN · LED ARRIBA, CENTRADO · ETIQUETA DEBAJO · R19" nota="La misma en el Selector de cuándo (días y atajos), en Cerca y en «Proponer otra cosa». Elegida: aluminio pulsado y LED en el color de su función. Dos teclas en una fila: 50/50 y 58 de alto.">
        <Rejilla min={330}>
          <Estado nombre="ELECCIÓN · ¿QUÉ CAMBIAS?">
            <div style={{ display: 'flex', gap: 6 }}>
              {['HORA', 'SITIO', 'EJERCICIO'].map((e) => (
                <TeclaSeleccion key={e} etiqueta={e} led={e === 'HORA' ? 'tiempo' : 'gente'} elegida={eleccion === e} onElegir={() => setEleccion(e)} />
              ))}
            </div>
          </Estado>
          <Estado nombre="DÍAS · PASADO · HOY · ELEGIDO">
            <div style={{ display: 'flex', gap: 4 }}>
              <TeclaSeleccion etiqueta="X" numero={25} apagada />
              <TeclaSeleccion etiqueta="J" numero={26} hoy />
              <TeclaSeleccion etiqueta="V" numero={27} elegida />
              <TeclaSeleccion etiqueta="S" numero={28} />
            </div>
          </Estado>
          <Estado nombre="DOS TECLAS EN UNA FILA · 50/50 · 58">
            <div className="teclas-fila">
              <Tecla>Silenciar</Tecla>
              <Tecla variante="principal" icono={<span />}>Colgar</Tecla>
            </div>
          </Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="pantalla" titulo="Pantalla" codigo="C · PANTALLA · LO QUE DICE LA MÁQUINA · UNA POR VISTA">
        <Rejilla min={300}>
          <Estado nombre="PROPUESTA">
            <Pantalla etiqueta="PROPUESTA PARA EL VIERNES" contador="01/03">
              <h3 className="pantalla-titulo">Funcional<br />en pareja</h3>
              <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>25 MIN · EN FORMA<br />CUERPO COMPLETO · PAREJA</span>
              <p className="texto">El martes hiciste fuerza y el viernes vas con Ana. Este se hace mejor de dos en dos.</p>
            </Pantalla>
          </Estado>
          <Estado nombre="EJERCICIO ACTUAL">
            <Pantalla etiqueta="TÚ + ANA · A LA VEZ" contador="POR PIERNA">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <h3 className="pantalla-titulo">Sentadilla<br />búlgara</h3>
                <span style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
                  <span className="cifra" style={{ fontSize: 76, color: 'var(--color-gente)' }}>10</span>
                  <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)', paddingBottom: 8 }}>REPS</span>
                </span>
              </div>
              <p className="texto">Mismo ritmo, cada cual a su nivel.</p>
            </Pantalla>
          </Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="campo" titulo="Campo" codigo="C · CAMPO · ALTO 56 · RADIO 6">
        <Rejilla min={240}>
          <Estado nombre="REPOSO"><Campo etiqueta="Tu correo" placeholder="nombre@correo.es" type="email" /></Estado>
          <Estado nombre="RELLENO"><Campo etiqueta="¿En qué zona estás?" defaultValue="Pinar de Las Rozas" /></Estado>
          <Estado nombre="ERROR"><Campo etiqueta="Código postal" defaultValue="2823" error="Son 5 cifras." inputMode="numeric" /></Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="interruptor" titulo="Interruptor" codigo="C · INTERRUPTOR · VARIANTE POR SU NOMBRE · R14 · R19">
        <Interruptor etiqueta="Tu variante" opciones={['A LA SILLA', 'LIBRE', 'CON PESO']} valor={variante} onCambio={setVariante} />
      </Seccion>

      <Seccion id="navegacion" titulo="Pestañas y navegación" codigo="C · PESTAÑAS · CM · NAVEGACIÓN · 64 + SAFE AREA">
        <Pestanas etiqueta="Mi semana" items={['HOY', 'VIE', 'SÁB', 'DOM', 'LUN', 'MAR']} activa={pestana} onCambio={setPestana} />
        <div style={{ border: '1px solid var(--color-linea)', borderRadius: 'var(--radio-modulo)', overflow: 'clip' }}>
          <Navegacion activo={destino} onCambio={setDestino} />
        </div>
      </Seccion>

      <Seccion id="selector" titulo="Selector de cuándo" codigo="C · SELECTOR DE CUÁNDO · DÍAS EN TECLAS · HORAS EN AZUL TIEMPO" nota="Arrastra sobre la franja para pintar el rango; un toque marca la hora más cercana. Los atajos son la alternativa accesible.">
        <div style={{ maxWidth: 380 }}>
          <SelectorCuando hoy={hoy} valor={cuando} onCambio={setCuando} planes={Math.max(1, planes)} />
        </div>
      </Seccion>

      <Seccion id="tarjeta-plan" titulo="Tarjeta de plan" codigo="C · TARJETA DE PLAN · FIGURA QUIETA">
        <Rejilla min={330}>
          <Estado nombre="PAREJA"><TarjetaPlan plan={{ cuando: 'VIE · 8:00', minutos: 6, titulo: 'Fuerza en las máquinas', sitio: 'Dehesa', gente: ['A'], quien: 'CON ANA', nivel: 'EN FORMA', pose: lado }} /></Estado>
          <Estado nombre="GRUPO"><TarjetaPlan plan={{ cuando: 'SÁB · 9:00', minutos: 12, titulo: 'Funcional municipal', sitio: 'Parque de Lisboa', gente: ['M'], quien: 'CLASE GUIADA · 8 DE 12', nivel: 'EN MARCHA', pose: frente }} /></Estado>
          <Estado nombre="FUERA DE TU HORARIO"><TarjetaPlan plan={{ cuando: 'HOY · 16:30', minutos: 8, titulo: 'Fuerza en el pinar', sitio: 'Dehesa', gente: ['L'], quien: 'LUCÍA ORGANIZA · 3 DE 6', nivel: 'ACTIVO', pose: lado, fuera: true }} /></Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="tarjeta-ejercicio" titulo="Tarjeta de ejercicio" codigo="C · TARJETA DE EJERCICIO · FICHA DEL ENTRENO" nota="Toca la pantalla negra para repetir. Cámara lenta, a la mitad.">
        <Rejilla min={320}>
          <Estado nombre="REPOSO · FOTOGRAMA CLAVE">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <FilaEjercicio nombre="Sentadilla con peso" dosis="3 × 10 · CADA CUAL SU VARIANTE" pose={lado} />
              <FilaEjercicio nombre="Sentadilla de frente" dosis="3 × 10" pose={frente} />
            </div>
          </Estado>
          <Estado nombre="ABIERTA">
            <TarjetaEjercicio
              poses={{ lado, frente }}
              consigna="Rodilla en la línea del pie"
              variantes={[
                { quien: 'Tú', inicial: 'TÚ', nombre: 'Con peso', consigna: 'Baja como si te sentaras, pecho alto, rodillas en la línea del pie.' },
                { quien: 'Ana', inicial: 'A', nombre: 'A la silla', consigna: 'Baja hasta rozar la silla y sube empujando el suelo.' },
              ]}
            />
          </Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="figura" titulo="Figura de luces" codigo="C · FIGURA DE LUCES · SIEMPRE SOBRE PANTALLA · R16" nota="Poses reales (sentadilla_estandar_lado y sentadilla_estandar_frente) en canvas. Quieta en la lista, una repetición en la tarjeta, en bucle durante el entreno. En pareja, Ana con la pose propia de «a la silla».">
        <Rejilla min={170}>
          {[
            ['FRENTE · BUCLE', <FiguraLuces key="a" pose={frente} modo="bucle" ancho={160} alto={200} malla />],
            ['LADO · BUCLE', <FiguraLuces key="b" pose={lado} modo="bucle" ancho={160} alto={200} malla />],
            ['LADO · QUIETA', <FiguraLuces key="c" pose={lado} ancho={160} alto={200} malla />],
            ['REDUCIDO · ARRIBA', <FiguraLuces key="d" pose={lado} fotograma={0} ancho={160} alto={200} malla />],
            ['REDUCIDO · ABAJO', <FiguraLuces key="e" pose={lado} fotograma={lado.fotogramaClave} ancho={160} alto={200} malla />],
          ].map(([n, f]) => (
            <Estado key={n as string} nombre={n as string}>
              <div className="pantalla" style={{ padding: 6, alignItems: 'center' }}>{f}</div>
            </Estado>
          ))}
        </Rejilla>
        <Estado nombre="EN PAREJA · TÚ CON PESO · ANA A LA SILLA">
          <div className="pantalla" style={{ flexDirection: 'row', justifyContent: 'center', gap: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <FiguraLuces pose={lado} modo="bucle" ancho={150} alto={170} encuadre={ePareja} />
              <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>TÚ · CON PESO</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <FiguraLuces pose={silla} fotograma={silla.fotogramaClave} ancho={150} alto={170} encuadre={eSilla} silla />
              <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>ANA · A LA SILLA</span>
            </div>
          </div>
        </Estado>
        <Rejilla min={170}>
          {[['DE UNA PIERNA · ZANCADA CON BANCO', zancada], ['DE UNA PIERNA · PESO MUERTO', pesoMuerto]].map(([n, p]) => (
            <Estado key={n as string} nombre={n as string}>
              <div className="pantalla" style={{ padding: 6, alignItems: 'center' }}><FiguraLuces pose={p as Pose} modo="bucle" ancho={160} alto={200} malla /></div>
            </Estado>
          ))}
        </Rejilla>
      </Seccion>

      <Seccion id="onda" titulo="Onda" codigo="C · ONDA · LA SESIÓN · R20 · SOBRE ALUMINIO, DE BORDE A BORDE" nota="Media y cortada por tramos, la única forma (Instrumento v0.18): base recta abajo, solo el contorno de arriba sube con la intensidad y 3 px de aluminio entre tramos. Con movimiento reducido, la aguja salta de tramo en tramo.">
        <Rejilla min={340}>
          <Estado nombre="PLAN"><Onda tramos={ENTRENO} modo="plan" /></Estado>
          <Estado nombre={`DURANTE · MINUTO ${minuto}`}>
            <Onda tramos={ENTRENO} modo="durante" minuto={minuto} />
            <input type="range" min={0} max={30} value={minuto} onChange={(e) => setMinuto(+e.target.value)} aria-label="Minuto" style={{ accentColor: 'var(--color-tinta)', minHeight: 44 }} />
          </Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="anillo" titulo="Anillo de luces" codigo="C · ANILLO · GRABADORA · SEÑAL · FIN" nota="Cuenta atrás: se apaga una luz por segundo y la naranja marca el ahora. Señal de encuentro: 40 luces; el mismo patrón, el mismo acorde y la misma vibración en los dos móviles.">
        <Rejilla min={210}>
          <Estado nombre="SOBRE ALUMINIO">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <AnilloCuenta total={30} quedan={cuenta} />
              <div style={{ display: 'flex', gap: 8, width: '100%' }}>
                <Tecla led={corre ? 'gente' : 'apagado'} onClick={() => setCorre((c) => !c)}>{corre ? 'Pausa' : 'Seguir'}</Tecla>
                <Tecla onClick={() => { setCuenta(18); setCorre(false) }}>0:18</Tecla>
              </div>
            </div>
          </Estado>
          <Estado nombre="SOBRE PANTALLA">
            <div className="pantalla" style={{ alignItems: 'center' }}><AnilloCuenta total={30} quedan={cuenta} superficie="pantalla" diametro={150} /></div>
          </Estado>
          <Estado nombre="GRABADORA · 40 LUCES · 0:20">
            <div style={{ display: 'flex', justifyContent: 'center' }}><AnilloCuenta total={20} quedan={13} luces={40} /></div>
          </Estado>
          <Estado nombre={senal ? 'SEÑAL · EL MISMO PATRÓN' : 'SEÑAL · ESPERANDO'}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <SenalEncuentro patron={senal ? PATRON : null} titulo={senal ? 'Ana está aquí' : 'Estás aquí'} subtitulo={senal ? 'EL MISMO PATRÓN' : 'ESPERANDO A ANA'} />
              <Tecla led={senal ? 'gente' : 'apagado'} onClick={() => { const s = !senal; setSenal(s); if (s) suena.senal([60, 80, 60, 80, 200]) }}>{senal ? 'Otra vez' : 'Ana llega'}</Tecla>
            </div>
          </Estado>
          <Estado nombre="FIN DEL ENTRENO">
            <div style={{ display: 'flex', justifyContent: 'center' }}><AnilloFin cifra="30" etiqueta="MINUTOS CON ANA" /></div>
          </Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="sello-comprobada" titulo="Sello comprobada" codigo="C · SELLO COMPROBADA · FONDO GENTE · TEXTO EN TINTA (R2) · SOLO EN POSITIVO" nota="Sustituye al texto «IDENTIDAD COMPROBADA» con su check en todas partes. Quien no ha comprobado su identidad no muestra nada (R18).">
        <Rejilla min={240}>
          <Estado nombre="NORMAL · JUNTO A UN NOMBRE">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44 }}><span style={{ fontSize: 16 }}>Ana</span><SelloComprobada /></span>
          </Estado>
          <Estado nombre="GRANDE · IDENTIDAD COMPROBADA">
            <span style={{ display: 'flex', alignItems: 'center', minHeight: 44 }}><SelloComprobada grande /></span>
          </Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="anillo-compartido" titulo="Anillo compartido" codigo="C · ANILLO · DOS MITADES · ENTRENAR POR TU CUENTA · R35 DE CONEXIÓN" nota="Cada mitad se enciende cuando esa persona completa su parte; el anillo se cierra con las dos.">
        <Rejilla min={210}>
          <Estado nombre={`${Number(mitades[0]) + Number(mitades[1])} DE 2`}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <AnilloCompartido tu={mitades[0]} otra={mitades[1]} nombre="Ana" />
              <div className="teclas-fila" style={{ width: '100%' }}>
                <Tecla led={mitades[0] ? 'gente' : 'apagado'} enclavada={mitades[0]} onClick={() => setMitades(([t, o]) => [!t, o])}>Tú</Tecla>
                <Tecla led={mitades[1] ? 'gente' : 'apagado'} enclavada={mitades[1]} onClick={() => setMitades(([t, o]) => [t, !o])}>Ana</Tecla>
              </div>
            </div>
          </Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="medidor-led" titulo="Medidor LED" codigo="C · MEDIDOR LED · SOBRE PANTALLA · 8 LUCES · ETIQUETA DEBAJO" nota="En «Lo que pasa dentro» (R37 de conexión). Compara la dosis de hoy con la del estudio, nunca una medida tuya, y lleva su etiqueta visible. Se enciende una sola vez, de izquierda a derecha; varios, uno tras otro, y todos en menos de 5 s (R23). Con movimiento reducido, el fotograma final (R24).">
        <section key={repMedidor} className="pantalla sobre-pantalla" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 28 }}>
          <MedidorLed nivel={5} etiqueta="Endocannabinoides" leyenda="30 DE 45 MIN" />
          <MedidorLed nivel={3} etiqueta="Moveros a la vez" leyenda="18 DE 45 MIN" retraso={1000} />
          <MedidorLed nivel={8} etiqueta="Aire libre" leyenda="5 DE 5 MIN" retraso={1600} />
        </section>
        <div className="teclas-fila"><Tecla icono="play" onClick={() => setRepMedidor((r) => r + 1)}>Otra vez</Tecla></div>
      </Seccion>

      <Seccion id="canales" titulo="Canales" codigo="C · CANALES · TÚ Y LA OTRA PERSONA · UN LED CADA UNO" nota="Separados en «¿Empezamos?». En «Sí mutuo», ya encendidos, se juntan en uno con el acorde: una vez, en menos de 5 s (R23); con movimiento reducido, ya juntos (R24); el acorde es opcional (R10).">
        <Rejilla min={260}>
          <Estado nombre="SEPARADOS">
            <Canales canales={[{ nombre: 'TÚ', on: true, estado: 'PULSASTE' }, { nombre: 'ANA', on: false, estado: 'AÚN NO' }]} />
          </Estado>
          <Estado nombre="JUNTOS">
            <Canales key={repMedidor} juntar canales={[{ nombre: 'TÚ', on: true }, { nombre: 'ANA', on: true }]} />
          </Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="pase" titulo="Pase" codigo="C · PASE · LA QUEDADA COMO BILLETE · SOBRE PANTALLA · R7" nota="La única pantalla de la vista. El cuándo en grande y en azul tiempo (R17); el sitio con su cuadro ocre; un troquel de dos muescas y luces apagadas separa el talón, con el número de reencuentro en naranja (R1).">
        <div style={{ maxWidth: 360 }}>
          <Pase numero={1} con="CON ANA" cuando="Vie 4 · 8:00" sitio="Junto al cartel de las máquinas · Dehesa" entreno="FUERZA EN LAS MÁQUINAS · 30 MIN" />
        </div>
      </Seccion>

      <Seccion id="anillo-semana" titulo="Anillo de la semana" codigo="C · ANILLO · MINUTOS DE LA SEMANA SOBRE 150 · AZUL TIEMPO (R17)" nota="40 luces en azul: los minutos de la semana sobre los 150 que recomienda la OMS. Se llena del todo y no pasa de ahí.">
        <Rejilla min={180}>
          {[18, 105, 150].map((m) => (
            <Estado key={m} nombre={`${m} / 150`}>
              <div style={{ display: 'flex', justifyContent: 'center' }}><AnilloSemana minutos={m} /></div>
            </Estado>
          ))}
        </Rejilla>
      </Seccion>

      <Seccion id="sello" titulo="Sello y reputación" codigo="C · SELLO · SOLO EN POSITIVO · C · REPUTACIÓN · PÚBLICA">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {SELLOS.map((s, i) => <Sello key={s} nombre={s} recuento={[12, 4, 5, 2, 9, 1][i]} />)}
        </div>
        <span className="eti eti-10 eti-3">ELEGIBLES · {sellos.length} DE 3</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {SELLOS.map((s) => (
            <SelloElegible key={s} nombre={s} elegido={sellos.includes(s)} desactivado={sellos.length >= 3} onCambio={(v) => setSellos((a) => (v ? [...a, s] : a.filter((x) => x !== s)))} />
          ))}
        </div>
        <Rejilla min={300}>
          <Estado nombre="CON HISTORIAL"><Reputacion datos={{ nombre: 'Ana', identidadComprobada: true, sesiones: 31, repiten: 8, sellos: [{ nombre: 'PUNTUAL', veces: 12 }, { nombre: 'BUEN HUMOR', veces: 9 }, { nombre: 'ME MOTIVÓ', veces: 5 }] }} /></Estado>
          <Estado nombre="ACABA DE LLEGAR"><Reputacion datos={{ nombre: 'Laura', identidadComprobada: true }} /></Estado>
        </Rejilla>
      </Seccion>

      <Seccion id="sonido" titulo="Sonido y vibración" codigo="R10 · OPCIONALES · NUNCA LA ÚNICA SEÑAL" nota="En iPhone una PWA no puede vibrar; el sonido sigue. Con la tecla de arriba se apaga todo.">
        <Rejilla>
          <Tecla silenciosa onClick={() => suena.clic()}>Rueda · clic</Tecla>
          <Tecla>Tecla · clac</Tecla>
          <Tecla silenciosa onClick={() => suena.sube()}>Cambio · sube</Tecla>
          <Tecla silenciosa onClick={() => suena.baja()}>Parar · baja</Tecla>
          <Tecla silenciosa onClick={() => suena.acorde()}>Acorde</Tecla>
          <Tecla silenciosa onClick={() => suena.barrido()}>Reto · barrido</Tecla>
          <Tecla silenciosa onClick={() => suena.fin()}>Fin del entreno</Tecla>
        </Rejilla>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Led color={sonido ? 'gente' : 'apagado'} /><span className="eti eti-10">{sonido ? 'SONIDO ENCENDIDO' : 'SONIDO APAGADO'}</span></span>
      </Seccion>
    </main>
  )
}
