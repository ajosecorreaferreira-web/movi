import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import '@fontsource-variable/archivo/wght.css'
import '@fontsource-variable/martian-mono/wght.css'
import './index.css'
import './ds/ds.css'
import './paginas/web/web.css'
import './piloto/piloto.css'
import App from './App.tsx'
import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* Vercel Web Analytics: sin cookies (R3 de web-lista). */}
    <Analytics />
  </StrictMode>,
)
