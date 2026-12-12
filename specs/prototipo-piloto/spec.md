# prototipo-piloto/spec.md — El piloto en el móvil

**Versión:** 0.6 · **Fecha:** 2026-12-09
**Cambios 0.6 (app core v0.9, D7 y D8, 9 dic):** después de «Entra con un toque», «¿Cómo te llamamos?» (`1/como-te-llamamos`), dentro de «1 de 2 · Cuenta»: el nombre de pila y la tecla «TENGO 18 O MÁS · SEGUIR». En la demo, Google lo trae relleno con «Alex» (Lucía y Ana ya son otras personas del piloto); Apple y el correo, vacío. El nombre se guarda en el estado del piloto y se cambia arriba en Yo › Tu ficha. Ahí, el texto pasa a «Sirve para proponerte gente que lo vive igual. Las preguntas son opcionales y se cambian aquí. Otras personas ven tu tipo de compañero y lo que haces después.», porque el nombre no es opcional.
**Ajuste del 8 dic (app core v0.7):** entran en el piloto la seguridad de app core en demo (sección 1 y Yo › Ayuda › Normas en `4/normas`, 1.6), el bloque AYUDA de Yo › Ajustes (9) y Mi gente sin planes (11.4). Las tarjetas de las estanterías de Entrenar van sin onda (sección 14; R20 y R22 de Instrumento).
**Cambios 0.5 (decisiones de José sobre la auditoría, 7 dic; conexión v0.17):** sin cuenta, Cerca y los planes enseñan iniciales; con cuenta, el nombre de pila (R15 de conexión). «Proponer un plan» en grupo pide la identidad a quien organiza, una vez (C2 de conexión). La ficha completa está en Yo (C3 de conexión). «Proponer otra cosa» desaparece tras usarla (C13 de conexión). La voz cuenta con el mismo reloj que el muñeco (C3). Las fotos se guardan para usar sin conexión (C5). En `localStorage` también vive el interruptor de sonido.
**Cambios 0.4 (app core v0.4, 3 dic):** entran en el piloto la navegación de abajo (NAV de app core), el mapa de Cerca (sección 5 de app core) y la pestaña Entrenar (sección 14 de app core). ENTRENAR lleva a la pestaña Entrenar, nunca a una sesión. En el panel de demo, las cifras de «se repiten» van marcadas como de ejemplo.
**Cambios 0.3, flujo 2 (2 dic, tarde):** sin avisos del sistema dibujados (el contexto va en el panel de demo, R26 de Instrumento); sello «COMPROBADA», Tarjeta de plan única y Tecla de selección en todo el piloto; pantallas nuevas «Llega tarde», «¿Qué hacemos?», «Entrenar por tu cuenta · hecho», «Te guardó tu parte» y «¿Qué pasó?». En el panel de demo, si Ana llega tarde.
**Cambios 0.3 (revisión de José, 2 dic; conexión v0.12, Instrumento v0.17):** la confianza a elección («Solo con identidad comprobada» al crear un plan); pantallas nuevas «Proponer un plan», «Proponer otra cosa», «Te proponen otra cosa», «Esta vez no puede» y «Plan hecho»; Cerca con la semana fija y tarjetas iguales; onda sobre aluminio; un solo muñeco con «LADO · FRENTE»; «Por qué se comprueba» y Didit en cuatro pasos; «Identidad comprobada» sola. En el panel de demo, si el plan de Ana pide identidad y qué contesta Ana a tu propuesta.
**Cambios 0.2:** fuera el selfie; comprobación de identidad simulada (conexión v0.11) y nuevas opciones del panel de demo. · **Estado:** aprobada (José, 7 dic)
**Para qué:** que José pruebe en su móvil Android el ciclo completo (encontrar un plan, quedar, entrenar y repetir), con el ritmo, el sonido, la vibración y el muñeco reales. Después se usará para pruebas de uso con 5 personas de los usuarios principales, antes del piloto del 7 de enero.

---

## Principio

Una PWA instalable que recorre las pantallas de Paper «Piloto 1» a «Piloto 4» con datos de ejemplo y sin servidor. Lo que se siente (sonido, vibración, muñeco, onda, tiempos) es real. Lo que depende de otras personas (Ana, Lucía, el equipo) se simula.

