# antes-de-quedar/spec.md — Entrar, mirar y probar sin compromiso

**Versión:** 0.1 · **Fecha:** 2026-12-09 · **Estado:** borrador (pendiente de aprobar por José)
**Origen:** auditoría «cero barreras» (`auditoria.md`, B1–B6) y decisiones de José del 9 dic.
**Cambia:** app core 3 (entrar), 4 (la primera vez), 9 (Yo › Ajustes › Avisos) y 10 (avisos); R11 y R13 de Instrumento (alturas). No cambia R16 ni R23 de conexión.

---

## Principio

Antes de quedar con nadie, Movi tiene que poder **mirarse, probarse y entenderse** sin dar nada a cambio. Quien llega con ansiedad social decide si se atreve viendo que hay gente, que el ejercicio es para su nivel y que la primera vez es segura. Nada de esto es un paso obligatorio: todo es una puerta abierta junto a los planes.

**AQ0 —** Nada de esta spec se interpone entre Cerca y un plan. Si algo añade un toque a quien solo quiere apuntarse, no entra (R0 de app core, R23 de conexión).

---

## 1 · Entrar con el correo: enlace y código en el mismo correo

### Por qué
En iPhone, con Movi en la pantalla de inicio, el enlace del correo se abre en Safari, que no comparte la sesión con la app instalada (Apple lo hace así por diseño). Con solo enlace, quien instala Movi no puede entrar dentro de Movi.

### Decisión
El mismo correo lleva **las dos cosas**: la tecla «ENTRAR EN MOVI» (el enlace de siempre) y **un código de 6 cifras**. No es un paso más: cada persona usa lo que le resulte más cómodo.

- **iPhone con la app Mail (iOS 17 o posterior):** el código aparece solo encima del teclado. Un toque.
- **iPhone con otra app de correo:** se copia o se escribe el código. Siguen siendo 6 cifras.
- **Android y ordenador:** el enlace funciona como ahora. El código también.

### Pantalla «Revisa tu correo» (sustituye al mensaje actual después de «ENVIARME UN ENLACE»)
- Título: «Revisa tu correo».
- Texto: «Te hemos mandado un código a [correo]. Escríbelo aquí o toca el enlace del correo.»
- Un campo de 6 cifras, con el foco puesto al abrir: `autocomplete="one-time-code"`, `inputmode="numeric"`, admite pegar el código entero y entra solo al llegar a 6 cifras (sin tecla «SEGUIR»).
- Debajo, en mono: «¿NO LLEGA? MIRA EN SPAM» y la tecla «REENVIAR», desactivada 60 s con su cuenta atrás en azul (R17 de Instrumento).
- «CAMBIAR CORREO» vuelve al paso anterior.
- Código mal: «Ese código no es. Revisa las 6 cifras.» Código caducado: «Ese código ya caducó. Te mandamos otro.» y se reenvía solo.
- Después de entrar, lo de siempre: «¿Cómo te llamamos?» si no hay nombre, y el nivel (D7–D8).

### El correo (plantilla «Magic Link» de Supabase, enviada por Brevo)
- Asunto: «Tu código de Movi: {{ .Token }}» (el código en el asunto también ayuda a que el móvil lo detecte).
- Cuerpo: el código grande, la tecla «ENTRAR EN MOVI» con el enlace, «Caduca en 1 hora. Si no lo has pedido tú, ignora este correo.»
- La plantilla «Confirm signup» igual, para quien entra por primera vez.

### Técnica
- `signInWithOtp({ email, options: { emailRedirectTo, shouldCreateUser: true } })` como ahora; después, `verifyOtp({ email, token, type: 'email' })`.
- En Supabase › Auth: comprobar que la longitud del código de correo es 6 (es un ajuste; la pantalla no debe dar por hecho 6 si cambia).
- Caducidad: 1 hora (la de Supabase por defecto). Reenvío: 60 s como mínimo (también por defecto).

### Y Google
Google sigue siendo la entrada más corta (un toque). Prioridad antes de enero: la pantalla de consentimiento de Google Cloud con movideporte.es. Apple sigue esperando a la cuenta de desarrollador (D3).

---

## 2 · Mirar sin quedar

Cuatro puertas, todas visibles sin cuenta. Ninguna pide nada.

