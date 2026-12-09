import { describe, expect, it } from 'vitest'
import { errorNombre, limpiarNombre, nombreDeGoogle } from './nombre'

describe('app core 2.3: el nombre de pila', () => {
  it('vacío o con números, símbolos o emoji, no', () => {
    expect(errorNombre('   ')).toBe('vacio')
    for (const n of ['Alex2', 'a@b', 'Alex 💪', 'Alex!', '-Alex']) expect(errorNombre(n), n).toBe('letras')
  })
  it('con tilde, guion, apóstrofo o dos nombres, sí', () => {
    for (const n of ['Íñigo', 'Jean-Luc', "D'Arcy", 'María José', 'Zoë', ' Alex ']) expect(errorNombre(n), n).toBeNull()
  })
  it('se guarda sin espacios a los lados y con 20 caracteres como mucho', () => {
    expect(limpiarNombre('  Alex ')).toBe('Alex')
    expect(limpiarNombre('Maximiliano Sebastián Ruiz')).toHaveLength(20)
  })
  it('con Google, given_name cortado a 20; si no vale, vacío', () => {
    expect(nombreDeGoogle({ given_name: 'María José' })).toBe('María José')
    expect(nombreDeGoogle({ given_name: 'Alex 💪' })).toBe('')
    expect(nombreDeGoogle(undefined)).toBe('')
  })
})
