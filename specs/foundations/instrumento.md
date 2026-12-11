# instrumento.md — El sistema visual de Movi

**Versión:** 0.29
**Cambios 0.29 (José, 11 dic):** apoyos en la figura de luces (R16): banco, cajón, silla y pared. La silla de «a la silla» pasa a este sistema (fuera el 26 % de la altura de pie).
**Cambios 0.28 (José, 11 dic):** aprobada la pierna lejana (R16 y R21). `C · Pase` estrena talón: fuera el borde de puntos. Las poses, con la proporción del vídeo corregida.
**Cambios 0.27 (José, 10 dic; poses del rodaje):** «a la silla» tiene pose propia (fuera el 55 % de la bajada) y el error típico deja de ser provisional. La pierna lejana, propuesta (aprobada en la 0.28).
**Cambios 0.26 (`specs/antes-de-quedar/spec.md` v0.1, sección 4, José, 9 dic):**
- R11 y R13: teclas y campos se dibujan a 58, 48 o 44, ninguna otra altura. 58, la tecla principal y las del flujo 3; 48, todo lo demás que se pulsa o se rellena (también la Tecla de selección, el Interruptor, compacto incluido, y los campos); 44, lo compacto (cabecera, icono, el sello «COMPROBADA» pulsable). Lo comprueba `npm run audit:a11y`.
**Cambios 0.25 (auditoría «cero barreras» del piloto, José, 9 dic):**
- `C · Selector de cuándo`: la flecha de la semana sube a la línea de «¿CUÁNDO TE VIENE BIEN?», a la derecha, y el resumen va debajo, a todo el ancho. Así los 7 días ocupan la fila y cada uno pulsa en 44 de ancho también a 360 px (R13). Decisión de José.
- Zona pulsable sin cambiar el dibujo (R13): la Tecla de selección llega a la mitad del hueco con la de al lado; en el Interruptor compacto, cada posición (38 px dibujada) pulsa hasta el borde de la pista, 44.
**Cambios 0.24 (revisión de José de la PR #6, 9 dic):**
- `C · Móvil` se dibuja como un teléfono: medidas en proporción a su ancho W, con sus propios radios (excepción a Radios, solo para este componente) y los tokens nuevos `--color-filo-movil` (filo interior) y `--sombra-movil`.
- Dentro, cada pantalla va entera, sin huecos.
**Cambios 0.23 (José, 9 dic; web de la lista v0.3):**
- Componente nuevo `C · Móvil`: el marco del teléfono para enseñar la app fuera de la app (la web).
- `C · Selector de cuándo` estrena la variante a todo el ancho (la web): resumen a la derecha, días en 7 columnas, secuenciador de 12 pasos con la escala alineada y dos atajos.
**Cambios 0.22 (José, 7 dic):**
- La onda entra desde la línea igual que sale (R20).
- Regla de tarjeta y fila, anotada en la Tarjeta de plan y en la Tarjeta de ejercicio:
  - la tarjeta lleva el dibujo a sangre;
  - la fila de lista lleva una miniatura de 48 × 48 con radio 6 y margen, alineada con la letra de la persona y el play del saludo;
  - las dos usan el mismo encuadre del muñeco.
**Cambios 0.21 (repaso de José, 2 dic):** token nuevo `--color-tiempo-pantalla` #6F8BFF (6,2:1 sobre `--color-pantalla`): todo el tiempo en azul sobre pantalla negra lo usa; `audit:tokens` lo comprueba (R17).
**Cambios 0.20 (revisión de José, flujos 3 y 4, 2 dic):** nuevos `C · Canales` (TÚ / ANA, que se juntan) y `C · Pase` (la quedada como billete troquelado sobre pantalla); el Medidor LED pasa a pantalla y lleva su etiqueta; una figura parada en el entreno se queda en la postura de inicio.
**Cambios 0.19 (revisión de José del flujo 3, 2 dic):** el Interruptor de variantes lleva el LED arriba y centrado; la pantalla del entreno baja hasta las teclas en todas las vistas; Figura de luces con la cabeza en la prolongación del tronco y objetos a escala del mundo; nuevo `C · Medidor LED` y Anillo de la semana (azul, R17).
**Fecha:** 2026-12-09
**Cambios 0.18 (revisión de José del flujo 2, 2 dic):** nuevos `C · Sello comprobada` (sustituye al texto «✓ IDENTIDAD COMPROBADA» en todas partes) y `C · Tecla de selección` (días, horas y cualquier elección); la Tarjeta de plan es una sola, con el mismo orden y el mismo alto siempre; dos teclas en una fila miden lo mismo; no se dibujan avisos del sistema dentro de las pantallas (R26). El muñeco de la Tarjeta de plan, con el mismo encuadre en todas. La onda, solo en su forma media cortada por tramos (José la elige; R20). En la serie, «SIGUIENTE» dentro de la pantalla, solo en la última serie del ejercicio.
**Cambios 0.17 (revisión de José, 2 dic):** la onda, siempre sobre aluminio y de borde a borde, también en el detalle del plan; nueva variante «media», a probar junto a la completa. Selector de cuándo con la semana fija (L a D, letra y número, días pasados apagados, hoy con punto naranja, flecha a la semana siguiente). LED de tecla a 10 px del borde como mínimo. Tarjetas de plan de la misma altura, título en 2 líneas como máximo y solo cinco datos. Figura de luces: cuello de 2 puntos, nunca naranja; un solo muñeco por pantalla con el interruptor «LADO · FRENTE» y la vista inicial en el JSON de la pose (`vistaPrincipal`).
**Cambios 0.16:** Figura de luces fluida (R21): poses en formato 2, interpolación y luces fijas por hueso; luces planas, sin brillo ni estela; juntas a 1,45; pies cortos; pierna recta de pie. En naranja, como mucho 3 juntas (R16); sentadilla de lado, cadera y rodilla. La onda del entreno, sobre aluminio.
**Cambios 0.15:** «IDENTIDAD COMPROBADA» sustituye a «FOTO VERIFICADA» (conexión 0.11).
**Estado:** aprobada (José, 7 dic; dirección elegida por José; 0.23 del 9 dic)
**Cambios 0.14:** el Interruptor marca la variante elegida como tecla enclavada (aluminio pulsado y LED naranja, R19), nunca en tinta; Figura de luces en pareja y con movimiento reducido con poses reales (el error típico sigue provisional); la reputación no presupone género («Foto verificada», «Acaba de llegar»).
**Cambios 0.13:** foco sobre pantalla en luz de pantalla (R25); el Interruptor lleva los nombres de las variantes, nunca «más fácil».
**Cambios 0.12:** regla general de foco (R25): borde o anillo de 2 px en tinta en todo el sistema; Rueda, Tecla, Interruptor y Campo alineados.
**Cambios 0.11:** foco de `C · Campo` en tinta; la señal de encuentro también vibra.
**Cambios 0.10:** la onda para la sesión y el muñeco para cada ejercicio. Nuevo `C · Onda`; la tarjeta de plan pasa a una sola figura quieta (adiós a la partitura); tarjeta de ejercicio con una repetición y parada; `C · Señal de encuentro` para el flujo 2; reglas R20 a R24.
**Cambios 0.9:** tarjeta de plan con figuras y partitura de la sesión; vista principal por ejercicio en la figura de luces; Cerca abre el mapa con «VER EN MAPA».
**Cambios 0.8:** regla R19 (tecla enclavada) y ajustes tras pintar la primera interacción: franja de horas como un solo control, tarjeta de plan sin opacidad, Punto Movi antes y después de apuntarte, capa de lugar en el mapa, reputación de persona nueva.
**Cambios 0.7:** componentes de conexión y entreno (Selector de cuándo, Tarjeta de plan, Punto Movi, Figura de luces, Tarjeta de ejercicio, Tarjeta perforada, Sello, Reputación y Chat) y reglas R16 a R18.
**Cambios 0.6:** componente `C · Grabadora` (saludo y mensaje en audio) y regla R15.
**Cambios 0.5:** el entreno en pareja es a la vez, nunca por turnos (R14). Fuera «uno trabaja, el otro cuenta» y el sonido «cambio de rol». Títulos con mayúscula inicial, no en minúsculas.
**Origen:** exploración de tres direcciones (Instrumento · Escritorio · Glyph). Elegida: **A · Instrumento**, inspirada en los productos físicos de Teenage Engineering, **con el anillo de luces de C · Glyph**, inspirado en Nothing.

---

## Principio

Movi se usa como un instrumento: cada control es un objeto físico que se ve, se oye y se siente, y cada color dice qué función tiene, para que se pueda usar sin leer.

Del mundo Teenage Engineering tomamos el **carácter** (color con función, tipografía técnica, controles físicos, sonido, humor), no lo críptico. El usuario principal es una madre con un carrito y hay un modo para personas mayores: todo control lleva etiqueta legible y mide al menos 44 px.

---

## Lo que se elimina

| Se elimina | Por qué |
|---|---|
| Crema cálida `oklch(0.98 0.01 75)` como fondo | Es el aspecto más repetido en apps ahora mismo. Lo sustituye el aluminio. |
| Naranja amanecer `oklch(0.70 0.19 46)` como color primario de marca | Un color «de marca» decorativo. El naranja nuevo tiene una función: personas y «ahora». |
| Plus Jakarta Sans | Tipografía neutra sin carácter. La sustituyen Archivo y Martian Mono. |
| Tarjetas con radio 16, píldoras y sombras difusas | Lenguaje genérico de app. Lo sustituyen módulos con línea de 1 px, radio 6/10 y la sombra física de tecla. |
| Selector de nivel como deslizador 1–5 | El nivel es una tecla con su nombre. |
| Confeti en las celebraciones | El anillo se enciende entero y suena un acorde. Detalle en una spec propia. |

---

## Modelo de datos — tokens

Fuente de verdad. Cuando se migre el código, esto sustituye a la paleta de `src/index.css`.

```css
:root {
  /* Neutros: el cuerpo de aluminio */
  --color-aluminio:          #EEEEEC;  /* fondo */
  --color-aluminio-claro:    #F7F7F5;  /* teclas, módulos, navegación */
  --color-aluminio-pulsado:  #E4E4E0;  /* tecla pulsada */
  --color-linea:             #CFCFCB;  /* bordes de 1 px, luz apagada sobre aluminio */
  --color-pista:             #D6D6D2;  /* fondo del interruptor, pasos sin hacer */
  --color-tinta:             #111111;  /* texto, tecla principal, luz encendida sobre aluminio */
  --color-tinta-2:           #3A3A3A;  /* texto secundario */
  --color-tinta-3:           #5A5A5A;  /* etiquetas, sombra de la tecla principal */

  /* Pantalla OLED */
  --color-pantalla:          #0F0E12;
  --color-pantalla-texto:    #F2F2F0;
  --color-pantalla-texto-2:  #CFCFCB;
  --color-pantalla-texto-3:  #9A9A9A;
  --color-pantalla-apagado:  #5A5A5E;  /* barras inactivas del perfil (decorativo) */
  --color-luz-apagada-pantalla: #2E2E32;
  --color-filo-movil:        #050407;  /* filo interior del bisel de C · Móvil, v0.24; ningún otro uso */

  /* Funciones: un color = una función */
  --color-tiempo:  #2B4FD8;  /* texto encima: blanco (6,5:1) */
  --color-sobre-tiempo: #FFFFFF;  /* texto y aguja sobre azul tiempo; ningún otro uso */
  --color-tiempo-pantalla: #6F8BFF;  /* el tiempo sobre pantalla negra (6,2:1 sobre --color-pantalla), v0.21 */
  --color-lugar:   #E0A21C;  /* texto encima: tinta (8,4:1) */
  --color-nivel:   #9A9A96;  /* texto encima: tinta (6,7:1) */
  --color-gente:   #FF5B1A;  /* personas y «ahora». Texto encima: tinta (6,1:1) */

  /* Estado */
  --color-error:   #B42318;  /* solo errores; siempre con icono y texto (5,7:1 sobre aluminio) */
  --color-error-instrumento: #B42318; /* temporal en Paper; al migrar pasa a ser --color-error */

  /* Forma */
  --radio-tecla:   6px;
  --radio-modulo:  10px;
  --sombra-tecla:            0 3px 0 var(--color-linea);
  --sombra-tecla-principal:  0 3px 0 var(--color-tinta-3);
  --brillo-led:              0 0 6px var(--color-gente);
  --sombra-capuchon:         inset 0 -3px 0 rgb(0 0 0 / 0.25);  /* volumen del capuchón de la rueda */
  --sombra-movil:            0 24px 48px -16px rgb(0 0 0 / 0.35), 0 4px 12px rgb(0 0 0 / 0.12);  /* solo C · Móvil, v0.24 */

  /* Tipografía */
  --font-display: 'Archivo', system-ui, sans-serif;     /* 200–400 */
  --font-mono:    'Martian Mono', ui-monospace, monospace; /* 400–600 */

  /* Movimiento */
  --muelle:        cubic-bezier(.34, 1.56, .64, 1);
  --duracion-tecla:  60ms;
  --duracion-rueda:  160ms;
  --duracion-interruptor: 180ms;
}
```

### Radios

Solo existen dos: `--radio-tecla` (6 px) y `--radio-modulo` (10 px). Un contenedor con padding 4 alrededor de una tecla de radio 6 lleva radio 10, para que las esquinas sean concéntricas (6 + 4 = 10). Así van, por ejemplo, la pista del interruptor, la pantalla pequeña de la rueda y la navegación. No hay radio 8 ni 12. Las luces y los LED circulares usan `50%`: es una forma, no un radio de la escala.

**Excepción (v0.24), solo para `C · Móvil`:** el dibujo del teléfono no es una pieza de la interfaz y lleva sus propios radios, en proporción a su ancho: `--radio-movil` (0,15 W, fuera) y `--radio-movil-pantalla` (0,12 W, la pantalla), definidos en el propio componente. Ningún otro componente puede usarlos; `audit:tokens` solo los admite por su nombre.

### Escala tipográfica

| Rol | Fuente | Peso | Tamaños | Notas |
|---|---|---|---|---|
| Título | Archivo | 250 | 56 · 34 · 31 · 28 | Mayúscula inicial, como se escribe en español («Entrenar», «Funcional en pareja»). Interlineado 1–1,05 |
| Cifra | Archivo | 200 a partir de 40 px · 300 a 20 px | 84 · 76 · 56 · 50 · 40 · 20 | Solo números. 300 no es «letra fina» (R8 habla de 200–250) |
| Texto | Archivo | 400 | 14,5 · 15 · 16 | Interlineado 1,45 |
| Etiqueta | Martian Mono | 500 | 10 · 10,5 · 11 · 13 | Mayúsculas, espaciado 0,06–0,1 em |

Los títulos y el texto se escriben como en español: mayúscula inicial, el resto en minúscula. Los nombres propios, siempre con mayúscula (Ana, Pinar de Las Rozas), también cuando son el valor de una rueda. Las etiquetas en Martian Mono van siempre en mayúsculas.

### Componentes

| Componente | Prefijo Paper | Anatomía | Estados |
|---|---|---|---|
| Rueda | `C · Rueda` | Anillo de luces (270°, 15–19 luces) + capuchón del color de su función + aguja + valor + etiqueta de función | reposo · foco (anillo de 2 px en `--color-tinta`, R25) · ajustando · desactivada |
| Anillo | `C · Anillo` | Luces en círculo (360°, 36–48); encendidas = tiempo que queda; la naranja = ahora. Cifra en el centro. **Anillo de la semana** (v0.19): 40 luces, encendidas en `--color-tiempo` (R17) = minutos de la semana sobre 150 (OMS); se llena y no pasa de ahí. **Cuenta de salida 3-2-1**: 3 luces, una por segundo (R6) | sobre aluminio · sobre pantalla · semana · 3-2-1 · movimiento reducido |
| Pantalla | `C · Pantalla` | Módulo OLED: cabecera en mono con LED + contador; contenido; opcionalmente perfil de intensidad | — |
| Tecla | `C · Tecla` | Principal (tinta), secundaria (aluminio claro), con LED. Alturas 58 y 48. El LED, a 10 px del borde como mínimo. Dos teclas en una fila miden lo mismo: 50/50 de ancho y 58 de alto | reposo · pulsada · foco (anillo de 2 px en `--color-tinta`, radio 10, concéntrico; R25) · desactivada |
| Interruptor | `C · Interruptor` | Pista en 2 o 3 posiciones, cada una con su nombre y el LED arriba y centrado, como en la Tecla de selección (en el compacto, el LED va delante del nombre): la variante («A LA SILLA · LIBRE · CON PESO», una por persona), la vista de la tarjeta de ejercicio («LADO · FRENTE») o «LISTA · MAPA» en Cerca (compacto, 44 px de alto, junto al título); nunca «más fácil» ni «más difícil» (R14). La elegida es una tecla enclavada: `--color-aluminio-pulsado`, borde de `--color-linea` y LED naranja (R19); nunca tinta, que es solo para la tecla principal | 2 o 3 posiciones · compacto · foco (borde de 2 px en `--color-tinta`, R25) |
| Nivel | `C · Nivel` | Tecla con luz gris + nombre del nivel | reposo · elegido (tecla enclavada: se queda pulsada y la luz pasa a naranja) |
| Secuenciador | `C · Secuenciador` | 16 pasos; hechos en tinta, actual en naranja con brillo, pendientes en pista | — |
| Perfil | `C · Perfil` | Barras de intensidad por fase sobre pantalla; activas en naranja | — |
| Etiqueta de función | `C · Etiqueta` | Cuadrado del color de la función + etiqueta mono | — |
| Persona | `C · Persona` | Cuadrado naranja con inicial + etiqueta mono + línea de contexto | — |
| Campo | `C · Campo` | Etiqueta mono encima + caja de aluminio claro, línea de 1 px, radio 6, alto 56, texto Archivo 16 | reposo · foco (anillo de 2 px en `--color-tinta`, radio 10; R25) · relleno |
| Mapa | `C · Mapa` | Módulo de aluminio claro, radio 10. Zonas verdes como matriz de puntos cuadrados de 3 px cada 9 px en `--color-linea`; calles, líneas de 1 px en `--color-linea`; lugares rotulados en mono 10 `--color-tinta-3`. Capa de lugar: los puntos Movi, cuadrados en `--color-lugar`. Tú: anillo de 2 px en `--color-tinta` (el azul es tiempo). Sesiones: luces de 8 px en tinta; la de ahora, 10 px naranja con brillo. Antes de apuntarte, cada sesión se pinta en el centro de su zona, nunca en el punto exacto. Cerca no lleva mapa: se abre con la tecla «VER EN MAPA». | con sesiones · sin sesiones (puntos Movi y tecla «PROPONER UN PLAN AQUÍ») |
| Pestañas | `C · Pestañas` | Fila de etiquetas mono 10,5, mínimo 44 × 44 cada una; la activa en tinta con LED naranja de 5 px encima, el resto en `--color-tinta-3`. Solo para navegar dentro de una sección (Mi semana); en Cerca manda `C · Selector de cuándo` | una activa |
| Grabadora | `C · Grabadora` | Anillo de 40 luces que gira como un carrete mientras graba; cuenta atrás en el centro (máximo 0:20); pantalla OLED con la onda y LED REC; teclas Escuchar · Recortar · Borrar · Regrabar; tecla principal Grabar → Parar → Guardar saludo / Enviar a Ana → Seguir («Guardado» y «Enviado» se dicen en la pantalla, no en la tecla) | listo · grabando · grabado · reproduciendo · recortando · guardado |
| Selector de cuándo | `C · Selector de cuándo` | Etiqueta «¿CUÁNDO TE VIENE BIEN?» con el resumen en vivo («VIE, SÁB · 7–10 H · 2 PLANES»); la semana fija, de lunes a domingo: 7 teclas con la letra (L M X J V S D) en mono y el número debajo, enclavables (R19, LED azul); los días pasados, apagados (texto en `--color-tinta-3`, sin sombra) y no se pueden pulsar; hoy, con un punto naranja encima; cada día pulsa en 44 de ancho como mínimo (v0.25); arriba a la derecha, en la línea de la etiqueta, una tecla de 44 × 44 con flecha a la semana siguiente (y de vuelta), y el resumen debajo, a todo el ancho (v0.25); la franja de horas de 7 a 22 es un solo control de 44 px de alto: se arrastra para pintar el rango y un toque marca la hora más cercana; el rango en `--color-tiempo` con brillo en los extremos; 3 atajos enclavables, alternativa accesible a la franja: Mañana 7–13 · Tarde 14–19 · Noche 20–22 **A todo el ancho (v0.23, la web):** la etiqueta «¿CUÁNDO TE VIENE BIEN? · HASTA LA PUESTA DE SOL» a la izquierda y el resumen en `--color-tiempo` a la derecha; LUN … DOM sin fecha en 7 columnas iguales, y en 4 + 3 cuando no caben siete teclas de 44 (el selector mide menos de 332 px: un móvil de 360); la franja de 7 a 19 como secuenciador de 12 pasos (uno por hora: el de las 7 va de 7 a 8) a todo el ancho, con la escala 7 · 10 · 13 · 16 · 19 alineada con el borde de cada paso; el rango va «de tal hora hasta tal hora» («7–10 H» enciende tres pasos); MAÑANA 7–13 H y TARDE 14–18 H en dos columnas iguales | vacío · días elegidos · rango de horas · atajo (mañana, tarde o noche) |
| Tarjeta de plan | `C · Tarjeta de plan` | Una sola tarjeta, sin variantes de contenido: la misma en Cerca, en «Tu próximo plan», en «Identidad comprobada», en los planes de grupo que se ofrecen y en cualquier sitio donde salga un plan. Módulo de aluminio claro con sombra de tecla y siempre el mismo alto. A la izquierda, siempre una pantalla con una sola figura de luces, quieta, en el fotograma clave del ejercicio principal y con la articulación clave en `--color-gente`. Mismo encuadre en todas las tarjetas: la misma escala de cuerpo (en torsos, la que hace caber de pie a una persona entera con 10 px de margen), la figura centrada en la caja de su pose clave y la línea del suelo a la misma altura en todas (`encuadrarTarjeta` en `src/ds/figura.ts`, y `tools/poses/figura-svg.ts --tarjeta` para que Paper coincida). Sin onda, sin partitura, sin barras, sin rejilla y sin animación. A la derecha, cinco datos y en este orden: el deporte (título, 2 líneas como máximo, con `line-clamp`), cuándo con cuadro de tiempo (HOY o el día de la semana, nunca «mañana»), dónde con cuadro de lugar, quién en naranja («LUCÍA ORGANIZA · 3 DE 6», «CON ANA») y el nivel con su nombre (R12). Duración, distancia, descripción, material, onda y saludos van al detalle. **Tarjeta o fila (v0.22):** la tarjeta es el contenido que se elige y lleva el dibujo a sangre, sin margen. Así son esta tarjeta y las tarjetas de sesión de Entrenar. La fila de lista (ejercicio, persona, saludo) lleva una miniatura de 48 × 48 con `--radio-tecla` y margen; ver Tarjeta de ejercicio | encaja · no encaja (el texto pasa a `--color-tinta-3`, la figura en luces apagadas y la etiqueta «FUERA DE TU HORARIO»; nunca opacidad sobre el texto) |
| Onda | `C · Onda` | La sesión como una onda de voz, como la pantalla del sampler del OP-1, en su forma **media cortada por tramos** (la única desde la 0.18): base recta abajo y solo el contorno de arriba sube con la intensidad; cada tramo es un bloque, separado del siguiente por 3 px de aluminio. Sin línea de base, sin marcas de sampler y sin fondo en el tramo principal. **Siempre sobre aluminio y de borde a borde** (en el detalle del plan, en «Plan hecho» y durante el entreno). El tramo principal en `--color-gente`; el resto, en `--color-tinta`. Plan: cabecera «EL ENTRENO · 30 MIN» y «▶ 8:00 · FUERZA 15 MIN · FIN 8:30»; debajo, el nombre de cada tramo si cabe. Durante el entreno, el mismo módulo «LA SESIÓN», con la onda de unos 34 px de alto: lo hecho en `--color-pista`, la aguja en tinta y «QUEDAN N MIN» | plan (quieta) · durante (aguja) · durante con movimiento reducido (la aguja salta de tramo en tramo) |
| Punto Movi | `C · Punto Movi` | Nombre y tipo con cuadro de lugar, minutos andando y etiquetas en mono (máquinas, biosaludables, carrito…). Después de apuntarte, además: foto del sitio y punto exacto de encuentro («Junto al cartel de las máquinas») | antes de apuntarte (sin foto ni punto exacto, con «El punto exacto lo ves al apuntarte») · después de apuntarte (con foto y punto exacto) |
| Figura de luces | `C · Figura de luces` | Sobre pantalla OLED: malla de puntos en `--color-luz-apagada-pantalla`; el cuerpo en luces de `--color-pantalla-texto`; la articulación clave en `--color-gente`; el suelo en `--color-pantalla-apagado`; cabecera con vista y contador; pie con la variante y la consigna. El cuello son 2 luces en todas las poses, del mismo tamaño que las del resto del cuerpo y nunca naranjas; entre el cuello y la cabeza queda el hueco de una luz. La cabeza va en la prolongación del tronco, mirando al frente: no sigue a la nariz de la grabación. Los apoyos (banco, cajón, silla y pared) van anclados al suelo y quietos durante toda la animación, con los mismos puntos que el suelo (R16). Durante el entreno, tu muñeco va solo y grande; la otra persona, en una línea debajo (ver conexión, flujo 3). Cada ejercicio tiene su vista inicial en el JSON de la pose (campo `vistaPrincipal`, `lado` o `frente`; el campo `vista` dice desde dónde se grabó cada pose; sentadilla, zancada y remo, de lado); la otra vista se elige con el interruptor «LADO · FRENTE» y el muñeco nunca cambia de vista solo. Un solo muñeco por pantalla (R22). En pareja, de lado: cada persona en el fotograma clave de su variante («A la silla», con su propia pose, rozando la silla en luces apagadas). Con movimiento reducido, dos fotogramas fijos reales: arriba y abajo. Parada en el entreno (pausa), en la postura de inicio del ejercicio, de pie y quieta; nunca congelada en la pose clave (v0.20) | frente · lado · una repetición y parada (3 s dinámico, 4 s isométrico; se para abajo, en el fotograma clave, con «▶ OTRA VEZ») · error típico · en pareja · movimiento reducido |
| Tarjeta de ejercicio | `C · Tarjeta de ejercicio` | Cerrada: fila con el muñeco en miniatura, quieto en el fotograma clave, nombre, dosis en mono y chevron. **Fila de lista (v0.22):** la miniatura mide 48 × 48, con `--radio-tecla` (6) y 14 px de margen a la izquierda dentro de la fila (el mismo padding que el módulo de la persona) y 10 arriba y abajo. Entre la columna de 48 y el texto hay 12 px en todas las filas. Está alineada con la letra de la persona (`C · Persona` en una fila, también 48 × 48, con la letra en mono a 13 px; en un mensaje o en una cabecera de datos, la letra sigue pequeña) y con el play del saludo (48 × 48): la columna de la izquierda mide lo mismo en todas las filas. El muñeco lleva el mismo encuadre que en la Tarjeta de plan: `encuadrarTarjeta` con el margen a escala (10 px sobre 120 de alto equivale a 4 px sobre 48). Vale en todas las filas de ejercicios: detalle del plan, «Plan hecho», Explorar y la ficha de sesión. Abierta: la pantalla negra entera es el muñeco grande, de lado; al abrir hace una repetición a su ritmo real y se para abajo; tocar la pantalla la repite («▶ OTRA VEZ»). Debajo: el interruptor «LADO · FRENTE» (teclas enclavadas, R19 de Instrumento; arranca en la `vistaPrincipal` de la pose), la variante de cada persona con su nombre y Cámara lenta (repite a la mitad de velocidad). Aquí no hay onda | reposo (fotograma clave) · abierta (una repetición y parada) · cámara lenta |
| Tarjeta perforada | `C · Tarjeta perforada` | Bono municipal para dos: instalación, las dos personas, 5 perforaciones (usadas en tinta, libres en línea) y la cara del QR para el acceso | 0, 3 y 5 sesiones usadas · cara del QR |
| Sello comprobada | `C · Sello comprobada` | Etiqueta con fondo `--color-gente`, radio 6 (`--radio-tecla`), check de Lucide (trazo 1,5) y «COMPROBADA» en Martian Mono 500 en `--color-tinta`: nunca naranja como texto sobre aluminio (R2). Va junto al nombre de pila («ANA» + sello); solo existe en positivo: quien no ha comprobado su identidad no muestra nada (R18). Sustituye al texto «✓ IDENTIDAD COMPROBADA» en todas partes | normal (junto a un nombre, 24 px de alto, mono 10) · grande (el momento de «Identidad comprobada», 36 px de alto, mono 13) |
| Tecla de selección | `C · Tecla de selección` | Para días, horas y cualquier elección entre varias. El LED arriba y centrado, con 8 px de margen al borde como mínimo; la etiqueta debajo (y, si la hay, una segunda línea: el número del día o el rango de horas). Elegida: tecla enclavada, `--color-aluminio-pulsado` sin sombra y el LED encendido en el color de su función (R19). Es la misma en el Selector de cuándo de /ds, en Cerca y en «Proponer otra cosa» | reposo · elegida · apagada (días pasados: sin sombra, texto en `--color-tinta-3`, no se pulsa) · hoy (LED naranja) |
| Medidor LED | `C · Medidor LED` | 8 LED en fila, cuadrados de 8 px con 4 px de separación, **sobre pantalla** (v0.20): encendidos en `--color-gente`, apagados en `--color-luz-apagada-pantalla`. Debajo, su etiqueta visible en mono («30 DE 45 MIN»): la dosis de hoy frente a la del estudio, nunca una medida de la persona. Se enciende una vez, de izquierda a derecha; si hay varios, uno tras otro, y todos en menos de 5 s (R23). Con movimiento reducido, el fotograma final (R24) | encendiéndose · quieto · movimiento reducido |
| Canales | `C · Canales` | Dos módulos de aluminio claro, «TÚ» y el nombre de la otra persona, cada uno con su LED (naranja al pulsar) y su estado en mono. En «¿Empezamos?», separados. En «Sí mutuo», encendidos, se juntan en uno con el acorde: una vez, en menos de 5 s (R23); con movimiento reducido, ya juntos (R24); el sonido es opcional (R10) | esperando · uno encendido · los dos · juntos |
| Pase | `C · Pase` | La quedada como billete sobre pantalla OLED (la única de la vista, R7), sin borde. Un troquel separa el talón, a la izquierda: dos muescas (arriba y abajo) y una línea de luces en `--color-luz-apagada-pantalla`. Talón: «REENCUENTRO», «Nº 1» en Archivo 250 y `--color-gente` (es de personas, R1; cifra grande sobre pantalla, R2) y «SÍ MUTUO». Cuerpo: «TU PRÓXIMO PLAN», «CON ANA» con LED naranja (`--brillo-led`), el cuándo en Archivo 250 y `--color-tiempo-pantalla` (R17), el sitio con su cuadro `--color-lugar` y el entreno con cuadro `--color-pantalla-texto-3` (no `--color-nivel`: ese gris es del nivel, R1) | normal |
| Sello | `C · Sello` | Cuadrado de función + nombre del sello en mono + recuento («PUNTUAL ×12»). Solo sellos positivos | un sello con su recuento |
| Reputación | `C · Reputación` | Lo único público del perfil: el `C · Sello comprobada` (si la ha comprobado), sesiones hechas, personas que repiten y sellos. Nunca medias, estrellas ni comentarios. A una persona nueva no se le muestran ceros: «ACABA DE LLEGAR» y, si la tiene, el sello «COMPROBADA». Sin género: nunca «Verificada» ni «Nueva» (ver `docs/voice.md`) | con historial · acaba de llegar |
| Chat | `CM · Chat` | Chat ligado a una quedada aceptada: burbujas de texto y de audio, respuestas rápidas en teclas, tarjeta de quedada (día, hora y punto Movi) y aviso si alguien intenta compartir el teléfono | burbuja de texto · burbuja de audio · respuesta rápida · tarjeta de quedada (propuesta, aceptada, otra hora) · aviso al compartir el teléfono |
| Señal de encuentro | `C · Señal de encuentro` | Para reconocerse sin haberse visto la cara. Cuando las dos personas pulsan «Estoy aquí», los dos móviles encienden el mismo patrón en el anillo de 40 luces, suena el mismo acorde y vibran con el mismo ritmo (`navigator.vibrate` con el patrón de la quedada; también con movimiento reducido; donde no se puede vibrar, R10). Debajo, la pista opcional que deja cada una («Llevo un carrito azul») | esperando a la otra persona · las dos aquí (patrón compartido) · con pista |
| Navegación | `CM · Navegación` | 4 destinos (Cerca · Entrenar · Mi gente · Yo), etiqueta mono siempre visible, LED naranja en el activo | 4 activos |
| Móvil | `C · Móvil` | El teléfono para enseñar la app fuera de ella (v0.23; dibujo de la v0.24). Todo en proporción a su ancho W: radio exterior 0,15 W (excepción a Radios); bisel de 0,032 W en `--color-pantalla`, igual en los cuatro lados; pantalla de 390 × 844 en `--color-aluminio`, recortada con radio 0,12 W; filo exterior de 1 px en `--color-tinta-3` y filo interior de 1,5 px en `--color-filo-movil` (#050407, más oscuro que el bisel); cámara redonda de 0,034 W en `--color-luz-apagada-pantalla`, centrada a 0,06 W del borde de arriba; botón lateral a la derecha, de 3 px × 9 % del alto, en `--color-tinta-3`; una franja de 0,09 W arriba de la pantalla, libre para la cámara: nunca barra de estado dibujada (R13); sombra suave (`--sombra-movil`). El ancho lo pone quien lo usa (la web: `specs/web-lista/spec.md`). Dentro, la pantalla real de la app entera, sin huecos. Dentro, solo componentes reales de la app, nunca capturas; es una ilustración: nada se pulsa y lleva una etiqueta para el lector de pantalla. Se escala entero, nunca se recorta de lado | una pantalla · escalado |

---

## Reglas duras

1. **R1 — Un color, una función.** Azul = tiempo, ocre = lugar, gris = nivel, naranja = personas y «ahora». Ningún otro color en componentes, salvo `--color-error` en errores.
2. **R2 — El naranja nunca es texto sobre aluminio** (2,7:1). Sí como relleno con texto en tinta, como LED, o como cifra grande sobre pantalla.
3. **R3 — Una tecla negra por pantalla**, y es la acción principal.
4. **R4 — Las ruedas no se giran en círculo.** Se ajustan arrastrando en vertical (un paso cada 12 px), con − y + o con las flechas del teclado. Llevan `role="slider"` y `aria-valuetext` con el valor dicho («25 minutos»).
5. **R5 — La escala de una rueda es un anillo de luces:** encendidas = valor, la naranja = posición actual.
6. **R6 — Anillo de cuenta atrás:** se apaga una luz por segundo y la naranja marca el ahora. Con `prefers-reduced-motion` no hay barrido: solo cambia la cifra.
7. **R7 — Como mucho una pantalla OLED por vista.** Contiene lo que «dice la máquina»: la propuesta o el ejercicio actual.
8. **R8 — Letra fina (Archivo 200–250) solo a partir de 28 px.** Texto corrido ≥ 14,5 px. Etiquetas ≥ 10 px, y nunca son la única portadora de información crítica.
9. **R9 — Modo asistido:** sin ruedas. Teclas − y + de 56 px con el valor entre ellas, texto a 20 px, etiquetas a 14 px y una decisión por pantalla.
10. **R10 — Sonido y vibración:** opcionales, con un solo interruptor de silencio. Cortos (≤ 150 ms salvo el fin del entreno). Nunca la única señal. Si el móvil está en silencio, Movi también. En iPhone una PWA no puede vibrar: nada depende de la vibración.
11. **R11 — Teclas:** radio 6, alto 58, 48 o 44 y ninguno más (v0.26): 58 la principal y las del flujo 3; 48 todo lo demás que se pulsa o se rellena, campos incluidos; 44 solo lo compacto (cabecera, icono, sello pulsable). Al pulsar bajan 3 px y pierden la sombra en 60 ms.
12. **R12 — El nivel siempre con su nombre.** Nunca números ni puntos.
13. **R13 — El contrato SDD sigue vigente:** tokens siempre, 44 × 44 mínimo (de zona pulsable; los enlaces dentro de un texto son la excepción), etiquetas visibles, nada de emoji, ninguna barra de estado dibujada.
14. **R14 — En pareja y en grupo se entrena a la vez.** Nunca por turnos ni con una persona contando o mirando. La pantalla muestra el mismo ejercicio y el mismo anillo para todos, y la variante de cada persona con su nombre («Tú · con banco», «Ana · sin banco»), nunca «más fácil». La tecla principal es «Hecho». El cierre es un bloque cooperativo.
15. **R15 — Grabadora.** Máximo 20 s y parada automática en 0:00. El estado de grabación se indica con LED y texto («GRABANDO»), nunca solo con color. Con `prefers-reduced-motion` el anillo no gira. El recorte va en pasos de 0,5 s. Siempre hay alternativa en texto.
16. **R16 — Figura de luces.** El cuerpo, en luces de `--color-pantalla-texto`; la articulación clave, en `--color-gente`: como mucho 2 o 3 juntas, las que trabaja el ejercicio y las de su indicación (sentadilla: las rodillas, «rodilla en la línea del pie»); nunca lo que solo se mueve de contrapeso (los hombros en la sentadilla); el error típico, en `--color-error` y siempre con el texto «Así no». Siempre sobre pantalla OLED. Con `prefers-reduced-motion`, se queda en su fotograma clave (R24 de Instrumento). **Pierna lejana (v0.28):** de lado, en los movimientos de una pierna (zancada, peso muerto, subida, puente y talones a una pierna, caminar), la pierna lejana también se dibuja, sacada de la toma del otro lado: en `--color-pantalla-texto-3`, detrás y nunca en naranja. **Apoyos (v0.29):** el banco, el cajón, la silla y la pared se dibujan como la línea del suelo (mismos puntos, misma separación y `--color-pantalla-apagado`), detrás de la figura y quietos; nunca en blanco ni en naranja, porque el apoyo no es el ejercicio.
17. **R17 — El tiempo, en azul.** El selector de horas y cualquier rango de tiempo usan `--color-tiempo`; los días son teclas. Sobre pantalla negra, el tiempo usa `--color-tiempo-pantalla` (v0.21), nunca `--color-tiempo`; `audit:tokens` lo comprueba.
18. **R18 — Nada negativo en público.** Sellos y reputación solo en positivo; los avisos de problemas van por un canal privado.
19. **R19 — Tecla enclavada.** La tinta es solo para la acción principal: una por pantalla, con LED y flecha. Una tecla que se queda elegida (día, franja, nivel, vista) va en `--color-aluminio-pulsado`, sin sombra y con su LED encendido en el color de su función: azul para tiempo, naranja para lo demás.
20. **R20 — La onda es la sesión.** Solo en el plan y, en pequeño, durante el entreno. Nunca en la tarjeta de la lista. Siempre sobre aluminio, de borde a borde y en su forma media cortada por tramos. Entra desde la línea igual que sale (v0.22): el primer tramo sube desde 0 durante su primer minuto y medio, o el 30 % del tramo si es más corto, con la misma curva coseno del suavizado entre tramos. La primera muestra y la última valen 0 (`muestras` en `src/ds/tramos.ts`; Paper con `tools/onda/onda-svg.ts`).
21. **R21 — El muñeco es el ejercicio.** Quieto en la lista, una repetición y parada en la tarjeta, en bucle durante el entreno. Se mueve con fluidez: poses en formato 2 (suavizadas, huesos rígidos, pies fijos cuando el ejercicio no los mueve, lado cercano decidido una vez, pierna recta de pie y pies cortos), curvas Catmull-Rom entre fotogramas a la frecuencia de la pantalla y el mismo número de luces en cada hueso, siempre en el mismo sitio del hueso (ninguna aparece, desaparece ni resbala). Luces planas, sin brillo ni estela: todas del mismo radio; juntas y articulación clave, 1,45 veces. «Una repetición» sale de la pose clave, hace el recorrido completo y vuelve a ella frenando sola. La variante «a la silla» de Ana usa el mismo sistema, con su propia pose. La pierna lejana (R16, v0.28) lleva las mismas luces que la cercana: igual radio, separación y número fijo por hueso; va detrás.
22. **R22 — Una pantalla, un dibujo.** La onda y el muñeco nunca comparten la misma pantalla negra, y la tarjeta de ejercicio abierta enseña un solo muñeco: la otra vista, con el interruptor.
23. **R23 — Nada se mueve solo más de 5 s.** Lo que dura más se mueve porque la persona lo ha pedido o porque está entrenando (el bucle va con la serie y se para con PAUSA o al terminarla). La pantalla negra del entreno baja hasta las teclas en todas las vistas (calentar, serie, descanso, cambio, reto, estirar), a la misma altura.
24. **R24 — Movimiento reducido.** Con `prefers-reduced-motion`, todo queda en su fotograma clave y el cabezal de la onda salta de tramo en tramo.
25. **R25 — Foco.** En todo el sistema, el foco es un borde o un anillo de 2 px en `--color-tinta`; sobre pantalla negra, en luz de pantalla (`--color-pantalla-texto`). Nunca en azul: el azul es solo tiempo (R17 de Instrumento).
26. **R26 — Sin avisos del sistema dibujados.** Las pantallas no dibujan notificaciones push ni avisos del sistema operativo dentro de la interfaz. El contexto («te llega un aviso», «Ana acaba de contestar») va en el panel de demo del piloto, no en la pantalla.

### Sonido y vibración

| Momento | Sonido | Vibración |
|---|---|---|
| Mover una rueda | clic seco por luz | tic corto |
| Pulsar una tecla | «clac» mecánico | tic corto |
| Cambio de ejercicio | dos notas que suben | doble pulso |
| Empieza el reto juntos (bloque cooperativo) | barrido del anillo | pulso largo |
| Fin del entreno | acorde corto | tres pulsos |
| Empezar a grabar | dos notas que suben | tic corto |
| Parar de grabar | dos notas que bajan | tic corto |
| Guardar o enviar un audio | acorde corto | doble pulso |

---

## Criterios de aceptación

- [ ] **C1 —** Paper tiene una página **DS · Instrumento** con un frame `F · Tokens`, uno `F · Tipografía` y un frame por componente de la tabla (Rueda, Anillo, Pantalla, Tecla, Interruptor, Nivel, Secuenciador, Perfil, Etiqueta, Persona, Campo, Mapa, Pestañas, Grabadora, Selector de cuándo, Tecla de selección, Tarjeta de plan, Punto Movi, Figura de luces, Tarjeta de ejercicio, Tarjeta perforada, Sello, Sello comprobada, Reputación, Chat, Navegación, Onda, Señal de encuentro y Móvil: 29 componentes), con todos sus estados.
- [ ] **C2 —** Los valores de Paper coinciden exactamente con los tokens de esta spec. Ningún color, radio o tamaño inventado.
- [ ] **C3 —** Cada flujo tiene su propia página en Paper, con frames `AppM · <flujo> · <pantalla>` de 390 × 844 ordenados en el orden del flujo y los estados debajo.
- [x] **C4 —** Ninguna pantalla tiene más de una tecla negra ni más de una pantalla OLED.
- [x] **C4b —** Ninguna pantalla de entreno en pareja o en grupo reparte papeles («trabajas», «cuenta», «cambiáis»).
- [x] **C5 —** Ningún texto naranja sobre aluminio.
- [x] **C6 —** Todo elemento interactivo mide al menos 44 × 44.
- [ ] **C7 —** Las páginas antiguas de Paper («Movi» y «Descartados») no se han tocado.

---

## Fuera de alcance

- **Migración del código.** Pasar estos tokens a `src/index.css` y rehacer componentes va en una spec propia, después de revisar Paper.
- **Modo oscuro.** El contraste lo da la pantalla OLED. Si hace falta un modo noche, spec propia.
- **Nombre, logotipo e identidad de marca.** Movi se mantiene por ahora.
- **Celebraciones en detalle** (animación, secuencia, sonido). Spec propia.

---

## Trazabilidad

- Exploración y referencia visual: lienzo «Movi · Tres direcciones» en claude.ai, página **Sistema elegido**. Copia de las tres pantallas de referencia en `design/instrumento/referencia/`. **Donde las referencias choquen con esta spec, gana la spec.**
- Cambios de la 0.10 (2026-11-26): decisión de José, la onda para la sesión y el muñeco para cada ejercicio. Referencias: `design/instrumento/referencia/onda-o-puntos.html` (columna «Versión onda» y tarjeta del ejercicio) y `perfil-exploracion.html` (opción 01). La partitura de la 0.9 desaparece de la interfaz; el tipo `Tramo` se queda en `specs/workout-engine.md` v1.5 y alimenta la onda. Colores de la referencia llevados a tokens: zona principal y fundido `#1D1C22` → `--color-luz-apagada-pantalla`; lo hecho `#55555A` y `#7A3518` → `--color-pantalla-apagado`.
- Cambios de la 0.26 (2026-12-09): alturas de 58 · 48 · 44 (R11 y R13), desde la spec «Antes de quedar», sección 4.
- Cambios de la 0.25 (2026-12-09): auditoría «cero barreras» del piloto. La flecha del Selector de cuándo, arriba; zona pulsable de 44 en la Tecla de selección y en el Interruptor compacto (R13).
- Cambios de la 0.24 (2026-12-09): revisión de José de la preview de la PR #6. El dibujo de `C · Móvil` en proporción a W, con la excepción de radios y los tokens `--color-filo-movil` y `--sombra-movil`.
- Cambios de la 0.23 (2026-12-09): `C · Móvil` y la variante a todo el ancho del Selector de cuándo, salidos de la web de la lista v0.3 (`specs/web-lista/spec.md`).
- Cambios de la 0.22 (2026-12-07): ajustes de José. La entrada de la onda (R20) y la regla de tarjeta o fila (Tarjeta de plan y Tarjeta de ejercicio).
- Cambios de la 0.9 (2026-11-26): partitura en `C · Tarjeta de plan` (ver `Bloque` en `specs/workout-engine.md` v1.4), vista principal en `C · Figura de luces`, mapa fuera de Cerca. Las filas de «El entreno» llevan mini figura donde hay pose y, si no, su bloque de la partitura.
- Cambios de la 0.8 (2026-11-26): R19; Selector de cuándo, Tarjeta de plan, Punto Movi, Mapa, Pestañas, Tarjeta de ejercicio y Reputación actualizados tras la revisión de José del flujo Primera interacción. «Mañana» queda solo para la franja de 7 a 13.
- Cambios de la 0.7 (2026-11-26): nueve componentes de la fase 1b de `ENCARGO-PAPER-v2.md` y reglas R16 (figura de luces), R17 (tiempo en azul) y R18 (nada negativo en público). Referencias nuevas: `primera-interaccion.dc.html` y `ejercicio-en-luces.dc.html`.
- Cambios de la 0.6 (2026-11-24): nuevo `C · Grabadora` (prop `modo`: `saludo` o `mensaje`), R15 y tres filas de sonido para grabar, parar y guardar o enviar. Referencia en `design/instrumento/referencia/grabadora.dc.html`.
- Cambios de la 0.5 (2026-11-24): en pareja y en grupo se entrena a la vez (R14, C4b); el sonido «Cambio de rol» pasa a «Empieza el reto juntos»; C1 incluye Campo, Mapa y Pestañas. Referencia `ejecucion-acompanado.dc.html` rehecha a la vez; títulos de las referencias con mayúscula inicial.
- Cambios de la 0.4 (2026-11-24): `C · Mapa` en el mismo lenguaje que el resto (matriz de puntos, nada de cartografía en color) y `C · Pestañas`, ambos salidos del flujo Cerca. `MapStatic.tsx` deja de ser excepción de color cuando se migre.
- Cambios de la 0.3 (2026-11-24): mayúscula inicial en títulos, nombres propios con mayúscula, nuevo `C · Campo` y estado «elegido» de `C · Nivel`, ambos salidos del flujo de Onboarding.
- Cambios de la 0.2 (2026-11-24), tras comparar las referencias con los tokens: se añaden `--color-sobre-tiempo` y `--sombra-capuchon`, la nota de radios y el peso 300 para la cifra de 20 px. Al pintarlo en Paper, los valores de las referencias que no están en la escala se llevan al token más cercano: 26 → 28, 48 → 56, 9,5 → 10, 11,5 → 11, el texto Archivo de 12,5–14 → 14,5, `#B8B8B4` → `--color-linea`, `#D8D8D4` → `--color-pantalla-texto-2`, y los radios 8 y 12 → 10.
- Specs relacionadas: `specs/workout-engine.md` (v1.5), `specs/conexion/spec.md` (v0.5, borrador), `specs/foundations/producto.md` (aprobada), `specs/program/spec.md` (en la rama `feat/programa`, pendiente de aprobar), `specs/decisions/specs-location.md`.
- **Pendiente:** cuando se retome `specs/program/spec.md`, buscar en ella «alterno», «rol», «cuenta» y «trabajas» y alinearla con R14.
- Referencias: Teenage Engineering (OP-1 field, EP-133 K.O. II, TP-7), Nothing (Glyph Matrix).
