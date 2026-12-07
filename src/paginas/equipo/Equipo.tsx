import { useEffect, useState } from 'react'
import { Led, Tecla } from '@/ds'
import { MARCA } from '@/lib/marca'
import { AHORA_DEMO, YO, cola, datos, plazoTexto, useDatos, type Aviso, type CategoriaAviso, type EstadoCuenta, type Medida } from '@/lib/datos'
import './equipo.css'

/**
 * Panel del equipo (app core 12.1), desde Paper «Panel · Equipo · 01 · Avisos», a 1440. Modo demo: los avisos son de
 * ejemplo y lo que se decide se queda en este navegador (capa de datos, A4). Nunca imágenes de identidad.
 */
type Vista = 'avisos' | 'personas' | 'revisiones'

const CATEGORIA: Record<CategoriaAviso, string> = {
  incomodidad: 'ME HIZO SENTIR INCOMODIDAD',
  insistencia: 'INSISTE O ESCRIBE SIN QUERER',
  sexual: 'COMENTARIOS O CONDUCTA SEXUAL',
  dinero_datos: 'PIDIÓ DINERO O DATOS',
  identidad: 'NO ES QUIEN DICE SER',
  violencia: 'VIOLENCIA O AMENAZAS',
  otra: 'OTRA COSA',
  filtro_automatico: 'FILTRO AUTOMÁTICO DEL CHAT',
}

const ESTADO_CUENTA: Record<EstadoCuenta, string> = {
  activa: 'ACTIVA',
  pausa_preventiva: 'EN PAUSA',
  pausa_pareja: 'SIN PLANES EN PAREJA',
  suspendida: 'SUSPENDIDA',
  baja: 'DE BAJA',
}

/** Las decisiones de 1.3, en su orden. */
const MEDIDAS: { medida: Medida; texto: string }[] = [
  { medida: 'ninguna', texto: 'SIN MEDIDAS' },
  { medida: 'aviso', texto: 'AVISO A LA PERSONA' },
  { medida: 'pausa_pareja_7', texto: 'PAUSA EN PAREJA · 7 DÍAS' },
  { medida: 'pausa_pareja_30', texto: 'PAUSA EN PAREJA · 30 DÍAS' },
  { medida: 'suspension', texto: 'SUSPENSIÓN' },
  { medida: 'baja', texto: 'BAJA DEFINITIVA' },
]

/** El chat de la quedada solo se ve aquí y solo ligado a un aviso (12.1). De ejemplo, por plan. */
const CHAT: Record<string, string[]> = {
  'pl-77': ['Marcos: ¿Te acerco luego a casa?', 'Irene: No hace falta, gracias.', 'Marcos: Sé dónde vives, no es molestia.'],
  'pl-fuerza': ['Ana: ¿Nos vemos junto al cartel de las máquinas?', 'Tú: Perfecto, allí a las 8:00.'],
}

const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']

