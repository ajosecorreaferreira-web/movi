# app-core/spec.md — De la demo a la app con gente de verdad

**Versión:** 0.2
**Fecha:** 2026-12-02
**Cambios 0.2:** menos barrera para quien organiza. Cualquiera con identidad comprobada puede organizar planes de grupo de hasta 6 personas en puntos Movi; el alta del equipo solo hace falta para clases guiadas y grupos de más de 6. Se añade R0: la seguridad no puede ser una barrera de entrada.
**Estado:** borrador (pendiente de aprobar)
**Origen:** «Recorrido de Movi» (30 nov 2026), con sus 10 huecos para la app real, y la revisión de José de los cuatro flujos (2 dic 2026). Escrita en Cowork.

---

## Principio

El piloto enseña cómo se siente Movi. La app core lo hace funcionar con personas reales: con cuentas, planes que existen de verdad, mensajes y avisos que llegan, y un equipo que responde cuando algo no va bien. **La seguridad va primero.** Ninguna persona entra en el piloto hasta que «Bloquear», «Algo no fue bien» y la cola de avisos del equipo funcionen de punta a punta.

Lo que ya está en `specs/conexion/spec.md`, `specs/foundations/producto.md` y `specs/workout-engine.md` no se repite aquí: esta spec dice **qué hace falta por debajo** y **las pantallas que faltan**.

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
- Después: «Hecho. Ya no os veréis.» y vuelta a donde estaba.

**Qué pasa por dentro:**
- Ninguna de las dos personas ve a la otra en Cerca, en el mapa, en planes ni en Mi gente.
- El chat se archiva para las dos. A Ana le pasa lo mismo que con el archivado por inactividad (R18 de conexión): no puede deducir el bloqueo.
- Si tenían una quedada en pareja pendiente, se cancela. Ana recibe el aviso neutro de plan cancelado (11.3), sin decir por qué.
- En planes de grupo: quien bloquea deja de ver los planes donde ya está Ana, y Ana los de quien bloquea. Si ya estaban en el mismo plan de grupo, solo quien bloquea ve «Alguien que bloqueaste también va a este plan», con «SALIR DEL PLAN» y «SEGUIR». A Ana no le llega nada.
- Desbloquear no devuelve el chat ni la quedada.

### 1.2 Algo no fue bien

**Dónde:** el mismo menú «···», el perfil de la otra persona, «¿Qué pasó?» y «Yo › Ayuda». También en el plan de grupo, para avisar de un plan entero.

**Paso 0 · ¿Es urgente?** Arriba del todo, siempre: «¿Estás en peligro ahora?» con la tecla «LLAMAR AL 112» (enlace `tel:112`). Debajo, en pequeño: «La app AlertCops también avisa a la policía.» Movi no sustituye al 112: lo dice claro.

**Paso 1 · ¿Qué pasó?** Teclas, una por línea:
- «ME HIZO SENTIR INCOMODIDAD» (sin género: nunca «incómodo» ni «incómoda»)
- «INSISTE O ME ESCRIBE SIN QUERER YO»
- «COMENTARIOS O CONDUCTA SEXUAL»
- «ME PIDIÓ DINERO O DATOS»
- «NO ES QUIEN DICE SER»
- «VIOLENCIA O AMENAZAS»
- «OTRA COSA»

(«No vino» no está aquí: el plantón se registra solo, R28 de conexión.)

**Paso 2 · Cuéntanos (opcional).** Es el único campo de texto libre de la app fuera del chat, y es una excepción a la R25 de conexión: en un aviso hace falta poder explicarse. Hasta 1.000 caracteres. Debajo: «Guardamos el chat de esta quedada para revisarlo. Nadie más lo ve.»

**Paso 3 · ¿Bloquear también?** Interruptor encendido por defecto.

**Confirmación:** «Gracias por avisar. Lo revisamos en menos de 24 horas. Ana no sabrá que has sido tú.» Cuando el equipo cierra el aviso, llega una respuesta general: «Hemos revisado tu aviso y hemos tomado medidas.» o «Hemos revisado tu aviso. Gracias por cuidarnos.» Nunca se cuenta qué sanción hubo.

### 1.3 Lo que hace el equipo

