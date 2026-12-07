/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { VitePWA } from 'vite-plugin-pwa'
import { MARCA } from './src/lib/marca'

export default defineConfig({
  plugins: [
    { name: 'marca', transformIndexHtml: (html: string) => html.replaceAll('%MARCA%', MARCA) },
    tailwindcss(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      workbox: {
        // C5 del piloto (v0.5): las fotos de public/fotos también sin conexión. Las de móvil (unos 1 MB en total) se
        // guardan al instalar, con las de 1200 que usa la web; las de 2400, la primera vez que se ven.
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,json}', 'fotos/*-{movil-900,640,1200}.webp'],
        globIgnores: ['**/fotos/*-2400.webp'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/fotos/'),
            handler: 'CacheFirst',
            options: { cacheName: 'fotos', expiration: { maxEntries: 40 } },
          },
        ],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
      },
      manifest: {
        name: MARCA,
        short_name: MARCA,
        theme_color: '#EEEEEC',
        background_color: '#EEEEEC',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/piloto',
        scope: '/',
        id: '/piloto',
        description: 'Piloto',
        lang: 'es',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
})