---

## Qué incluye

| Flujo | Pantallas (Paper) | Qué es real | Qué se simula |
|---|---|---|---|
| 1 · Primera interacción | Cerca (los tres estados), selector de cuándo, plan en pareja y en grupo, ejercicio abierto, cuenta (con «¿Cómo te llamamos?», v0.6), nivel, Estás dentro (grupo); en pareja, si el plan la pide, Por qué se comprueba (Tu sitio está guardado), Por qué (4 pasos), consentimiento, Didit (4 pasos), identidad comprobada, dudas y en persona; Plan hecho; Proponer otra cosa, Te proponen otra cosa y Esta vez no puede; Proponer un plan | Selector con sonido, muñeco real, onda, presentación «Por qué» con el dedo y con clic | Google/Apple (la tecla da paso sin más) y la comprobación de identidad: nunca se abre la cámara ni se pide el DNI; el proveedor (`PROVEEDOR_IDENTIDAD`) se simula |
| 2 · El encuentro | Tu próximo plan, chat, ¿otro día?, llamada de voz, el día antes, Ya voy, Al llegar, señal de encuentro, Ana no llega, Hemos terminado | Señal: patrón de luces, acorde y vibración (`navigator.vibrate`) | Los mensajes de Ana, su llegada y su ubicación (solo el «faltan N min») |
| 3 · Entrenar con Ana | ¿Empezamos?, calentar, serie, descanso, cambio de ejercicio, tu variante, pausa, reto, estirar, Bien hecho, Lo que te llevas, terminar antes | Muñeco en bucle con poses JSON, voz que cuenta (`speechSynthesis` en es-ES) y paso solo al descanso, cuenta atrás que arranca sola, onda con aguja, medidores LED | Que Ana pulse «Empezar»; las poses de descanso y de beber («POSE PROVISIONAL») |
| 0 · Entrenar | La pestaña Entrenar: con plan y sin plan, «¿Cómo estás hoy?», ficha de una sesión, explorar ejercicios | Las teclas, la sesión propuesta según las dos respuestas, «EMPEZAR POR MI CUENTA» lleva a la sesión | Las sesiones y las cifras de «Las que más se repiten en Las Rozas esta semana» (de ejemplo) |
| 1 · Cerca · Mapa | «LISTA · MAPA» en Cerca, el mapa de Las Rozas (con sesiones, zona tocada y sin sesiones) y la hoja de planes por cercanía | El dibujo desde datos de OpenStreetMap, el zoom con dos dedos y con «+» y «−», la elección recordada en el móvil | Tu posición (nunca se pide la ubicación real, R1) |
| 4 · Después de entrenar | ¿Repetirías?, encajasteis y sellos, pregunta de la ficha, Hecho, sí mutuo, sellos en Yo, Yo › Tu ficha (la ficha completa), Yo › Ajustes (sonido y vibración), quien organiza | Todo el recorrido | El sí de Ana y el total del grupo |

**Navegación (NAV de app core):** la barra de abajo está en todas las pantallas de primer nivel y en sus detalles. Solo se esconde de «¿Empezamos?» a «Lo que te llevas».

**Panel de demo:** se abre tocando tres veces el logo o con `?demo`. Desde ahí se puede:
- saltar a cualquier flujo;
- «avanzar al día de la quedada»;
- hacer que Ana «llegue», «llegue tarde», «no llegue», «pulse A punto» o «diga repetiría»;
- ver el contexto de la pantalla (el aviso que la abre: «Te llega un aviso…»), que nunca se dibuja dentro de la pantalla;
- elegir pareja o grupo;
- elegir el resultado de la comprobación: «aprobada», «dudas» o «en persona»;
- elegir si el plan de Ana pide identidad comprobada (si no, «Me apunto» lleva directo a «Plan hecho»);
- elegir qué contesta Ana a tu propuesta: «acepta» o «esta vez no»;
- abrir «Poco margen» (menos de 12 h);
- ver las cifras de «se repiten» de Entrenar, marcadas como de ejemplo (R8 de producto: en el piloto no hay cifras reales);
- marcar en el perfil «después del parto» (activa su lectura en «Lo que te llevas»);
- saltar al descanso con «Bebe un poco de agua» (`/piloto/3/descanso?agua`) y a «Lo que te llevas»;
- reiniciar.

