import { useEffect, type ReactElement } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import * as Dialogo from '@radix-ui/react-dialog'
import { Tecla, useSonido } from '@/ds'
import { MARCA } from '@/lib/marca'
import { guardarPunto, leerPunto, usePiloto, CLAVE_PUNTO } from './estado'
import { useDemo } from './demoEstado'
import * as F0 from './Flujo0'
import * as F1 from './Flujo1'
import * as F2 from './Flujo2'
import * as F3 from './Flujo3'
import * as F4 from './Flujo4'
import * as ID from './Identidad'
import * as PR from './Propuestas'
import * as SG from './Seguridad'
import { datos, useDatos, YO } from '@/lib/datos'
import type { Comprobacion } from './estado'
import { useSeguridad } from './seguridadPasos'

type Ruta = { ruta: string; nombre: string; el: ReactElement }

/** Las pantallas de Paper «Piloto 1» a «Piloto 4», en el orden del flujo. */
const FLUJOS: { titulo: string; rutas: Ruta[] }[] = [
  {
    titulo: '0 · Entrenar',
    rutas: [
      { ruta: '0/entrenar', nombre: 'Entrenar', el: <F0.Entrenar /> },
      { ruta: '0/sesion/:id', nombre: 'Ficha de una sesión', el: <F0.FichaSesion /> },
      { ruta: '0/explorar', nombre: 'Explorar ejercicios', el: <F0.Explorar /> },
    ],
  },
  {
    titulo: '1 · Primera interacción',
    rutas: [
      { ruta: '1/cerca', nombre: 'Cerca', el: <F1.Cerca /> },
      { ruta: '1/plan-pareja', nombre: 'Plan en pareja', el: <F1.Plan modo="pareja" /> },
      { ruta: '1/plan-grupo', nombre: 'Plan en grupo', el: <F1.Plan modo="grupo" /> },
      { ruta: '1/proponer', nombre: 'Proponer otra cosa', el: <PR.ProponerOtraCosa /> },
      { ruta: '1/esta-vez-no', nombre: 'Esta vez no puede', el: <PR.EstaVezNo /> },
      { ruta: '1/te-proponen', nombre: 'Te proponen otra cosa', el: <PR.TeProponen /> },
      { ruta: '1/proponer-plan', nombre: 'Proponer un plan', el: <PR.ProponerPlan /> },
      { ruta: '1/ejercicio', nombre: 'Ejercicio abierto', el: <F1.EjercicioAbierto /> },
      { ruta: '1/cuenta', nombre: 'Cuenta', el: <F1.Cuenta /> },
      { ruta: '1/revisa-tu-correo', nombre: 'Revisa tu correo', el: <F1.RevisaTuCorreo /> },
      { ruta: '1/como-te-llamamos', nombre: '¿Cómo te llamamos?', el: <F1.ComoTeLlamamos /> },
      { ruta: '1/nivel', nombre: 'Nivel', el: <F1.Nivel /> },
      { ruta: '1/dentro', nombre: 'Estás dentro (grupo)', el: <F1.Dentro /> },
      { ruta: '1/sitio', nombre: 'Por qué se comprueba', el: <ID.Sitio /> },
      { ruta: '1/por-que', nombre: 'Por qué', el: <ID.PorQue /> },
      { ruta: '1/consentimiento', nombre: 'Consentimiento', el: <ID.Consentimiento /> },
      { ruta: '1/didit/:paso', nombre: 'Didit · pasos 1 a 3', el: <ID.DiditPaso /> },
      { ruta: '1/comprobando', nombre: 'Didit · comprobando', el: <ID.Comprobando /> },
      { ruta: '1/comprobada', nombre: 'Identidad comprobada', el: <ID.Comprobada /> },
      { ruta: '1/plan-hecho', nombre: 'Plan hecho', el: <ID.PlanHecho /> },
      { ruta: '1/dudas', nombre: 'Dudas', el: <ID.Dudas /> },
      { ruta: '1/en-persona', nombre: 'En persona', el: <ID.EnPersona /> },
    ],
  },
  {
    titulo: '2 · El encuentro',
    rutas: [
      { ruta: '2/comprobada', nombre: 'Identidad comprobada', el: <F2.Comprobada /> },
      { ruta: '2/poco-margen', nombre: 'Poco margen', el: <F2.PocoMargen /> },
      { ruta: '2/proximo', nombre: 'Tu próximo plan', el: <F2.Proximo /> },
      { ruta: '2/pospuesta', nombre: 'Pospuesta', el: <F2.Pospuesta /> },
      { ruta: '2/chat', nombre: 'Chat', el: <F2.Chat /> },
      { ruta: '2/otro-dia', nombre: 'Proponer otra cosa (chat)', el: <F2.OtroDia /> },
      { ruta: '2/otro-dia-recibes', nombre: 'Te proponen otra cosa (chat)', el: <F2.OtroDiaRecibes /> },
      { ruta: '2/llamada', nombre: 'Llamada de voz', el: <F2.Llamada /> },
      { ruta: '2/dia-antes', nombre: 'El día antes', el: <F2.DiaAntes /> },
      { ruta: '2/ya-voy', nombre: 'Ya voy', el: <F2.YaVoy /> },
      { ruta: '2/llegar', nombre: 'Al llegar', el: <F2.Llegar /> },
      { ruta: '2/senal', nombre: 'Señal de encuentro', el: <F2.Senal /> },
      { ruta: '2/llega-tarde', nombre: 'Ana llega tarde', el: <F2.LlegaTarde /> },
      { ruta: '2/no-llega', nombre: 'Ana no llega', el: <F2.NoLlega /> },
      { ruta: '2/que-hacemos', nombre: '¿Qué hacemos?', el: <F2.QueHacemos /> },
      { ruta: '2/por-mi-cuenta', nombre: 'Por tu cuenta · hecho', el: <F2.PorMiCuenta /> },
      { ruta: '2/te-guardo', nombre: 'Te guardó tu parte', el: <F2.TeGuardo /> },
      { ruta: '2/que-paso', nombre: '¿Qué pasó?', el: <F2.QuePaso /> },
      { ruta: '2/terminado', nombre: 'Hemos terminado', el: <F2.Terminado /> },
    ],
  },
  {
    titulo: '3 · Entrenar con Ana',
    rutas: [
      { ruta: '3/empezamos', nombre: '¿Empezamos?', el: <F3.Empezamos /> },
      { ruta: '3/calentar', nombre: 'Calentar', el: <F3.Calentar /> },
      { ruta: '3/serie', nombre: 'Serie', el: <F3.Serie /> },
      { ruta: '3/descanso', nombre: 'Descanso', el: <F3.Descanso /> },
      { ruta: '3/cambio', nombre: 'Cambio de ejercicio', el: <F3.Cambio /> },
      { ruta: '3/variante', nombre: 'Variante', el: <F3.Variante /> },
      { ruta: '3/pausa', nombre: 'Pausa', el: <F3.Pausa /> },
      { ruta: '3/reto', nombre: 'Reto', el: <F3.Reto /> },
      { ruta: '3/estirar', nombre: 'Estirar', el: <F3.Estirar /> },
      { ruta: '3/fin', nombre: 'Bien hecho', el: <F3.Fin /> },
      { ruta: '3/lo-que-te-llevas', nombre: 'Lo que te llevas', el: <F3.LoQueTeLlevas /> },
      { ruta: '3/terminar-antes', nombre: 'Terminar antes', el: <F3.TerminarAntes /> },
    ],
  },
  {
    titulo: '4 · Después de entrenar',
    rutas: [
      { ruta: '4/repetirias', nombre: '¿Repetirías?', el: <F4.Repetirias /> },
      { ruta: '4/volverias', nombre: '¿Volverías? (grupo)', el: <F4.Volverias /> },
      { ruta: '4/mas', nombre: 'Compatibilidad y sellos', el: <F4.Mas /> },
      { ruta: '4/pregunta', nombre: 'Una pregunta', el: <F4.Pregunta /> },
      { ruta: '4/hecho', nombre: 'Hecho', el: <F4.Hecho /> },
      { ruta: '4/si-mutuo', nombre: 'Sí mutuo', el: <F4.SiMutuo /> },
      { ruta: '4/sellos', nombre: 'Sellos en Yo', el: <F4.Sellos /> },
      { ruta: '4/ficha', nombre: 'Yo › Tu ficha', el: <F4.Ficha /> },
      { ruta: '4/ajustes', nombre: 'Yo › Ajustes', el: <F4.Ajustes /> },
      { ruta: '4/organiza', nombre: 'Quien organiza', el: <F4.Organiza /> },
      { ruta: '4/bloqueos', nombre: 'Yo › Bloqueos', el: <SG.Bloqueos /> },
      { ruta: '4/normas', nombre: 'Yo › Ayuda › Normas', el: <SG.Normas /> },
    ],
  },
  {
    titulo: '5 · Seguridad',
    rutas: [
      { ruta: '5/bloquear', nombre: '¿Bloquear a Ana?', el: <SG.Bloquear /> },
      { ruta: '5/bloqueada', nombre: 'Bloquear · hecho', el: <SG.Bloqueada /> },
      { ruta: '5/algo/1', nombre: 'Algo no fue bien · ¿Qué pasó?', el: <SG.QuePaso /> },
      { ruta: '5/algo/2', nombre: 'Algo no fue bien · Cuéntanos', el: <SG.Cuentanos /> },
      { ruta: '5/algo/3', nombre: 'Algo no fue bien · ¿Bloquear también?', el: <SG.BloquearTambien /> },
      { ruta: '5/algo/gracias', nombre: 'Algo no fue bien · Gracias', el: <SG.GraciasAviso /> },
      { ruta: '5/pausa', nombre: 'Cuenta en pausa', el: <SG.CuentaEnPausa /> },
    ],
  },
]

