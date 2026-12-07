/**
 * C · Pase (Instrumento v0.20): la quedada como billete sobre pantalla (la única de la vista, R7). Cabecera en mono,
 * el cuándo en grande y en azul tiempo (R17), el sitio con su cuadro ocre y el entreno; borde de puntos de luz y dos
 * muescas a los lados, como un billete troquelado.
 */
export function Pase({ cabecera, con, cuando, sitio, entreno }: { cabecera: string; con?: string; cuando: string; sitio: string; entreno: string }) {
  return (
    <section className="pase sobre-pantalla" aria-label={`${cabecera}. ${cuando}. ${sitio}. ${entreno}`}>
      <div className="pase-borde">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>{cabecera}</span>
          {con && <span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-3)' }}>{con}</span>}
        </div>
        <span className="pase-cuando">{cuando}</span>
        <span className="pase-fila"><span aria-hidden className="cuadro" style={{ background: 'var(--color-lugar)' }} /><span className="texto" style={{ color: 'var(--color-pantalla-texto)', fontSize: 15 }}>{sitio}</span></span>
        <span className="pase-fila"><span aria-hidden className="cuadro" style={{ background: 'var(--color-pantalla-texto-3)' }} /><span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>{entreno}</span></span>
      </div>
    </section>
  )
}
