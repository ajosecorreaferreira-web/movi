# workout-engine.md — Motor de entrenamiento de Movi

**Versión:** 1.15
**Cambios 1.15 (12 dic 2026, José):** pesas en la mano (`pesas`), dibujadas como mancuernas que siguen a la muñeca; en el rodaje son dos termos pequeños. Banda elástica (`banda`) como línea de luces. De lado, pie más largo con la punta en el suelo (talones, plancha). Banco bajo las manos (`mano: true`).
**Cambios 1.14 (11 dic 2026, José):** apoyos (banco, cajón, silla y pared) en el formato 2 y en `FiguraLuces`.
**Cambios 1.13 (11 dic 2026, José):** pierna lejana aprobada y en `FiguraLuces`; poses con la proporción del vídeo corregida.
**Cambios 1.12 (10 dic 2026, poses del rodaje de José):** la sentadilla, «a la silla», el remo (ahora «Remo inclinado»), la plancha (las tres), descanso, beber, estirar, la movilidad de cadera y el error típico tienen pose real; caminar y el choque de manos siguen provisionales. **Propuesta sin aprobar:** la pierna lejana en los movimientos de una pierna (ver «Figura de luces»).
**Fecha:** Agosto 2026 · **Cambios 1.11 (3 dic 2026, pedidos por `specs/app-core/spec.md` v0.4):** Movi es solo para personas adultas: fuera la franja `13_17`, el perfil «Adolescente» y `consentimientoParental`; M8 queda retirada. Después del parto tiene un solo nombre, `posparto` (grafía de la RAE): `semanasPosparto`, `altaMedicaPosparto` y la adaptación `'posparto'`. **Cambios 1.10 (2 dic 2026):** la voz cuenta las repeticiones al ritmo de la pose y el descanso llega solo; descansos con postura (de pie, manos en la cadera) y, en uno de cada dos, beber agua; cambio de ejercicio con cuenta atrás que arranca solo; cabeza en la prolongación del tronco; objetos a escala del mundo (asiento al 26 % de la altura de pie); cuello de 2 luces en todas las poses. Poses que faltan (para José): remo de pie de lado, plancha con rodillas apoyadas, descanso de pie y beber agua; hasta grabarlas, marcador provisional con «POSE PROVISIONAL». **Cambios 1.9 (30 nov 2026):** poses en formato 2 (`tools/poses/preprocesar.py`) y Figura de luces fluida (R21 de Instrumento). **Cambios 1.8 (29 nov 2026):** en pareja, la variante «a la silla» se dibuja en el fotograma al 55 % de la bajada; estiramiento provisional de pie con un brazo arriba. **Cambios 1.7 (26 nov 2026):** sentadilla con poses reales (lado_v2, frente_v3); series sin esperas en pareja. **Cambios 1.6 (26 nov 2026):** poses provisionales marcadas. **Cambios 1.5 (26 nov 2026):** la partitura se va de la interfaz y su tipo pasa a llamarse `Tramo` (con nombre): es lo que dibuja la onda de la sesión. El muñeco tiene tres modos de reproducción. **Cambios 1.4 (26 nov 2026):** `Bloque` de la partitura de la sesión (minutos, intensidad, principal) y `vistaPrincipal` en `Pose`. **Cambios 1.3 (26 nov 2026):** composición dinámica de sesiones, parámetros por respuesta, reglas de variedad, figura de luces (rotoscopia de puntos) y voz por frases. **Cambios 1.2 (24 nov 2026):** motor de planificación (perfil, biblioteca validada, reglas, plan semanal, Claude como entrenador) y límites de salud. **Cambios 1.1 (24 nov 2026):** en pareja y en grupo se entrena a la vez, nunca por turnos. Desaparece el rol alterno («uno trabaja, el otro cuenta»).
**Origen:** Auditoría de las 30 pantallas de Paper + benchmark de mercado
**Estado:** Propuesta aprobada para diseño; sustituye la arquitectura actual del flujo Categorías → Lista → Filtros → Detalle

Entregables asociados:
- Informe completo: https://claude.ai/code/artifact/a01d627a-71e1-4bb9-b8de-5549f8932b13
- Canvas de pantallas: https://claude.ai/code/artifact/11253719-9297-4141-9a71-89c5c05a053d

---

## El principio

**Un contenido, cinco audiencias.**