/**
 * El contexto de cada pantalla: lo que en la app real llegaría como aviso del sistema. Nunca se dibuja dentro de
 * la pantalla (R26 de Instrumento); se cuenta aquí, en el panel de demo.
 */
const CONTEXTO: Record<string, string> = {
  '2/comprobada': 'Te llega un aviso: «Tu identidad está comprobada.» Al tocarlo, se abre esta pantalla.',
  '2/dia-antes': 'Jueves, 20:00. Te llega un recordatorio: «El viernes a las 8:00 con Ana, junto al cartel de las máquinas.»',
  '2/llega-tarde': 'Ana ha mandado «Llego tarde · 10 min» desde el chat.',
  '2/que-hacemos': `Son las 8:10 y Ana no ha contestado al aviso. ${MARCA} le pregunta en privado si está bien.`,
  '2/te-guardo': 'Esto lo recibe la otra persona: «Ana entrenó hoy en la Dehesa y te guardó tu parte.»',
  '2/que-paso': 'Al día siguiente, en privado. Nada de esto se ve en público.',
  '1/te-proponen': 'Te llega un aviso: «Ana te propone otra hora.»',
  '2/otro-dia-recibes': 'Ana te propone otra hora desde el chat.',
  '4/hecho': 'Un rato después, si Ana también dice «repetiría», te llega un aviso: «Ana también repetiría.» Ábrelo con «Sí mutuo».',
}

