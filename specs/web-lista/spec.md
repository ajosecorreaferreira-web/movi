# web-lista/spec.md — La web de la lista de espera

**Versión:** 0.2 · **Fecha:** 2026-11-30 · **Estado:** borrador (pendiente de aprobar)
**Cambios 0.2:** nueva portada («Entrena con alguien de tu barrio.»), el porqué con su fuente, un solo móvil fijo en «Cómo funciona», tres escenas, confianza en positivo, «Tu sitio» con el selector de cuándo, quién lo hace, `/gracias` con WhatsApp y `/por-que`. Fuera «Escúchalo».
**Objetivo con fecha:** 100 personas confirmadas en Las Rozas el 21 de diciembre de 2026 (Puerta 1). La web tiene que estar publicada hacia el 5 de diciembre.
**Referencia visual:** `design/web/referencia/web-lista.dc.html` (estructura, fotos y estilo Instrumento). El texto de la referencia está desfasado: manda esta spec.

---

## Principio

Una sola página que explica en 30 segundos qué es, transmite seguridad y consigue un email confirmado. Nada más: ni cuentas, ni app, ni pagos.

---

## Marca

La marca es «Movi» (José, 9 dic). Todo el texto usa la constante `MARCA`. El dominio es `movideporte.es` (`movideporte.com` redirige a él) y el contacto, `hola@movideporte.es`: los dos salen de `DOMINIO` y `CONTACTO` en `src/lib/marca.ts`, nunca a mano. Se usan en los enlaces absolutos, en el contacto del pie y de las páginas legales, y en la redirección del correo de confirmación de Brevo (`https://movideporte.es/gracias?…&confirmado=1`, también desde una preview).

---

## Secciones (portada, `/`)

1. **Portada.**
   - Línea en mono: «PILOTO · LAS ROZAS · ENERO · 100 PLAZAS».
   - «Entrena con alguien de tu barrio.»
   - «Ves quién entrena cerca, te apuntas y quedáis de día para entrenar a la vez.»
   - Correo + **GUARDAR MI SITIO**: la única tecla en tinta de la portada (R3 de Instrumento). Guarda el sitio al momento (alta con doble confirmación) y lleva a `/gracias`.
   - Debajo: «Gratis y sin instalar nada. Al guardar, aceptas que te escribamos solo para el piloto. Política de privacidad.» (consentimiento por acción clara; sin casillas marcadas).
   - Un móvil con Cerca y los muñecos moviéndose (componentes reales del DS, nunca capturas).
2. **El porqué.**
   - «Una de cada cinco personas en España se siente sola sin quererlo. No falta gente: faltan excusas para encontrarse. El deporte es la excusa.»
   - Enlace «Por qué existe {MARCA} →» a `/por-que`.
   - Fuente en pequeño: Barómetro de la soledad no deseada 2024 (Fundación ONCE y Fundación AXA).
3. **Cómo funciona.** Un solo móvil fijo (sticky) que cambia de pantalla al hacer scroll; al lado, tres pasos del mismo tamaño:
   - «Ves planes cerca» (Cerca).
   - «Te apuntas en un toque» (cuenta y nivel).
   - «Entrenáis a la vez» (la serie en pareja con los dos muñecos).
   - Una sola pantalla negra a la vez. Nada de escalera ni de «una foto que solo ve el equipo».
   - Paso 3: «Mismo ritmo, cada cual a su nivel. El muñeco os marca el ejercicio y la voz os lleva la cuenta.»
   - El sonido solo vive aquí, con su tecla, apagado de inicio (el Web Audio de Instrumento, el mismo de la app): paso 1, el clic del selector; paso 2, el clic de ME APUNTO y el acorde de «Estás dentro»; paso 3, la voz que cuenta («uno, dos») y el acorde del final.
4. **Para quién.** Tres escenas con polaroids (revelado al entrar en pantalla y aviso de IA):
   - «Tienes un bebé de cuatro meses y ganas de hablar con alguien adulto» (foto 12, carrito).
   - «Has llegado al barrio hace poco» (p3, perros).
   - «Te gustaba moverte y lo dejaste» (p2, banco).