La escalabilidad no viene de tener más categorías. Viene de que el mismo esqueleto de entrenamiento se exprese distinto según quién lo abra. Una madre a los 4 meses posparto y un atleta de Hyrox hacen *el mismo entrenamiento* con distinta demanda y distinta variante.

**Movi no tiene un catálogo. Tiene un generador contextual.**
El usuario no elige de una lista: la app propone uno y él lo ajusta. La lista existe como salida de emergencia, no como camino principal.

De 6 pasos (nivel → categoría → lista → filtros → detalle → ejecución) a 3: **contexto → propuesta → ejecución**.

---

## Lo que se elimina

| Se elimina | Por qué |
|---|---|
| Rejilla de 8 categorías como eje principal | Mezcla formato, capacidad, disciplina y entorno. No tiene sitio para caminar, silla ni movilidad — deja fuera a la usuaria principal |
| «Nivel 2» numérico en sesiones y ejercicios | Tercera notación de nivel; el nivel de un ejercicio no significa nada |
| Los 5 puntitos de las cards | Cuarta notación de nivel |
| «Intensidad: Moderado» | Escala paralela redundante con demanda |
| Panel de filtros de 5 facetas | 1.440 combinaciones para un catálogo de 4 entrenamientos |
| Tabs de fase en el detalle | Duplican el acordeón de la misma pantalla |
| Emoji como sistema de iconos | Rendering inconsistente en Android, sin etiqueta accesible, no escala con el texto |
| El doble tap para fullscreen | Sin affordance, colisiona con el zoom del sistema |
| La racha como métrica principal | Se rompe la primera noche mala; el día que se rompe es el día del abandono |

---

## Modelo de datos

### Ejes de contenido — qué es el entrenamiento

```ts
type Entrenamiento = {
  intencion: 'moverme' | 'fuerza' | 'resistencia' | 'movilidad' | 'tecnica'
  modalidad: 'caminata' | 'carrera' | 'funcional' | 'hiit' | 'fuerza'
            | 'yoga' | 'pilates' | 'natacion' | 'hibrido' | 'silla'
  demanda: 1 | 2 | 3 | 4 | 5          // Activo · En marcha · En forma · Potencia · Élite
  entorno: 'calle' | 'parque_barras' | 'parque_libre'
         | 'gimnasio' | 'piscina' | 'casa' | 'silla'
  formatoSocial: 'solo' | 'pareja' | 'grupo'
  duracion: 10 | 20 | 30 | 45
  adaptaciones: Adaptacion[]
  fases: Fase[]
}

type Adaptacion =
  | 'posparto' | 'movilidad_reducida' | 'rodilla' | 'espalda'
  | 'embarazo' | 'con_carrito' | 'con_perro' | 'con_ninos'
```

**`intencion`** es el eje principal de navegación. Cinco valores, estables, entendibles por cualquiera.
**`modalidad`** es etiqueta descriptiva, no carpeta. Aquí entran `caminata` y `silla`, que hoy no existen en ningún sitio.
**`formatoSocial`** es eje de primera clase, no filtro: determina la *estructura* del entrenamiento.

### Ejes de ejecución — cómo se hace

```ts
type Fase = {
  tipo: 'calentamiento' | 'circuito' | 'finisher' | 'enfriamiento'
  orden: number
  vueltas: number
  bloques: Bloque[]
}

type Movimiento = {
  nombre: string
  medida: { tipo: 'reps' | 'tiempo', valor: number, porLado?: boolean }

  // Sustituye a «Nivel 1/2/3» por ejercicio
  variantes: {
    regresion: VarianteDetalle
    estandar:  VarianteDetalle
    progresion: VarianteDetalle
  }

  // Cuatro piezas de guía. Hoy solo existe el clip.
  guia: {
    clip: string          // vídeo corto en bucle
    audio: string         // la línea que dice la voz
    clave: string         // «rodilla detrás de la punta del pie»
    errorTipico: string   // «la rodilla se va hacia dentro»
  }

  // Cómo se hace en pareja o en grupo. Sin este campo no hay ejercicios en pareja
  enPareja?: 'a_la_vez' | 'cooperativo'
  // a_la_vez:    todos hacen el mismo movimiento al mismo tiempo, cada uno con su variante
  // cooperativo: el movimiento necesita a los dos (pasarse el balón, plancha chocando manos,
  //              sentadilla espalda con espalda) o tiene un objetivo común (100 reps entre los dos)
}
```