| Categoría | Prioridad | Qué pasa nada más llegar | Plazo de revisión |
|---|---|---|---|
| Violencia o amenazas · Conducta sexual | Urgente | La cuenta denunciada queda **en pausa preventiva**: no ve planes ni chats ni puede apuntarse, hasta la revisión. Aviso inmediato al móvil del equipo. | 4 h de 8:00 a 22:00; si llega de noche, a primera hora |
| No es quien dice ser · Dinero o datos | Alta | Pausa preventiva solo de los planes en pareja. | 24 h |
| Incomodidad · Insistencia · Otra cosa | Normal | Nada automático. | 72 h |

**Decisiones del equipo:** sin medidas · aviso a la persona (un mensaje con la norma que incumplió) · pausa de planes en pareja (7 o 30 días) · suspensión · baja definitiva. Toda decisión queda registrada, con su motivo, quién la tomó y cuándo.

**Lo que ve la persona sancionada:** el motivo con la norma que incumplió, la medida y cómo pedir que se revise («Yo › Ayuda › No estoy de acuerdo»). Nunca quién avisó. Es lo que pide la Ley de Servicios Digitales (DSA) a cualquier plataforma que aloja contenido: un canal para avisar y una explicación de cada decisión.

**Policía:** si hay delito o peligro, el equipo conserva las pruebas y colabora con la policía cuando la pide por la vía legal. Movi no entrega datos por una petición informal.

**Pruebas:** el chat de la quedada y los audios, ligados a un aviso, se guardan aparte (`avisos_pruebas`) durante el tiempo legal y no se borran aunque se archive el chat o se borre la cuenta. Fuera de eso, nunca se leen chats.

### 1.4 Prevención

- **Solo 18 años o más.** En la cuenta: «Tengo 18 años o más», una tecla obligatoria. Si alguien avisa de que una persona es menor, la cuenta queda en pausa hasta comprobarlo.
- **Filtro de mensajes antes de conoceros:** un mensaje con un teléfono, un correo o un enlace de pago no sale (R6 de conexión). Lo mismo con palabras de una lista de conducta sexual explícita: ese mensaje no sale y aparece «Este mensaje no sale. Movi es para entrenar.». Los aciertos repetidos abren un aviso automático de prioridad normal.
- **Límites:** como mucho 5 planes en pareja propuestos por semana, y 20 mensajes al día a personas con las que nunca has quedado. Frena a quien va a por todo el mundo.
- **Plantones:** con 2, solo planes de grupo durante 30 días (R36 de conexión).
- **Avisos repetidos:** si alguien recibe dos avisos de personas distintas, aunque sean de prioridad normal, el equipo lo revisa aunque no se hayan cumplido los plazos.

### 1.5 Criterios de aceptación de seguridad

- [ ] **S1 —** Desde cualquier pantalla con otra persona, «Bloquear» y «Algo no fue bien» están a 2 toques como mucho.
- [ ] **S2 —** «LLAMAR AL 112» está en la primera pantalla de «Algo no fue bien» y funciona sin red de datos.
- [ ] **S3 —** Un aviso urgente pausa la cuenta denunciada en menos de 1 minuto y avisa al móvil del equipo.
- [ ] **S4 —** Ninguna pantalla ni aviso deja deducir a nadie que le han bloqueado o denunciado.
- [ ] **S5 —** Cada decisión del equipo queda registrada y la persona afectada recibe el motivo y cómo pedir revisión.
- [ ] **S6 —** El piloto no abre hasta que S1 a S5 pasan con un ensayo de punta a punta (José avisa desde una cuenta y lo revisa desde el panel).

---

## 2 · Arquitectura

| Pieza | Elección | Por qué |
|---|---|---|
| Base de datos, cuentas, tiempo real y archivos | **Supabase**, región de la UE | Postgres con reglas por fila (RLS), cuentas con Google, Apple y correo, canales en tiempo real para el chat y la señal, archivos para los audios. Datos en la UE. |
| Funciones de servidor | Funciones de Vercel en `api/` (ya existen) y funciones de Supabase para los webhooks | Las claves (Didit, Brevo, Supabase de servicio) viven solo en el servidor. |
| Correo | **Brevo** (ya elegido para la lista) | Correos de cuenta, avisos y resúmenes. |
| Avisos al móvil | **Web Push** con claves VAPID | En Android, siempre. En iPhone, solo si la app está añadida a la pantalla de inicio (iOS 16.4 o posterior): por eso el correo es siempre la alternativa. |
| Identidad | **Didit** (`PROVEEDOR_IDENTIDAD`) | Sesión creada desde el servidor, resultado por webhook y borrado por API (nota técnica de conexión). |
| Mapa | MapLibre con un estilo propio en aluminio y tinta | Sin Google Maps: estilo de Instrumento y sin seguimiento. Proveedor de teselas por decidir (D4). |
| Sin conexión | El service worker de vite-plugin-pwa | El entreno funciona sin red una vez cargado (ver 11.1). |

