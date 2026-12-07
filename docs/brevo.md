# Lista de espera con Brevo — pasos para José

La web ya funciona sin Brevo: sin `BREVO_API_KEY`, `/api/apuntarse` responde en modo demo y `/gracias` enseña «DEMO · NO SE HA GUARDADO». Cuando quieras que guarde de verdad:

1. **Cuenta.** Crea una cuenta en brevo.com (plan gratuito). Usa tu correo; Brevo te pedirá los datos del remitente.
2. **Atributos.** Contactos → Configuración → Atributos de contacto. Crea cuatro de tipo texto: `CP`, `FORMATO`, `FRANJA` y `REF`.
3. **Lista.** Contactos → Listas → Crear lista: «Lista de espera Las Rozas». Apunta su **ID** (número).
4. **Plantilla de doble confirmación.** Campañas → Plantillas → Nueva plantilla → elige la de «Double opt-in» (confirmación). Escribe el texto con la voz de `docs/voice.md` (sin presuponer género). El botón debe usar la etiqueta `{{ doubleoptin }}`. Guarda y apunta su **ID**.
5. **Clave de la API.** Tu perfil → SMTP y API → Claves API → Generar. Cópiala **solo** en Vercel, nunca en el repo ni en un chat.
6. **Vercel.** Proyecto movi → Settings → Environment Variables (Preview y Production):
   - `BREVO_API_KEY` = la clave
   - `BREVO_LISTA_ID` = el ID de la lista
   - `BREVO_PLANTILLA_ID` = el ID de la plantilla
   Vuelve a desplegar.
7. **Prueba.** Apúntate con un correo tuyo: debe salir «CASI ESTÁ», llegar el correo, y al confirmar llevarte a `/gracias`. En Brevo el contacto aparece en la lista con sus atributos.
8. **Analítica.** Vercel → movi → Analytics → Enable (Web Analytics no usa cookies).

Antes de publicar en un dominio propio: rellenar los huecos `[PENDIENTE JOSÉ]` de `/privacidad` y `/aviso-legal` y que lo revise alguien de legal.