> **Regla dura:** en pareja y en grupo se entrena **a la vez**. Nadie espera, nadie mira y nadie cuenta mientras el otro trabaja: nada de turnos. Cada persona hace su variante (`regresion` · `estandar` · `progresion`) al mismo ritmo; así dos niveles distintos entrenan juntos.
>
> **Series sin esperas:** la voz marca el mismo ritmo a las dos. La primera que pulsa «SERIE HECHA» abre el descanso para las dos; la otra ve «UN MOMENTO» (+15 s) si lo necesita. Cada persona ajusta su variante con su nombre («A LA SILLA · LIBRE · CON PESO»), nunca «más fácil».
>
> Todo entrenamiento con `formatoSocial: 'pareja'` lleva al menos un bloque `cooperativo`, normalmente el finisher. Si no, no es un entrenamiento en pareja: son dos personas entrenando en paralelo.

---

## Navegación global

Bottom nav de 4 destinos, 64 px + `safe-area-inset-bottom`.

| Destino | Contiene | Estado |
|---|---|---|
| **Cerca** | Mapa y lista de sesiones | Ya existe, bien resuelto |
| **Entrenar** | Propuesta de hoy · mis entrenamientos · explorar | Nuevo — el motor sale del formulario |
| **Mi gente** | Personas, programas activos, quedadas | Nuevo — la tesis del producto, hecha destino |
| **Yo** | Nivel, progreso, medallas, adaptaciones activas | Nuevo |

`Crear sesión` **consume** el motor. No lo contiene.

---

## Modos de ejecución

Cuatro modos, misma estructura de datos. El modo se elige por contexto, no por menú.

| Modo | Cuándo | Cómo es |
|---|---|---|
| **Voz** | Exterior, por defecto | Número enorme, la voz cuenta y anuncia, haptic al cambiar. Se entrena con el móvil en el bolsillo |
| **Tarjeta** | Móvil apoyado | Clip en bucle + reps + clave de ejecución + error típico + siguiente movimiento |
| **Acompañado** | 2+ personas | A la vez: mismo ejercicio y mismo anillo de tiempo para todos, con la variante de cada persona a la vista («Tú · con banco», «Ana · sin banco»). La pista de ritmo es poder hablar mientras se entrena. Finisher cooperativo |
| **Asistido** | Nivel Activo y mayores | Un movimiento por pantalla, título 32 px, instrucción 20 px, botón 68 px. Sin cronómetro, sin puntos, sin racha |

El modo asistido no es accesibilidad: es un modo de producto.

---

## Adaptaciones por perfil

Modificadores sobre el mismo contenido. Se activan desde «Yo» y persisten.

- **Posparto (0–6 meses)** — bloquea impacto y abdominal directo, añade suelo pélvico, progresa por semanas desde el parto, permite pausar y reanudar sin romper nada.
- **Con carrito · con perro · con niños** — filtra por entorno y añade movimientos que *usan* el carrito o el perro, en vez de tratarlos como obstáculo.
- **Mayor · movilidad reducida** — variantes en silla o con apoyo, sin suelo, sin saltos, texto grande por defecto. Lenguaje sin juicio: «con apoyo», nunca «versión fácil».
- **Élite · Hyrox · CrossFit** — entrada directa al «entrenamiento del día» de su nivel y zona, con registro de tiempos y cargas. No pasa por el catálogo.

---

## Gamificación

Cambia el eje: de asistencia a **relación**.

- Métrica principal: **personas con las que has entrenado** y **veces con la misma persona**
- La celebración grande es «3ª vez con Ana» y «has traído a alguien nuevo», no «7 días»
- «Racha» → **constancia flexible**: «3 de las últimas 4 semanas»
- Todo el sistema de puntos, desactivable desde «Yo» sin perder funcionalidad

**Base de evidencia:** las recompensas refuerzan la motivación intrínseca (*crowding-in*) cuando son voluntarias y satisfacen la necesidad de relación. Y un meta-análisis de *Nature Human Behaviour* (2026, n≈31.600) muestra que entrenar en grupo **no** supera a entrenar solo en actividad física (g=0,086, ns) — salvo en «true groups» con membresía estable, identidad compartida e interdependencia. La pertenencia es el mecanismo, no la co-presencia.