### 2.1 «¿Planes más cerca de ti?» (app core 4, sin cambios)
Franja arriba en Cerca con «USAR MI UBICACIÓN» y «ELEGIR BARRIO». El permiso del navegador solo al pulsar la primera.

### 2.2 «Probar ahora · 5 min» (app core 4, sin cambios de fondo)
Al final de Cerca y en el estado sin planes. Calentar, una serie y estirar, sola, con el muñeco, la voz y la onda. Sin cuenta. Al terminar: «Así se entrena en Movi. Con alguien, mejor.» y «VER PLANES».

### 2.3 Explorar ejercicios desde Cerca
La pantalla «Explorar ejercicios» (0/explorar) ya existe, pero solo se llega desde Entrenar. En Cerca, al final de la lista y antes de «Probar ahora», una fila: «EXPLORAR EJERCICIOS · POR ZONA Y MATERIAL ›». Cada ejercicio se abre con el muñeco en `una_repeticion` (R21 de Instrumento) y sus variantes con nombre (R14 de Instrumento).

### 2.4 «Ahora en Las Rozas»: hay gente moviéndose
**La idea:** ver que hay gente usando Movi quita miedo. Sin ver a nadie.

Un módulo en Cerca, debajo de la cabecera, sobre pantalla negra (la única de la vista, R7 de Instrumento):
- «AHORA EN LAS ROZAS» y, en grande, el número de personas entrenando con Movi en este momento.
- Debajo, hasta 3 figuras de luces pequeñas, quietas (R23 de Instrumento), con el ejercicio que se está haciendo («CAMINATA», «SENTADILLA», «PLANCHA») y la zona en ocre («DEHESA»). Nunca un nombre, ni una inicial, ni el punto exacto.
- Tocar una figura abre ese ejercicio en Explorar.

**Reglas duras (seguridad primero):**
- **AQ1 —** Solo cuenta lo que ya es público o no se puede ligar a nadie: planes de grupo en curso en un punto Movi (ya salen en Cerca) y sesiones en solitario sumadas por zona.
- **AQ2 —** Nunca se enseñan quedadas en pareja en curso: dos personas a solas en un sitio conocido no se publican, ni siquiera como número.
- **AQ3 —** Una zona solo aparece con 3 personas o más a la vez (anonimato mínimo). Por debajo, la zona no sale.
- **AQ4 —** Las sesiones en solitario se cuentan con 15 min de retraso y por zona amplia (Dehesa, Parque de Lisboa…), nunca por punto.
- **AQ5 —** Si en todo Las Rozas no llega a 3, el módulo no dice «0»: cambia a la semana («ESTA SEMANA EN LAS ROZAS · 42 SESIONES») (R18 de Instrumento, R24 de conexión).
- **AQ6 —** Nada de esto guarda ni manda la ubicación de nadie: la zona es la del plan o la que la persona eligió en su perfil.
- En el piloto, las cifras son de ejemplo y van marcadas como tales (R8 de producto).

### 2.5 «Cómo funciona», en 4 pasos con el dedo
Opcional y nunca al abrir (R23 de conexión). Se abre desde un enlace en mono en la cabecera de Cerca, «¿CÓMO FUNCIONA?», y desde Yo › Ayuda. Mismo componente que «Por qué» (deslizar o tocar, «SALTAR» arriba, puntos de paso):

1. **Mira sin dar nada.** «Ves los planes de cerca sin cuenta. Tu nombre y tu cara, solo cuando tú quieras.» Dibujo: Cerca con iniciales.
2. **La primera vez, de día y con gente.** «Siempre en un sitio con gente. Si es a solas, quien queda contigo ha comprobado quién es. Nadie ve tu cara antes de veros.» Dibujo: el sello y el punto Movi.
3. **Entrenáis a la vez, cada cual a su nivel.** «El mismo ejercicio y el mismo ritmo, con tu variante. Nunca "más fácil": con su nombre.» Dibujo: las dos figuras de luces, la tuya y la variante «a la silla».
4. **Repetir es cosa de quienes quieran.** «Después, un toque en privado. Si tú y la otra persona decís "repetiría", os proponemos otro día.» Dibujo: el sí mutuo.

Tecla final: «VER PLANES».

