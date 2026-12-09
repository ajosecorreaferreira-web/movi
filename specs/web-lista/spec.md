# web-lista/spec.md — La web de la lista de espera

**Versión:** 0.4 · **Fecha:** 2026-12-09 · **Estado:** aprobada para construir (José, 3 y 9 dic)
**Cambios 0.4 (revisión de José de la preview de la PR #6, 9 dic):**
- `C · Móvil` con el dibujo de Instrumento v0.24. Ancho W: en la portada, min(330 px, 27vw) en escritorio y min(260 px, 68vw) en el móvil; en Cómo funciona, 270 px como mucho.
- Dentro de cada móvil, la pantalla del piloto entera, sin huecos.
- Tres pasos: títulos en una línea; el 01 es «Planes cerca» y el 02, «Te apuntas».
- Cada `C · Móvil` enseña la pantalla real de 390 × 844 escalada entera, con la misma escala en los tres de Cómo funciona: las teclas guardan su proporción (48 y 58), y el pie, como en el piloto (una tecla debajo de otra).
- Para quién: escenas de dos líneas, con las tres tarjetas del mismo alto.
- «Así quedamos» pasa a «SEGURIDAD · Así te cuidamos.», con textos nuevos.
**Cambios 0.3 (José, 3 y 9 dic):**
- Portada con la foto 08-grupo a sangre, el correo en un panel claro y el `C · Móvil` nuevo de Instrumento (v0.23), con Cerca dentro.
- Cómo funciona: tres `C · Móvil` en fila (carrusel en el móvil). Fuera el móvil fijo con scroll.
- Para quién: polaroids giradas que se enderezan, pie en mono y escena debajo. Fuera p4-familia.
- Tu sitio: un solo módulo con el selector a todo el ancho y la polaroid p1-selfie a la izquierda, solo en escritorio. Al guardar, «Casi está» con el anillo de 40 luces.
- Dominio: `DOMINIO` en `src/lib/marca.ts` (movideporte.es) y el contacto hola@movideporte.es.

**Cambios 0.2:** nueva portada («Entrena con alguien de tu barrio.»), el porqué con su fuente, un solo móvil fijo en «Cómo funciona», tres escenas, confianza en positivo, «Tu sitio» con el selector de cuándo, quién lo hace, `/gracias` con WhatsApp y `/por-que`. Fuera «Escúchalo».
**Objetivo con fecha:** 100 personas confirmadas en Las Rozas el 21 de diciembre de 2026 (Puerta 1).
**Referencia visual:** `design/web/referencia/web-lista.dc.html` (estructura, fotos y estilo Instrumento). Para la 0.3, José da como referencia de composición `design/web/referencia/landing-movi.html` (de Cowork): de ella solo cuenta la composición, y manda esta spec. El 9 dic ese archivo no estaba en el repo; la composición se construye con lo escrito aquí y con Paper («Web · Lista de espera»).

---

## Principio

Una sola página que explica en 30 segundos qué es, transmite seguridad y consigue un email confirmado. Nada más: ni cuentas, ni app, ni pagos.

---

## Marca

La marca es «Movi» (José, 9 dic). Todo el texto usa la constante `MARCA`. El dominio es `movideporte.es` (`movideporte.com` redirige a él) y el contacto, `hola@movideporte.es`: los dos salen de `DOMINIO` y `CONTACTO` en `src/lib/marca.ts`, nunca a mano. Se usan en los enlaces absolutos, en el contacto del pie y de las páginas legales, y en la redirección del correo de confirmación de Brevo (`https://movideporte.es/gracias?…&confirmado=1`, también desde una preview).

---

## Secciones (portada, `/`)

1. **Portada.** La foto 08-grupo a sangre, con un degradado de `--color-tinta` desde la izquierda y desde abajo para leer el texto en `--color-pantalla-texto`. La cabecera va encima de la foto, con un degradado suave de tinta arriba.
   - Línea en mono: «PILOTO · LAS ROZAS · ENERO · 100 PLAZAS».
   - «Entrena con alguien de tu barrio.»
   - «Ves quién entrena cerca, te apuntas y quedáis de día para entrenar a la vez.»
   - El correo en un panel de `--color-aluminio-claro` con radio 10 (`--radio-modulo`): la etiqueta visible «TU CORREO» (R13 de Instrumento), el campo y **GUARDAR MI SITIO**, la única tecla en tinta de la portada (R3 de Instrumento). Guarda el sitio al momento (alta con doble confirmación) y lleva a `/gracias`, como en la 0.2.
   - En el panel, debajo: «Gratis y sin instalar nada. Al guardar, aceptas que te escribamos solo para el piloto. Política de privacidad.» (consentimiento por acción clara; sin casillas marcadas).
   - Un `C · Móvil` (Instrumento v0.24) con Cerca dentro, entera: título, tres tarjetas de plan y la navegación abajo. Hecho con componentes reales, nunca capturas. En escritorio, a la derecha, montando sobre el borde de abajo de la foto. En el móvil, centrado bajo el texto.
   - Sobre la foto, en mono: «FOTOGRAFÍA GENERADA CON IA, SOLO ILUSTRATIVA» (R4).
2. **El porqué.**
   - «Una de cada cinco personas en España se siente sola sin quererlo. No falta gente: faltan excusas para encontrarse. El deporte es la excusa.»
   - Enlace «Por qué existe {MARCA} →» a `/por-que`.
   - Fuente en pequeño: Barómetro de la soledad no deseada 2024 (Fundación ONCE y Fundación AXA).
3. **Cómo funciona.** «CÓMO FUNCIONA · Tres pasos.» con la tecla de sonido al lado del título, apagada de inicio. Debajo, tres `C · Móvil` en fila (270 px de ancho como mucho), cada uno con su número, su título en una línea y su texto debajo. Cada pantalla va entera, sin huecos:
   - 01 · «Planes cerca»: «Hoy, mañana o esta semana, a unos minutos andando. Sin registrarte.» Dentro, Cerca con tres tarjetas y la navegación.
   - 02 · «Te apuntas»: «En un toque: tu cuenta y tu nivel de hoy. Nada más.» Dentro, el plan en pareja «Fuerza en las máquinas»: el saludo, la onda, los ejercicios y la tecla **ME APUNTO** (la única en tinta de ese móvil).
   - 03 · «Entrenáis a la vez»: «Mismo ritmo, cada cual a su nivel. El muñeco os marca el ejercicio y la voz os lleva la cuenta.» Dentro, la serie en pareja con los dos muñecos en una sola pantalla negra que ocupa todo el alto.
   - En el móvil, carrusel con `scroll-snap` (un `C · Móvil` por vista) y tres luces debajo que dicen cuál se ve (la que se ve, en `--color-gente`).
   - El sonido solo vive aquí (el Web Audio de Instrumento, el mismo de la app). Con el sonido activado, suena el móvil que se mira: en escritorio, al pasar el ratón o el foco; en el móvil, al llegar a él en el carrusel. 01, el clic del selector; 02, el clic de ME APUNTO y el acorde de «Estás dentro»; 03, la voz que cuenta («uno, dos») y el acorde del final.
   - Fuera el móvil fijo (sticky) que cambiaba con el scroll.
4. **Para quién.** «PARA QUIÉN · Quizá te suena.» y tres polaroids: marco de `--color-aluminio-claro`, foto cuadrada, giradas −2,5°, 1,8° y −1,2°. Al pasar el ratón se enderezan; con movimiento reducido, sin transición. Debajo de cada foto, el pie en mono y la escena en Archivo 300, en dos líneas; las tres tarjetas, del mismo alto:
   - 12-carrito (recorte cuadrado): «CON CARRITO · PINAR» · «Tienes un bebé y ganas de hablar con alguien adulto.»
   - p3-perros: «CON PERRO · DEHESA» · «Has llegado al barrio y aún no conoces a nadie.»
   - p2-banco: «VOLVER A MOVERSE» · «Te gustaba moverte y lo dejaste hace tiempo.»
   - Debajo de las tres: «FOTOGRAFÍAS GENERADAS CON IA, SOLO ILUSTRATIVAS» (R4).
   - En el móvil, carrusel con `scroll-snap`.
   - Fuera p4-familia de la web: sale una niña, y {MARCA} es solo para personas adultas.
5. **Seguridad, en positivo.** «SEGURIDAD · Así te cuidamos.» (antes «CON CALMA · Así quedamos.»). Cuatro módulos iguales:
   - «De día y con gente»: «La primera vez, siempre de día y en un sitio con gente alrededor.»
   - «Sabes con quién quedas»: «En grupo, alguien lo organiza. A solas, puedes pedir que la otra persona compruebe su identidad.»
   - «Repites si quieres»: «Solo si tú y la otra persona decís que sí, os proponemos repetir. Si no, nadie se entera.»
   - «Gratis en el piloto»: sin cambios.
6. **Tu sitio.** Dos columnas. A la izquierda, «TU SITIO · ¿Qué días y a qué hora te viene bien?» y su texto; debajo, solo en escritorio, la polaroid p1-selfie con el pie «DESPUÉS DE ENTRENAR». A la derecha, un módulo de `--color-aluminio-claro` (radio 10) a todo el ancho de su columna, sin ningún móvil, con:
   - «¿CUÁNDO TE VIENE BIEN? · HASTA LA PUESTA DE SOL» a la izquierda y el resumen en vivo en `--color-tiempo` a la derecha («VIE, SÁB · 7–10 H»).
   - Los días LUN … DOM en 7 columnas iguales (`C · Tecla de selección`). En un móvil de 360 no caben siete teclas de 44, y van en 4 + 3 (R6).
   - La franja de horas como secuenciador a todo el ancho: 12 pasos, de 7 a 19 (cada paso es una hora: el de las 7 va de 7 a 8, el de las 18 de 18 a 19), con la escala 7 · 10 · 13 · 16 · 19 debajo, cada cifra alineada con el borde de su paso. El rango va «de tal hora hasta tal hora»: «7–10 H» enciende tres pasos.
   - MAÑANA 7–13 H (seis pasos) y TARDE 14–18 H (cuatro pasos) en dos columnas iguales.
   - Correo y código postal en una fila (2:1); en el móvil, uno debajo de otro.
   - EN PAREJA · EN GRUPO · ME DA IGUAL en tres columnas iguales (teclas enclavadas, R19 de Instrumento); en el móvil, en columna.
   - La casilla sin marcar con el enlace a la política de privacidad en tinta (nunca azul) y **GUARDAR MI SITIO** (tinta) a todo el ancho.
   - Al guardar, en el mismo módulo: el anillo de 40 luces se enciende entero, «Casi está» y «Revisa tu correo. Te hemos enviado un enlace para confirmar. Sin confirmarlo, no te escribiremos nada.» Debajo, el enlace «Invitar a alguien →» a `/gracias`, que tiene INVITAR POR WHATSAPP. En modo demo, además, «DEMO · NO SE HA GUARDADO».
7. **Quién lo hace.** «Hecho en Las Rozas por José.», una foto real pequeña de José ([PENDIENTE JOSÉ]) y enlace al porqué.
8. **Pie:** Privacidad, Aviso legal, «Contacto: hola@movideporte.es» (enlace `mailto:`, construido con `DOMINIO`) y «Fotografías generadas con IA, solo ilustrativas.».

Quién lo hace y el pie no cambian en la 0.4.

Fuera: la sección «Escúchalo», el móvil fijo de «Cómo funciona» y la foto p4-familia.

Fotos en `design/web/fotos/` y servidas desde `public/fotos/`: versiones de 2400 px y de móvil de 900 px, con `srcset`. La de portada tiene dos recortes: 08-grupo (16:9, 1200 y 2400 px) para escritorio y 08-grupo-movil (4:5, 900 px) para el móvil, en un `<picture>`. Solo imágenes fijas. Las de «Para quién», con el mismo recorte cuadrado y la gente a la misma escala, más cerca de las personas que del paisaje (revisión de José, 2 dic). Ninguna foto se presenta como una persona real ni como un testimonio.

### `/gracias`
- «Ya tienes tu sitio. Te escribimos en diciembre con el primer plan.»
- Si aún no hay días elegidos (vino del correo de la portada), primero «¿Qué días te vienen bien? · 10 SEGUNDOS · OPCIONAL» con el selector (la misma variante a todo el ancho que en «Tu sitio», v0.3) y GUARDAR (`POST /api/preferencias`). Al guardar, o si ya venían de «Tu sitio», «LO QUE ELEGISTE» con el recordatorio («VIE, SÁB · 7–10 H · EN GRUPO»).
- Si acaba de apuntarse: «Confirma tu correo: te hemos mandado un enlace. Sin confirmarlo, no te escribimos nada.» (R1).
- «¿Con quién te gustaría entrenar? Apúntate con alguien y os ponemos en el mismo plan.»
- **INVITAR POR WHATSAPP**, con el enlace `?ref=<código>`. Debajo: «El enlace os pone en el mismo plan.»

### `/por-que` (nueva)
- El manifiesto de José, tal cual (`src/paginas/web/manifiesto.ts`): siete bloques, cada uno con su frase grande y los párrafos debajo, con mucho aire. Firma «José» con el hueco de la foto [PENDIENTE JOSÉ].
- Al final, el anillo de 40 luces se enciende entero y **GUARDAR MI SITIO** (lleva a «Tu sitio» de la portada).

---

## Formulario

| Campo | Obligatorio | Forma |
|---|---|---|
| Email | Sí | Campo de texto |
| Código postal | No (recomendado) | Campo de texto, 5 cifras |
| ¿Qué días y a qué hora te viene bien? | No | `C · Selector de cuándo` en su variante a todo el ancho (Instrumento v0.23): días en 7 columnas, secuenciador de 12 pasos y dos atajos |
| ¿En pareja o en grupo? | No | Teclas enclavadas en tres columnas: EN PAREJA · EN GRUPO · ME DA IGUAL |
| Consentimiento | Sí | Casilla sin marcar: «Acepto que me escribáis para avisarme del lanzamiento. He leído la política de privacidad» (con enlace) |

- Antispam: un campo trampa oculto, sin captcha.
- Al enviar desde «Tu sitio»: «Casi está» con el anillo de 40 luces y «Revisa tu correo. Te hemos enviado un enlace para confirmar. Sin confirmarlo, no te escribiremos nada.» Desde la portada, `/gracias`.
- **Doble confirmación** con Brevo: la función `POST /api/apuntarse` (Vercel) llama al endpoint de alta con doble confirmación de Brevo (lista, plantilla y URL de redirección). Comprueba los detalles en la documentación de Brevo.
- La clave `BREVO_API_KEY` va en las variables de entorno de Vercel y nunca en el repositorio.
- Atributos que se guardan: `CP`, `FORMATO`, `DIAS`, `FRANJA`, `REF`.
- **Días desde /gracias:** `POST /api/preferencias` actualiza `DIAS` y `FRANJA` del contacto. Con doble confirmación el contacto solo existe al confirmar: si aún no existe, la web guarda la elección en este navegador y la reenvía al volver de la confirmación (`/gracias?confirmado=1`). El correo y la elección solo se guardan en el navegador de la persona.
- **Página de confirmación (`/gracias`):** ver arriba. INVITAR POR WHATSAPP abre WhatsApp con el enlace `?ref=<código>`; quien se apunta con ese enlace guarda `REF`. Así medimos las invitaciones y os ponemos en el mismo plan.

### Modelo de datos

```ts
// src/lib/marca.ts
export const MARCA = 'Movi'
export const DOMINIO = 'movideporte.es'
export const CONTACTO = `hola@${DOMINIO}`

// src/lib/alta.ts — lo que llega a POST /api/apuntarse y se guarda en Brevo
export const FORMATOS = ['EN PAREJA', 'EN GRUPO', 'ME DA IGUAL'] as const
export const HORA_MIN = 7
export const HORA_MAX = 19 // el secuenciador acaba a las 19: el último paso va de 18 a 19
type Alta = {
  email: string
  cp?: string // 5 cifras → CP
  formato?: (typeof FORMATOS)[number] // → FORMATO
  dias?: ('LUN' | 'MAR' | 'MIÉ' | 'JUE' | 'VIE' | 'SÁB' | 'DOM')[] // → DIAS
  rango?: [desde: number, hasta: number] // de 7 a 19, desde < hasta («de 7 hasta 10») → FRANJA «7–10 H»
  ref?: string // 8 cifras hexadecimales → REF
  consentimiento: true
}
```

---

## Legal (plantillas; José rellena sus datos y conviene que lo revise alguien de legal)

- **Política de privacidad (RGPD):**
  - Responsable: [nombre de José]; contacto, `hola@movideporte.es` (`CONTACTO`).
  - Finalidad: avisar del lanzamiento y saber por qué zona empezar.
  - Base legal: consentimiento.
  - Encargados del tratamiento: Brevo (UE), para la lista y los correos; Supabase, para las cuentas de la app, alojado en Zúrich (Suiza): no es UE, pero tiene decisión de adecuación de la Comisión Europea; y, más adelante, Didit (UE), para comprobar la identidad.
  - Conservación: hasta que te des de baja o, como mucho, 12 meses después del lanzamiento.
  - Derechos (acceso, rectificación, supresión…) y reclamación ante la AEPD.
- **Aviso legal (LSSI):** los datos del titular.
- **Cookies:**
  - Solo las técnicas, así que no hace falta banner.
  - Para medir visitas, Vercel Web Analytics, que no usa cookies; se menciona en la política de privacidad.
  - Si algún día se añade algo con cookies, entonces sí hace falta banner.

---

## Reglas duras

1. **R1 —** Sin doble confirmación no se escribe a nadie ni se cuenta como apuntado.
2. **R2 —** Ninguna casilla viene marcada de serie.
3. **R3 —** Sin cookies no técnicas.
4. **R4 —** Las imágenes generadas nunca se presentan como personas reales ni como testimonios. El pie lo dice.
5. **R5 —** Nada de contadores falsos ni urgencia inventada. Las cifras públicas («N personas apuntadas») solo se enseñan cuando son reales y pasan de 25. «100 PLAZAS» es el tamaño del piloto, no una cuenta atrás.
6. **R6 —** Tokens de Instrumento, nunca colores en hex sueltos. Foco en tinta (R25 de Instrumento). Teclas de al menos 44 × 44 px.
7. **R7 —** Nada de lenguaje que presuponga el género (voice.md).
8. **R8 —** Ninguna página tiene desplazamiento horizontal a 360 px de ancho. Los carruseles se desplazan dentro de su caja.
9. **R9 —** Dentro de un `C · Móvil` solo hay componentes reales del DS, nunca capturas, y nada dentro se puede pulsar (es una ilustración: `inert` y una etiqueta para el lector de pantalla).
10. **R10 —** Ninguna foto de la web enseña a menores. {MARCA} es solo para personas adultas.
11. **R11 —** El dominio y el correo de contacto solo aparecen en `src/lib/marca.ts`.

---

## Criterios de aceptación

- [ ] **C1 —** En un Android de gama media con 4G, la imagen principal carga en menos de 2,5 s. Las imágenes van en WebP con `srcset`, y las que quedan fuera de pantalla se cargan con `lazy`.
- [ ] **C2 —** Alta completa: formulario, email de confirmación, clic y `/gracias`. El contacto aparece en la lista de Brevo como confirmado.
- [ ] **C3 —** Un enlace `?ref=` guarda `REF` en el contacto nuevo.
- [ ] **C4 —** Se usa entera con teclado y lector de pantalla, cumple WCAG 2.2 AA y respeta `prefers-reduced-motion`.
- [ ] **C5 —** El nombre de la marca solo aparece en la constante `MARCA`.
- [ ] **C6 —** La URL de preview de Vercel funciona en el móvil de José.
- [ ] **C7 —** `npm run audit:ancho` abre `/`, `/gracias`, `/por-que`, `/privacidad` y `/aviso-legal` a 360 px y ninguna tiene desplazamiento horizontal (R8).
- [ ] **C8 —** Un test comprueba que la foto de portada es WebP con `srcset` (C1).
- [ ] **C9 —** Capturas de escritorio (1440) y de móvil (390) de la portada entera en el PR.

---

## Fuera de alcance

La app, las cuentas, los pagos, otros idiomas y el blog.

---

## Trazabilidad

- José, 9 dic: marca Movi, dominio movideporte.es (y .com que redirige), contacto hola@movideporte.es; encargados Brevo, Supabase (Suiza, adecuación) y Didit (UE, más adelante).

- **Diseño:** `design/web/referencia/web-lista.dc.html`, `design/web/fotos/` y Paper «Web · Lista de espera». Composición de la 0.3: `design/web/referencia/landing-movi.html` (Cowork; no estaba en el repo el 9 dic).
- **0.4:** revisión de José de la preview de la PR #6 (9 dic). `design/web/referencia/landing-movi.html`, citada para las proporciones del móvil, no está en el repo: las medidas son las de José, en Instrumento v0.24.
- **0.3:** decisiones de José del 3 y del 9 dic (portada a sangre, C · Móvil, polaroids, Tu sitio en un módulo, fuera p4-familia, DOMINIO).
- **Specs:** `specs/foundations/instrumento.md` (v0.24), `docs/voice.md` y `specs/conexion/spec.md` (seguridad).
