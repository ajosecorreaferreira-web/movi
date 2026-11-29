import { create } from 'zustand'

/** El panel de demo solo existe con `?demo` o tres toques en el título (R4 del piloto). */
type Demo = { activo: boolean; abierto: boolean; abrir: () => void; cerrar: () => void }

function activoAlEmpezar(): boolean {
  try {
    if (new URLSearchParams(location.search).has('demo')) {
      sessionStorage.setItem('movi.demo', '1')
      return true
    }
    return sessionStorage.getItem('movi.demo') === '1'
  } catch {
    return false
  }
}

export const useDemo = create<Demo>((set) => ({
  activo: typeof window !== 'undefined' && activoAlEmpezar(),
  abierto: false,
  abrir: () => {
    try {
      sessionStorage.setItem('movi.demo', '1')
    } catch {
      /* sin almacenamiento */
    }
    set({ activo: true, abierto: true })
  },
  cerrar: () => set({ abierto: false }),
}))