### 2.6 «Así se prepara tu sesión» (el motor Movi, contado)
En Entrenar, debajo de «¿Cómo estás hoy?», un enlace en mono: «¿CÓMO SE PREPARA? ›». Una sola pantalla, con la onda de la sesión propuesta y 4 líneas, cada una con su color de función:
- «Cuánto tiempo tienes» (azul) → cuántos tramos.
- «Dónde entrenas» (ocre) → solo ejercicios posibles con lo que hay allí.
- «Cómo estás hoy y tu nivel» (gris) → la variante y los descansos.
- «Con quién» (naranja) → a la vez, cada cual con su variante, y un reto para hacer con la otra persona.

Y debajo: «Cada movimiento sale de una persona real grabada; solo guardamos los puntos del cuerpo, nunca el vídeo.»
**AQ7 —** No se dice «validado por profesionales» hasta que la biblioteca lo esté de verdad (paso 1 del orden de construcción del motor).

---

## 3 · Permisos y avisos

### 3.1 Reglas generales
- **AQ8 —** Nunca se pide un permiso al abrir la app. Cada uno se pide en el momento en que sirve, y antes una pantalla nuestra que dice para qué. El permiso del sistema solo salta al pulsar nuestra tecla (en iPhone es obligatorio y solo se puede preguntar una vez).
- **AQ9 —** Un permiso cada vez, nunca dos seguidos.
- **AQ10 —** Si se deniega, Movi sigue funcionando y no vuelve a preguntar sola. Se puede activar en Yo › Ajustes, con cómo hacerlo.

| Permiso | Cuándo | Si se deniega |
|---|---|---|
| Avisos | Después del primer «ME APUNTO» (en «Plan hecho» o «Estás dentro») | Avisos por correo |
| Ubicación | Al pulsar «USAR MI UBICACIÓN» en Cerca | Elegir barrio |
| Micrófono | Al pulsar «GRABAR» (saludo o pista, 20 s, R15 de Instrumento) | Escribir la pista; el saludo es opcional |
| Cámara | Dentro de la comprobación de identidad (Didit) | «Prefiero hacerlo en persona» |

El calendario no pide permiso: «AÑADIR AL CALENDARIO» descarga el evento.

### 3.2 El módulo de avisos (en «Plan hecho» y «Estás dentro»)
Debajo del plan, un módulo:
- «¿Te avisamos el día antes y si A. cambia algo?»
- Teclas: «AVISARME» y «SOLO POR CORREO».
- No es la tecla negra de la pantalla (R3 de Instrumento): la negra sigue siendo «VER LA SESIÓN» o «AÑADIR AL CALENDARIO».

Qué pasa al pulsar «AVISARME» según dónde se abre Movi:
1. **Android (navegador o app instalada) y ordenador:** salta el permiso del sistema. Si se acepta: «Listo. Te avisamos el día antes a las 20:00.»
2. **iPhone, Movi abierta como app (desde la pantalla de inicio):** salta el permiso del sistema. Igual que arriba.
3. **iPhone, Movi abierta en Safari u otro navegador:** en iPhone, los avisos solo llegan si Movi está en la pantalla de inicio. Se abre la hoja «Añade Movi a tu pantalla de inicio»:
   - «En iPhone, los avisos solo llegan con Movi en tu pantalla de inicio. Es un minuto.»
   - Tres pasos dibujados en línea, con el icono del sistema de cada uno: «1 · Toca Compartir», «2 · Añadir a pantalla de inicio» (con «Abrir como app web» activado), «3 · Abre Movi desde el icono».
   - «Al abrirla, entra con tu correo: el código llega solo.» (Safari y la app instalada no comparten la sesión.)
   - Tecla: «ENTENDIDO». Mientras tanto: «Hasta entonces, te avisamos por correo.»
   - Al abrir Movi desde el icono y entrar, el módulo de avisos aparece una vez más en Mi gente › Tu próximo plan, para pulsar «AVISARME» ya dentro de la app.
4. **«SOLO POR CORREO»:** se guarda y no se vuelve a preguntar.