---

## Contenido del MVP

**12 entrenamientos**, no 100.

Matriz mínima: 3 niveles de demanda × 2 entornos × 2 duraciones. Cada uno con las 3 variantes por movimiento. **Al menos 4 con `formatoSocial: 'pareja'`.**

Esto sirve a los cinco perfiles mejor que 100 entrenamientos sin variantes, y elimina la necesidad del panel de filtros por completo.

---

## Reglas para el equipo (y para los agentes)

1. Ninguna pantalla nueva sin bottom nav, salvo las pushed (detalle, ejecución, celebración).
2. Una sola notación de nivel: los 5 nombres. Nunca números, nunca puntos.
3. Los ejercicios llevan variante, no nivel.
4. Ningún icono es emoji. Lucide, `strokeWidth 1.5`, `currentColor`, con etiqueta.
5. Ningún control de navegación se identifica solo por icono.
6. Toda propuesta de IA lleva tres cosas: una razón en una línea, un botón «cambiar» que no rompe el flujo, y un «no me convence» que alimenta la siguiente.
7. Todo elemento interactivo: mínimo 44×44.
8. Nunca se pinta la barra de estado del sistema.

---

## Motor de planificación (v1.2)

**Principio:** un plan de varias semanas que sabe quién eres, dónde entrenas y con quién. Decide un motor de reglas validado por profesionales; Claude explica, conversa y ajusta dentro de esas reglas.

### Piezas

1. **Perfil** — franja de edad, nivel, objetivo, horario, entorno, adaptaciones y cribado previo (PAR-Q+ o equivalente).
2. **Biblioteca validada** — cada movimiento con sus 3 variantes, guía por voz, clave, error típico y contraindicaciones. La escriben o revisan un entrenador titulado y un fisioterapeuta.
3. **Motor de reglas** — bloques de 3 o 4 semanas con una de descarga; progresión por variante, volumen y esfuerzo percibido; bloqueos por adaptación (p. ej. sin impacto en posparto temprano); referencia semanal de la OMS para adultos: al menos 150 min de actividad moderada.
4. **Plan de la semana** — qué, cuándo, dónde y con quién.
5. **Claude, el entrenador** — conversa, explica el porqué y propone cambios. Todo lo que propone pasa por el motor de reglas.
6. **«¿Cómo fue?»** — tres toques al terminar: esfuerzo, molestias, ganas de repetir. Ajusta la semana siguiente.
7. **Profesionales** — validan biblioteca y reglas, y son la salida cuando algo duele.

```ts
type PerfilEntreno = {
  franjaEdad: '18_29' | '30_39' | '40_49' | '50_64' | '65_mas'
  nivel: 1 | 2 | 3 | 4 | 5
  objetivo: 'moverme' | 'fuerza' | 'resistencia' | 'movilidad' | 'volver_a_moverme'
  disponibilidad: { dia: 'lun' | 'mar' | 'mie' | 'jue' | 'vie' | 'sab' | 'dom'; franja: 'temprano' | 'media_manana' | 'tarde' | 'noche' }[]
  adaptaciones: Adaptacion[]
  semanasPosparto?: number
  altaMedicaPosparto?: boolean          // declarada por la persona
  cribado: { fecha: string; resultado: 'apto' | 'consultar_medico' }
  consentimientoSalud: boolean           // RGPD, datos de categoría especial
}

type Bloque = { semanas: 3 | 4; descarga: boolean; foco: Entrenamiento['intencion'] }

type PlanSemana = {
  semana: string                          // ISO
  bloque: Bloque
  sesiones: { dia: string; hora: string; lugar: string; con?: string; entrenamientoId: string; variante: 'regresion' | 'estandar' | 'progresion' }[]
  minutosModerados: number
}

type ComoFue = {
  esfuerzo: 'facil' | 'justo' | 'duro'
  molestia: 'ninguna' | 'leve' | 'dolor'
  repetiria: 'repetiria' | 'otra_persona' | 'no_era_lo_mio'
}
```

### Reglas duras del motor

