# CLAUDE.md — Movi

## Qué es Movi
PWA mobile-first que combate la soledad a través del deporte.
El deporte es la excusa. La conexión es el producto.
Repo: github.com/ajosecorreaferreira-web/movi · Despliegue: Vercel (una preview por cada push).

La marca es «Movi» (José, 9 dic) y vive en una sola constante: `MARCA` en `src/lib/marca.ts`. Ahí viven también `DOMINIO` (`movideporte.es`; `movideporte.com` redirige) y `CONTACTO` (`hola@movideporte.es`). Nunca escribas ninguno a mano en el código.

## Para quién es (usuarios principales)
Movi es para cualquier adulto que quiere moverse con otras personas. Los usuarios principales son:
1. Madres recientes (3 a 6 meses posparto).
2. Personas mayores.
3. Personas que se mudan de ciudad por trabajo y empiezan de cero.
4. Personas que se separan y tienen que mudarse o rehacer su grupo social.
5. Adultos que vuelven a moverse o a hacer deporte.
6. Deportistas aburridos de la monotonía (siempre las mismas rutas y ejercicios) o que entrenan sin nadie y quieren un empuje.

Otros perfiles: jóvenes de 18 a 34, quien viaja por trabajo, quien tiene perro y quien sale con sus hijos. Solo mayores de 18. Detalle y evidencia en `docs/audience.md` (v3.1).
El piloto empieza en Las Rozas de Madrid. Estrella polar: reencuentros por semana.