### 3.3 Yo › Ajustes › Avisos (app core 9)
- Fila «AVISOS» con «AL MÓVIL · POR CORREO · LOS DOS».
- Si el permiso está denegado: «Ahora te avisamos por correo. Para recibirlos en el móvil, actívalos en los ajustes de tu móvil › Notificaciones › Movi.»
- En iPhone sin instalar: el enlace «Cómo añadir Movi a tu pantalla de inicio» abre la hoja de 3.2.

### 3.4 Lo que dicen los avisos (app core 10, sin cambios)
Siempre con una persona o un plan; nunca «te echamos de menos». Como mucho un aviso al día que no sea de una quedada en curso.

### 3.5 Panel de demo
Nueva opción «DISPOSITIVO»: «Android», «iPhone en Safari», «iPhone instalada», para ver las tres ramas de «AVISARME» sin pedir permisos de verdad.

---

## 4 · Alturas de las teclas y los campos (cambia R11 y R13 de Instrumento)

Hoy conviven 8 alturas (58, 56, 52, 48, 44, 38, 24 y 23 px). Pasan a ser 3:

| Altura | Para qué |
|---|---|
| **58** | La tecla principal (la negra) y las teclas de pantalla completa del flujo 3 |
| **48** | Todo lo demás que se pulsa o se rellena: teclas secundarias, de selección (días, horas, nivel, «¿Cómo estás hoy?»), interruptores («SÍ · NO», «LISTA · MAPA»), campos de texto y el campo del chat |
| **44** | Solo lo compacto: teclas de cabecera, sellos, fichas, la tecla de icono y el sello «COMPROBADA» si se puede pulsar. Nunca menos |

- Ancho mínimo 44 en todo lo pulsable; los días de la semana, 44 × 48, también a 360 px (la fila se desplaza si no cabe).
- La casilla del consentimiento: la fila entera de 48 es la zona pulsable.
- Los enlaces dentro de un texto («política de privacidad») son la única excepción, como permite WCAG.
- Se comprueba con un test que recorre todas las rutas de `/piloto` y falla si algo pulsable mide menos de 44 o una tecla tiene una altura fuera de 58, 48 y 44.

---

## Apuntes de la construcción (secciones 1 y 4, 9 dic)
- **1:** el campo lleva la etiqueta «CÓDIGO». Si no se puede comprobar (red, límite de envíos): «No hemos podido comprobarlo. Prueba otra vez en un rato.» Supabase responde igual a un código mal y a uno caducado (`otp_expired`): se distinguen por el tiempo desde el envío (más de 1 hora, caducado). Las cifras viven en `CIFRAS_CODIGO` (`src/lib/datos/real.ts`), igual que «Email OTP Length» de Supabase. En la demo, cualquier código de 6 cifras entra. La pantalla tiene ruta propia: `/piloto/1/revisa-tu-correo`.
- **4:** los días de la semana se dibujan a 48 de alto y, con la flecha arriba (Instrumento v0.25), pulsan en 46 de ancho a 360 px: la fila no necesita desplazarse. El interruptor se mide entero (la pista, 48). No se miden, por no ser teclas ni campos: tarjetas, filas, la pantalla negra que se toca, la navegación de abajo (64), el área de texto de «Cuéntanos» y la casilla.

## Criterios de aceptación

1. Con Movi instalada en un iPhone, se entra con el código sin salir de la app; con la app Mail, el código aparece encima del teclado.
2. En Android y en el ordenador, el enlace sigue funcionando.
3. Sin cuenta, desde Cerca se llega a «Probar ahora», «Explorar ejercicios», «¿Cómo funciona?» y «Ahora en Las Rozas».
4. «Ahora en Las Rozas» nunca enseña una quedada en pareja, nunca una zona con menos de 3 personas y nunca un «0».
5. Ningún permiso salta al abrir Movi; cada uno sale de una tecla nuestra.
6. «AVISARME» sigue la rama correcta en Android, iPhone en Safari e iPhone instalada (comprobado con el panel de demo).
7. axe sin errores y el test de alturas en verde en todas las rutas de `/piloto`.

## Decisiones abiertas
- **AQ-D1:** ¿«Ahora en Las Rozas» entra en la prueba de enero con cifras de ejemplo, o espera a tener gente de verdad en febrero?
- **AQ-D2:** ¿Se publica la pantalla de consentimiento de Google Cloud antes de enero, para que Google sea la entrada principal en la prueba?
