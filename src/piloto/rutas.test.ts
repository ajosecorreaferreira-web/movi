import { describe, expect, it } from 'vitest'
import { navDe, trasApuntarseEnPareja, trasProponerPlan } from './rutas'

describe('conexión C5: nadie entra sin comprobar en un plan que pide identidad', () => {
  it('si el plan la pide y no la tienes, pasa por la comprobación', () => {
    expect(trasApuntarseEnPareja({ pideIdentidad: true, identidadComprobada: false })).toBe('/piloto/1/sitio')
  })
  it('si ya la tienes, va directo a «Plan hecho»', () => {
    expect(trasApuntarseEnPareja({ pideIdentidad: true, identidadComprobada: true })).toBe('/piloto/1/plan-hecho')
  })
  it('si el plan no la pide, va directo a «Plan hecho»', () => {
    expect(trasApuntarseEnPareja({ pideIdentidad: false, identidadComprobada: false })).toBe('/piloto/1/plan-hecho')
  })
})

describe('NAV de app core: la navegación de abajo', () => {
  it('está en las pantallas de primer nivel y en sus detalles', () => {
    expect(navDe('/piloto/1/cerca')).toBe('CERCA')
    expect(navDe('/piloto/1/plan-pareja')).toBe('CERCA')
    expect(navDe('/piloto/0/entrenar')).toBe('ENTRENAR')
    expect(navDe('/piloto/0/sesion/fuerza-entera')).toBe('ENTRENAR')
    expect(navDe('/piloto/2/chat')).toBe('MI GENTE')
    expect(navDe('/piloto/4/sellos')).toBe('YO')
    expect(navDe('/piloto/4/ficha')).toBe('YO')
  })
  it('se esconde dentro de una sesión en marcha', () => {
    for (const r of ['3/empezamos', '3/serie', '3/pausa', '3/lo-que-te-llevas', '3/terminar-antes']) expect(navDe(`/piloto/${r}`)).toBeNull()
  })
  it('se esconde en los pasos que se cierran con la X', () => {
    for (const r of ['1/cuenta', '1/revisa-tu-correo', '1/como-te-llamamos', '1/nivel', '1/por-que', '1/consentimiento', '1/didit/2', '1/comprobando']) expect(navDe(`/piloto/${r}`)).toBeNull()
  })
})

describe('conexión C2: quien organiza un grupo comprueba su identidad, una vez', () => {
  it('en grupo y sin comprobar, pasa por la comprobación', () => {
    expect(trasProponerPlan({ formato: 'grupo', identidadComprobada: false })).toBe('/piloto/1/por-que?organiza')
  })
  it('en grupo y ya comprobada, no la vuelve a pedir', () => {
    expect(trasProponerPlan({ formato: 'grupo', identidadComprobada: true })).toBe('/piloto/1/cerca')
  })
  it('en pareja, a quien propone no se le pide', () => {
    expect(trasProponerPlan({ formato: 'pareja', identidadComprobada: false })).toBe('/piloto/1/cerca')
  })
})