## Estado (2026-12-09)
- **Instrumento** está en `main` (PR #2 y #3). El piloto (v0.5) y la seguridad de app core v0.7 en demo (PR #4) también.
- Todo lo anterior (estilo Amanecer, shadcn, Plus Jakarta, las 25 pantallas viejas) está en la etiqueta **`antes-de-instrumento`**. Docs y specs históricos, en `docs/archivo/`.
- Rutas: `/` (web de la lista de espera), `/gracias`, `/privacidad`, `/aviso-legal`, `/ds` (el DS en código), `/equipo` (panel del equipo, en demo) y `/piloto/<flujo>/<pantalla>` (el piloto; panel de demo con `?demo` o tres toques en el título).
- Datos: `src/lib/datos/` con dos versiones (A4 de app core).
  - `datos` es la demo: Zustand persistido en el navegador, clave `movi.datos-demo`. Mueve el piloto y `/equipo`.
  - `datosReales` usa Supabase: proyecto `movi.deporte`, en Zúrich. Hoy la usan el registro (enlace mágico, «¿Cómo te llamamos?» y el nivel) y el nombre en Yo › Tu ficha (app core 2.3).
  - `modoDatos()` da `real` cuando existen las dos `VITE_SUPABASE_*`.
- Fase 1 real de app core en `main` (PR #5, spec 2.2); D7–D12 en `feat/app-core-d7-d10` (PR #7):
  - migraciones con RLS en `supabase/migrations/`;
  - tests de RLS con PGlite en `tests/rls/`;
  - AC3 con `npm run audit:claves`.
- Web v0.4 en `main` (PR #6). Script `npm run audit:ancho`: sin desplazamiento lateral a 360 px.
- `POST /api/apuntarse` y `POST /api/preferencias` (funciones de Vercel en `api/`): sin `BREVO_API_KEY` responden en modo demo. Guía en `docs/brevo.md`.

| Pieza | Spec |
|---|---|
| Sistema visual Instrumento | `specs/foundations/instrumento.md` (v0.28) |
| Conexión: primera vez, encuentro, después de entrenar | `specs/conexion/spec.md` (v0.18) |
| Motor de entrenamiento, poses, figura de luces | `specs/workout-engine.md` (v1.13) |
| Web de la lista de espera | `specs/web-lista/spec.md` (v0.4) |
| Piloto en el móvil | `specs/prototipo-piloto/spec.md` (v0.6) |
| Producto | `specs/foundations/producto.md` (v0.3) |
| App core: seguridad, cuentas, Mi gente | `specs/app-core/spec.md` (v0.11) |

Diseño en Paper: «DS · Instrumento» y «Piloto 1» a «Piloto 4». Las páginas «Movi» y «Descartados» no se tocan nunca.

## Stack
React + Vite + TypeScript · Tailwind CSS v4 · React Router · Zustand · Motion · vite-plugin-pwa · Vitest · Supabase (`@supabase/supabase-js`, cargado solo en modo `real`; PGlite para probar la RLS).
Radix solo en primitivos sin estilo: Dialog, DropdownMenu y VisuallyHidden (menú «···», avisos, accesibilidad).
Lucide para iconos: trazo 1,5 y `currentColor`.
Fuentes con fontsource: **Archivo** (`@fontsource-variable/archivo`) y **Martian Mono** (`@fontsource-variable/martian-mono`), importadas en `src/main.tsx`.

## Reglas críticas de CSS
1. `@import "tailwindcss"` es la primera línea absoluta de `src/index.css`.
2. Nada de reset ni estilos base fuera de `@layer`.
3. Colores solo por token (`var(--color-*)` o utilidades de Tailwind generadas desde `@theme`). Nunca hex en componentes.

## Tokens de Instrumento
Fuente de verdad: `specs/foundations/instrumento.md` → copiados en `src/index.css`.

| Grupo | Tokens |
|---|---|
| Aluminio | `--color-aluminio` #EEEEEC (fondo) · `-claro` #F7F7F5 (teclas, módulos) · `-pulsado` #E4E4E0 · `--color-linea` #CFCFCB · `--color-pista` #D6D6D2 |
| Tinta | `--color-tinta` #111 · `-2` #3A3A3A · `-3` #5A5A5A |
| Pantalla OLED | `--color-pantalla` #0F0E12 · `-texto` #F2F2F0 · `-texto-2` · `-texto-3` · `-apagado` · `--color-luz-apagada-pantalla` · `--color-filo-movil` (solo C · Móvil) |
| Funciones | `--color-tiempo` #2B4FD8 (azul = tiempo) · `--color-tiempo-pantalla` #6F8BFF (tiempo sobre pantalla negra) · `--color-lugar` #E0A21C (ocre = lugar) · `--color-nivel` #9A9A96 (gris = nivel) · `--color-gente` #FF5B1A (naranja = personas y «ahora») |
| Estado | `--color-error` #B42318 |
| Forma | `--radio-tecla` 6px · `--radio-modulo` 10px (no hay otros, salvo `--radio-movil` y `--radio-movil-pantalla`, solo de C · Móvil) · `--sombra-tecla` · `--sombra-tecla-principal` · `--brillo-led` · `--sombra-movil` |
| Movimiento | `--muelle` · `--duracion-tecla` 60ms · `--duracion-rueda` 160ms · `--duracion-interruptor` 180ms |

Tipografía: títulos en Archivo 250 (≥ 28 px), cifras en Archivo 200–300, texto en Archivo 400 (14,5–16 px, interlineado 1,45), etiquetas en Martian Mono 500 en mayúsculas (10–13 px, espaciado 0,06–0,1 em).

## Las 25 reglas de Instrumento (resumen; el texto completo está en la spec)
1. Un color, una función. 2. El naranja nunca es texto sobre aluminio. 3. Una tecla negra por pantalla. 4. Las ruedas no se giran en círculo. 5. La escala de una rueda es un anillo de luces. 6. Anillo de cuenta atrás: una luz por segundo. 7. Como mucho una pantalla OLED por vista. 8. Letra fina solo a partir de 28 px; texto ≥ 14,5; etiquetas ≥ 10. 9. Modo asistido sin ruedas. 10. Sonido y vibración opcionales, cortos, nunca la única señal. 11. Teclas de radio 6 y alto 58/48; al pulsar bajan 3 px en 60 ms. 12. El nivel siempre con su nombre. 13. Contrato SDD: tokens, 44 × 44, etiquetas visibles, sin emoji, sin barra de estado dibujada. 14. En pareja y en grupo se entrena a la vez; variantes con su nombre, nunca «más fácil». 15. Grabadora de 20 s como máximo. 16. Figura de luces sobre pantalla, articulación clave en naranja. 17. El tiempo, en azul. 18. Nada negativo en público. 19. Tecla enclavada: aluminio pulsado con LED; la tinta es solo para la acción principal. 20. La onda es la sesión. 21. El muñeco es el ejercicio. 22. Una pantalla, un dibujo. 23. Nada se mueve solo más de 5 s. 24. Movimiento reducido: fotogramas clave. 25. Foco: 2 px en tinta (en luz de pantalla sobre negro), nunca azul.

Al citar una regla, di siempre de qué spec es («R19 de Instrumento», «R18 de conexión»). Las reglas no se renumeran.

## Regla de género (dura)
Nunca se presupone el género de la otra persona, ni por su nombre. Tampoco el tuyo.
Nombre o «tú y Ana»: nada de «las dos», «juntas», «cada una», «¿Listas?». Estados con sustantivo o verbo: «Foto verificada», «Acaba de llegar», «Pulsó «A punto»». Roles con verbo: «Lucía organiza». Detalle y ejemplos en `docs/voice.md`.

## Método
SDD (Spec-Driven Development) con el plugin `sdd`: `/sdd:spec`, `/sdd:paper`, `/sdd:build`, `/sdd:audit`, `/sdd:ship`.
**Las specs viven en `specs/`**, no en `docs/specs/` (`specs/decisions/specs-location.md`). **Nada se construye sin spec.**
Mismo texto que en Paper: si algo no cuadra, se apunta; no se improvisa.

Uso ligero (José, 9 dic):
- `/sdd:audit` solo al cerrar cada PR y solo con las specs que toca esa PR; nunca una pasada por cada spec del repo.
- Arreglos pequeños (textos, tamaños, un componente): sin agentes, directo y con tests.
- Nada de agentes en paralelo salvo que José lo pida.
- Como mucho 3 capturas por entrega; Paper solo cuando cambie el diseño.
- Informes de 10 líneas como máximo.

## Estructura
```
specs/          ← foundations/instrumento.md, conexion/, web-lista/, prototipo-piloto/, workout-engine.md, decisions/
design/         ← instrumento/ (poses JSON, referencias), web/ (referencia y fotos)
tools/poses/    ← extraer_pose.py (vídeo → JSON) y figura_svg.py (JSON → SVG para Paper)
docs/           ← contexto de producto y voz; docs/archivo/ = histórico (incluye PNG de páginas viejas de Paper)
src/
├── index.css   ← tokens de Instrumento
├── lib/marca.ts← MARCA
├── ds/         ← componentes de Instrumento
├── paginas/    ← /ds y la web (web/)
└── piloto/     ← el piloto (flujos 1 a 4)
supabase/       ← migrations/ (app core: tablas con RLS; una migración aplicada no se edita, F3)
api/            ← funciones de Vercel (nada de tests aquí: todo archivo es una función)
tests/          ← tests de api/
```

## Convención de Paper
`F ·` frames de fundamentos · `C ·` componentes · `CM ·` componentes móviles · `AppM ·` pantallas de 390 × 844.

## Seguridad
Nunca metas secretos en el repo (`.env`, claves). Las variables viven en Vercel y sus nombres están en `.env.example`; `.gitignore` ignora todo `.env*` menos ese archivo.
- El navegador solo usa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.
- El servidor (`api/`) usa `SUPABASE_URL`, `SUPABASE_SECRET_KEY` y las `BREVO_*`.
- Las variables de la integración de Supabase (`NEXT_PUBLIC_*` y `POSTGRES_*`) no se usan ni se borran.