**Reglas de la arquitectura:**
- **A1 —** Toda tabla con datos de personas tiene RLS. Una persona solo lee lo suyo y lo que la regla de visibilidad le deja ver; las tablas del equipo solo se leen con el rol `equipo`.
- **A2 —** La ubicación de las personas nunca se guarda exacta. Para Cerca se guarda la zona (barrio o celda de unos 1 km). La ubicación en directo de «Compartir mi ubicación» viaja por un canal efímero y se borra al caducar el enlace.
- **A3 —** Ninguna clave de servidor en el cliente. Lo que se ve desde el navegador es solo la clave pública de Supabase.
- **A4 —** Todo lo del piloto que ahora se simula (Ana, Lucía, Didit) pasa por una sola capa, `src/lib/datos/`, con dos versiones: `demo` y `real`. El panel de demo sigue funcionando con `demo`.

### 2.1 Tablas

```ts
// Personas
type Perfil = {
  id: string; nombrePila: string; creada: string
  nivel: Nivel; zona: { barrio: string; celda: string }       // nunca la ubicación exacta (A2)
  mayorDeEdad: true
  estado: 'activa' | 'pausa_preventiva' | 'pausa_pareja' | 'suspendida' | 'baja'
  visible: boolean                                              // «Pausar mi perfil» en Yo
  preferencias: { sonido: boolean; avisos: CanalAviso[]; puntosYLogros: boolean; despuesDelParto?: boolean }
}
type Identidad = { perfilId: string; comprobada: true; via: 'proveedor' | 'recepcion'; fecha: string; recepcionId?: string }
type FichaCompanero = { /* la de conexión; añadir 'paseo' a `despues` */ }

// Sitios
type PuntoMovi = { /* el de conexión */ id: string; zonaCelda: string; lat: number; lng: number; activo: boolean }
type Local = { id: string; nombre: string; cif: string; tipo: 'gimnasio' | 'box' | 'estudio' | 'municipal'; estado: 'solicitud' | 'activo' | 'pausa'; acuerdoFirmado?: string; recepcion: boolean }

// Planes
type Plan = {
  id: string; tipo: 'pareja' | 'grupo' | 'clase' | 'municipal'
  creadoPor: string; organiza?: string                          // en grupo, quien organiza (6)
  puntoId?: string; localId?: string; inicio: string; minutos: number
  entrenoId: string; plazas: number; nivel: Nivel
  soloIdentidadComprobada: boolean                              // solo en pareja (R1 de conexión)
  estado: 'abierto' | 'lleno' | 'cancelado' | 'hecho'
  repiteDe?: string                                             // «Repetir el plan»
}
type Inscripcion = { planId: string; perfilId: string; estado: 'dentro' | 'salio' | 'ha_venido' | 'no_vino'; variante?: string }
type Contrapropuesta = { /* la de conexión */ }

// Quedar y entrenar
type Chat = { /* el de conexión */ planId: string }
type Encuentro = { /* el de conexión */ }
type Sesion = { planId: string; perfilId: string; inicio: string; minutos: number; minutosALaVez: number; minutosAireLibre: number; porMiCuenta: boolean }
type Valoracion = { /* la de conexión */ }

// Seguridad
type Bloqueo = { de: string; a: string; fecha: string }
type Aviso = {
  id: string; de: string; sobre: string; planId?: string
  categoria: 'incomodidad' | 'insistencia' | 'sexual' | 'dinero_datos' | 'identidad' | 'violencia' | 'otra' | 'filtro_automatico'
  prioridad: 'urgente' | 'alta' | 'normal'; texto?: string; creado: string
  estado: 'nuevo' | 'en_revision' | 'cerrado'
}
type Decision = { avisoId: string; medida: 'ninguna' | 'aviso' | 'pausa_pareja_7' | 'pausa_pareja_30' | 'suspension' | 'baja'; norma: string; motivo: string; equipoId: string; fecha: string }
type Revision = { decisionId: string; texto: string; estado: 'abierta' | 'mantenida' | 'cambiada' }

// Avisos y métricas
type Suscripcion = { perfilId: string; endpoint: string; claves: { p256dh: string; auth: string } }
type Notificacion = { perfilId: string; motivo: MotivoAviso; canal: 'push' | 'correo'; enviada: string; abierta?: string }
type Evento = { nombre: string; perfilId?: string; fecha: string; datos?: Record<string, string | number> }
```

