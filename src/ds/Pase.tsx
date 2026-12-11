/**
 * C · Pase (Instrumento v0.28): la quedada como billete sobre pantalla (la única de la vista, R7). Un troquel (dos
 * muescas y una línea de luces apagadas) separa el talón, con el número de reencuentro en naranja (R1), del cuerpo:
 * con quién, el cuándo en azul tiempo (R17), el sitio con su cuadro ocre y el entreno en gris.
 */
export function Pase({ numero, con, cuando, sitio, entreno }: { numero: number; con: string; cuando: string; sitio: string; entreno: string }) {
  return (
    <section className="pase sobre-pantalla" aria-label={`Reencuentro número ${numero}`}>
      <div className="pase-talon">
        <span className="eti eti-10">REENCUENTRO</span>
        <span className="pase-numero">Nº {numero}</span>
        <span className="eti eti-10">SÍ MUTUO</span>
      </div>
      <div className="pase-cuerpo">
        <div className="pase-cabecera">
          <span className="eti eti-10">TU PRÓXIMO PLAN</span>
          <span className="eti eti-10 pase-con"><span aria-hidden className="pase-led" />{con}</span>
        </div>
        <span className="pase-cuando">{cuando}</span>
        <div className="pase-datos">
          <span className="pase-fila"><span aria-hidden className="cuadro" style={{ background: 'var(--color-lugar)' }} /><span className="texto" style={{ color: 'var(--color-pantalla-texto)', fontSize: 15 }}>{sitio}</span></span>
          <span className="pase-fila"><span aria-hidden className="cuadro" style={{ background: 'var(--color-pantalla-texto-3)' }} /><span className="eti eti-10" style={{ color: 'var(--color-pantalla-texto-2)' }}>{entreno}</span></span>
        </div>
      </div>
    </section>
  )
}
