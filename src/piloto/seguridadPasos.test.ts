import { describe, expect, it } from 'vitest'
import { navDe } from './rutas'
import { hayChat, personaDe, volverTrasBloquear } from './seguridadPasos'

describe('seguridad en el piloto (app core 1.1, 1.2 y 9)', () => {
  it('los pasos de seguridad no llevan navegación; Yo › Bloqueos, sí (NAV)', () => {
    for (const r of ['5/bloquear', '5/bloqueada', '5/algo/1', '5/algo/2', '5/algo/3', '5/algo/gracias', '5/pausa']) expect(navDe(`/piloto/${r}`)).toBeNull()
    expect(navDe('/piloto/4/bloqueos')).toBe('YO')
    expect(navDe('/piloto/4/normas')).toBe('YO')
  })
  it('tras bloquear desde el chat se va a Mi gente; desde otra pantalla, a ella', () => {
    expect(volverTrasBloquear('/piloto/2/chat')).toBe('/piloto/2/proximo')
    expect(volverTrasBloquear('/piloto/1/plan-pareja')).toBe('/piloto/1/plan-pareja')
  })
  it('«Guardamos el chat…» solo si hay chat de esa quedada', () => {
    expect(hayChat('/piloto/1/plan-pareja')).toBe(false)
    expect(hayChat('/piloto/2/chat')).toBe(true)
  })
  it('en el plan de grupo, el menú es sobre quien organiza', () => {
    expect(personaDe('/piloto/1/plan-grupo')).toBe('lucia')
    expect(personaDe('/piloto/2/chat')).toBe('ana')
  })
})