---

## 3 · Cuentas e identidad

- **Entrar:** Google, Apple o correo con enlace mágico (R4 de conexión). Con Supabase Auth. Sin teléfono nunca.
- **La primera vez que se entra:** «Tengo 18 años o más» (1.4) y el nivel. Nada más (R16 de conexión).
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

- **Ubicación en su momento:** Cerca se abre con los planes de la zona del piloto (Las Rozas) sin pedir nada. Arriba, una franja: «¿Planes más cerca de ti?» con «USAR MI UBICACIÓN» y «ELEGIR BARRIO». El permiso del navegador solo se pide al pulsar la primera. Si se deniega: elegir barrio, sin repetir la pregunta.
- **«Probar ahora · 5 min»:** al final de Cerca y en el estado sin planes (R24 de conexión). Una sesión corta en solitario con el muñeco, la voz y la onda: calentar, una serie y estirar. No pide cuenta. Al terminar: «Así se entrena en Movi. Con alguien, mejor.» y la tecla «VER PLANES».
- **Las tres preguntas** de la ficha no van aquí: llegan una a una, después de cada sesión (R17 de conexión).

---

## 5 · Mapa

- La tecla «MAPA» de Cerca abre el mapa de la zona con los **puntos Movi y los locales** en ocre (el color del lugar). Nunca personas ni sus posiciones.
- Cada punto muestra cuántos planes tiene esta semana: «3 PLANES». Al tocarlo, una hoja con sus planes como TarjetaPlan.
- Estilo de Instrumento: fondo aluminio, calles en línea, sin colores de terceros, sin publicidad. Tu posición, solo si diste permiso, como un punto de tinta.
- «LISTA · MAPA» es un interruptor (TeclaSeleccion) y se recuerda en el navegador.

---

## 6 · Quien organiza

**Quién puede:**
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
- **La señal de encuentro** la enciende quien organiza: su móvil y los de quienes van llegando y pulsan «ESTOY AQUÍ» encienden el mismo patrón (R26 de conexión). Es el «aquí es» del grupo.
- **Si quien organiza no llega:** a la hora + 10 min, el grupo recibe «Lucía no ha podido venir.» con «ENTRENAR POR VUESTRA CUENTA» (la sesión del plan, cada cual en su móvil) e «IRME». Cuenta como cancelación, no como plantón.
- **Durante el entreno** cada cual sigue su móvil. Si quien organiza lleva la clase en voz alta, puede poner a todo el grupo en «modo clase»: los móviles solo enseñan la onda y el ejercicio, sin voz.
- **Después:** «¿Volverías a este plan?» y «¿Con quién repetirías?» (R29 de conexión).

---

## 9 · Yo y Mi gente

