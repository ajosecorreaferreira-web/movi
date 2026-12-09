import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { CONTACTO, DOMINIO } from '@/lib/marca'
import Web from './Web'

// Web de la lista v0.3: C1 (la foto de portada en WebP con srcset), R9 (C · Móvil es una ilustración) y R11 (dominio y contacto).
const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Web)))

describe('portada de la web (v0.3)', () => {
  it('la foto de portada va en WebP con srcset, un recorte para móvil y otro para escritorio (C1)', () => {
    const foto = html.match(/<img[^>]*class="web-portada-foto"[^>]*>/)?.[0] ?? ''
    expect(foto).toMatch(/srcSet="\/fotos\/08-grupo-1200\.webp 1200w, \/fotos\/08-grupo-2400\.webp 2400w"/i)
    expect(foto).toMatch(/src="\/fotos\/08-grupo-1200\.webp"/)
    expect(foto).toMatch(/fetchPriority="high"/i)
    expect(html).toMatch(/<source media="\(max-width: 759px\)" type="image\/webp" srcSet="\/fotos\/08-grupo-movil-900\.webp 900w"/i)
  })

  it('las demás fotos se cargan con lazy (C1)', () => {
    const otras = [...html.matchAll(/<img[^>]*>/g)].map((m) => m[0]).filter((t) => !t.includes('web-portada-foto'))
    expect(otras.length).toBeGreaterThan(0)
    for (const img of otras) expect(img).toContain('loading="lazy"')
  })

  it('hay cuatro C · Móvil y ninguno se puede pulsar (R9)', () => {
    const moviles = html.match(/class="movil-ds"/g) ?? []
    expect(moviles).toHaveLength(4)
    expect((html.match(/class="movil-ds-pantalla" inert=""/g) ?? []).length).toBe(4)
  })

  it('sin p4-familia: el piloto es solo para personas adultas (R10)', () => {
    expect(html).not.toContain('p4-familia')
  })

  it('el contacto sale de DOMINIO (R11)', () => {
    expect(CONTACTO).toBe(`hola@${DOMINIO}`)
    expect(html).toContain(`href="mailto:${CONTACTO}"`)
  })
})