- **M1 —** Claude nunca propone un movimiento que no esté en la biblioteca validada.
- **M2 —** Todo plan o cambio pasa por el motor de reglas antes de mostrarse; lo que el motor rechaza no se enseña.
- **M3 —** `molestia: 'dolor'` rebaja el plan y propone consultar. Dos veces seguidas: se para y recomienda un profesional.
- **M4 —** Sin `cribado.resultado = 'apto'` no hay plan; `consultar_medico` solo ofrece caminar suave hasta que haya alta.
- **M5 —** Posparto sin `altaMedicaPosparto` = solo caminar y movilidad; con alta, progresión por semanas desde el parto y suelo pélvico.
- **M6 —** En el copy, «volver a moverse», nunca «rehabilitación» ni «tratamiento». Antes de usar esas palabras hay que consultar la normativa de producto sanitario (UE).
- **M7 —** Datos de salud solo con `consentimientoSalud`, los mínimos, y nunca para publicidad.
- **M8 —** *Retirada en v1.11: Movi es solo para personas adultas (`specs/app-core/spec.md`, 1.4).*

### Orden de construcción

1. Biblioteca de 40 movimientos con sus variantes, revisada por un profesional.
2. Reglas para dos perfiles: posparto y quien empieza de cero.
3. Plan semanal.
4. Entrenador conversacional.

### Modelos

| Tarea | Modelo |
|---|---|
| Diseñar biblioteca, reglas y specs | Claude Opus 5.5 (Fable 5.2 para la revisión final de seguridad) |
| Entrenador conversacional y plan semanal en la app | Claude Sonnet 5.5 |
| Avisos, resúmenes del «¿cómo fue?», moderación | Claude Haiku 5.5 |

El modelo no hace segura la app; el motor de reglas, sí.

---

## Composición dinámica (v1.3)

**Principio:** el motor no elige de un catálogo; compone cada sesión con una plantilla y la rellena con movimientos de la biblioteca que cumplen las reglas. Cada respuesta del usuario cambia un parámetro y la sesión se recompone al momento.

```ts
type Hueco = { patron: 'empuje' | 'tiron' | 'pierna' | 'bisagra' | 'core' | 'cardio' | 'movilidad' | 'cooperativo'; medida: Movimiento['medida'] }

type Plantilla = {
  id: string
  formatoSocial: 'solo' | 'pareja' | 'grupo'
  fases: { tipo: Fase['tipo']; vueltas: number; huecos: Hueco[] }[]
}

type Parametros = {
  nivel: 1 | 2 | 3 | 4 | 5
  minutos: 10 | 15 | 20 | 25 | 30 | 45
  punto: { equipamiento: string[] }          // PuntoMovi de specs/conexion
  conQuien: 'solo' | 'pareja' | 'grupo'
  vieneCon?: 'carrito' | 'perro' | 'ninos'
  adaptaciones: Adaptacion[]
  motivacion?: 'reirme' | 'superarme' | 'desconectar'
  ultimoComoFue?: ComoFue
  clima?: 'frio' | 'templado' | 'calor'
}
```

| Respuesta o señal | Parámetro que mueve |
|---|---|
| Nivel | Variante, volumen y descansos |
| Rueda de tiempo | Número de bloques y vueltas |
| Punto Movi | Solo movimientos posibles con su equipamiento |
| Con quién | Pareja: a la vez + reto cooperativo; grupo: estaciones |
| Viene con | Carrito, perro o niños: movimientos que los usan; nada de suelo con bebé |
| Semanas posparto y alta | Bloqueos y suelo pélvico |
| Motivación | Tono de la voz y tipo de reto |
| «¿Cómo fue?» | Sube o baja variante; cambia lo que molestó |
| Repetir o saltar | Preferencias |
| Clima | Calentamiento y descansos |

### Tramos de la sesión

Cada sesión se divide en tramos (calentar, el tramo principal, reto, estirar…). Es lo que dibuja `C · Onda` (R20 de Instrumento): la amplitud es la intensidad, el tramo principal va en naranja y durante el entreno el cabezal avanza por ellos. No confundir con `Bloque`, que es el bloque de 3 o 4 semanas de la planificación.

```ts
type Tramo = { nombre: string; minutos: number; intensidad: 1|2|3|4|5; principal: boolean }   // uno solo con principal: true
```

### Reglas de composición

