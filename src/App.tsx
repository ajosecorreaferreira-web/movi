import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { MARCA } from '@/lib/marca'

function Inicio() {
  return (
    <main className="raiz">
      <p className="raiz-etiqueta">{MARCA.toUpperCase()} · EN OBRAS</p>
      <h1>{MARCA}</h1>
      <p>Mientras llega la web de la lista de espera:</p>
      <nav>
        <Link to="/ds">/ds · el sistema de diseño</Link>
        <Link to="/piloto">/piloto · el piloto en el móvil</Link>
      </nav>
    </main>
  )
}

function Pendiente({ nombre }: { nombre: string }) {
  return (
    <main className="raiz">
      <p className="raiz-etiqueta">PENDIENTE</p>
      <h1>{nombre}</h1>
      <Link to="/">Volver</Link>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/ds" element={<Pendiente nombre="Sistema de diseño" />} />
        <Route path="/piloto/*" element={<Pendiente nombre="Piloto" />} />
        <Route path="*" element={<Inicio />} />
      </Routes>
    </BrowserRouter>
  )
}