/** Panel de demo: solo con `?demo` o tres toques en el título (R4 del piloto). */
function PanelDemo() {
  const navegar = useNavigate()
  const { pathname } = useLocation()
  const contexto = CONTEXTO[pathname.replace(/^\/piloto\//, '')]
  const { activo, abierto, abrir, cerrar } = useDemo()
  const p = usePiloto()
  const [sonido, setSonido] = useSonido()
  const miEstado = useDatos((s) => s.personas.find((x) => x.id === YO)?.estado ?? 'activa')
  const decisiones = useDatos((s) => s.decisiones)
  const quedadas = useDatos((s) => s.quedadas)
  const anaSinPlan = quedadas.some((q) => q.con === 'ana' && q.estado === 'cancelada')
  const respuestas = datos.misAvisosCerrados().map((a) => (decisiones.find((d) => d.avisoId === a.id)?.medida === 'ninguna' ? 'Hemos revisado tu aviso. Gracias por cuidarnos.' : 'Hemos revisado tu aviso y hemos tomado medidas.'))
  const ir = (r: string) => {
    cerrar()
    navegar(`/piloto/${r}`)
  }
  if (!activo) return null
  const interruptor = (si: boolean, etiqueta: string, onCambio: () => void) => (
    <Tecla key={etiqueta} led="apagado" enclavada={si} onClick={onCambio}>{etiqueta}</Tecla>
  )
  return (
    <Dialogo.Root open={abierto} onOpenChange={(o) => (o ? abrir() : cerrar())}>
      <Dialogo.Trigger asChild>
        <button type="button" className="tecla demo-boton" aria-label="Abrir el panel de demo">DEMO</button>
      </Dialogo.Trigger>
      <Dialogo.Portal>
        <Dialogo.Overlay className="demo-fondo" />
        <Dialogo.Content className="demo-panel" aria-describedby={undefined}>
          <Dialogo.Title className="titulo" style={{ fontSize: 28 }}>Panel de demo</Dialogo.Title>
          <span className="eti eti-10 eti-3">LO QUE HACE ANA SE SIMULA AQUÍ · NADA SALE DEL MÓVIL</span>
          {respuestas.length > 0 && (
            <div className="modulo">
              <span className="eti eti-10">TE HA LLEGADO · RESPUESTA DEL EQUIPO</span>
              {respuestas.map((r, i) => <span key={i} className="texto" style={{ fontSize: 15 }}>{r}</span>)}
            </div>
          )}
          {anaSinPlan && (
            <div className="modulo">
              {/* 1.1 y 11.3 de app core: el aviso neutro, sin decir por qué ni por quién. */}
              <span className="eti eti-10">LE HA LLEGADO A ANA · PLAN CANCELADO</span>
              <span className="texto" style={{ fontSize: 15 }}>Este plan ya no sigue.</span>
            </div>
          )}
          {contexto && (
            <div className="modulo">
              <span className="eti eti-10">CONTEXTO DE ESTA PANTALLA</span>
              <span className="texto" style={{ fontSize: 15 }}>{contexto}</span>
            </div>
          )}
          <span className="eti">MODO</span>
          <div className="demo-rejilla">
            {interruptor(p.modo === 'pareja', 'En pareja', () => p.set({ modo: 'pareja' }))}
            {interruptor(p.modo === 'grupo', 'En grupo', () => p.set({ modo: 'grupo' }))}
          </div>
          <span className="eti">ANA</span>
          <div className="demo-rejilla">
            {interruptor(p.anaLlega === 'llega', 'Ana llega', () => p.set({ anaLlega: 'llega' }))}
            {interruptor(p.anaLlega === 'tarde', 'Ana llega tarde', () => p.set({ anaLlega: 'tarde' }))}
            {interruptor(p.anaLlega === 'no', 'Ana no llega', () => p.set({ anaLlega: 'no' }))}
            {interruptor(p.anaAPunto, 'Pulsa «Empezar»', () => p.set({ anaAPunto: !p.anaAPunto }))}
            {interruptor(p.anaRepetiria, 'Dice «repetiría»', () => p.set({ anaRepetiria: !p.anaRepetiria }))}
          </div>
          <span className="eti">SALTAR A</span>
          <div className="demo-rejilla">
            <Tecla onClick={() => ir('0/entrenar')}>0 · Entrenar</Tecla>
            <Tecla onClick={() => ir('1/cerca')}>1 · Cerca</Tecla>
            <Tecla onClick={() => ir('1/sitio')}>Tu sitio guardado</Tecla>
            <Tecla onClick={() => ir('1/por-que?sin-plan')}>Por qué (sin plan)</Tecla>
            <Tecla onClick={() => ir('2/comprobada')}>2 · Identidad comprobada</Tecla>
            <Tecla onClick={() => ir('2/dia-antes')}>Día de la quedada</Tecla>
            <Tecla onClick={() => ir('3/empezamos')}>3 · Entrenar con Ana</Tecla>
            <Tecla onClick={() => ir('3/descanso?agua')}>Descanso · agua</Tecla>
            <Tecla onClick={() => ir('3/lo-que-te-llevas')}>Lo que te llevas</Tecla>
            <Tecla onClick={() => ir(p.modo === 'grupo' ? '4/volverias' : '4/repetirias')}>4 · Después</Tecla>
            <Tecla onClick={() => ir('4/si-mutuo')}>Sí mutuo</Tecla>
            <Tecla onClick={() => ir('1/te-proponen')}>Ana te propone otra hora</Tecla>
            <Tecla onClick={() => ir('1/plan-hecho')}>Plan hecho</Tecla>
            <Tecla onClick={() => ir('2/pospuesta')}>Pospuesta (identidad)</Tecla>
            <Tecla onClick={() => ir('4/organiza')}>Quien organiza</Tecla>
            <Tecla onClick={() => ir('2/te-guardo')}>Te guardó tu parte</Tecla>
            <Tecla onClick={() => ir('2/que-paso')}>¿Qué pasó?</Tecla>
          </div>
          <span className="eti">PLAN DE ANA</span>
          <div className="demo-rejilla">
            {interruptor(p.pideIdentidad, 'Pide identidad', () => p.set({ pideIdentidad: !p.pideIdentidad }))}
            {interruptor(p.respuestaAna === 'acepta', 'Acepta tu propuesta', () => p.set({ respuestaAna: 'acepta' }))}
            {interruptor(p.respuestaAna === 'esta_vez_no', 'Esta vez no', () => p.set({ respuestaAna: 'esta_vez_no' }))}
          </div>
          <span className="eti">COMPROBACIÓN</span>
          <div className="demo-rejilla">
            {(['aprobada', 'dudas', 'en_persona'] as Comprobacion[]).map((c) =>
              interruptor(p.comprobacion === c, c === 'aprobada' ? 'Aprobada' : c === 'dudas' ? 'Dudas' : 'En persona', () => p.set({ comprobacion: c })),
            )}
            <Tecla onClick={() => { p.set({ pocoMargen: true }); ir('2/poco-margen') }}>Poco margen</Tecla>
          </div>
          <span className="eti">CERCA</span>
          <div className="demo-rejilla">
            {interruptor(p.sinPlanes, 'Sin planes', () => p.set({ sinPlanes: !p.sinPlanes }))}
            {interruptor(sonido, 'Sonido', () => setSonido(!sonido))}
          </div>
          <span className="eti">ENTRENAR</span>
          <div className="demo-rejilla">
            {interruptor(p.tienePlan, 'Tienes un plan', () => p.set({ tienePlan: !p.tienePlan }))}
            {interruptor(p.cifrasEjemplo, 'Cifras de ejemplo', () => p.set({ cifrasEjemplo: !p.cifrasEjemplo }))}
          </div>
          <span className="eti">SEGURIDAD</span>
          <div className="demo-rejilla">
            {interruptor(miEstado === 'pausa_preventiva', 'Cuenta en pausa', () => datos.ponerMiEstado(miEstado === 'pausa_preventiva' ? 'activa' : 'pausa_preventiva'))}
            <Tecla onClick={() => { datos.avisar({ categoria: 'violencia', sobre: YO, bloquear: false }); ir('5/pausa') }}>Llega un aviso sobre ti</Tecla>
            <Tecla onClick={() => ir('5/pausa')}>Tu cuenta</Tecla>
            <Tecla onClick={() => { datos.bloquear('lucia'); useSeguridad.getState().set({ sigueEnGrupo: false }); ir('1/dentro') }}>Bloquear a Lucía (plan de grupo)</Tecla>
            <Tecla onClick={() => window.open('/equipo', '_blank')}>Panel del equipo</Tecla>
          </div>
          <span className="eti">PERFIL</span>
          <div className="demo-rejilla">
            {interruptor(p.posparto, 'Después del parto', () => p.set({ posparto: !p.posparto }))}
            {interruptor(p.identidadComprobada, 'Identidad comprobada', () => p.set({ identidadComprobada: !p.identidadComprobada }))}
            {interruptor(p.nivel !== null, 'Con cuenta', () => p.set({ nivel: p.nivel === null ? 'En forma' : null }))}
          </div>
          <details>
            <summary className="eti" style={{ minHeight: 44, display: 'flex', alignItems: 'center', cursor: 'pointer' }}>TODAS LAS PANTALLAS</summary>
            {FLUJOS.map((f) => (
              <div key={f.titulo} style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 10 }}>
                <span className="eti eti-10 eti-3">{f.titulo.toUpperCase()}</span>
                <div className="demo-rejilla">
                  {f.rutas.map((r) => <Tecla key={r.ruta} onClick={() => ir(r.ruta.replace(':paso', '1').replace(':id', 'fuerza-entera'))}>{r.nombre}</Tecla>)}
                </div>
              </div>
            ))}
          </details>
          <div className="demo-rejilla">
            <Tecla onClick={() => { p.reiniciar(); datos.reiniciar(); useSeguridad.getState().set({ sigueEnGrupo: false }); try { localStorage.removeItem(CLAVE_PUNTO) } catch { /* nada */ } ir('1/cerca') }}>Reiniciar</Tecla>
            <Tecla variante="principal" icono="check" onClick={cerrar}>Cerrar</Tecla>
          </div>
        </Dialogo.Content>
      </Dialogo.Portal>
    </Dialogo.Root>
  )
}