- **M9 —** No se repite el movimiento principal dos sesiones seguidas ni la misma sesión completa en 14 días.
- **M10 —** Cada hueco de la plantilla tiene un patrón; solo lo rellenan movimientos de ese patrón.
- **M11 —** Un cambio de parámetro recompone la sesión en menos de 300 ms y Claude lo explica en una línea.
- **M12 —** Una sesión que gustó se puede repetir igual o «parecida, pero distinta» (mismos patrones, otros movimientos).

### Cómo se enseña cada movimiento: figura de luces

- Cada movimiento se guarda como **puntos del cuerpo** (33, en 3D, de MediaPipe Pose Landmarker) de una repetición en bucle: 3 s en los dinámicos (2 al bajar, 1 al subir) y 4 s en los isométricos.
- La app lo dibuja como **figura de luces** sobre la pantalla OLED: frente o lado, espejo, velocidad, la articulación clave en naranja (como mucho 3 juntas: las que trabaja el ejercicio y las de su indicación, nunca las que solo hacen de contrapeso, como los hombros en la sentadilla), el error típico en el color de error y dos figuras a la vez en pareja.
- Origen de los puntos, en este orden: material con licencia que permita extraer la pose (MuscleWiki o Gym Visual, si lo aceptan por escrito) y, si no, grabación propia (lista de rodaje). Ningún vídeo generado con IA.
- **Poses reales:** en `design/instrumento/poses/`. La sentadilla usa `sentadilla_estandar_lado` (de lado, la vista principal) y `sentadilla_estandar_frente`; «a la silla», `sentadilla_silla_lado`. También son reales el remo inclinado, la plancha (antebrazos, alta y con rodillas), el puente de glúteo, la sentadilla en pared, descanso, beber, estirar, la movilidad de cadera y el error típico de la sentadilla. Todas están sacadas con `tools/poses/extraer_pose.py` (MediaPipe Pose Landmarker; el modelo `.task` no va al repo; corrige la proporción del vídeo) y preparadas con `tools/poses/preprocesar.py` (las crudas, en `poses/crudas/`). Cada JSON trae los fotogramas de una repetición a 30 fps, 33 puntos normalizados (cadera en el centro, 1 = un torso) y `fotogramaClave`; las que no son sentadilla, también `clave` (las juntas en naranja), puesto a mano después de `preprocesar.py`. Descanso y beber van sin clave. Se dibuja el costado cercano de lado y los dos de frente. En pareja, «a la silla» lleva su silla (ver «Apoyos»), y las dos figuras llegan abajo a la vez; con movimiento reducido, los fotogramas 0 (arriba) y `fotogramaClave` (abajo).
- **Poses provisionales:** caminar (se grabará en el sitio y necesita las dos piernas), el choque de manos y el press.
- **Pierna lejana (aprobada el 11 dic).** De lado, y solo en los movimientos de una pierna (zancada, peso muerto, subida, puente y talones a una pierna, caminar), se dibuja también la pierna lejana: cadera, rodilla, tobillo y pie.
  - Las mismas luces que la cercana: igual radio, separación y número fijo por hueso; juntas a 1,45.
  - Todas en `--color-pantalla-texto-3`, nunca en naranja: la articulación clave sigue en la pierna cercana.
  - Detrás de la cercana: donde se cruzan, manda la cercana.
  - De lado, el detector se inventa la pierna que queda detrás: sale de la toma del otro lado, donde esa pierna es la cercana (`tools/poses/pierna_lejana.py`). Va en el JSON como `lejana`: cadera, rodilla, tobillo y punta por fotograma. Las poses que no la traen no la dibujan.
  - Hechas: zancada con banco, peso muerto a una pierna (libre, con apoyo y con peso) y talones a una pierna. Pendientes, en `poses/crudas-pendientes/`, por no tener toma del otro lado: zancada, zancada atrás, las dos subidas al cajón y los dos puentes a una pierna.
  - En Paper: `C · Figura de luces`.
