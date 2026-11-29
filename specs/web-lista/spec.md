# web-lista/spec.md — La web de la lista de espera

**Versión:** 0.1 · **Fecha:** 2026-11-29 · **Estado:** borrador (pendiente de aprobar)
**Objetivo con fecha:** 100 personas confirmadas en Las Rozas el 21 de diciembre de 2026 (Puerta 1). La web tiene que estar publicada hacia el 5 de diciembre.
**Referencia visual:** `design/web/referencia/web-lista.dc.html` (estructura, fotos y estilo Instrumento). El texto de la referencia está desfasado: manda esta spec.

---

## Principio

Una sola página que explica en 30 segundos qué es, transmite seguridad y consigue un email confirmado. Nada más: ni cuentas, ni app, ni pagos.

---

## Marca

El nombre está pendiente de comprobar (marca y dominio de «Compás»). Todo el texto usa la constante `MARCA` (hoy «Movi»), para que el cambio sea una línea. La web se prueba en la URL de Vercel; **no se publica en un dominio propio hasta que José confirme el nombre**.

---

## Secciones

1. **Portada.**
   - «El deporte es la excusa. La conexión es el producto.»
   - Debajo: «Ves quién entrena cerca de ti, te apuntas a un plan y quedáis de día, en un sitio con gente. Caminar, fuerza, funcional.»
   - Tecla principal «APÚNTATE A LA LISTA».
   - Línea en mono: «GRATIS PARA EMPEZAR · SIN INSTALAR NADA · LAS ROZAS».
   - Foto 08 (grupo).
2. **Cómo funciona.** Tres pasos, con componentes reales del DS en lugar de capturas:
   - **01 · Ves planes cerca.** Sin registrarte. Lleva la tarjeta de plan con el muñeco quieto.
   - **02 · Te apuntas en un toque.** Cuenta y nivel; si es en pareja, una foto que solo ve el equipo. Lleva C · Selector de cuándo (solo los días).
   - **03 · Entrenáis a la vez.** «Mismo ritmo, cada cual a su nivel.» Lleva el muñeco real de la sentadilla en bucle (pose `lado_v2`) y la onda pequeña.
3. **Para quién.** Las cuatro polaroids (primera vez, banco del parque, con perro, en familia) con su efecto de revelado al entrar en pantalla.
4. **Seguridad** (sección nueva; es lo que más pesa para quien no conoce a nadie):
   - La primera vez, siempre de día y en un sitio con gente.
   - Nadie ve tu cara antes de conoceros; os reconocéis con la señal de encuentro.
   - Tu ubicación solo la ve quien tú elijas.
   - Lo negativo nunca es público.
5. **El instrumento.** «Escúchalo»: tres teclas que suenan (Web Audio). El sonido es opcional y está apagado hasta que se toca algo.
6. **Formulario** (se describe abajo).
7. **Pie:**
   - Privacidad, Aviso legal y contacto.
   - «Fotografías generadas con IA, solo ilustrativas.»

Fotos en `design/web/fotos/`: versiones de 2400 px y de móvil de 900 px, con `srcset`.
- Usa la 10 tal cual: es la original, sin pantalla de app.
- Solo imágenes fijas; nada de vídeo.
- Ninguna foto se presenta como una persona real ni como un testimonio.

---

## Formulario

| Campo | Obligatorio | Forma |
|---|---|---|
| Email | Sí | Campo de texto |
| Código postal | No (recomendado) | Campo de texto, 5 cifras |
| ¿Cómo te gustaría empezar? | No | Teclas enclavadas: EN PAREJA · EN GRUPO · CON UNA CLASE · AÚN NO LO SÉ |
| ¿Cuándo te viene mejor? | No | Teclas enclavadas: MAÑANAS · TARDES · FINES DE SEMANA |
| Consentimiento | Sí | Casilla sin marcar: «Acepto que me escribáis para avisarme del lanzamiento. He leído la política de privacidad» (con enlace) |

- Antispam: un campo trampa oculto, sin captcha.
- Al enviar: «CASI ESTÁ · Revisa tu correo. Te hemos enviado un enlace para confirmar. Sin confirmarlo, no te escribiremos nada.»
- **Doble confirmación** con Brevo: la función `POST /api/apuntarse` (Vercel) llama al endpoint de alta con doble confirmación de Brevo (lista, plantilla y URL de redirección). Comprueba los detalles en la documentación de Brevo.
- La clave `BREVO_API_KEY` va en las variables de entorno de Vercel y nunca en el repositorio.
- Atributos que se guardan: `CP`, `FORMATO`, `FRANJA`, `REF`.
- **Página de confirmación (`/gracias`):**
  - «Estás en la lista.»
  - Tecla «INVITA A ALGUIEN CON QUIEN ENTRENARÍAS», que abre el menú de compartir (WhatsApp primero en Android) con un enlace `?ref=<código>`.
  - Quien se apunta con ese enlace guarda `REF`. Así medimos las invitaciones.

---

## Legal (plantillas; José rellena sus datos y conviene que lo revise alguien de legal)

- **Política de privacidad (RGPD):**
  - Responsable: [nombre y contacto de José].
  - Finalidad: avisar del lanzamiento y saber por qué zona empezar.
  - Base legal: consentimiento.
  - Encargado del tratamiento: Brevo (UE).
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
5. **R5 —** Las cifras públicas («N personas apuntadas») solo se enseñan cuando son reales y pasan de 25.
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

La app, las cuentas, los pagos, otros idiomas, el blog y el dominio propio (hasta decidir la marca).

---

## Trazabilidad

- **Diseño:** `design/web/referencia/web-lista.dc.html` y `design/web/fotos/`.
- **Specs:** `specs/foundations/instrumento.md`, `docs/voice.md` y `specs/conexion/spec.md` (seguridad).