/** Al llegar a «Plan hecho» o «Estás dentro», Entrenar enseña «LO PRÓXIMO» (sección 14 de app core). */
const CON_PLAN = ['/piloto/1/plan-hecho', '/piloto/1/dentro']
/** La comprobación de identidad: fuera de ella, se olvida adónde volver (C2, que quien organiza no deje rastro). */
const COMPROBACION = /^\/piloto\/1\/(por-que|consentimiento|didit|comprobando|comprobada|dudas|en-persona)/

function Recordar() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (CON_PLAN.includes(pathname)) usePiloto.getState().set({ tienePlan: true })
    if (!COMPROBACION.test(pathname) && usePiloto.getState().trasComprobar) usePiloto.getState().set({ trasComprobar: null })
    guardarPunto(pathname)
    window.scrollTo(0, 0)
    document.title = `${MARCA} · Piloto`
  }, [pathname])
  return null
}

/**
 * 1.3 y 11.7 de app core: en pausa preventiva, suspendida o de baja no se ven planes ni chats; solo «Tu cuenta».
 * Con la pausa de planes en pareja se sigue usando la app (solo no se apunta a planes en pareja).
 */
const SIN_APP = ['pausa_preventiva', 'suspendida', 'baja']
function EnPausa() {
  const enPausa = useDatos((s) => SIN_APP.includes(s.personas.find((p) => p.id === YO)?.estado ?? 'activa'))
  const { pathname } = useLocation()
  if (!enPausa || pathname === '/piloto/5/pausa') return null
  return <Navigate to="/piloto/5/pausa" replace />
}

export default function Piloto() {
  return (
    <>
      <Recordar />
      <EnPausa />
      <Routes>
        <Route index element={<Navigate to={(leerPunto() ?? '/piloto/1/cerca').replace(/^\/piloto\/?$/, '/piloto/1/cerca')} replace />} />
        {FLUJOS.flatMap((f) => f.rutas).map((r) => <Route key={r.ruta} path={r.ruta} element={r.el} />)}
        <Route path="*" element={<Navigate to="/piloto/1/cerca" replace />} />
      </Routes>
      <PanelDemo />
    </>
  )
}
