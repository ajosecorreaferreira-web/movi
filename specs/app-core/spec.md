# app-core/spec.md — De la demo a la app con gente de verdad

**Versión:** 0.11
**Fecha:** 2026-12-09
**Cambios 0.11 (D13 y D14, José, 9 dic): migración nueva `20261209220000_app_core_d13_d14.sql` (F3).**
- D13 resuelta: los avisos infundados nunca se sancionan solos. El equipo cierra un aviso como «infundado» y la decisión lo registra. Con 3 infundados de la misma persona en 30 días se abre una revisión de quien avisó; si hay medida, cita N1 sin decir de qué aviso se trata. La persona sobre la que se avisó no recibe nada nunca (S4). `decisiones.aviso_falso` pasa a `infundado`.
- D14 resuelta: apuntarse a un plan en pareja abierto no es conocerse. Como la base de datos aún no sabe si una quedada se aceptó (no hay tabla de chat), hoy solo se conocen quienes compartieron una sesión con asistencia; la vía del chat entra con su tabla.
**Cambios 0.10 (decisiones de José sobre la PR #7, 9 dic, noche):**
- D11 resuelta: «conocerse» es haber tenido un chat abierto (una quedada en pareja aceptada) o una sesión compartida con la asistencia registrada. Apuntarse a un plan de grupo no cuenta. La condición vale para todas las pausas automáticas: urgentes y de prioridad alta (identidad, dinero).
- D12 resuelta: las iniciales sin sesión entran con Cerca real (R15 de conexión).
- La tecla pasa a «TENGO 18 O MÁS · SEGUIR», en una línea a 360 y a 390 px.
- El límite de 5 avisos al día se cierra contra la carrera: un candado por persona al contar y una restricción única por día y número de aviso.
- Tras la auditoría de la PR #7: el aviso automático de avisos falsos llega a la cola entre 24 y 72 h después (S4), F4 lista `nos_conocemos` y `plan_visible`, el nivel no se vacía una vez elegido, y si el nivel no se guarda, la pantalla lo dice. Se abren D13 y D14.
**Cambios 0.9 (decisiones de José sobre D7 a D10, 9 dic, tarde): rama `feat/app-core-d7-d10`, sección 2.3.**
- D7 y D8 resueltas: después de entrar, «¿Cómo te llamamos?» con el nombre de pila y la tecla «TENGO 18 O MÁS · SEGUIR». Es parte del paso de cuenta, no un paso nuevo (R16 de conexión). Al pulsar se crea el perfil real. El nombre se cambia en Yo › Tu ficha.
- D9 resuelta: cualquiera con sesión puede avisar, pero la pausa preventiva automática de un aviso urgente solo se aplica si quien avisa comparte o ha compartido plan o chat con esa persona; si no, el aviso entra como alta y sin pausa. Como mucho 5 avisos al día por persona. Los avisos falsos repetidos cuentan como N1.
- D10 resuelta: `perfiles_visibles` solo devuelve a quien sale en los planes que ves, a quien comparte o ha compartido plan o chat contigo y a tu gente (sí mutuo). Nunca un listado de todas las cuentas.
- El nivel puede estar vacío entre la cuenta y el nivel: sin nivel no se queda (R16 de conexión).
**Cambios 0.8 (José, 9 dic): empieza la fase 1 real.**
- D1 resuelta: el dominio es `movideporte.es` (`DOMINIO` en `src/lib/marca.ts`).
- Supabase está en Zúrich (eu-central-2). Suiza no es UE, pero tiene decisión de adecuación de la Comisión Europea.
- Nueva sección 2.2 con lo que entra en esta rama:
  - las tablas de 2.1 como migraciones con RLS;
  - la capa `real` de `src/lib/datos/`;
  - las cuentas con enlace mágico;
  - los tests de AC2 y AC3.
- Entrar con Google, con Apple y Didit quedan para después (2.2).

**Cambios 0.7 (decisiones de José sobre el PR #4, 8 dic):**
- Normas (1.6): la frase de entrada es «Así cuidamos Movi. Si alguien no las cumple, el equipo lo revisa.».
- El bloque AYUDA de Yo › Ajustes, con «Normas», se queda y está en Paper.
- Mi gente sin planes: título «Mi gente» y «Aún no has repetido con nadie…» con la tecla VER PLANES (11.4).
- Revisiones (1.3): una por decisión. Si se mantiene, es definitiva en Movi y se dice adónde acudir (DSA, artículos 20 y 21).
- La confirmación de «Algo no fue bien» depende de la prioridad (1.2): urgente y alta, 24 horas; normal, 3 días.

**Cambios 0.6 (decisiones de José sobre el PR #4, 7 dic):**
- Nueva sección 1.6, Normas: ocho normas. La decisión del equipo elige una de ellas y se acaba el texto libre.
- La respuesta a «No estoy de acuerdo» dice «Hemos recibido tu petición. La revisamos en 7 días como mucho.».
- Las teclas de «¿Qué pasó?» miden 48 de alto (R11 de Instrumento).
- En la demo: bloquear esconde a la persona en Mi gente y cancela la quedada pendiente; el plan de grupo compartido enseña su aviso; el panel permite buscar, pausar o reactivar y resolver revisiones.
- El aviso al móvil del equipo, Puntos Movi, Organizadores y Métricas quedan para el servidor real de la fase 1 (1.5).

**Ajuste del 8 dic (José):** la regla de navegación pasa a llamarse NAV, sin número. Las tarjetas de las estanterías de Entrenar pierden la onda (sección 14).
**Ajuste del 7 dic, al construir la seguridad en demo (sin cambio de reglas):** `Decision` lleva `id`, para que `Revision.decisionId` tenga a qué apuntar. La cola del equipo pide `id`, `sobre` y `llego` en el aviso (2.1). Lo que no está en Paper y se decidió al construir, pendiente de que José lo mire, está en «Construido en demo» (1.5).
**Ajuste del 7 dic (sin cambio de reglas):** trazabilidad con las versiones actuales; la fila Mapa de la arquitectura dice lo mismo que la sección 5; la página de Paper de Entrenar es «Piloto 0 · Entrenar».
**Cambios 0.5 (decisiones de José antes de pintar la seguridad, 3 dic):** S4 protege quién avisó, no que hubo un aviso (la DSA pide explicar la medida); texto de la pausa preventiva (11.7). Bloqueos va en Yo, junto a Ajustes (9). Sin navegación en los pasos que se cierran con la X (NAV). «Guardamos el chat…» solo si hay chat (1.2).
**Cambios 0.4 (José, 3 dic):** la navegación de abajo no desaparece al tocar ENTRENAR: solo se esconde dentro de una sesión en marcha (NAV). La pestaña Entrenar deja de llevar directo a la sesión con Ana y pasa a ser un sitio propio: lo próximo, «¿Cómo estás hoy?» y pocas estanterías de sesiones (sección 14). El mapa de Cerca entra ya en el piloto, como mapa de Instrumento dibujado de Las Rozas, sin proveedor de teselas (sección 5; D4 cambia).
**Cambios 0.3 (contraste con las demás specs, 3 dic):** se resuelven los choques que encontró Claude Code. Bloquear ya no archiva el chat de la otra persona al momento (R18 de conexión). Solo personas adultas (cambia el motor y producto). El mapa sigue la fila Mapa de Instrumento. «Así te ven» encaja con C8 de conexión. Si quien organiza no llega, cuenta como plantón suyo (R28 de conexión). Los tipos usan los nombres que ya existen en las specs y en el código (sección 2.1). Pide cambios en conexión, producto y el motor (Trazabilidad).
**Cambios 0.2:** menos barrera para quien organiza. Cualquiera con identidad comprobada puede organizar planes de grupo de hasta 6 personas en puntos Movi; el alta del equipo solo hace falta para clases guiadas y grupos de más de 6. Se añade R0: la seguridad no puede ser una barrera de entrada.
**Estado:** aprobada (José, 8 dic)
**Origen:** «Recorrido de Movi» (30 nov 2026), con sus 10 huecos para la app real, y la revisión de José de los cuatro flujos (2 dic 2026). Escrita en Cowork.

---

## Principio

El piloto enseña cómo se siente Movi. La app core lo hace funcionar con personas reales: con cuentas, planes que existen de verdad, mensajes y avisos que llegan, y un equipo que responde cuando algo no va bien. **La seguridad va primero.** Ninguna persona entra en el piloto hasta que «Bloquear», «Algo no fue bien» y la cola de avisos del equipo funcionen de punta a punta.

Lo que ya está en `specs/conexion/spec.md`, `specs/foundations/producto.md` y `specs/workout-engine.md` no se repite aquí: esta spec dice **qué hace falta por debajo** y **las pantallas que faltan**.

**NAV — La navegación de abajo** (hasta el 8 dic se llamaba N1; sin número para no confundirla con las normas) (CERCA · ENTRENAR · MI GENTE · YO) está en todas las pantallas de primer nivel y en sus detalles. Solo se esconde dentro de una sesión en marcha, de «¿Empezamos?» a «Lo que te llevas», para no tocarla sin querer. Ahí, la salida es «PAUSA › TERMINAR ANTES», y al salir vuelve la navegación. Tampoco hay navegación en los pasos que se cierran con la X (el registro, la comprobación de identidad, Bloquear y Algo no fue bien), v0.5. Ninguna pestaña lleva directo a una sesión en marcha.

---

## Los 10 huecos y dónde se resuelven

| # | Hueco (del recorrido) | Sección |
|---|---|---|
| 1 | «Algo no fue bien» y «Bloquear» | 1 · Seguridad |
| 2 | La primera vez: ubicación y «Probar ahora · 5 min» | 4 · La primera vez |
| 3 | El mapa de Cerca | 5 · Mapa |
| 4 | Quien organiza | 6 · Quien organiza |
| 5 | Proponer un plan, con datos reales | 7 · Planes |
| 6 | El encuentro en grupo | 8 · Encuentro en grupo |
| 7 | Yo y Mi gente | 9 · Yo y Mi gente |
| 8 | Avisos al móvil y por correo | 10 · Avisos |
| 9 | Estados raros | 11 · Estados raros |
| 10 | Panel del equipo y de los locales | 12 · Paneles |
| 11 | La pestaña Entrenar (añadido el 3 dic) | 14 · Entrenar |

Por debajo de todo: 2 · Arquitectura, 3 · Cuentas e identidad y 13 · Métricas.

---

## 1 · Seguridad

**R0 — La seguridad no puede ser una barrera de entrada.** Mirar planes, probar una sesión y apuntarse a un grupo no piden más que la cuenta en un toque, «18 o más» y el nivel. Todo lo demás de esta sección o actúa por detrás (filtros, límites, la cola del equipo) o aparece solo cuando alguien lo necesita (bloquear, avisar) o cuando otra persona lo pide (identidad en pareja). Si una medida nueva añade un paso a quien solo quiere entrenar, no entra sin cambiar esta regla.

### 1.1 Bloquear

**Dónde:** en el menú «···» de cualquier pantalla con otra persona (R7 de conexión), en su perfil y en «¿Qué pasó?» (R36 de conexión). Un toque y una confirmación.

**Pantalla «Bloquear a Ana»:**
- Título: «¿Bloquear a Ana?»
- Tres líneas: «Dejáis de veros en Movi.» / «Ana no lo sabrá.» / «Lo puedes deshacer en Yo › Bloqueos.»
- Interruptor «AVISAR TAMBIÉN AL EQUIPO» (apagado). Si se enciende, abre «Algo no fue bien» con Ana ya puesta.
- Teclas: «BLOQUEAR» (tinta) y «AHORA NO».
- Después: «Hecho. Ya no os veréis.» y vuelta a donde estaba; si era el chat con Ana, que ya no existe para quien bloquea, a Mi gente.

**Qué pasa por dentro:**
- Ninguna de las dos personas ve a la otra en Cerca, en el mapa, en planes ni en Mi gente.
- El chat desaparece al momento para quien bloquea. Para Ana sigue igual: lo que escriba se ve enviado pero no se entrega, y el chat se archiva a los 7 días sin respuesta, como cualquier chat inactivo (R18 de conexión). Así no puede deducir el bloqueo.
- Si tenían una quedada en pareja pendiente, se cancela. Ana recibe el aviso neutro de plan cancelado (11.3), sin decir por qué.
- En planes de grupo: quien bloquea deja de ver los planes donde ya está Ana, y Ana los de quien bloquea. Si ya estaban en el mismo plan de grupo, solo quien bloquea ve «Alguien que bloqueaste también va a este plan», con «SALIR DEL PLAN» y «SEGUIR». A Ana no le llega nada.
- Desbloquear no devuelve el chat ni la quedada.

### 1.2 Algo no fue bien

**Dónde:** el mismo menú «···», el perfil de la otra persona, «¿Qué pasó?» y «Yo › Ayuda». También en el plan de grupo, para avisar de un plan entero.

**Paso 0 · ¿Es urgente?** Arriba del todo, siempre: «¿Estás en peligro ahora?» con la tecla «LLAMAR AL 112» (enlace `tel:112`). Debajo, en pequeño: «La app AlertCops también avisa a la policía.» Movi no sustituye al 112: lo dice claro.

**Paso 1 · ¿Qué pasó?** Teclas de 48 de alto (R11 de Instrumento, v0.6), una por línea. El LED naranja del 112 y el de la categoría elegida se quedan: el del 112 es «ahora» y el de la categoría es el de una tecla enclavada (R19 de Instrumento):
- «ME HIZO SENTIR INCOMODIDAD» (sin género: nunca «incómodo» ni «incómoda»)
- «INSISTE O ME ESCRIBE SIN QUERER YO»
- «COMENTARIOS O CONDUCTA SEXUAL»
- «ME PIDIÓ DINERO O DATOS»
- «NO ES QUIEN DICE SER»
- «VIOLENCIA O AMENAZAS»
- «OTRA COSA»

(«No vino» no está aquí: el plantón se registra solo, R28 de conexión.)

**Paso 2 · Cuéntanos (opcional).** Es el único campo de texto libre de la app fuera del chat, y es una excepción a la R25 de conexión: en un aviso hace falta poder explicarse. Hasta 1.000 caracteres. Debajo, solo si hay un chat de esa quedada: «Guardamos el chat de esta quedada para revisarlo. Nadie más lo ve.» Si no lo hay, esa línea no sale (v0.5).

**Paso 3 · ¿Bloquear también?** Interruptor encendido por defecto.

**Confirmación (v0.7):** «Gracias por avisar.» y el plazo según la prioridad (1.3): urgente y alta, «Lo revisamos en menos de 24 horas.»; normal, «Lo revisamos en 3 días como mucho.». Después, «Ana no sabrá que has sido tú.» Cuando el equipo cierra el aviso, llega una respuesta general: «Hemos revisado tu aviso y hemos tomado medidas.» o «Hemos revisado tu aviso. Gracias por cuidarnos.» Nunca se cuenta qué sanción hubo.

### 1.3 Lo que hace el equipo

| Categoría | Prioridad | Qué pasa nada más llegar | Plazo de revisión |
|---|---|---|---|
| Violencia o amenazas · Conducta sexual | Urgente | La cuenta denunciada queda **en pausa preventiva**: no ve planes ni chats ni puede apuntarse, hasta la revisión. Aviso inmediato al móvil del equipo. Solo si quien avisa se conoce con esa persona (D9 y D11, 2.3). Si no, el aviso entra como **alta** y sin ninguna pausa. | 4 h de 8:00 a 22:00; si llega de noche, a primera hora |
| No es quien dice ser · Dinero o datos | Alta | Pausa preventiva solo de los planes en pareja, solo si quien avisa se conoce con esa persona (D11, v0.10). Si no, ninguna pausa. | 24 h |
| Incomodidad · Insistencia · Otra cosa | Normal | Nada automático. | 72 h |

**Decisiones del equipo:** cada medida cita una norma de la lista (1.6), nunca un texto libre. Las medidas: sin medidas · aviso a la persona (un mensaje con la norma que incumplió) · pausa de planes en pareja (7 o 30 días) · suspensión · baja definitiva. Toda decisión queda registrada, con su motivo, quién la tomó y cuándo.

**Lo que ve la persona sancionada:** el motivo con la norma que incumplió, la medida y cómo pedir que se revise («Yo › Ayuda › No estoy de acuerdo»). Nunca quién avisó. Es lo que pide la Ley de Servicios Digitales (DSA) a cualquier plataforma que aloja contenido: un canal para avisar y una explicación de cada decisión.

**Revisión (v0.7):** una por decisión (y una por pausa preventiva). La resuelve el equipo en 7 días como mucho (11.7):
- **Cambiada:** la medida se retira y la cuenta vuelve a `activa`.
- **Mantenida:** la persona ve «Hemos revisado tu petición. La decisión se mantiene y es definitiva en Movi. Si no estás de acuerdo, puedes acudir a un órgano de resolución extrajudicial o a los tribunales.» y ya no puede pedir otra revisión de esa decisión.

Es el sistema interno de reclamaciones de la DSA (artículo 20), y la salida a un órgano de resolución extrajudicial certificado (artículo 21) o a los tribunales.

**Policía:** si hay delito o peligro, el equipo conserva las pruebas y colabora con la policía cuando la pide por la vía legal. Movi no entrega datos por una petición informal.

**Pruebas:** el chat de la quedada y los audios, ligados a un aviso, se guardan aparte (`avisos_pruebas`) durante el tiempo legal y no se borran aunque se archive el chat o se borre la cuenta. Fuera de eso, nunca se leen chats.

### 1.4 Prevención

- **Solo personas adultas (18 o más).** En la cuenta, en «¿Cómo te llamamos?»: «TENGO 18 O MÁS · SEGUIR», una tecla obligatoria (2.3). Si alguien avisa de que una persona es menor, la cuenta queda en pausa hasta comprobarlo. Movi junta a desconocidos para quedar: con menores no se hace. Por eso sale la franja `13_17` del motor y la R10 de producto queda solo para mayores; un uso con adolescentes, si llega, sería otro producto, con tutela y fuera de esta spec.
- **Filtro de mensajes antes de conoceros:** un mensaje con un teléfono, un correo o un enlace de pago no sale (R6 de conexión). Lo mismo con palabras de una lista de conducta sexual explícita: ese mensaje no sale y aparece «Este mensaje no sale. Movi es para entrenar.». Los aciertos repetidos abren un aviso automático de prioridad normal.
- **Límites:** como mucho 5 planes en pareja propuestos por semana, y 20 mensajes al día a personas con las que nunca has quedado. Frena a quien va a por todo el mundo.
- **Plantones:** con 2, solo planes de grupo durante 30 días (R36 de conexión).
- **Límite de avisos (D9, v0.9):** como mucho 5 avisos al día por persona (día de Madrid). El sexto no entra.
- **Avisos infundados (D13, v0.11):** nunca se sancionan solos. El equipo puede cerrar un aviso como «infundado» (queda registrado). Con 3 infundados de la misma persona en 30 días, se abre una revisión de quien avisó; si hay medida, cita N1 sin decir de qué aviso se trata. El equipo no ve qué avisos fueron, y la persona sobre la que se avisó no recibe nada nunca (S4).
- **Avisos repetidos:** si alguien recibe dos avisos de personas distintas, aunque sean de prioridad normal, el equipo lo revisa aunque no se hayan cumplido los plazos.

### 1.5 Criterios de aceptación de seguridad

- [ ] **S1 —** En cualquier pantalla con otra persona, el menú «···» está siempre visible, a un toque (R7 de conexión), y «Bloquear» y «Algo no fue bien» son sus dos primeras opciones.
- [ ] **S2 —** «LLAMAR AL 112» está en la primera pantalla de «Algo no fue bien» y funciona sin red de datos.
- [ ] **S3 —** Un aviso urgente de alguien que se conoce con la persona (2.3) pausa la cuenta denunciada en menos de 1 minuto y avisa al móvil del equipo.
- [ ] **S4 —** Ninguna pantalla ni aviso deja deducir a nadie que le han bloqueado, ni quién le ha denunciado. Quien queda en pausa sabe que hay un aviso, porque la DSA pide explicar cada medida, pero nunca de quién (v0.5).
- [ ] **S5 —** Cada decisión del equipo queda registrada y la persona afectada recibe el motivo y cómo pedir revisión.
- [ ] **S6 —** El piloto no abre hasta que S1 a S5 pasan con un ensayo de punta a punta (José avisa desde una cuenta y lo revisa desde el panel): una vez desde una cuenta que comparte plan con la denunciada, que la pausa, y otra desde una que no, que entra como alta sin pausa (2.3).

**Construido en demo (7 dic, rama `feat/seguridad-demo`, v0.6).**
- La capa `src/lib/datos` (A4) funciona en modo demo y se guarda en el navegador. Así, un aviso enviado en el piloto llega a `/equipo` en otra pestaña: es el ensayo de S6 en demo.
- Ningún criterio S se marca hasta tenerlo con cuentas reales.
- Pintado en Paper (v0.6):
  - «Tu cuenta» tras una decisión: medida, «HASTA EL …», norma y motivo.
  - La respuesta a «NO ESTOY DE ACUERDO».
  - Yo › Ayuda › Normas.
  - El panel, con la cola y el detalle.
- Pintado en Paper (v0.7):
  - el bloque AYUDA de Yo › Ajustes (Piloto 4);
  - 06d · Revisión mantenida y 09 · Mi gente · Sin planes (App core · Seguridad).
- Bloquear (1.1), en la demo:
  - esconde a la persona en Cerca, en el mapa y en Mi gente;
  - cancela la quedada en pareja pendiente, y la otra persona recibe el aviso neutro de plan cancelado (11.3);
  - en el plan de grupo compartido, quien bloquea ve «Alguien que bloqueaste también va a este plan» con SALIR DEL PLAN y SEGUIR.
  - En Mi gente, sin la quedada, sale el estado sin planes de Mi gente (11.4, v0.7).
  - En la demo, «SALIR DEL PLAN» vuelve a Cerca sin cambiar inscripciones, y los planes que se dejan de ver son los que organiza la persona bloqueada.
  - El aviso neutro a Ana se ve en el panel de demo («LE HA LLEGADO A ANA»). El plan de grupo se prueba con «Bloquear a Lucía (plan de grupo)» del panel de demo.
- El panel permite:
  - buscar personas por nombre de pila o id;
  - pausar (pausa preventiva) una cuenta activa o reactivar cualquier otra, salvo la baja. En la demo es una acción directa del equipo y no crea `Decision`; en la fase 1 real quedará registrada como toda decisión (1.3);
  - resolver revisiones (mantener o cambiar). Cambiar devuelve la cuenta a `activa`.
  - Límite de la demo: la revisión de una pausa preventiva se guarda con `decisionId` vacío. Si se mantuvo, una pausa preventiva posterior no deja pedir otra; con cuentas reales se ligará al aviso.
- La decisión cita una norma con una de las 8 teclas (N1 a N8, en dos columnas, 48 de alto). Con «SIN MEDIDAS» las teclas se apagan y `norma` es `null`.
- Yo › Ayuda › Normas se abre desde Yo › Ajustes (bloque «AYUDA») y desde «Al seguir aceptas…» del registro.

**Pendiente de la fase 1 real (servidor):**
- el aviso al móvil del equipo con cada urgente (S3);
- Puntos Movi, Organizadores y Métricas en el panel (12.1).

### 1.6 Normas (v0.6)

Son las normas que cita el equipo al decidir (1.3) y las que lee quien queda en pausa o recibe una medida. Cada una lleva la categoría de «¿Qué pasó?» que suele aplicarla.

| Norma | Qué pide | Categoría |
|---|---|---|
| N1 · Respeto | Sin insultos, acoso ni discriminación. Tampoco avisos infundados repetidos (D13). | `incomodidad`, `avisos_falsos` |
| N2 · Nada sexual | Ni comentarios, ni propuestas, ni imágenes. | `sexual` |
| N3 · Un no es un no | No insistir ni contactar fuera de Movi sin acuerdo. | `insistencia` |
| N4 · Sin dinero ni datos | No pedir dinero, vender nada ni pedir datos personales. | `dinero_datos` |
| N5 · Eres tú | Identidad real, una sola cuenta, 18 años o más. | `identidad` |
| N6 · Sin violencia | Ni amenazas ni violencia, en Movi ni fuera. | `violencia` |
| N7 · Cumplir lo quedado | Avisar si no puedes ir; los plantones repetidos cuentan. | automático (R36 de conexión) |
| N8 · Saludos limpios | El saludo y la pista, sin contenido ofensivo. | `otra` |

```ts
type NormaId = 'N1' | 'N2' | 'N3' | 'N4' | 'N5' | 'N6' | 'N7' | 'N8'
```

- La regla de navegación se llama NAV (desde el 8 dic), así que N1 a N8 son siempre normas.
- Desde el registro, Normas se abre sin la navegación de abajo y con «Atrás», como los demás pasos con X (NAV); desde Yo › Ajustes, con la navegación (v0.7).
- Frase de entrada de Yo › Ayuda › Normas (v0.7): «Así cuidamos Movi. Si alguien no las cumple, el equipo lo revisa.».
- Se enlazan en «Al seguir aceptas…» del registro y en Yo › Ayuda › Normas, que es una pantalla de solo lectura.
- No añaden ningún paso (R0): nadie tiene que leerlas ni aceptarlas aparte.
- En el texto, la marca sale de `MARCA`.

---

## 2 · Arquitectura

| Pieza | Elección | Por qué |
|---|---|---|
| Base de datos, cuentas, tiempo real y archivos | **Supabase**, proyecto `movi.deporte`, región eu-central-2 (Zúrich, Suiza) | Postgres con reglas por fila (RLS), cuentas con Google, Apple y correo, canales en tiempo real para el chat y la señal, archivos para los audios. Suiza no es UE, pero tiene decisión de adecuación de la Comisión Europea: los datos pueden ir allí sin más garantías. Así lo dice la política de privacidad. |
| Funciones de servidor | Funciones de Vercel en `api/` (ya existen) y funciones de Supabase para los webhooks | Las claves (Didit, Brevo, Supabase de servicio) viven solo en el servidor. |
| Correo | **Brevo** (ya elegido para la lista) | Correos de cuenta, avisos y resúmenes. |
| Avisos al móvil | **Web Push** con claves VAPID | En Android, siempre. En iPhone, solo si la app está añadida a la pantalla de inicio (iOS 16.4 o posterior): por eso el correo es siempre la alternativa. |
| Identidad | **Didit** (`PROVEEDOR_IDENTIDAD`) | Sesión creada desde el servidor, resultado por webhook y borrado por API (nota técnica de conexión). |
| Mapa | En el piloto, Las Rozas dibujada una vez en SVG desde OpenStreetMap (5). Fuera de Las Rozas, MapLibre con el mismo estilo (D4) | Sin Google Maps: estilo de Instrumento, sin coste y sin seguimiento. |
| Sin conexión | El service worker de vite-plugin-pwa | El entreno funciona sin red una vez cargado (ver 11.1). |

**Reglas de la arquitectura:**
- **A1 —** Toda tabla con datos de personas tiene RLS. Una persona solo lee lo suyo y lo que la regla de visibilidad le deja ver; las tablas del equipo solo se leen con el rol `equipo`.
- **A2 —** La ubicación de las personas nunca se guarda exacta. Para Cerca se guarda la zona (barrio o celda de unos 1 km). La ubicación en directo de «Compartir mi ubicación» viaja por un canal efímero y se borra al caducar el enlace.
- **A3 —** Ninguna clave de servidor en el cliente. Lo que se ve desde el navegador es solo la clave pública de Supabase.
- **A4 —** Todo lo del piloto que ahora se simula (Ana, Lucía, Didit) pasa por una sola capa, `src/lib/datos/`, con dos versiones: `demo` y `real`. El panel de demo sigue funcionando con `demo`.

### 2.1 Tablas

**Regla de nombres:** donde un tipo ya existe en otra spec o en el código, se usa ese y se amplía allí; esta spec no lo redefine. Lo nuevo de app core está debajo.

| Tipo | Vive en | Cambio que pide app core |
|---|---|---|
| `Nivel` | conexión: `'activo' \| 'en_marcha' \| 'en_forma' \| 'potencia' \| 'elite'` | Se define una sola vez con nombre (`type Nivel`). El motor guarda su 1–5 como equivalencia; las etiquetas visibles salen de ahí. |
| `Registro` | conexión | `zona: { barrio: string; celda: string }`, nunca `{ lat, lng }` (A2). `avisos: { push: boolean; correo: boolean }` (los dos a la vez se pueden). |
| `FormatoPlan` | conexión (`PrimeraVez.formato`): `'pareja' \| 'grupo_pequeno' \| 'clase_local' \| 'instalacion_municipal'` | Se saca a un tipo con nombre. El `Modo` del código (`'pareja' \| 'grupo'`) se deriva: todo lo que no es pareja es grupo. |
| `Aviso` | conexión | Las categorías pasan a las de 1.2: `'incomodidad' \| 'insistencia' \| 'sexual' \| 'dinero_datos' \| 'identidad' \| 'violencia' \| 'otra' \| 'filtro_automatico' \| 'avisos_falsos'`, más `prioridad`, `estado` y `planId`. El plantón no es un aviso: sigue en `Encuentro.plantonRegistrado` (R28 de conexión). |
| `Notificacion` y su `motivo` | producto | Se añaden a `motivo` los de la tabla de 10: `apuntado_a_tu_plan`, `te_proponen`, `respuesta_propuesta`, `dia_antes`, `quedada_en_curso`, `plan_cancelado`, `si_mutuo`, `sellos_nuevos`, `te_guardo_tu_parte`, `decision_aviso`. Más `canal` y `enviada`. |
| `Sesion` | código (`src/piloto/lecturas.ts`: `aLaVez`, `aireLibre`, `semana`, `ritmo`, `perfil`) | Se usan esos nombres. Se añaden `planId`, `perfilId` y `porMiCuenta`. |
| Después del parto | hoy con cuatro nombres | Un solo nombre: **`posparto`**. Preferencia `posparto: boolean` en el perfil; en el motor, `semanasPosparto` y `altaMedicaPosparto` (sin la t: es la grafía de la RAE). `lecturas.json` y `estado.ts` ya usan `posparto`. |
| Variante | motor | `Inscripcion.variante` es el id de la variante del motor (`'con_peso'`, `'a_la_silla'`…); la etiqueta visible sale del motor. |
| Sonido | el navegador (`useSonido`) | Se queda en el navegador: es de cada móvil, no del perfil. |

**Lo nuevo de app core** (`Perfil` es el `Registro` de conexión guardado en la base de datos, con los mismos nombres, más lo que añade app core):

```ts
type Perfil = {
  id: string; nombrePila: NombrePila; creada: string           // D7, 2.3
  nivel: Nivel | null                                            // null entre la cuenta y el nivel (2.3)
  zona: { barrio: string; celda: string }                        // A2
  mayorDeEdad: true
  estado: 'activa' | 'pausa_preventiva' | 'pausa_pareja' | 'suspendida' | 'baja'
  visible: boolean                                              // «Pausar mi perfil»
  preferencias: { avisos: { push: boolean; correo: boolean }; puntosYLogros: boolean; posparto?: boolean }
}
type Identidad = { perfilId: string; comprobada: true; via: 'proveedor' | 'recepcion'; fecha: string; recepcionId?: string }
type Local = { id: string; nombre: string; cif: string; tipo: 'gimnasio' | 'box' | 'estudio' | 'municipal'; estado: 'solicitud' | 'activo' | 'pausa'; acuerdoFirmado?: string; recepcion: boolean }

type Plan = {
  id: string; formato: FormatoPlan
  creadoPor: string; organiza?: string
  puntoId?: string; localId?: string; inicio: string; minutos: number
  entrenoId: string; plazas: number; nivel: Nivel
  soloIdentidadComprobada: boolean                              // solo en pareja (R1 de conexión)
  estado: 'abierto' | 'lleno' | 'pospuesta_identidad' | 'cancelado' | 'hecho'   // R27 de conexión
  repiteDe?: string
}
type Inscripcion = { planId: string; perfilId: string; estado: 'dentro' | 'salio' | 'ha_venido' | 'no_vino'; variante?: string }

type Bloqueo = { de: string; a: string; fecha: string }
type Decision = { id: string; avisoId: string; medida: 'ninguna' | 'aviso' | 'pausa_pareja_7' | 'pausa_pareja_30' | 'suspension' | 'baja'; norma: NormaId | null; // null solo con «sin medidas» (1.6)
  motivo: string; equipoId: string; fecha: string
  avisoFalso: boolean }                                          // solo con «ninguna» (D9, 2.3)
// La cola del equipo añade al `Aviso` de conexión: id, sobre (id de perfil) y llego (ISO). Nunca quién avisó (S4).
type Revision = { decisionId: string; texto: string; estado: 'abierta' | 'mantenida' | 'cambiada' }
type AvisoPrueba = { avisoId: string; chatId: string; copiado: string }   // tabla avisos_pruebas (1.3)

type Suscripcion = { perfilId: string; endpoint: string; claves: { p256dh: string; auth: string } }
type Evento = { nombre: string; perfilId?: string; fecha: string; datos?: Record<string, string | number> }
```

### 2.2 Fase 1 real (v0.8, rama `feat/app-core-fase1`)

**Qué entra:**
- Las tablas de 2.1 como migraciones, en `supabase/migrations/`, con RLS (A1).
- La capa `real` de `src/lib/datos/`, con Supabase.
- Las cuentas con enlace mágico.
- Los tests de AC2 y AC3.

**Qué queda para después:**
- Entrar con Google y con Apple (D3).
- Didit: hasta entonces, `identidades` solo la escribe el servidor.
- Web Push y el aviso al móvil del equipo (S3).
- El panel del equipo con datos reales.
- Pasar las pantallas del piloto a la capa `real`. El piloto sigue en `demo` (A4, AC4).

**Variables.** Los nombres están en `.env.example`; los valores, en Vercel, en Production y Preview.
- **El navegador** usa solo `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **El servidor** (`api/`) usa `SUPABASE_URL` y `SUPABASE_SECRET_KEY`.
- Las variables de la integración de Supabase en Vercel (`NEXT_PUBLIC_*`, `POSTGRES_*`) no se usan ni se borran.

**Modo de datos.** `modoDatos()` devuelve `'real'` cuando existen las dos `VITE_SUPABASE_*`; si no, `'demo'`. El piloto y `/equipo` siguen en `demo` hasta que cada pantalla pase a `real` con su spec. Con el panel de demo activo (`?demo` o tres toques), el enlace mágico tampoco se manda: el piloto se recorre entero en una preview (AC4).

**Tablas** (`snake_case` en la base de datos, `camelCase` en TypeScript, con los mismos nombres de 2.1):

| Tabla | Tipo | Quién lee | Quién escribe |
|---|---|---|---|
| `perfiles` | `Perfil` | Cada persona, la suya. El equipo, todas. Lo de las demás personas se lee en la vista `perfiles_visibles` | Cada persona crea y cambia la suya: nombre, nivel, zona, `visible` y preferencias. Nunca su `estado` |
| `equipo` | quién es del equipo | Cada persona, solo su fila (para saber si es del equipo) | Nadie desde el cliente |
| `identidades` | `Identidad` | Cada persona, la suya. El equipo | Solo el servidor (Didit, recepción) |
| `locales` | `Local` | Los activos los ve cualquiera, sin CIF ni acuerdo. El equipo los ve todos | El equipo |
| `planes` | `Plan` | Con sesión y una cuenta que puede ver planes (1.3), los que no organiza ni crea alguien bloqueado en un sentido u otro (1.1), y sin nadie bloqueado dentro salvo que ya estés | Quien lo crea, con la cuenta `activa` (o `pausa_pareja` si no es en pareja). Después solo lo deja abierto o lo cancela: una quedada cancelada no vuelve. En pareja, 2 plazas |
| `inscripciones` | `Inscripcion` | Las tuyas y las de los planes en los que estás, si tu cuenta puede ver planes | Apuntarse: las tuyas, con el filtro de cuenta, bloqueos, identidad y plazas. Salir: solo con `salir_del_plan()`. Del resto, solo la variante |
| `bloqueos` | `Bloqueo` | Solo quien bloquea (S4) | Solo quien bloquea, sobre sí |
| `avisos` | `Aviso` + `de` | Quien avisó, sus avisos. El equipo, en la vista `cola_equipo`, sin `de` (S4) y con `personas_distintas`, cuántas personas distintas avisaron de esa cuenta (1.4, sin decir quiénes). La persona denunciada, solo los ids de los avisos que tuvieron consecuencia (decisión o pausa preventiva), con `ids_avisos_sobre_mi()` | Quien avisa, con `de` = su cuenta. El estado lo cambia solo una decisión |
| `decisiones` | `Decision` | El equipo. La persona afectada, las suyas (S5) | El equipo |
| `revisiones` | `Revision` + `id`, `perfilId` y `avisoId` (`RevisionReal`) | Quien la pide. El equipo | Quien la pide, una por decisión sobre su cuenta, o una por aviso mientras está en pausa preventiva y sin decisión; el equipo la resuelve |
| `avisos_pruebas` | `AvisoPrueba` | Solo el equipo | Solo el servidor |
| `suscripciones` | `Suscripcion` | Cada persona, las suyas | Cada persona, las suyas |
| `eventos` | `Evento` | Solo el equipo | Cada persona, los suyos |
| `notificaciones` | `Notificacion` de producto + `perfilId` | Cada persona, las suyas | Solo el servidor |
| `sesiones` | `Sesion` de 2.1 | Cada persona, las suyas. El equipo, para las métricas (13) | Cada persona, las suyas |

**Lo que hace la base de datos sola:**
- **Al llegar un aviso:**
  - pone la prioridad de su categoría (1.3), `llego` y `estado: 'abierto'`;
  - aplica la medida automática: solo si quien avisa se conoce con la persona (2.3): pausa preventiva si es urgente y pausa de pareja si es alta. Sin conocerse, ninguna medida, y el urgente entra como alta. Nunca rebaja una suspensión ni una baja.
- **Al apuntarse:** se bloquea el plan mientras se cuentan las plazas; con la última, el plan pasa a `lleno`. Al salir, vuelve a `abierto`.
- **Al decidir el equipo:**
  - solo sobre un aviso que no esté cerrado;
  - cierra el aviso y cambia el estado de la cuenta con la misma tabla de gravedad de la demo;
  - exige norma salvo con `ninguna` (1.6).
- **Al resolver una revisión como `cambiada`:** la cuenta vuelve a `activa`, salvo que esté suspendida o de baja por otra decisión más grave que la revisada.
- **Ninguna función ni vista devuelve `avisos.de`** a nadie más que a quien avisó (S4).

**Cuentas con enlace mágico** (3, con Supabase Auth):
- En «Registro 1 de 2 · Cuenta», con el modo `real`, «Enviarme un enlace» llama a `signInWithOtp`. La vuelta es `/piloto/1/como-te-llamamos` (v0.9, 2.3), en el mismo origen: dominio, preview o localhost, como las URL de vuelta de Supabase.
- Después, bajo la tecla, en vez de la línea de avisos: «Te hemos mandado un enlace a tu correo. Ábrelo en este móvil.» (texto pendiente de pintar en Paper).
- Con un correo mal escrito: «Revisa el correo.»
- Si falla el envío: «No hemos podido mandarlo. Prueba otra vez en un rato.»
- Las teclas de Google y Apple siguen como en la demo hasta su bloque.

**Reglas de la fase 1:**
- **F1 —** Toda tabla de `public` tiene RLS activado y ningún permiso para `anon`, salvo `locales` activos.
- **F2 —** El cliente nunca cambia `perfiles.estado`, `prioridad`, `llego`, ni ninguna tabla del equipo.
- **F3 —** Las migraciones no se editan una vez aplicadas: los cambios van en una migración nueva.
- **F4 —** Sin sesión no se ejecuta ninguna función de la base de datos. Con sesión, solo las que usan las políticas, más `salir_del_plan()`, `ids_avisos_sobre_mi()`, `plan_visible()` y `nos_conocemos()` (v0.10). Un test compara la lista exacta.

**Queda abierto en la fase 1 (para sus bloques o para José):**
- **Perfil real:** resuelto en 2.3 (D7 y D8).
- **Tipos y capa `real` de las demás tablas:** `Identidad`, `Local`, `AvisoPrueba`, `Suscripcion`, `Evento`, `Notificacion` y `Sesion` entran con el bloque que las usa (Didit, sitios, avisos, entreno). Las tablas y su RLS ya están.
- **Las dos capas no comparten firma.** La demo es síncrona y la `real` asíncrona. La interfaz común se hace cuando la primera pantalla pase a `real`.
- **Volver a un plan** del que saliste no se puede todavía, y `ha_venido` y `no_vino` (R28 de conexión) los escribirá quien organiza en su bloque (6).
- **Pausas con fecha:** `pausa_pareja_7` y `pausa_pareja_30` aún no guardan «hasta» (11.7), ni la revisión quién la resolvió y cuándo.
- **Borrar la cuenta (AC8):** `avisos.sobre` y `decisiones.equipo_id` no se borran en cascada. Cómo se anonimiza lo ligado a avisos se decide con el borrado.
- **D9 y D10:** resueltas en 2.3.

**Pruebas:**
- **AC2:** `tests/rls/`. Cada test carga las migraciones en un Postgres en memoria (PGlite), con el esquema mínimo de Supabase (`auth.uid()` y los roles `anon`, `authenticated` y `service_role`). Para cada tabla con datos de personas, una persona no lee lo de otra.
- **AC2, además:** que el equipo no lee `avisos.de`, que sin sesión no se ejecuta ninguna función, que una revisión no rebaja una suspensión, que no se vuelve a entrar en un plan con `update`, que el plan se llena y que una quedada cancelada no se reabre.
- **AC3:** `tests/claves-dist.test.ts` compila con claves de servidor falsas en el entorno y comprueba que no llegan; `npm run audit:claves`, después de `build`, busca lo mismo en el `dist/` real: los valores de las variables de servidor (si están en el entorno), las claves secretas de Supabase (`sb_secret_`), cualquier JWT con `"role":"service_role"` y los nombres `SUPABASE_SECRET_KEY` y `BREVO_API_KEY`.

### 2.3 Después de entrar, avisos y lo que se ve (v0.9 y v0.10, rama `feat/app-core-d7-d10`)

**Principio.** Una cuenta real tiene nombre y es de una persona adulta desde el primer toque, un aviso solo pausa a alguien si viene de quien lo conoce, y nadie puede listar a todo el mundo.

**Lo que se elimina:**
- El perfil sin nombre (`nombre_pila` vacío) y los nombres de hasta 40 caracteres.
- La pausa preventiva automática con un aviso de alguien sin relación con la persona.
- `perfiles_visibles` como listado de todas las cuentas visibles.

**«¿Cómo te llamamos?» (D7 y D8).** Sale después de entrar, con Google, con Apple o con el enlace mágico. Ruta `/piloto/1/como-te-llamamos`. Es parte de «1 de 2 · Cuenta», no un paso nuevo (R16 de conexión). Pantalla:
- Etiqueta «1 DE 2 · CUENTA» y los pasos del registro en la cabecera, como en la cuenta.
- Título «¿Cómo te llamamos?».
- Texto: «Solo tu nombre, sin apellidos. Es lo que ven las personas con las que quedas.»
- Campo «Nombre de pila», hasta 20 caracteres (`maxLength`), `autocomplete="given-name"`. Con Google, relleno con el nombre que da Google (`given_name`), recortado a 20. Con Apple y con el enlace mágico, vacío.
- Tecla principal (tinta, R3 de Instrumento): «TENGO 18 O MÁS · SEGUIR», sin flecha, como en Paper, en una línea a 360 y a 390 px (v0.10).
- Debajo, en texto tenue (Archivo 400 a 14,5 px, `--color-tinta-3`): «Movi es solo para personas adultas.»
- Sin nombre, al pulsar: «Escribe tu nombre.» en el campo. Con números, símbolos o emoji: «Solo letras, sin números ni símbolos.»
- El cliente quita los espacios de los lados antes de guardar. El nombre que da Google se corta a 20 caracteres en el cliente; la base de datos rechaza lo que no cumpla `NombrePila`.
- «Sin apellidos» es una guía en el texto: no se comprueba.

Al pulsar, en modo `real` (la pantalla también es la vuelta del enlace mágico), se crea el perfil (`mayor_de_edad = true`, `nivel` vacío) y se pasa al nivel. Si ya hay perfil, la pantalla no sale: se pasa al nivel. Si la base de datos no lo guarda: «No hemos podido guardarlo. Prueba otra vez en un rato.» En «Registro 2 de 2», con sesión real, el nivel elegido se guarda en el perfil. En `demo`, el nombre se guarda en el estado del piloto. Es una excepción a R25 de conexión, solo para el nombre (conexión v0.18).

El nombre se cambia en **Yo › Tu ficha**, arriba, con el mismo campo y las mismas reglas («NOMBRE DE PILA»). Sin tecla (R3 de Instrumento): se guarda al salir del campo si es válido; si no, sale el error y se queda el nombre anterior.

```ts
type NombrePila = string   // sin espacios a los lados, 1 a 20 caracteres, solo letras y, entre ellas, espacio, guion o apóstrofo:
                           // /^[A-Za-zÀ-ÖØ-öø-ÿĀ-ž]+([ '’-][A-Za-zÀ-ÖØ-öø-ÿĀ-ž]+)*$/
```

**Lo que es «conocerse» (D9, D10 y D11, v0.10).** Dos cuentas se conocen si se cumple una de estas dos:
- **Chat abierto (quedada aceptada):** en Movi el chat se abre cuando las dos personas aceptan la quedada (R18 de conexión). Apuntarse a un plan en pareja abierto no es aceptarla y no cuenta (D14, v0.11). La base de datos aún no guarda la aceptación: esta vía entra con la tabla del chat (fase 2).
- **Sesión compartida con asistencia registrada:** en el mismo plan, de cualquier formato, al menos una tiene la asistencia `ha_venido` y la otra también vino (`ha_venido`) o lo creó u organiza.

Apuntarse a un plan, de grupo o en pareja, sin más, no cuenta. La función `se_conocen(a, b)` es el único sitio donde se mira, y `nos_conocemos(otra)` la pregunta solo sobre ti. Cuando entre la tabla de chat (fase 2), la misma migración que la cree la suma a `se_conocen`, y la del sí mutuo (fase 3), a `perfiles_visibles`.

**Avisos (D9):**
- Cualquier cuenta con sesión y perfil puede avisar, también en pausa, sobre cualquier perfil que exista (`sobre`). No hace falta que lo vea.
- **Pausa solo con relación (D9 y D11):** toda medida automática (la pausa preventiva del urgente y la pausa de pareja del alta) se aplica solo si quien avisa se conoce con la persona. Si no, el aviso no cambia el estado, y uno urgente se guarda con prioridad `alta`. En la cola del equipo se reconoce por su categoría urgente con prioridad alta. Su plazo y la confirmación a quien avisa son los de alta: 24 h y «Lo revisamos en menos de 24 horas.».
- **Límite:** como mucho 5 avisos al día (día de Madrid) por persona. El sexto lo rechaza la base de datos con el código `P0001` y el mensaje «limite_avisos». Contra la carrera (v0.10): al contar, se bloquea la fila del perfil de quien avisa, y cada aviso guarda `dia` y `numero` (1 a 5) con una restricción única por persona, día y número. Dos avisos a la vez nunca pasan de 5. El texto de la pantalla entra cuando «Algo no fue bien» pase a `real`.
- **Avisos infundados (D13, v0.11):** nunca se sancionan solos. La decisión del equipo lleva `infundado` (solo con la medida `ninguna`) y queda registrada. Con 3 decisiones `infundado` en 30 días sobre avisos de la misma persona (`de`), y si no hay ya una abierta, la base de datos abre una revisión de quien avisó: un aviso sobre ella de categoría `avisos_falsos`, prioridad normal, sin `de` y sin enlace a los avisos, con el texto «3 avisos infundados en 30 días (N1).» Si el equipo decide una medida, cita N1 (la base de datos rechaza otra norma, `norma_n1`) y el motivo no dice de qué aviso se trata. Desde el cliente nadie crea un aviso `avisos_falsos`.
  - Para que el equipo no relacione el último aviso infundado con la cuenta que aparece (S4), la revisión llega (`llego`) entre 24 y 72 h después, a una hora al azar, y `cola_equipo` no la enseña hasta entonces.
  - **La persona sobre la que se avisó no recibe nada nunca (S4):** no lee la decisión `infundado`, su aviso no sale en `ids_avisos_sobre_mi()` y no puede pedir revisión de ella. Si el aviso era urgente y la pausó, la decisión la devuelve a `activa`; el id del aviso ya lo tenía por la pausa y se queda.
  - Los avisos automáticos (`filtro_automatico` y `avisos_falsos`) nunca llevan `de`.

**Lo que se ve de otra persona (D10).** `perfiles_visibles` devuelve tu perfil y, de las demás cuentas visibles (`visible`, cuenta activa o en pausa de pareja, sin bloqueo en ningún sentido), solo:
- quien sale en un plan que puedes ver (lo creó, lo organiza o está dentro);
- quien se conoce contigo (`nos_conocemos`);
- tu gente (sí mutuo), cuando exista la tabla.

Con sesión, el nombre de pila. Sin sesión, `perfiles_visibles` no se lee (F1). Nunca hay un listado de todas las cuentas.

**Qué NO entra en esta rama:** las iniciales sin sesión de R15 de conexión. Hoy sin sesión no se ven planes (2.2, F1), así que no hay a quién poner iniciales. Entran con el bloque de Cerca real, que decide qué ve `anon` (D12, resuelta por José el 9 dic). En el piloto, las iniciales sin cuenta siguen en `demo`.

**Otros cambios de la base de datos** (migración nueva, F3):
- `perfiles.nombre_pila` es obligatorio: recortado, 1 a 20 caracteres, sin números ni «@».
- `perfiles.nivel` puede estar vacío hasta el paso 2; una vez elegido, se cambia pero no se vacía. Sin nivel, `puedo_quedar()` es falso: no se crea un plan ni se apunta (R16 de conexión). Si en «Registro 2 de 2» el nivel no se guarda, la pantalla dice «No hemos podido guardarlo. Prueba otra vez en un rato.» y no avanza.
- La migración pone «Sin nombre» a un perfil que existiera sin nombre válido, para que el cambio no falle; la persona lo corrige en Tu ficha.
- **Límite y carrera:** el candado es de aviso (`pg_advisory_xact_lock`), no de fila, para que dos personas que se avisan a la vez no se bloqueen entre sí. Los tests usan PGlite, que tiene una sola conexión: no puede crear dos avisos de verdad a la vez. Lo que garantiza F8 ante una carrera es el índice único, y eso sí se prueba.
- **La demo** no imita D9, D11 ni F8: en el piloto, cada aviso es sobre alguien de una quedada (Ana o Lucía), y el límite no se alcanza.
- `plan_visible(plan)` reúne la regla de `planes_leer` para que la política y la vista digan lo mismo.

**Reglas de 2.3:**
- **F5 —** Sin nombre de pila o sin `mayor_de_edad` no hay perfil.
- **F6 —** Un aviso de alguien que no se conoce con la persona nunca cambia su estado.
- **F7 —** Con sesión no se puede listar ninguna cuenta que no salga en tus planes ni se conozca contigo.
- **F8 —** Como mucho 5 avisos al día por persona, también con avisos a la vez.

**Pruebas (AC2, tests de RLS y de función en `tests/rls/`):**
- un perfil sin nombre, con más de 20 caracteres, con espacios a los lados, con números o con emoji no entra; uno con tilde, guion o dos nombres sí; sin nivel no se crea un plan ni se apunta;
- un aviso urgente de alguien que se conoce pausa; de alguien que no, queda en alta y el estado no cambia; uno alta de alguien que no se conoce no pausa de pareja; uno alta de alguien que se conoce, sí;
- se conocen: una sesión con asistencia registrada, también en pareja; no se conocen: apuntarse a un plan en pareja abierto (aunque siga dentro o saliera, D14), apuntarse al mismo grupo, ni que cada cuenta cree su plan; un urgente de quien solo se apuntó a la quedada en pareja entra como alta;
- el sexto aviso del día no entra, tampoco con dos avisos a la vez; la restricción única rechaza un número repetido;
- D13: dos infundados no abren nada; el tercero en 30 días abre la revisión de quien avisó, sin `de`, entre 24 y 72 h después; uno de hace más de 30 días no cuenta; un cuarto no abre otra; con medida, solo N1; la persona sobre la que se avisó no lee la decisión, no recibe el id ni pide revisión; un urgente infundado la devuelve a `activa`; desde el cliente no se crea un aviso `avisos_falsos`;
- `perfiles_visibles` devuelve a quien sale en tus planes y a quien te conoce, no a una cuenta sin relación, ni a nadie sin sesión.
- En el piloto: «¿Cómo te llamamos?» no deja seguir sin nombre ni con números, y el nombre llega a Yo › Tu ficha. «TENGO 18 O MÁS · SEGUIR» cabe en una línea a 360 y a 390 px.

---

## 3 · Cuentas e identidad

- **Entrar:** Google, Apple o correo con enlace mágico (R4 de conexión). Con Supabase Auth. Sin teléfono nunca.
- **La primera vez que se entra:** «¿Cómo te llamamos?» con el nombre de pila y la tecla «TENGO 18 O MÁS · SEGUIR» (1.4, 2.3), dentro del paso de cuenta, y el nivel. Nada más (R16 de conexión).
- **Comprobar la identidad, real:**
  1. «EMPEZAR» llama a `api/identidad/sesion`, que crea la sesión en Didit con la clave del servidor y devuelve su enlace.
  2. La persona hace los pasos en el flujo de Didit (frente, reverso, cara).
  3. Didit llama al webhook `api/identidad/resultado`. Si es «aprobada»: se escribe `Identidad` con `via: 'proveedor'` y se borra la sesión en Didit al momento.
  4. La app pasa a «Identidad comprobada».
  5. Si es «rechazada» o falla: «No hemos podido comprobarlo» (11.6). Movi nunca guarda ni ve las imágenes.
- **En persona:** en la recepción de un local con `recepcion: true` (12.3).
- **Borrar el sello:** «Yo › Identidad › Borrar el sello», con una confirmación. Los planes que lo pedían te avisan de que ya no puedes ir.

---

## 4 · La primera vez

R23 de conexión manda: la primera pantalla son planes, nunca un formulario ni un tutorial. Así que no hay bienvenida aparte.

- **Ubicación en su momento:** Cerca se abre con los planes de la zona del piloto, Las Rozas de Madrid (la Dehesa de Navalcarbón y el Parque de Lisboa de los datos del piloto están allí), sin pedir nada. Arriba, una franja: «¿Planes más cerca de ti?» con «USAR MI UBICACIÓN» y «ELEGIR BARRIO». El permiso del navegador solo se pide al pulsar la primera. Si se deniega: elegir barrio, sin repetir la pregunta.
- **«Probar ahora · 5 min»:** al final de Cerca y en el estado sin planes (R24 de conexión). Una sesión corta en solitario con el muñeco, la voz y la onda: calentar, una serie y estirar. No pide cuenta. Al terminar: «Así se entrena en Movi. Con alguien, mejor.» y la tecla «VER PLANES».
- **Las tres preguntas** de la ficha no van aquí: llegan una a una, después de cada sesión (R17 de conexión).

---

## 5 · Mapa

Sigue la fila Mapa de `specs/foundations/instrumento.md` (`C · Mapa`): matriz de puntos y líneas, nada de cartografía en color. Entra ya en el piloto.

- **Cómo se llega:** en Cerca, el Interruptor compacto «LISTA · MAPA» junto al título. Se abre en LISTA (R23 de conexión: planes concretos por cercanía en el tiempo) y se recuerda la última elección en ese móvil. Quien prefiere el mapa, lo tiene siempre de entrada.
- **Qué se pinta:**
  - las zonas verdes, las calles y los nombres de los barrios de Las Rozas;
  - los puntos Movi y locales, cuadrados en ocre (`--color-lugar`);
  - las sesiones, como luces en el centro de su zona, nunca en el punto exacto (R15 de conexión); la de ahora, naranja con brillo. Varias en la misma zona: una luz con su número;
  - tu posición, solo si diste permiso, como anillo de 2 px en tinta.
  Nunca personas ni sus posiciones.
- **Por cercanía:** debajo del mapa, una hoja con los planes de la zona tocada como TarjetaPlan, ordenados por minutos andando («A 6 MIN»). Sin zona tocada, los de todo el mapa, de más cerca a más lejos. Respeta el selector de cuándo de arriba: el mapa enseña lo de los días elegidos.
- **Sin planes en una zona:** sus puntos Movi y la tecla «PROPONER UN PLAN AQUÍ» (estado de `C · Mapa`).
- **De dónde sale el dibujo:** para el piloto, Las Rozas se dibuja una vez desde datos de OpenStreetMap (calles, parques y barrios) a un SVG con el estilo de Instrumento, guardado en el repo con la atribución «© OpenStreetMap». Sin proveedor de teselas, sin coste y sin que nadie siga a la persona. Si Movi sale de Las Rozas, se pasa a MapLibre con el mismo estilo (D4).
- **Zoom:** con dos dedos y con teclas «+» y «−» (44 × 44), para quien no puede hacer el gesto (R9 de Instrumento, modo asistido).

---

## 6 · Quien organiza

**Quién puede** (pide ampliar R16 y C2 de conexión: organizar no es apuntarse):
- **Quedada de grupo de hasta 6 personas en un punto Movi:** cualquiera con identidad comprobada. Es la única vez que organizar pide comprobar: quien convoca a desconocidos responde por el grupo. Lo dice la pantalla al pulsar «EN GRUPO» en «Proponer un plan», con el mismo «Una vez, y para todos tus planes».
- **Clase guiada o grupo de más de 6:** además, alta del equipo (entrenadores, vecinas y vecinos que llevan grupos, personal de locales).
- Apuntarse a un grupo nunca pide nada (R1 de conexión).

**Pantallas nuevas:**
- **Crear un plan de grupo:** como «Proponer un plan», más el número de plazas (teclas 4 · 6 · 8 · 12), el nivel y «CLASE GUIADA» o «QUEDADA». El sitio, solo de la lista de puntos Movi y locales.
- **Quién viene:** la lista de inscripciones con nombre de pila, nivel y el sello «COMPROBADA» si lo tienen. Nunca más datos.
- **Pasar lista:** el día del plan, cada fila con la tecla enclavada «HA VENIDO» (R19 de Instrumento). Alimenta las métricas y el plantón en grupo. Quien no vino no recibe nada negativo.
- **Cancelar:** dos toques (R4 de producto). Todas las personas apuntadas reciben un aviso amable con otro plan cerca a esa hora, si lo hay.
- **Avisar al grupo:** solo mensajes ya escritos («Llego 5 min tarde», «Cambia el punto exacto», «Hoy llevad agua extra»). Sin texto libre en grupo.
- **Lo que ve después:** el total de «volverían» (R29 de conexión).

---

## 7 · Planes

- **Proponer un plan** (la pantalla del piloto) pasa a ser real: crea un `Plan` abierto, visible en Cerca para quien encaja por zona, nivel, horario y la preferencia de con quién (R2 de conexión).
- **La primera vez de cada persona:** solo puntos Movi, locales o instalaciones municipales, y de día (R1 de conexión). El selector no deja elegir otra cosa.
- **Lleno:** con las plazas cubiertas, el plan pasa a `lleno` y sale de Cerca para quien no está dentro.
- **Repetir el plan:** crea uno nuevo una semana después con los mismos datos (`repiteDe`) y avisa a quien dijo «repetiría».
- **El entreno** sale del motor (`specs/workout-engine.md`) según el tipo de plan y el equipamiento del punto.

---

## 8 · Encuentro en grupo

El flujo 2 cubre la pareja. En grupo cambia esto:

- **«Ya voy»** avisa a quien organiza, no al grupo. El resto solo ve «Lucía ya está allí» cuando quien organiza pulsa «ESTOY AQUÍ».
- **La señal de encuentro** (pide ampliar R26 de conexión al grupo) la enciende quien organiza: su móvil y los de quienes van llegando y pulsan «ESTOY AQUÍ» encienden el mismo patrón (R26 de conexión). Es el «aquí es» del grupo.
- **Si quien organiza no llega:** a la hora + 10 min, el grupo recibe «Lucía no ha podido venir.» con «ENTRENAR POR VUESTRA CUENTA» (la sesión del plan, cada cual en su móvil) e «IRME». Para el grupo se presenta como cancelación, sin culpa; por dentro se registra como plantón de quien organiza (R28 de conexión) y cuenta para la R36.
- **Durante el entreno** cada cual sigue su móvil. Si quien organiza lleva la clase en voz alta, puede poner a todo el grupo en «modo clase»: los móviles solo enseñan la onda y el ejercicio, sin voz.
- **Después:** «¿Volverías a este plan?» y «¿Con quién repetirías?» (R29 de conexión).

---

## 9 · Yo y Mi gente

**Yo:**
- **Así te ven:** lo que otra persona ve de ti, en dos partes. Arriba, lo que ya se ve en los planes: nombre de pila y nivel (R15 y R16 de conexión). Debajo, el perfil público de C8 de conexión: el sello de identidad comprobada, sesiones, personas que repiten y sellos. Nada más.
- **Tu saludo**, **tu ficha** y **tu nivel**, editables. El nombre de pila, arriba en Tu ficha (2.3).
- **Identidad:** el estado y «Borrar el sello».
- **Ajustes:** sonido y vibración (guardado en este móvil); avisos (al móvil, por correo, o los dos); con quién quedar en pareja (R2 de conexión); «Después del parto» (`posparto`: activa su lectura en «Lo que te llevas», R37 de conexión); puntos y logros (R9 de producto).
- **Bloqueos:** en la cabecera de Yo, junto a «AJUSTES» (v0.5): la lista y «DESBLOQUEAR».
- **Privacidad:** «Pausar mi perfil» (no sales en Cerca ni te proponen a nadie; tus planes siguen) y «Descargar mis datos» (un archivo por correo en 48 h).
- **Borrar mi cuenta:** dos pasos. «¿Borrar tu cuenta?» con lo que pasa: «Se borra tu perfil, tus planes, tus chats y tus sellos. Lo hacemos en 30 días; si entras antes, la recuperas.» Teclas «BORRAR» (tinta) y «AHORA NO». Los datos de avisos de seguridad se conservan el tiempo legal (1.3).
- **Ayuda:** preguntas frecuentes, «Normas» (1.6, v0.6), «Algo no fue bien» y «No estoy de acuerdo con una decisión».

**Mi gente:**
- **Tus próximos planes**, primero.
- **Personas con sí mutuo:** cada una con cuántas veces habéis entrenado, el siguiente plan si lo hay y «PROPONER UN PLAN» directo. Es la lista de reencuentros.
- **Chats abiertos**, ligados a su quedada.
- **Traer a alguien:** un enlace para invitar a una persona a un plan concreto (`Hito` «traer a alguien» de producto). Quien llega por el enlace ve ese plan primero.

---

## 10 · Avisos

**Regla:** como mucho un aviso al día que no sea de una quedada en curso (R3 de producto). Los de la quedada en curso (el día antes, «Ya voy», «Estoy aquí», retrasos, «Hemos terminado») no cuentan para ese límite, porque son parte de quedar. *Esta aclaración se añade también a R3 de producto.*

| Motivo | Cuándo | Al móvil | Por correo |
|---|---|---|---|
| Se ha apuntado alguien a tu plan | Al momento | Sí | Resumen diario, si no abriste el aviso |
| Te proponen otra cosa · Respuesta a tu propuesta | Al momento | Sí | Si no abriste el aviso en 2 h |
| El día antes | A las 20:00 del día anterior | Sí | Sí |
| La quedada en curso | Al momento | Sí | No |
| Plan cancelado | Al momento | Sí | Sí |
| Sí mutuo («Ana también repetiría») | Cuando contesten las dos | Sí | No |
| Tus sellos nuevos | A las 48 h o cuando valoren las dos | Sí | No |
| Te guardó tu parte (R35 de conexión) | Al terminar quien entrenó | Sí | No |
| Volver después de faltar (R5 de producto) | Tras 3 semanas sin sesiones, una vez | Sí | Sí |
| Decisión sobre tu aviso | Al cerrarlo | Sí | Sí |

- **El permiso del navegador** se pide después de apuntarse al primer plan, con un motivo: «¿Te avisamos el día antes y si Ana cambia algo?» y «AVISARME» / «SOLO POR CORREO». Nunca al abrir la app.
- **En iPhone sin la app en la pantalla de inicio:** al apuntarse, una línea con cómo añadirla, y mientras tanto, correo.
- **Textos:** siempre con una persona o un plan (R2 de producto); nunca «te echamos de menos» ni nada que culpe (R6 de producto).

---

## 11 · Estados raros

1. **Sin conexión:** una franja arriba, «SIN CONEXIÓN · LO GUARDAMOS Y LO MANDAMOS AL VOLVER». Cerca muestra lo último que se cargó con su hora. El entreno funciona entero sin red una vez abierto. Las respuestas y valoraciones se guardan y se mandan al volver.
2. **Plan lleno:** al abrirlo, «Este plan está completo.» y otros planes de esa hora y zona. Si estabas dentro, nada cambia.
3. **Plan cancelado:** «Este plan ya no sigue.» y, si existe, otro cerca a esa hora con «ME APUNTO». Sin decir por qué ni por quién.
4. **Sin planes:** nunca vacío (R24 de conexión). En Mi gente, sin nadie con quien hayas repetido (v0.7): el título «Mi gente» (Archivo 250 a 34 px, como «Cerca de ti»; ajuste del 8 dic, tarde), «Aún no has repetido con nadie. Cuando alguien y tú digáis «repetiría», aparecerá aquí.» con la tecla «VER PLANES», que lleva a Cerca. En Cerca: «PROPONER UN PLAN» en un punto Movi, las sesiones municipales gratis y «Probar ahora · 5 min».
5. **Ubicación denegada:** elegir barrio, sin volver a preguntar.
6. **No hemos podido comprobarlo (Didit):** «No hemos podido comprobar tu identidad. Pasa a veces con la luz o los reflejos.» Teclas: «PROBAR OTRA VEZ» y «EN PERSONA». Sin culpa y sin contar el motivo técnico.
7. **Cuenta en pausa o suspendida:** una sola pantalla con el motivo, la medida, hasta cuándo y «NO ESTOY DE ACUERDO» (1.3). En la pausa preventiva, antes de la decisión: «Tu cuenta está en pausa mientras revisamos un aviso. Lo resolvemos en menos de 24 horas.» y «NO ESTOY DE ACUERDO» (v0.5). Al pulsarla, en la misma pantalla: «Hemos recibido tu petición. La revisamos en 7 días como mucho.» (v0.6). Si se mantiene, el texto de 1.3 y sin la tecla: no se puede pedir otra (v0.7).
8. **Avisos al móvil denegados:** en Yo › Ajustes, «Te avisamos por correo» y cómo activarlos.
9. **Otra versión abierta:** si la app se actualiza con una sesión en marcha, la actualización espera a que termine.

---

## 12 · Paneles

Ruta `/equipo` y `/local`, en escritorio (Panel admin desktop del proyecto), con el mismo sistema Instrumento. Entrada con cuenta y rol.

### 12.1 Panel del equipo (fase 1, imprescindible para abrir)

- **Avisos:** la cola ordenada por prioridad y antigüedad, con el plazo que queda en azul. Cada aviso: categoría, texto, el chat de la quedada (solo aquí y solo ligado al aviso), el historial de avisos de esa persona y las teclas de decisión (1.3). Avisar al móvil del equipo con cada urgente.
- **Personas:** buscar por nombre de pila o id, ver estado, avisos y decisiones; pausar o reactivar. Nunca ver imágenes de identidad (no existen).
- **Revisiones:** las peticiones «No estoy de acuerdo».
- **Puntos Movi:** alta y edición (nombre, tipo, punto exacto, foto, etiquetas, equipamiento).
- **Organizadores:** dar de alta y de baja el rol de clases guiadas y grupos de más de 6 (6).
- **Métricas:** las de la sección 13.

### 12.2 Panel de locales, autoservicio (fase 2)

1. **Solicitud:** el local rellena nombre, CIF, tipo, dirección y persona de contacto.
2. **Acuerdo:** el acuerdo de colaboración, firmado en línea (proveedor por decidir, D5).
3. **Publicar:** días y franjas para planes en compañía (R14 de conexión: la clase es para dos y Movi empareja antes de reservar), plazas y nivel. Lo publicado aparece en Cerca como `clase`.
4. **Ver:** cuántas personas vinieron y cuántas repiten. Nunca datos personales más allá del nombre de pila de quien reserva.
5. **Bonos:** fuera hasta que haya convenio (R7 de producto, sin dinero en juego en la validación).

### 12.3 Recepción: comprobar en persona

Para los locales con `recepcion: true`:
1. En la app, «Prefiero hacerlo en persona» muestra un QR de un solo uso, válido 10 minutos.
2. En recepción escanean el QR con `/local/recepcion` y ven solo el nombre de pila.
3. Miran el DNI o MiDNI, sin hacer foto ni apuntar nada, y pulsan «COMPROBADO».
4. Se escribe `Identidad` con `via: 'recepcion'` y el id del local.

---

## 13 · Métricas

- **Estrella:** reencuentros por semana (producto).
- **Señales del piloto:** las de C2 de producto (segunda sesión con la misma persona en 14 días, asistencia a la primera, activos en la semana 8, personas traídas, incidentes, «¿te sientes menos sola o solo que hace un mes?»).
- **Del embudo:** tiempo hasta la primera inscripción y porcentaje que se apunta en su primera visita (C11 de conexión), y cuántos piden identidad y la completan.
- **De seguridad:** avisos por 100 quedadas, por categoría, y tiempo hasta la decisión. Objetivo del piloto: 0 incidentes graves (producto).
- **Cómo:** la tabla `Evento`, sin herramientas de terceros que sigan a la persona. Los totales se calculan con vistas solo para el rol `equipo`.

---

## 14 · Entrenar

**El problema:** hoy ENTRENAR lleva directo a la sesión con Ana y esconde la navegación. Falta el sitio donde se decide qué hacer.

**Lo que dicen los datos:** en Netflix, alrededor del 80 % de las horas que se ven salen de lo que recomienda, no de buscar. Quien elige suele perder el interés tras 60 a 90 segundos y 10 a 20 títulos vistos (Gomez-Uribe y Hunt, 2015). El exceso de opciones paraliza sobre todo cuando no se sabe bien qué se quiere y la decisión cuesta (Chernev y colegas, 2015). Así que la pantalla ideal **no es un catálogo para navegar**, sino una que **decide rápido con poca elección bien puesta**, y deja explorar a quien quiere. En Movi, además, el tiempo navegando es tiempo sin entrenar y sin quedar.

**La pantalla, de arriba abajo:**

1. **Lo próximo.** Si tienes un plan: tarjeta grande con la persona o el grupo, cuánto falta (en azul), la onda y «VER LA SESIÓN». Es tu momento de mirar el entreno el día antes. Si hay varios, solo el siguiente; los demás están en Mi gente.
2. **¿Cómo estás hoy?** Una fila de teclas: «CON GANAS» · «NORMAL» · «POCA PILA», y otra de tiempo: «10» · «20» · «30» MIN. Dos toques y Movi propone **una** sesión que encaja (el motor, con tu nivel, tu historial y `posparto` si lo marcaste). Tiene dos teclas:
   - «PROPONERLA» (tinta): la convierte en un plan para hacerla con alguien. Es la tecla principal porque en Movi entrenar es con alguien, y cada sesión propuesta da un plan más a Cerca;
   - «EMPEZAR POR MI CUENTA».
   La respuesta se recuerda solo ese día. No es un diario de ánimo.
3. **Estanterías.** Como mucho cuatro, cada una con un máximo de 10 sesiones, en tarjetas iguales (muñeco, minutos y nivel, como en Cerca). La onda no va en la tarjeta (R20 y R22 de Instrumento): está en la ficha de la sesión.
   - **Para ti:** según tu nivel, tu historial y lo que has repetido.
   - **Las que más se repiten en Las Rozas esta semana:** el top 10, con la cifra real («23 VECES»). Es la prueba social de Movi (R8 de producto) y premia lo que hace volver, que es nuestra estrella polar. Nada de estrellas ni medias (R20 de conexión).
   - **Para hacer con alguien:** las pensadas para pareja o grupo, con variantes para cada nivel.
   - **Cortas:** 10 minutos o menos.
   Las nuevas llevan la etiqueta «NUEVA»; no hace falta una estantería aparte mientras haya pocas.
4. **Explorar ejercicios**, al final y en una línea: la biblioteca por zona del cuerpo y por material, para aprender la técnica. Está, pero no compite con lo de arriba.

**La ficha de una sesión** (al tocar cualquier tarjeta): la onda, los ejercicios con su muñeco, la variante de cada nivel y tres teclas: «PROPONERLA» (tinta), «EMPEZAR POR MI CUENTA» y «GUARDAR».

**Por qué no un interruptor «MIS PRÓXIMOS · CATÁLOGO»:** lo próximo cabe en una tarjeta arriba, y la lista completa ya vive en Mi gente. Dos sitios con la misma lista confunden.

**Reglas:**
- **E1 —** En Entrenar se decide en menos de 30 segundos: arriba siempre hay una sesión propuesta para hoy, y como mucho 4 estanterías de 10.
- **E2 —** Las listas de Entrenar solo ordenan por encaje contigo o por cuánto se repiten; nunca por estrellas, medias ni comparaciones entre personas (R6 de producto).
- **E3 —** Toda sesión se puede proponer como plan desde su tarjeta o su ficha.

*(E1 a E3 son reglas de esta spec: «E2 de app core».)*

---

## Fases

| Fase | Qué entra | Antes de… |
|---|---|---|
| **1 · Cimientos y seguridad** | Supabase y RLS, cuentas, perfil, puntos Movi, planes e inscripciones reales en Cerca (lista y mapa), la pestaña Entrenar, Bloquear, Algo no fue bien, panel del equipo (avisos, personas, puntos, organizadores), borrar la cuenta | Abrir a nadie |
| **2 · Quedar** | Chat en tiempo real, avisos al móvil y por correo, Didit real, encuentro en pareja y en grupo, quien organiza, Proponer otra cosa, estados raros | El piloto |
| **3 · Entrenar y repetir** | Sesión a la vez en tiempo real, valoraciones, sellos, sí mutuo, Mi gente, Lo que te llevas con datos reales, métricas | El piloto |
| **4 · Sitios** | Panel de locales y recepción, traer a alguien | Después de arrancar el piloto |

Todo lo de las fases 1 a 3 entra antes del piloto. Si no da tiempo, el piloto se mueve: no se abre sin seguridad.

---

## Decisiones abiertas (para José)

1. **D1 — Dominio. Resuelta (José, 9 dic):** marca Movi y dominio `movideporte.es`; `movideporte.com` redirige a él. El correo es `hola@movideporte.es` y Brevo envía desde `em.movideporte.es`.
2. **D2 — Quién revisa los avisos.** Con José solo, los plazos de 1.3 dependen de una persona. Hace falta una segunda persona de guardia, aunque sea para los urgentes.
3. **D3 — Cuenta de Apple.** Entrar con Apple en la web pide la cuenta de desarrollador de Apple (de pago, anual). Sin ella, en iPhone se entra con Google o con correo.
4. **D4 — Mapa fuera de Las Rozas.** En el piloto, mapa dibujado de Las Rozas sin proveedor (sección 5). Solo si Movi crece a otras zonas hay que elegir proveedor de teselas para MapLibre.
5. **D5 — Firma en línea** para el acuerdo de los locales. Fase 2 del panel.
6. **D6 — Fecha del piloto.** La spec del piloto dice 7 de enero. Con las fases 1 a 3 por construir, revisar si llega o se mueve a febrero.
7. **D7 y D8 — Nombre de pila y 18 años. Resueltas (José, 9 dic):** «¿Cómo te llamamos?» dentro del paso de cuenta (2.3).
8. **D9 — Avisos sin conocerse. Resuelta (José, 9 dic):** pausa solo con relación, 5 al día y los falsos repetidos cuentan como N1 (2.3).
9. **D10 — `perfiles_visibles`. Resuelta (José, 9 dic):** solo quien sale en tus planes, quien te conoce y tu gente (2.3).
10. **D11 — Conocerse para pausar. Resuelta (José, 9 dic):** chat abierto (quedada en pareja aceptada) o sesión compartida con asistencia registrada; apuntarse a un grupo no cuenta; la condición vale para toda pausa automática (2.3).
11. **D12 — Qué ve `anon`. Resuelta (José, 9 dic):** las iniciales sin sesión de R15 de conexión entran con Cerca real (2.3).
12. **D13 — Avisos infundados frente a S4. Resuelta (José, 9 dic):** nunca se sancionan solos; con 3 infundados en 30 días, revisión de quien avisó, con N1 y sin decir de qué aviso; la persona sobre la que se avisó no recibe nada nunca (2.3).
13. **D14 — Apuntarse a una quedada en pareja abierta. Resuelta (José, 9 dic):** no cuenta como conocerse; solo una quedada aceptada (chat abierto) o una sesión compartida con asistencia (D11, 2.3).

---

## Criterios de aceptación (app core)

- [ ] **AC1 —** Los criterios de seguridad S1 a S6 pasan antes de abrir.
- [ ] **AC2 —** Todas las tablas con datos de personas tienen RLS y un test que prueba que una persona no lee lo de otra.
- [ ] **AC3 —** Ninguna clave de servidor está en el código del cliente (lo comprueba un test sobre `dist/`).
- [ ] **AC4 —** El piloto sigue funcionando en modo `demo` con el panel de demo (A4).
- [ ] **AC5 —** Un aviso de quedada llega al móvil (Android, e iPhone con la app en inicio) o, si no, por correo, en menos de 1 minuto.
- [ ] **AC6 —** La comprobación con Didit deja `Identidad` escrita y la sesión borrada en Didit; si el borrado falla, se reintenta y se avisa al equipo.
- [ ] **AC7 —** El entreno funciona sin red una vez abierto, y las respuestas se mandan al volver.
- [ ] **AC8 —** Borrar la cuenta borra todo en 30 días, salvo lo ligado a avisos de seguridad.
- [ ] **AC9 —** La métrica estrella se calcula desde `Evento` y `Sesion`.

---

## Fuera de alcance

- Pagos y bonos con dinero (R7 de producto).
- SMS.
- Tornos municipales (convenio).
- App nativa: sigue siendo una PWA.
- Moderación automática con IA de audios o chats: solo el filtro de 1.4.

---

## Trazabilidad

- **José, 9 dic, noche:** D13 y D14 resueltas, en la PR #7 con la migración `20261209220000_app_core_d13_d14.sql` (2.3).
- **José, 9 dic, tarde:** D7 a D10 resueltas; rama `feat/app-core-d7-d10` (2.3). Paper: «AppM · Registro · Cuenta · ¿Cómo te llamamos?» en Piloto 1 y el campo del nombre en «06c · Yo › Tu ficha» (Piloto 4), pintados el 9 dic. Pide a conexión (v0.18) la excepción a R25 para el nombre de pila y la categoría `avisos_falsos`, y al piloto (v0.6) «¿Cómo te llamamos?» y el nombre en Tu ficha.
- **José, 9 dic:** dominio, Brevo, Supabase (Zúrich) y variables en Vercel; la fase 1 real empieza en la rama `feat/app-core-fase1` (2.2).
- **Specs relacionadas (9 dic):** `specs/conexion/spec.md` v0.18, `specs/foundations/producto.md` v0.3, `specs/foundations/instrumento.md` v0.23, `specs/workout-engine.md` v1.11, `specs/prototipo-piloto/spec.md` v0.6.
- **Cambios que pide en otras specs:**
  - Conexión (hechos en v0.15): `paseo` en `FichaCompanero.despues`; excepción a R25 para el texto de «Algo no fue bien».
  - Producto (hecho en v0.2): R3, los avisos de una quedada en curso no cuentan para el límite diario.
  - Conexión, nuevos:
    - R16 y C2: quien organiza una quedada de grupo de hasta 6 comprueba su identidad; apuntarse a un grupo sigue sin pedir nada.
    - R18: al bloquear, el chat desaparece para quien bloquea; para la otra persona se archiva por inactividad, como siempre.
    - R26: la señal de encuentro también en grupo, encendida por quien organiza.
    - R28: el plantón de quien organiza se registra igual, aunque al grupo se le presente como cancelación.
    - C8: aclarar que el nombre de pila y el nivel se ven en los planes, y que el perfil público es el bloque de reputación.
    - Tipos: `Nivel` y `FormatoPlan` con nombre; `Registro.zona` sin `{ lat, lng }`; `Registro.avisos` con push y correo a la vez; `Aviso` con las categorías de 1.2.
  - Producto: `Notificacion.motivo` con los motivos de la sección 10; R10 solo para mayores (Movi es para personas adultas).
  - Motor: fuera la franja `13_17`; `semanasPostparto` y `altaMedicaPostparto` pasan a `semanasPosparto` y `altaMedicaPosparto`.
- **Lo que esta spec da por hecho y se construye en sus fases:** la capa `src/lib/datos/` (A4), `api/identidad/*`, Supabase, MapLibre y Web Push (se añaden al stack de CLAUDE.md al empezar cada fase), la tabla `avisos_pruebas`, el rol `equipo` y las rutas `/equipo`, `/local` y `/local/recepcion`. El «panel admin desktop» de la descripción del proyecto es la sección 12. La prueba de que el entreno funciona sin red es AC7.
- **Diseño (Paper, por pintar):** «Piloto 1 · Cerca · Mapa» (con sesiones, zona tocada y sin sesiones), «Piloto 0 · Entrenar» (con plan y sin plan, ¿Cómo estás hoy?, ficha de sesión, explorar ejercicios), «App core · Seguridad» (Bloquear, Algo no fue bien en 4 pasos, confirmación, cuenta en pausa), «App core · Yo» (Así te ven, Ajustes, Privacidad, Borrar mi cuenta), «App core · Mi gente», «App core · Quien organiza», «App core · Estados» (incluye «Plan cancelado» y «Cuenta en pausa»), «Panel · Equipo» y «Panel · Recepción».
- **Fuentes:** Gomez-Uribe y Hunt (2015), «The Netflix Recommender System», ACM TMIS · Chernev, Böckenholt y Goodman (2015), metaanálisis de la sobrecarga de elección, Journal of Consumer Psychology · OpenStreetMap (datos del mapa, licencia ODbL) · Ley de Servicios Digitales (Reglamento UE 2022/2065): mecanismo de aviso y explicación de decisiones · AEPD: alternativa sin biometría · Web Push en iOS 16.4+ para apps añadidas a la pantalla de inicio · Didit: retención mínima de 1 mes y borrado por API.