**Yo:**
- **Así te ven:** tu perfil público tal cual lo ve otra persona (R15 de conexión): nombre de pila, nivel, sello, sesiones, personas que repiten y sellos.
- **Tu saludo**, **tu ficha** y **tu nivel**, editables.
- **Identidad:** el estado y «Borrar el sello».
- **Ajustes:** sonido y vibración; avisos (al móvil, por correo, o los dos); con quién quedar en pareja (R2 de conexión); «Después del parto» (activa su lectura en «Lo que te llevas», R37 de conexión); puntos y logros (R9 de producto).
- **Privacidad:** «Pausar mi perfil» (no sales en Cerca ni te proponen a nadie; tus planes siguen), «Bloqueos» (lista y desbloquear), «Descargar mis datos» (un archivo por correo en 48 h).
- **Borrar mi cuenta:** dos pasos. «¿Borrar tu cuenta?» con lo que pasa: «Se borra tu perfil, tus planes, tus chats y tus sellos. Lo hacemos en 30 días; si entras antes, la recuperas.» Teclas «BORRAR» (tinta) y «AHORA NO». Los datos de avisos de seguridad se conservan el tiempo legal (1.3).
- **Ayuda:** preguntas frecuentes, «Algo no fue bien» y «No estoy de acuerdo con una decisión».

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
4. **Sin planes:** nunca vacío (R24 de conexión): «PROPONER UN PLAN» en un punto Movi, las sesiones municipales gratis y «Probar ahora · 5 min».
5. **Ubicación denegada:** elegir barrio, sin volver a preguntar.
6. **No hemos podido comprobarlo (Didit):** «No hemos podido comprobar tu identidad. Pasa a veces con la luz o los reflejos.» Teclas: «PROBAR OTRA VEZ» y «EN PERSONA». Sin culpa y sin contar el motivo técnico.
7. **Cuenta en pausa o suspendida:** una sola pantalla con el motivo, la medida, hasta cuándo y «NO ESTOY DE ACUERDO» (1.3).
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

## Fases

| Fase | Qué entra | Antes de… |
|---|---|---|
| **1 · Cimientos y seguridad** | Supabase y RLS, cuentas, perfil, puntos Movi, planes e inscripciones reales en Cerca, Bloquear, Algo no fue bien, panel del equipo (avisos, personas, puntos, organizadores), borrar la cuenta | Abrir a nadie |
| **2 · Quedar** | Chat en tiempo real, avisos al móvil y por correo, Didit real, encuentro en pareja y en grupo, quien organiza, Proponer otra cosa, estados raros | El piloto |
| **3 · Entrenar y repetir** | Sesión a la vez en tiempo real, valoraciones, sellos, sí mutuo, Mi gente, Lo que te llevas con datos reales, métricas | El piloto |
| **4 · Sitios** | Mapa, panel de locales y recepción, traer a alguien | Después de arrancar el piloto |

Todo lo de las fases 1 a 3 entra antes del piloto. Si no da tiempo, el piloto se mueve: no se abre sin seguridad.

---

## Decisiones abiertas (para José)

1. **D1 — Dominio.** Hace falta antes de la fase 2: los correos de cuenta salen de él, los enlaces mágicos vuelven a él, y Didit pide un correo de empresa. Depende de la marca (Movi o Compás).
2. **D2 — Quién revisa los avisos.** Con José solo, los plazos de 1.3 dependen de una persona. Hace falta una segunda persona de guardia, aunque sea para los urgentes.
3. **D3 — Cuenta de Apple.** Entrar con Apple en la web pide la cuenta de desarrollador de Apple (de pago, anual). Sin ella, en iPhone se entra con Google o con correo.
4. **D4 — Teselas del mapa.** Proveedor y coste por decidir; el mapa es de la fase 4.
5. **D5 — Firma en línea** para el acuerdo de los locales. Fase 2 del panel.
6. **D6 — Fecha del piloto.** La spec del piloto dice 7 de enero. Con las fases 1 a 3 por construir, revisar si llega o se mueve a febrero.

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

- **Specs relacionadas:** `specs/conexion/spec.md` (v0.14), `specs/foundations/producto.md`, `specs/foundations/instrumento.md`, `specs/workout-engine.md`, `specs/prototipo-piloto/spec.md`.
- **Cambios que pide en otras specs:**
  - Conexión: añadir `paseo` a `FichaCompanero.despues`; apuntar la excepción a R25 para el texto de «Algo no fue bien».
  - Producto: aclarar en R3 que los avisos de una quedada en curso no cuentan para el límite diario.
- **Diseño (Paper, por pintar):** «App core · Seguridad» (Bloquear, Algo no fue bien en 4 pasos, confirmación, cuenta en pausa), «App core · Yo» (Así te ven, Ajustes, Privacidad, Borrar mi cuenta), «App core · Mi gente», «App core · Quien organiza», «App core · Estados», «Panel · Equipo» y «Panel · Recepción».
- **Fuentes:** Ley de Servicios Digitales (Reglamento UE 2022/2065): mecanismo de aviso y explicación de decisiones · AEPD: alternativa sin biometría · Web Push en iOS 16.4+ para apps añadidas a la pantalla de inicio · Didit: retención mínima de 1 mes y borrado por API.