5. **Confianza, en positivo.** «CON CALMA · Así quedamos.» Cuatro módulos iguales: «De día, en tu parque» · «Con alguien que organiza o comprobado» (texto: «En grupo hay alguien que lo lleva. A solas, si quien propone lo pide, con identidad comprobada.») · «Tú decides con quién repites» · «Gratis en el piloto». Sustituye a «Así cuidamos la primera vez».
6. **Tu sitio.** «¿Qué días y a qué hora te viene bien?» con el `C · Selector de cuándo` real, con días de la semana sin fecha (LUN … DOM) y la franja de 7 a la puesta de sol, sin «N PLANES»; correo, código postal, «en pareja o en grupo» y consentimiento. **GUARDAR MI SITIO**.
7. **Quién lo hace.** «Hecho en Las Rozas por José.», una foto real pequeña de José ([PENDIENTE JOSÉ]) y enlace al porqué.
8. **Pie:** Privacidad, Aviso legal, contacto y «Fotografías generadas con IA, solo ilustrativas.».

Fuera: la sección «Escúchalo» y la foto de portada a sangre.

Fotos en `design/web/fotos/`: versiones de 2400 px y de móvil de 900 px, con `srcset`. Solo imágenes fijas. Las de «Para quién», con el mismo recorte cuadrado y la gente a la misma escala, más cerca de las personas que del paisaje (revisión de José, 2 dic). Ninguna foto se presenta como una persona real ni como un testimonio.

### `/gracias`
- «Ya tienes tu sitio. Te escribimos en diciembre con el primer plan.»
- Si aún no hay días elegidos (vino del correo de la portada), primero «¿Qué días te vienen bien? · 10 SEGUNDOS · OPCIONAL» con el selector y GUARDAR (`POST /api/preferencias`). Al guardar, o si ya venían de «Tu sitio», «LO QUE ELEGISTE» con el recordatorio («VIE, SÁB · 7–10 H · EN GRUPO»).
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
| ¿Qué días y a qué hora te viene bien? | No | `C · Selector de cuándo` (días como teclas y franja de horas en azul) |
| ¿En pareja o en grupo? | No | Teclas enclavadas: EN PAREJA · EN GRUPO · ME DA IGUAL |
| Consentimiento | Sí | Casilla sin marcar: «Acepto que me escribáis para avisarme del lanzamiento. He leído la política de privacidad» (con enlace) |

- Antispam: un campo trampa oculto, sin captcha.
- Al enviar: «CASI ESTÁ · Revisa tu correo. Te hemos enviado un enlace para confirmar. Sin confirmarlo, no te escribiremos nada.»
- **Doble confirmación** con Brevo: la función `POST /api/apuntarse` (Vercel) llama al endpoint de alta con doble confirmación de Brevo (lista, plantilla y URL de redirección). Comprueba los detalles en la documentación de Brevo.
- La clave `BREVO_API_KEY` va en las variables de entorno de Vercel y nunca en el repositorio.
- Atributos que se guardan: `CP`, `FORMATO`, `DIAS`, `FRANJA`, `REF`.
- **Días desde /gracias:** `POST /api/preferencias` actualiza `DIAS` y `FRANJA` del contacto. Con doble confirmación el contacto solo existe al confirmar: si aún no existe, la web guarda la elección en este navegador y la reenvía al volver de la confirmación (`/gracias?confirmado=1`). El correo y la elección solo se guardan en el navegador de la persona.
- **Página de confirmación (`/gracias`):** ver arriba. INVITAR POR WHATSAPP abre WhatsApp con el enlace `?ref=<código>`; quien se apunta con ese enlace guarda `REF`. Así medimos las invitaciones y os ponemos en el mismo plan.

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

---

## Criterios de aceptación

- [ ] **C1 —** En un Android de gama media con 4G, la imagen principal carga en menos de 2,5 s. Las imágenes van en WebP con `srcset`, y las que quedan fuera de pantalla se cargan con `lazy`.
- [ ] **C2 —** Alta completa: formulario, email de confirmación, clic y `/gracias`. El contacto aparece en la lista de Brevo como confirmado.
- [ ] **C3 —** Un enlace `?ref=` guarda `REF` en el contacto nuevo.
- [ ] **C4 —** Se usa entera con teclado y lector de pantalla, cumple WCAG 2.2 AA y respeta `prefers-reduced-motion`.
- [ ] **C5 —** El nombre de la marca solo aparece en la constante `MARCA`.
- [ ] **C6 —** La URL de preview de Vercel funciona en el móvil de José.

---

## Fuera de alcance

La app, las cuentas, los pagos, otros idiomas y el blog.

---

## Trazabilidad

- José, 9 dic: marca Movi, dominio movideporte.es (y .com que redirige), contacto hola@movideporte.es; encargados Brevo, Supabase (Suiza, adecuación) y Didit (UE, más adelante).

- **Diseño:** `design/web/referencia/web-lista.dc.html` y `design/web/fotos/`.
- **Specs:** `specs/foundations/instrumento.md`, `docs/voice.md` y `specs/conexion/spec.md` (seguridad).