- **Apoyos (11 dic).** Campo opcional `apoyos: [{ tipo: 'banco' | 'cajon' | 'silla' | 'pared', pie?: 'izq' | 'der', lado?: 'delante' }]`, puesto en la pose cruda. `preprocesar.py` calcula sus `lineas` a partir de la pose (nada a mano); fijas en todo el clip.
  - Banco y cajón: la parte de arriba, un radio de luz por debajo del tobillo del pie apoyado (la y máxima de los fotogramas en que está quieto); centrada en su x media; de ancho, 0,6 muslos; patas hasta el suelo. Si el pie apoyado es el lejano, manda `lejana`.
  - Silla: el asiento, a la altura de la cadera en el fotograma más bajo, y el respaldo detrás. Ancho del asiento y alto del respaldo, 0,6 muslos.
  - Pared: una vertical detrás de la espalda, por el lado contrario al que mira, en el extremo de hombro y cadera, del suelo al hombro (más arriba atravesaría la cabeza). Con `lado: 'delante'`, en el extremo de las muñecas, del suelo a lo alto de la cabeza.
  - Se dibujan como la línea del suelo, antes que la figura, y entran en el encuadre (`encuadrar` y `encuadrarTarjeta`).
  - Los llevan: zancada con banco (banco, pie de atrás), «a la silla» de lado y de frente (silla), sentadilla en pared (pared) y talones con apoyo (pared delante). La subida al cajón, cuando se regrabe (cajón).
- **Pesas (12 dic, José).** Campo opcional `pesas: { mano: 'izq' | 'der' | 'las-dos' }`, puesto en la pose cruda. En el rodaje se agarran dos termos pequeños; en el dibujo son mancuernas. Ningún otro objeto en la mano.
  - Una mancuerna por mano con pesa: un tramo de luces perpendicular al antebrazo, centrado en la muñeca, de 0,5 torsos, con una luz a 1,45 en cada extremo (los discos). Mismo radio y separación que la figura.
  - Al contrario que los apoyos, se mueve: sigue a la muñeca y al antebrazo en cada fotograma. Nada a mano: sale de la pose.
  - De lado, solo la de la mano cercana (el brazo lejano no se dibuja). De frente, las de las manos que digan `mano`.
  - En `--color-pantalla-texto-3`, como los apoyos; nunca en naranja (R16 de Instrumento): la pesa no es una articulación.
  - Entra en el encuadre (`encuadrar` y `encuadrarTarjeta`). Con movimiento reducido, en los dos fotogramas clave.
  - La llevan: peso muerto con peso y peso muerto a una pierna con peso. Cuando se graben, sentadilla con peso y las demás variantes «con peso».
- **Banda elástica (12 dic, José).** Campo opcional `banda: { ancla: 'pies' | 'manos' | 'delante' | 'detras' | 'lado', punto?: [x, y] }`, calculado por `tools/poses/lote.py` a partir de la pose.
  - Una línea de luces de la mano a su ancla, en cada fotograma: de lado, la mano cercana; de frente, las dos. Con `ancla: 'manos'` (jalón, apertura), entre las dos manos.
  - El ancla queda fija en todo el clip: bajo los pies (press de hombros), delante (remo, a la altura del pecho o del suelo según la toma), detrás (press de pecho) o a un lado (Pallof, de frente).
  - Línea fina: luces de 0,42 veces el radio, a un tercio de la separación del cuerpo, en `--color-gente` al 60 % (José, 12 dic). Excepción a R1 y R16 de Instrumento decidida por José: se distingue de la articulación clave por el tamaño y la opacidad.