function llego(a: Aviso) {
  const d = new Date(a.llego)
  const dias = Math.round((new Date(AHORA_DEMO).setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000)
  const dia = dias === 0 ? 'HOY' : dias === 1 ? 'AYER' : `${d.getDate()} ${MESES[d.getMonth()]}`
  return `${dia} · ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function Equipo() {
  const [vista, setVista] = useState<Vista>('avisos')
  const avisos = useDatos((s) => s.avisos)
  const revisiones = useDatos((s) => s.revisiones)
  const abiertos = cola(avisos)
  useEffect(() => {
    document.title = `${MARCA} · Panel del equipo`
    // Herramienta interna: fuera de los buscadores (12.1). En la versión real, con cuenta y rol.
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])
  const nav: { id: Vista; texto: string; cuenta?: number }[] = [
    { id: 'avisos', texto: 'AVISOS', cuenta: abiertos.length },
    { id: 'personas', texto: 'PERSONAS' },
    { id: 'revisiones', texto: 'REVISIONES', cuenta: revisiones.filter((r) => r.estado === 'abierta').length || undefined },
  ]
  return (
    <div className="equipo">
      <aside className="equipo-lado">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="eti eti-11" style={{ letterSpacing: '0.1em' }}>{MARCA.toUpperCase()}</span>
          <span className="eti eti-10 eti-3">PANEL DEL EQUIPO</span>
        </div>
        <nav aria-label="Panel del equipo" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {nav.map((n) => (
            <button key={n.id} type="button" className="equipo-nav" aria-current={vista === n.id ? 'page' : undefined} onClick={() => setVista(n.id)}>
              {vista === n.id ? <Led color="gente" tam={6} cuadrado /> : <span style={{ width: 6 }} />}
              <span className="eti eti-11" style={{ flex: 1 }}>{n.texto}</span>
              {n.cuenta !== undefined && <span className="eti eti-11">{n.cuenta}</span>}
            </button>
          ))}
        </nav>
      </aside>
      <main className="equipo-principal">
        {vista === 'avisos' && <Avisos abiertos={abiertos} />}
        {vista === 'personas' && <Personas />}
        {vista === 'revisiones' && <Revisiones />}
      </main>
    </div>
  )
}

function Avisos({ abiertos }: { abiertos: Aviso[] }) {
  const [abierto, setAbierto] = useState<string | null>(abiertos[0]?.id ?? null)
  const aviso = abiertos.find((a) => a.id === abierto) ?? null
  return (
    <>
      <header style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h1 className="titulo" style={{ fontSize: 40, lineHeight: '44px' }}>Avisos</h1>
        <span className="eti eti-3">{abiertos.length} {abiertos.length === 1 ? 'ABIERTO' : 'ABIERTOS'} · POR PRIORIDAD Y ANTIGÜEDAD</span>
      </header>
      <div className="equipo-tabla" aria-label="Avisos abiertos">
        <div className="equipo-fila equipo-cabeza" aria-hidden>
          {['PRIORIDAD', 'QUÉ PASÓ', 'SOBRE', 'LLEGÓ', 'PLAZO', 'ESTADO'].map((c) => <span key={c} className="eti eti-10 eti-3">{c}</span>)}
        </div>
        {abiertos.map((a) => {
          const persona = datos.persona(a.sobre)
          const fuera = plazoTexto(a, AHORA_DEMO).startsWith('FUERA')
          return (
            <button key={a.id} type="button" className="equipo-fila" aria-label={`${a.prioridad}: ${CATEGORIA[a.categoria].toLowerCase()}, sobre ${persona?.nombrePila}, ${plazoTexto(a, AHORA_DEMO).toLowerCase()}`} aria-pressed={abierto === a.id} onClick={() => setAbierto(abierto === a.id ? null : a.id)}>
              <span className="eti" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Led color={a.prioridad === 'urgente' ? 'gente' : 'apagado'} tam={6} />{a.prioridad.toUpperCase()}
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                <span className="eti">{CATEGORIA[a.categoria]}</span>
                {a.texto && <span className="texto equipo-recorte">{a.texto}</span>}
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span className="texto" style={{ fontSize: 15 }}>{persona?.nombrePila}</span>
                <span className="eti eti-10 eti-3">{persona && ESTADO_CUENTA[persona.estado]}</span>
              </span>
              <span className="eti eti-3">{llego(a)}</span>
              <span className="eti" style={{ color: fuera ? 'var(--color-error)' : 'var(--color-tiempo)' }}>{plazoTexto(a, AHORA_DEMO)}</span>
              <span className="eti eti-3">{a.estado === 'en_revision' ? 'EN REVISIÓN' : 'ABIERTO'}</span>
            </button>
          )
        })}
        {abiertos.length === 0 && <span className="texto texto-3" style={{ padding: 20 }}>No hay avisos abiertos.</span>}
      </div>
      {aviso && <Detalle key={aviso.id} aviso={aviso} />}
    </>
  )
}

/** Un aviso abierto: texto, chat de la quedada, historial y las teclas de decisión (1.3). */
function Detalle({ aviso }: { aviso: Aviso }) {
  const [medida, setMedida] = useState<Medida | null>(null)
  const [norma, setNorma] = useState('')
  const [motivo, setMotivo] = useState('')
  const avisos = useDatos((s) => s.avisos)
  const decisiones = useDatos((s) => s.decisiones)
  const persona = datos.persona(aviso.sobre)
  const historial = avisos.filter((a) => a.sobre === aviso.sobre && a.id !== aviso.id)
  const anteriores = decisiones.filter((d) => historial.some((a) => a.id === d.avisoId))
  // Sin medidas no hay norma que citar; cualquier otra medida la lleva, con su motivo (1.3).
  const lista = medida !== null && motivo.trim() !== '' && (medida === 'ninguna' || norma.trim() !== '')
  return (
    <section className="equipo-detalle" aria-label={`Aviso sobre ${persona?.nombrePila}`}>
      <div className="equipo-columna">
        <span className="eti eti-10 eti-3">QUÉ PASÓ</span>
        <span className="eti">{CATEGORIA[aviso.categoria]}</span>
        <p className="texto">{aviso.texto ?? 'Sin texto. Lo marcó el filtro automático del chat.'}</p>
        {aviso.planId && CHAT[aviso.planId] && (
          <>
            <span className="eti eti-10 eti-3" style={{ paddingTop: 8 }}>CHAT DE LA QUEDADA · SOLO LIGADO A ESTE AVISO</span>
            <div className="equipo-chat">{CHAT[aviso.planId].map((l) => <span key={l} className="texto" style={{ fontSize: 14.5 }}>{l}</span>)}</div>
          </>
        )}
        <span className="eti eti-10 eti-3" style={{ paddingTop: 8 }}>HISTORIAL DE {persona?.nombrePila.toUpperCase()}</span>
        <span className="texto texto-3">
          {historial.length === 0 && anteriores.length === 0 ? 'Ningún aviso antes.' : `${historial.length} ${historial.length === 1 ? 'aviso' : 'avisos'} más · ${anteriores.length} ${anteriores.length === 1 ? 'decisión' : 'decisiones'}`}
        </span>
      </div>
      <div className="equipo-columna">
        <span className="eti eti-10 eti-3">DECISIÓN</span>
        <div className="equipo-medidas">
          {MEDIDAS.map((m) => <Tecla key={m.medida} led="apagado" enclavada={medida === m.medida} onClick={() => setMedida(m.medida)}>{m.texto}</Tecla>)}
        </div>
        <label className="equipo-campo">
          <span className="eti eti-10 eti-3">NORMA QUE INCUMPLIÓ</span>
          <input value={norma} onChange={(e) => setNorma(e.target.value)} disabled={medida === 'ninguna'} />
        </label>
        <label className="equipo-campo">
          <span className="eti eti-10 eti-3">MOTIVO · LO LEE LA PERSONA, NUNCA QUIÉN AVISÓ</span>
          <textarea rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
        </label>
        <Tecla variante="principal" icono="check" disabled={!lista} onClick={() => medida && datos.decidir(aviso.id, medida, norma.trim(), motivo.trim())}>Registrar la decisión</Tecla>
      </div>
    </section>
  )
}

function Personas() {
  const personas = useDatos((s) => s.personas).filter((p) => p.id !== YO)
  return (
    <>
      <h1 className="titulo" style={{ fontSize: 40, lineHeight: '44px' }}>Personas</h1>
      <div className="equipo-tabla" aria-label="Personas">
        {personas.map((p) => (
          <div key={p.id} className="equipo-fila equipo-fila-persona">
            <span className="texto" style={{ fontSize: 15 }}>{p.nombrePila}</span>
            <span className="eti eti-3">{p.id.toUpperCase()}</span>
            <span className="eti">{ESTADO_CUENTA[p.estado]}</span>
          </div>
        ))}
      </div>
    </>
  )
}

function Revisiones() {
  const revisiones = useDatos((s) => s.revisiones)
  return (
    <>
      <h1 className="titulo" style={{ fontSize: 40, lineHeight: '44px' }}>Revisiones</h1>
      <span className="eti eti-3">LAS PETICIONES «NO ESTOY DE ACUERDO»</span>
      {revisiones.length === 0 ? <span className="texto texto-3">Ninguna abierta.</span> : revisiones.map((r, i) => (
        <div key={`${r.decisionId}-${i}`} className="modulo">
          <span className="eti">{r.estado === 'abierta' ? 'ABIERTA' : r.estado === 'mantenida' ? 'MANTENIDA' : 'CAMBIADA'} · {r.decisionId ? 'SOBRE UNA DECISIÓN' : 'SOBRE UNA PAUSA PREVENTIVA'}</span>
          {r.texto && <span className="texto">{r.texto}</span>}
        </div>
      ))}
    </>
  )
}
