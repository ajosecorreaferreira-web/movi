import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Web from '@/paginas/web/Web'
import Gracias from '@/paginas/web/Gracias'
import PorQue from '@/paginas/web/PorQue'
import { AvisoLegal, Privacidad } from '@/paginas/web/Legal'

const DS = lazy(() => import('@/paginas/DS'))
const Piloto = lazy(() => import('@/piloto/Piloto'))
const Equipo = lazy(() => import('@/paginas/equipo/Equipo'))

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Web />} />
          <Route path="/gracias" element={<Gracias />} />
          <Route path="/por-que" element={<PorQue />} />
          <Route path="/privacidad" element={<Privacidad />} />
          <Route path="/aviso-legal" element={<AvisoLegal />} />
          <Route path="/ds" element={<DS />} />
          <Route path="/piloto/*" element={<Piloto />} />
          <Route path="/equipo" element={<Equipo />} />
          <Route path="*" element={<Web />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