- **Pies de lado (12 dic).** De lado, el pie mide 0,36 torsos, lleva 3 tramos (la punta no tiene luz) y apunta hacia donde mira el cuerpo (en plancha y flexión, hacia la cabeza; en el puente, al revés). La punta se queda en el suelo mientras el tobillo esté a menos de 1,6 pies de él: así se ve la elevación de talones y la plancha no flota. Lo hace `lote.py`.
- **Huesos de referencia y apoyos quietos (12 dic).** `lote.py` dibuja de lado con muslo 0,80, tibia 0,78, brazo 0,605 y antebrazo 0,475 torsos; la mano o el pie que no se mueve se clava y la junta del medio sale por IK; en tabla (flexión, plancha), la pierna va recta. De frente, sin tocar.
- **Palo (12 dic).** En `apoyos`, `{ tipo: 'palo' }`: una vertical de la mano cercana al suelo (talones con apoyo).
- **Banco bajo las manos (12 dic).** En `apoyos`, `{ tipo: 'banco', mano: true }`: el banco va bajo la muñeca cercana cuando está quieta (flexión en banco, fondos). El cajón de la subida va donde el pie está quieto arriba, no en el suelo.
- La persona grabada no aparece: solo se guardan los puntos y el vídeo original se borra o se guarda en privado.
- **Formato 2 de las poses (preproceso, `tools/poses/preprocesar.py`):**
  1. Suavizado temporal gaussiano de x, y y z (sigma 1,6 fotogramas).
  2. `ladoCercano` (0 izquierdo, 1 derecho) decidido UNA vez por pose con la media de z de los hombros, nunca por fotograma.
  3. `piesFijos: true` en sentadilla, zancada estática y remo inclinado: tobillo, talón y punta a su mediana.
  4. Huesos rígidos con su longitud mediana; la pierna (muslo + tibia) mide el percentil 95 de la distancia cadera–tobillo, para que de pie quede recta; si ese percentil no llega al 75 % de muslo + tibia (la pierna no se estira en todo el clip, como en la sentadilla en pared), mide el 98 % de muslo + tibia. De lado, la rodilla por IK de dos huesos, del mismo lado que en la pose clave. Codo y muñeca desde el hombro, conservando la dirección. Tronco y cuello rígidos; `cabeza` trae el centro de la cabeza por fotograma.
  5. Pies cortos: del tobillo hacia la punta, al 55 %, con 1 o 2 luces.
  6. `huesos: [a, b, tramos]`: número fijo de luces por hueso (una cada 0,17 torsos), guardado en el JSON. 33 y 34 son el centro de los hombros y de las caderas.
  Las provisionales se preparan al vuelo con lo mismo que cabe en un solo fotograma.
- **Dibujo (C · Figura de luces):** interpolación Catmull-Rom entre fotogramas y `requestAnimationFrame` a la frecuencia de la pantalla; cada luz en una posición fija de su hueso; luces planas, sin brillo ni estela, todas del mismo radio; juntas y articulación clave, 1,45 veces. En miniaturas, menos luces por hueso, las mismas en todo el clip. Objetivo: 60 fps con dos figuras a la vez.
- Se reproduce de tres maneras (R21 de Instrumento): `quieta` en la lista y en la tarjeta de plan (fotograma clave), `una_repeticion` al abrir la tarjeta de ejercicio (de la pose clave al final, del principio a la pose clave, y para ahí: frena sola; tocar la repite, cámara lenta a la mitad) y `bucle` durante el entreno, mientras dura la serie. «A la silla», con su propia pose y el mismo sistema. Con movimiento reducido, siempre `quieta`.

```ts
type Pose = {
  movimientoId: string
  variante: 'regresion' | 'estandar' | 'progresion' | 'error_tipico'
  vista: 'frente' | 'lado'
  vistaPrincipal: 'frente' | 'lado'       // la que se enseña por defecto: sentadilla, zancada y remo, de lado; la de frente es para el error típico
  fps: 30
  duracionMs: 3000 | 4000
  formato: 2
  frames: [number, number, number][][]    // 33 puntos × (x, y, z) por fotograma, ya preprocesados
  ladoCercano: 0 | 1                      // una vez por pose
  piesFijos: boolean
  huesos: [number, number, number][]      // [a, b, luces fijas]; 33 y 34, centros de hombros y caderas
  cabeza: [number, number][]              // centro de la cabeza por fotograma
  articulacionClave: number[]             // en naranja: 1 a 3 juntas, las que trabaja el ejercicio y las de su indicación; nunca las de contrapeso (R16 de Instrumento)
  apoyos?: { tipo: 'banco' | 'cajon' | 'silla' | 'pared'; pie?: 'izq' | 'der'; lado?: 'delante'; lineas: [number, number, number, number | null][] }[]
  pesas?: { mano: 'izq' | 'der' | 'las-dos' }   // mancuernas que siguen a la muñeca
  banda?: { ancla: 'pies' | 'manos' | 'delante' | 'detras' | 'lado'; punto?: [number, number] }
  fotogramaClave: number                  // donde se queda quieto: abajo en los dinámicos
}
```

### Voz

- Una sola voz de Movi (ElevenLabs u otra con licencia comercial confirmada), generada por **frases cortas** que se guardan en la app: ejercicio, repeticiones, claves, ánimos y nombres.
- Respaldo sin conexión: la voz del dispositivo (Web Speech API).
- Sonido y vibración de Instrumento marcan el ritmo: clic por repetición, dos notas al cambiar de ejercicio, acorde al terminar.