Las teclas que aún no tienen pantalla en Paper («Grabar mi saludo», el enlace «Algo no fue bien» del flujo 4) no se enseñan en el piloto. El saludo de «Proponer otra cosa» se simula: cuenta hasta 20 s sin abrir el micrófono.

**Números de pantalla.** Las revisiones citan las pantallas por su orden en el panel de demo (01 Cerca, 02 Plan en pareja, 03 Plan en grupo, 04 Ejercicio, 05 Cuenta, 08 Por qué se comprueba, 10–11 Consentimiento y Didit, 12 Identidad comprobada).

Todo el estado vive en memoria y en `localStorage` (solo el punto en el que te quedaste, la elección «LISTA · MAPA» y el interruptor de sonido). El panel de demo abierto con `?demo` se recuerda en `sessionStorage` mientras dure la pestaña.

---

## Técnica

- **Base:** Vite, React y TypeScript, con los tokens de Instrumento de la fase 2 (el DS en código).
- **Rutas:** `/piloto` con subrutas por flujo.
- **PWA (`vite-plugin-pwa`):** `manifest` con nombre `MARCA`, iconos, `display: standalone` y color de tema de aluminio. Funciona sin conexión.
- **Muñeco:** `C · Figura de luces` en `<canvas>` a partir de los JSON de `design/instrumento/poses/`. Ejercicios sin pose real: la pose provisional, marcada.
- **Onda:** `C · Onda` a partir de los tramos (`Tramo`) del entreno de ejemplo.
- **Sonido:** clic de tecla, acorde de llegada y de fin, y cuenta por voz. En «Yo › Ajustes», la fila «SONIDO Y VIBRACIÓN» con su interruptor; respeta el modo silencio del sistema cuando se puede saber.
- **Vibración:** en Android sí; en iPhone no existe y no pasa nada.
- **Movimiento reducido:** fotogramas clave y el cabezal salta de tramo en tramo.
- **Despliegue:** Vercel, en un proyecto propio o en la ruta `/piloto`. José abre la URL en su móvil y la añade a la pantalla de inicio.

---

## Reglas duras

1. **R1 —** Ningún dato sale del móvil: ni imágenes, ni la ubicación, ni las respuestas.
2. **R2 —** Mismo texto que en Paper. Si algo no cuadra, se apunta para la siguiente versión, no se improvisa.
3. **R3 —** Tokens y componentes del DS en código; nada ad hoc.
4. **R4 —** El panel de demo nunca aparece sin `?demo` o el triple toque.

---

## Criterios de aceptación

- [ ] **C1 —** Con el panel de demo se recorren los cuatro flujos, en pareja y en grupo, en menos de 5 minutos.
- [ ] **C2 —** Se instala como app en el Nothing Phone 1 y abre sin barra del navegador.
- [ ] **C3 —** El muñeco se mueve a 60 fps en ese móvil, y la voz cuenta al ritmo de la repetición, con el mismo reloj que la animación del muñeco (v0.5).
- [ ] **C4 —** La señal de encuentro suena y vibra.
- [x] **C5 —** Sin conexión sigue funcionando, fotos incluidas (v0.5).

---

## Fuera de alcance

Cuentas reales, servidor, chat real, comprobación de identidad real (cámara, DNI, proveedor), ubicación real, notificaciones push reales (se simulan como un aviso dentro de la app) e iPhone (se puede probar, pero no se optimiza).

---

## Trazabilidad

- **Diseño:** páginas de Paper «Piloto 0 · Entrenar», «Piloto 1 · Primera interacción», «Piloto 1 · Cerca · Mapa», «Piloto 2 · El encuentro», «Piloto 3 · Entrenar con Ana» y «Piloto 4 · Después de entrenar».
- **Specs:** `specs/app-core/spec.md` v0.7 (NAV, secciones 1, 5, 9, 11 y 14), `specs/conexion/spec.md` v0.17, `specs/workout-engine.md` v1.11 y `specs/foundations/instrumento.md` v0.22.
