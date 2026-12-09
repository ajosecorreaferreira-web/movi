import { describe, expect, it } from 'vitest'
import { aDecision, aPerfil, aPlan, modoDatos, urlSupabase, type FilaPerfil, type FilaPlan } from './real'

describe('app core 2.2: modo de datos', () => {
  it('real solo con las dos variables públicas de Supabase', () => {
    expect(modoDatos({})).toBe('demo')
    expect(modoDatos({ VITE_SUPABASE_URL: 'https://x.supabase.co' })).toBe('demo')
    expect(modoDatos({ VITE_SUPABASE_URL: 'https://x.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_x' })).toBe('real')
  })
})

describe('app core 2.2: la URL de Supabase', () => {
  it('quita «/rest/v1» y la barra final si vienen (enlace mágico con 404, 9 dic)', () => {
    for (const url of [
      'https://x.supabase.co',
      'https://x.supabase.co/',
      'https://x.supabase.co/rest/v1',
      'https://x.supabase.co/rest/v1/',
      ' https://x.supabase.co/rest/v1// ',
    ]) expect(urlSupabase(url), url).toBe('https://x.supabase.co')
  })
})

describe('app core 2.1: de la base de datos a los tipos de la spec', () => {
  it('perfil: la zona sin coordenadas (A2) y las preferencias agrupadas', () => {
    const f: FilaPerfil = { id: 'p', nombre_pila: 'Alex', creada: '2026-12-09', nivel: 'en_forma', barrio: 'Las Rozas', celda: 'las-rozas', mayor_de_edad: true, estado: 'activa', visible: true, avisos_push: true, avisos_correo: false, puntos_y_logros: true, posparto: null }
    const p = aPerfil(f)
    expect(p.zona).toEqual({ barrio: 'Las Rozas', celda: 'las-rozas' })
    expect(p.preferencias).toEqual({ avisos: { push: true, correo: false }, puntosYLogros: true })
    expect(p.nombrePila).toBe('Alex')
  })
  it('plan: los opcionales vacíos no aparecen', () => {
    const f: FilaPlan = { id: 'pl', formato: 'pareja', creado_por: 'p', organiza: null, punto_id: null, local_id: null, inicio: '2026-12-10T08:00:00Z', minutos: 45, entreno_id: 'fuerza', plazas: 2, nivel: 'activo', solo_identidad_comprobada: true, estado: 'abierto', repite_de: null }
    const p = aPlan(f)
    expect(p.organiza).toBeUndefined()
    expect(p.soloIdentidadComprobada).toBe(true)
  })
  it('decisión: los mismos campos que la demo', () => {
    expect(Object.keys(aDecision({ id: 'd', aviso_id: 'a', medida: 'aviso', norma: 'N2', motivo: 'm', equipo_id: 'e', fecha: 'f', infundado: false })).sort()).toEqual(['avisoId', 'equipoId', 'fecha', 'id', 'infundado', 'medida', 'motivo', 'norma'])
  })
})
