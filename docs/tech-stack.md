# Movi — Tech Stack

> Este documento explica **qué** usamos y **por qué**. No lista versiones.
> Las versiones exactas viven en `package.json` (y `package-lock.json`).
> La configuración real vive en `vite.config.ts` y `vercel.json`.

---

## Piezas

| Área | Pieza |
|---|---|
| Framework | React + TypeScript, empaquetado con Vite |
| Routing | React Router |
| Estilos | Tailwind CSS v4 (`@tailwindcss/vite`) + tokens de Instrumento en `src/index.css` |
| Componentes | Propios de Instrumento (`src/ds/`). Radix solo en primitivos sin estilo: Dialog, DropdownMenu y VisuallyHidden |
| Animación | Motion (y CSS para lo simple) |
| Estado | Zustand |
| Iconos | Lucide React (trazo 1,5, `currentColor`) |
| Tipografía | Archivo y Martian Mono con fontsource, importadas en `src/main.tsx` |
| Dibujo | `<canvas>` para la figura de luces y la onda |
| Sonido | Web Audio API y `navigator.vibrate`, en un solo módulo con interruptor general |
| PWA | vite-plugin-pwa (`registerSW` en `src/main.tsx`) |
| Calidad | ESLint, Vitest, `npm run audit:tokens` |
| Deploy | Vercel (SPA con rewrite a `index.html`; una preview por push) |

---

## Decisiones técnicas

### ¿Por qué Vite y no Next.js?
Movi es una SPA PWA: no necesita SSR. Vite da HMR rápido, bundle ligero y PWA sencilla.

### ¿Por qué Tailwind v4?
Los tokens se declaran en `@theme` y se usan como variables CSS y como utilidades. Reglas críticas en `CLAUDE.md`.

### ¿Por qué componentes propios y no shadcn?
Instrumento es un lenguaje físico (teclas con sombra, LED, pantallas OLED) que no se parece a ninguna librería. Radix se queda solo donde aporta accesibilidad sin estilo.

### ¿Por qué fontsource y no Google Fonts?
La fuente va empaquetada: funciona sin conexión, sin peticiones a terceros.

---

## Pendiente

- Backend: Supabase
- Auth: Google / Apple
- Notificaciones push reales
- Lista de espera: Brevo (doble confirmación), con la clave solo en Vercel
