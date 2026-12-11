# conexion.md — La primera vez y la siguiente

**Versión:** 0.18
**Fecha:** 2026-12-09
**Cambios 0.18 (pedidos por `specs/app-core/spec.md` v0.9 y v0.10, 9 dic):** el paso de cuenta incluye «¿Cómo te llamamos?» con el nombre de pila y «TENGO 18 O MÁS · SEGUIR»: no es un paso nuevo (R16). R25 suma esa excepción, solo para el nombre. `Aviso.categoria` suma `avisos_falsos`, que solo abre la base de datos.
**Cambios 0.17 (decisiones de José sobre la auditoría, 7 dic):** «VER LAS DOS» pasa a «VER LOS DOS MUÑECOS» (regla de género). R15 y C8 dicen lo mismo: sin cuenta, iniciales; con cuenta, nombre de pila. El perfil público suma el tipo de compañero y «después» (C8). C2 solo pide la identidad a quien organiza; las clases y las instalaciones municipales las publican los locales y el equipo (`specs/app-core/spec.md`, 12). C9 y C11 no aplican al piloto.
**Cambios 0.16 (pedidos por `specs/app-core/spec.md` v0.4, 3 dic):** quien organiza una quedada de grupo de hasta 6 comprueba su identidad; apuntarse a un grupo sigue sin pedir nada (R16, C2). Al bloquear, el chat desaparece para quien bloquea y para la otra persona se archiva por inactividad (R18). La señal de encuentro también en grupo (R26). El plantón de quien organiza se registra igual (R28). C8 aclara qué se ve en los planes y qué es el perfil público. Tipos: `Nivel` y `FormatoPlan` con nombre, `Registro.zona` sin coordenadas, `Registro.avisos` con push y correo a la vez, `Aviso` con las categorías de app core.
**Cambios 0.15 (pedidos por `specs/app-core/spec.md`, 2 dic):** «paseo» en `FichaCompanero.despues` (la pregunta «Después de entrenar…» ya tiene la tecla «UN PASEO»); nota en R25 con la excepción del texto opcional de «Algo no fue bien».
**Cambios 0.14 (revisión de José, flujos 3 y 4, 2 dic):** en «Lo que te llevas», el medidor compara la dosis de hoy con la del estudio y lleva su etiqueta («30 DE 45 MIN»); «Lo que pasa dentro» va sobre pantalla; lo medido se junta cuando coincide. Después de entrenar: «Una pregunta» con cuatro teclas; «Hecho» con sesiones, personas distintas y reencuentros y una lectura semanal; «Sí mutuo» con los canales que se juntan y la quedada como pase; el sonido pasa a «Yo › Ajustes»; quien organiza ve un texto corto. Cambia R37.
**Cambios 0.13 (revisión de José del flujo 3, 2 dic):** entrenar con Ana: «¿Empezamos?» con dos canales y cuenta atrás que arranca sola; tu muñeco solo y grande, con Ana en una línea; la voz cuenta y el descanso llega solo; descanso con postura y agua; cambio de ejercicio con cuenta atrás; pantalla nueva «Lo que te llevas» con lecturas de lo que ven los estudios (R37).
**Cambios 0.12 (revisión de José, 2 dic):** la confianza, a elección. Mirar, grupos, clases y planes municipales, sin comprobación y sin DNI. Quien crea un plan en pareja elige «Solo con identidad comprobada» (encendido por defecto); la comprobación solo aparece al apuntarse a un plan que la pide. El sello solo en positivo. La vía sin biometría pasa a la recepción de un sitio Movi, nunca en un plan. Nuevas: «Proponer otra cosa» (solo en pareja, R33), «Plan hecho» (R34) y la nota técnica del borrado en Didit. Cambian R1, R16, R27, R31, R32, C2 y C5.
**Cambios 0.12, flujo 2 (revisión de José, 2 dic, tarde):** retraso con «LLEGO TARDE»; sin respuesta, «AVISAR A ANA» a los 5 min y «¿Qué hacemos?» a los 10; entrenar por tu cuenta con el anillo de dos mitades (R35); después de un plantón, «¿Qué pasó?» en privado (R36); «Poco margen» solo si el plan pide identidad; «¿Otro día?» pasa a «Proponer otra cosa»; compartir la ubicación con un enlace a una web, sin instalar nada; pista escrita o grabada; punto exacto con foto y «MAPA». El sello «COMPROBADA» sustituye al texto «IDENTIDAD COMPROBADA».
**Cambios 0.11 (decisiones de José, 29 y 30 nov):** fuera el selfie del registro. El registro es cuenta en un toque y nivel; en grupo, nada más. La identidad se comprueba solo para quedar en pareja, a solas, en un punto Movi: después de «ME APUNTO», con el sitio ya guardado, desde el móvil (DNI y vídeo selfie con un proveedor europeo) o en persona en un plan con alguien que organiza, antes de la quedada (nunca la otra persona de la pareja). Con menos de 12 h, solo desde el móvil y antes de guardar el sitio. Nadie del equipo ve imágenes. «IDENTIDAD COMPROBADA» sustituye a «FOTO VERIFICADA» en todo (R16, R27, R31, R32).
**Cambios 0.10:** «Hecho» propone el plan de la semana que mejor encaja con tu horario; el sí mutuo usa «REPETIR · VIE 8:00»; el total de quien organiza no lleva denominador y solo sale con 4 respuestas o más (R29).
**Cambios 0.9:** después de entrenar (flujo 4): una sola pantalla obligatoria y menos de 20 s (R30); versión de grupo (R29); compatibilidad con cinco teclas; sí mutuo con la misma hora y el mismo sitio a un toque. El chat se archiva por inactividad, nunca según las respuestas (R18).
**Cambios 0.8:** fuera se ve «Foto verificada», nunca «Verificada»: la app no presupone el género de nadie (ver `docs/voice.md`).
**Cambios 0.7:** la ubicación en directo es para tu persona de confianza, nunca para la otra persona (R28); el plantón se registra solo (R28); menú «···» con Bloquear y Algo no fue bien en todas las pantallas con otra persona (R7); la señal de encuentro también vibra (R26).
**Cambios 0.6:** la llamada previa es solo de voz (R5); el teléfono y el correo no salen hasta después de la primera quedada con un «repetiría» de las dos (R6); la ubicación en directo, apagada de partida (R28); en la cuenta, el aviso legal con enlaces. El encuentro (flujo 2): «Ya voy», ubicación en directo opcional, señal de encuentro, «Hemos terminado» y qué pasa si alguien no llega (R28). Foto sin verificar a tiempo: la quedada se pospone, no se cancela (R27). En la cuenta, primero la tecla de la plataforma.
**Cambios 0.5:** registro sin barreras: cuenta con Google, Apple o correo con enlace mágico, sin teléfono. La verificación la revisa el equipo y ninguna otra persona ve el selfie; tres estados. Nadie ve la cara de otra persona antes de conocerse: se reconocen con la señal de encuentro (R26).
**Cambios 0.4:** el registro queda en nivel, teléfono y selfie (solo en pareja); la zona se cambia desde la cabecera de Cerca. La primera vez termina antes de anochecer. Respuestas rápidas del chat nuevas. Sin reconocimiento facial automático.
**Cambios 0.3:** gana R15. Antes de apuntarte se ve el nombre y el tipo del punto Movi y los minutos andando; el punto exacto y su foto aparecen en «Estás dentro» (pasos 3 y 5, R15 y C4).
**Cambios 0.2:** feedback de José.
- Se puede ver gente sin registrarse, y solo hay 3 pasos obligatorios.
- Puntos Movi con tipos.
- Bono municipal con pase de tarjeta perforada.
- Ficha del entreno antes de quedar.
- «Tu tipo de compañero» en lugar de la numerología.
- Chat ligado a la quedada, al estilo Wallapop.
- Valoraciones sin estrellas: privadas, sellos positivos y aviso aparte.

**Estado:** aprobada (José, 7 dic)
**Origen:** análisis «Dónde estamos y qué falta», «Confianza, densidad y motor de entrenamiento» y «Ajustes a la spec de conexión» (claude.ai, 24–26 nov 2026).

---

## Principio

Movi convierte a un desconocido en alguien con quien entrenas. Ves quién hace deporte cerca sin registrarte, te registras solo para quedar, y la primera vez es en un sitio seguro con el entreno a la vista. Para repetir, las dos personas tienen que querer, y lo negativo nunca se hace público.

---

## La primera interacción

Es la pantalla que decide si Movi funciona. **Objetivo: que en menos de 2 minutos alguien se apunte a algo que le gusta, cerca y para hoy, mañana o esta semana.** El onboarding llega después, cuando ya quiere algo, y se siente como tocar un instrumento: rápido, con sonido y con gracia.

1. **Abres la app y ves planes, no formularios.** «Cerca de ti» con tres planes ordenados por cercanía en el tiempo: hoy, mañana, esta semana. Cada plan muestra la hora, el sitio a cuántos minutos, quién va (iniciales y nivel) y lo que se hace, con un vídeo corto en bucle.
2. **Una sola pregunta opcional para afinar: «¿Cuándo te viene bien?».** Arriba, los 7 días que vienen como teclas (HOY, VIE, SÁB…); debajo, las horas de 7 a 22 como un secuenciador de 16 pasos en azul, el color del tiempo. Se marca el rango tocando la hora de inicio y la de fin, o con tres atajos: mañana (7–13), tarde (14–19) y noche (20–22). Los planes que encajan suben y se cuentan al momento («VIE, SÁB · 7–10 H · 2 PLANES»), cada toque con su clic.
3. **Tocas un plan:** ves a la gente (su saludo, si lo tiene), la ficha del entreno, y el nombre y el tipo del punto Movi con los minutos andando, más el texto «El punto exacto lo ves al apuntarte».
4. **«Me apunto»** abre el registro, como instrumento, en dos pasos: (1) la cuenta con un toque («Continuar con Google» y «Continuar con Apple», teclas iguales y primero la de la plataforma: Google en Android, Apple en iOS; o, como alternativa, el correo con enlace mágico; sin teléfono. Debajo de las teclas: «Al seguir aceptas la política de privacidad y las condiciones», con enlaces. Después de entrar, dentro del mismo paso, «¿Cómo te llamamos?» con el nombre de pila y la tecla «TENGO 18 O MÁS · SEGUIR», v0.18, `specs/app-core/spec.md` 2.3) y (2) el nivel con su tecla (al elegir pasa solo a la siguiente pantalla). En grupo, en una clase o en una instalación municipal, nada más. La zona no es un paso: va en la cabecera de Cerca («LAS ROZAS · EL PINAR · CAMBIAR»).
4b. **Solo si el plan la pide: «Tu sitio está guardado».** Último paso, comprobar la identidad (ver «La confianza, a elección»). Se puede hacer luego, hasta 12 h antes. Si el plan no la pide, se entra directo.
5. **Celebración corta:** en grupo, el anillo se enciende y suena el acorde: «Estás dentro. Lucía te espera hoy a las 16:30…», con la foto del punto exacto. En pareja, «Plan hecho» (R34), después de «Identidad comprobada» o directo si el plan no la pedía. «Identidad comprobada» va sola: el anillo, «Ya está.» y CONTINUAR.
6. **Ahora sí, si quiere:** grabar su saludo, la ficha de compañero o «tu tipo de compañero». Todo opcional y todo con su sonido.

### La confianza, a elección

Sustituye a la comprobación obligatoria en pareja (hasta la 0.11).

- **Sin comprobación y sin DNI:** mirar planes, grupos, clases y planes municipales. Ningún plan de grupo pide llevar el DNI.
- **Al crear un plan en pareja:** el interruptor «Solo con identidad comprobada», una tecla enclavada (R19 de Instrumento) encendida por defecto, con su LED. Quien lo apaga acepta quedar con cualquiera que tenga cuenta.
- **Al apuntarse:** la comprobación solo aparece si el plan la pide; si no, se entra directo a «Plan hecho».
- **El sello, solo en positivo:** quien la ha comprobado muestra «IDENTIDAD COMPROBADA»; quien no, no muestra nada. Nunca «sin comprobar» ni nada parecido (R18 de Instrumento).
- **Una vez, y para todos tus planes:** se comprueba una sola vez.

### Comprobar la identidad (solo si el plan la pide)

1. **Cuándo:** después de «ME APUNTO», con el sitio ya guardado. Pantalla «Por qué se comprueba», con la etiqueta «TU SITIO ESTÁ GUARDADO». Título: «Una vez, y para todos tus planes». Texto: «Ana ha pedido quedar con personas con identidad comprobada. Es lo que querría cualquiera antes de quedar a solas con alguien.» Cuatro puntos: «Lo haces una sola vez.» · «Ni Ana ni Movi ven tu DNI ni tu cara: solo el sello.» · «Lo comprueba Didit, en la UE, y se borra en 7 días.» · «Comprobar no lo garantiza todo. Por eso la primera vez es de día y en un sitio con gente.» Teclas: COMPROBAR · 1 MIN, «Prefiero hacerlo en persona», «Luego» y el enlace «¿Por qué?».
2. **Hasta cuándo:** hasta 12 h antes de la quedada. Si no da tiempo, la quedada se pospone sin culpa (R27).
3. **Dos caminos:**
   - **(a) Desde el móvil, con Didit** (`PROVEEDOR_IDENTIDAD`; en la demo, simulado). Antes, consentimiento explícito con casilla sin marcar (R31). Cuatro pasos con su número: 1 Frente del DNI → 2 Reverso → 3 Tu cara, 3 s («Nadie la ve; se compara con el DNI y se borra») → 4 Comprobando (el último) → «Identidad comprobada». El DNI se dibuja en líneas, genérico y sin datos. Debajo, los sellos en texto con un candado (Lucide, trazo 1,5), sin logos de terceros: «Datos en la UE · Cifrado AES-256 y TLS 1.3 · ISO/IEC 27001 · SOC 2 Tipo 2 · Prueba de vida certificada (iBeta nivel 2)».
   - **(b) En persona, sin biometría:** «Prefiero hacerlo en persona» lleva a la recepción de un sitio Movi (un local colaborador o un punto municipal), **nunca en un plan**. En recepción miran el DNI o MiDNI y pulsan «Comprobado». Sin fotos. **Nunca lo comprueba la otra persona de la pareja.** La pantalla «En persona» enseña los sitios más cercanos con su horario. En el piloto, de ejemplo («Polideportivo municipal (ejemplo)»): no se nombran sitios reales sin acuerdo. Teclas: CÓMO LLEGAR (tinta) y MEJOR DESDE EL MÓVIL.
4. **Si hay dudas o se rechaza:** «Prueba otra vez o hazlo en persona». Nadie del equipo ve imágenes. La otra persona nunca se entera.
5. **Por qué (4 pasos):** una presentación en Instrumento —una pantalla OLED con un dibujo por paso, un anillo de 4 luces que marca por dónde vas, título y dos frases, SIGUIENTE abajo y «Saltar» arriba; se pasa con el dedo y cada paso suena con un clic—. Se abre desde el sello de Ana, desde «Cómo cuidamos los planes en pareja» en el plan y desde «¿Por qué?». Con plan, el paso 1 dice «Ana ya ha comprobado su identidad» · «Ana ha pedido quedar con personas con identidad comprobada. Así sabes con quién quedas, y Ana también. Ahora te toca a ti.». Sin plan (desde el sello de Ana), el paso 1 dice «Ana ha comprobado su identidad» · «Quien crea un plan a solas puede pedirla. Así sabes con quién quedas. Si algún día te la piden, te llevará 1 minuto.», la etiqueta bajo «TÚ» es «CUANDO QUIERAS», y termina con ENTENDIDO. El paso 2 termina con «Si lo prefieres, puedes hacerlo en persona, en la recepción de un sitio Movi.».
6. **Una vez y para siempre:** se comprueba una sola vez.

### Proponer otra cosa (solo en pareja, R33)

1. **En el plan de Ana**, junto a «ME APUNTO» (tinta), la tecla secundaria «PROPONER OTRA COSA».
2. **Qué cambia:** tres teclas enclavables, «OTRA HORA», «OTRO SITIO» y «OTRO EJERCICIO», con los selectores que ya existen (Selector de cuándo, puntos Movi cercanos, ejercicios del mismo patrón). Debajo, un saludo opcional de 20 s como máximo (`C · Grabadora`). Tecla principal: «ENVIAR A ANA».
3. **Quien recibe:** «Ana te propone otra hora» (u otro sitio, u otro ejercicio): el antes, tachado en `--color-tinta-3`, y el después con el color de su función (tiempo en azul, lugar en ocre; el ejercicio, en tinta con su muñeco). Teclas: «ACEPTAR» (tinta) y «ESTA VEZ NO».
4. **«ESTA VEZ NO»** manda una respuesta amable ya escrita («Esta vez no me viene bien. ¡Gracias por proponerlo!») y no pide motivos. Quien propuso ve «Esta vez no puede», nunca «rechazado».
5. **Una ronda por persona.** En «Te proponen otra cosa» y en «Esta vez no puede»: «Cada cual propone una vez. Si no encaja, otro plan.» El chat solo se abre con una propuesta aceptada (R18). Si el plan original pedía identidad comprobada, la propuesta también la pide.
6. **En grupo no hay contrapropuesta:** «Proponer otro plan» crea un plan nuevo.

### Plan hecho (R34)

Después de «Identidad comprobada», o directo si el plan no la pedía. Arriba, un anillo de luces pequeño (120 px) que se enciende una vez (en menos de 5 s, R23 de Instrumento; con movimiento reducido, el fotograma final, R24) con el acorde, si el sonido está encendido (R10). Debajo: «Tú y Ana · viernes, 8:00», el sitio en una línea con su cuadro de lugar («JUNTO AL CARTEL DE LAS MÁQUINAS · DEHESA · 6 MIN», sin foto; el punto exacto con foto queda en «Ya casi»), la onda de la sesión y los 3 ejercicios de la sesión en lista. Teclas: «VER LA SESIÓN» (tinta) y «AÑADIR AL CALENDARIO». Nunca «los dos» ni «juntas».

### El encuentro (flujo 2)

1. **Antes:** el chat se abre al aceptar la quedada. Cabecera: atrás, la inicial, el nombre de pila con el sello «COMPROBADA» y, debajo, en mono, «VIE 27 · 8:00 · DEHESA». La quedada va como franja fija arriba de los mensajes («VIE 27 · 8:00 · JUNTO AL CARTEL · VER PLAN ›»). Respuestas rápidas, la llamada de voz previa si las dos personas quieren («LLAMAR», con su icono y su etiqueta; en directo y sin grabar, R5) y «Proponer otra cosa» (antes «¿Otro día?»): arriba, «¿QUÉ CAMBIAS? HORA · SITIO · EJERCICIO», con las mismas reglas que R33.
2. **El día antes («Para reconoceros»):** recordatorio con el punto exacto y tu pista, escrita («Llevo un carrito azul») o grabada (20 s como máximo, R15 de Instrumento: «GRABAR PISTA»).
3. **Al salir:** «Ya voy» manda el aviso de inicio. La otra persona solo ve el tiempo que te falta («DE CAMINO · 3 MIN»), nunca tu posición ni un mapa. La tarjeta de confianza, en dos líneas: «Comparte tu ubicación con alguien de confianza hasta que terminéis. Caduca sola.», con «COMPARTIR MI UBICACIÓN» y «AHORA NO». Compartir abre el menú de compartir del móvil (Web Share API) con un enlace a una web con un punto en el mapa, que se abre sin instalar nada y caduca en 1 hora o con «Hemos terminado». Apagado por defecto.
4. **Al llegar («Ya casi»):** la foto del punto exacto (del catálogo de puntos de Movi) con la tecla «MAPA»; «Estoy aquí» en el punto exacto. Cuando las dos personas lo pulsan, la señal de encuentro (R26).
4b. **Si alguien llega tarde:** en el chat, «LLEGO TARDE · 5 / 10 / 15 MIN». Quien espera ve «Ana llega en 10 min» con «VOY CALENTANDO» (tinta) y «LA ESPERO». Al llegar, Ana se une en el bloque en curso.
4c. **Si no hay respuesta:** a la hora + 5 min, «AVISAR A ANA» (tinta, abajo) manda «Estoy aquí, ¿todo bien?». A la hora + 10 min, «¿Qué hacemos?», con «ENTRENAR POR MI CUENTA» (tinta), «ESPERAR 10 MIN MÁS» e «IRME». Movi pregunta en privado a la otra persona si está bien.
4d. **Entrenar por tu cuenta (R35):** la misma sesión con tu variante. Al acabar, «Hecho. Tu parte cuenta.». La otra persona recibe «Ana entrenó hoy en la Dehesa y te guardó tu parte. Hazla cuando puedas, hasta el lunes» (3 días como máximo).
4e. **Después de un plantón, en privado (R36):** «¿Qué pasó?» con «No vino», «Vino tarde» y «Al final no fui yo»; después, «INTENTARLO OTRO DÍA», «PREFIERO NO VOLVER A QUEDAR» (en silencio: dejáis de veros) y «Bloquear» a un toque.
5. **Al terminar:** «Hemos terminado» manda el aviso de fin, apaga el enlace y avisa a tu persona de confianza de que todo fue bien («Se apaga tu ubicación y avisamos a quien elegiste de que todo fue bien.»). Después, «Después de entrenar».

### Entrenar con Ana (flujo 3)

1. **¿Empezamos?** Título «¿Empezamos?», sin texto debajo, y tecla «EMPEZAR» (fuera «A punto»). Dos canales grandes, «TÚ» y «ANA», cada uno con su LED, que se enciende cuando esa persona pulsa. Mientras falta alguien, las tres luces del anillo están apagadas y sin número, y la pantalla dice «EMPIEZA CUANDO PULSÉIS TÚ Y ANA»; el 3-2-1 arranca solo cuando pulsáis tú y Ana. Con los dos encendidos, el anillo de cuenta atrás 3-2-1 (una luz por segundo, R6 de Instrumento) y el entreno arranca solo. Se ve solo tu variante, con «CAMBIAR».
2. **Durante el entreno** (calentar, serie, reto, estirar): tu muñeco, solo y grande (R22 de Instrumento). Ana va en una línea abajo, «ANA · A LA SILLA · A LA VEZ», con un LED que late con la voz. La tecla «VER LOS DOS MUÑECOS» enseña los dos muñecos a quien lo quiera. En pausa, los muñecos se quedan en la postura de inicio del ejercicio (de pie, quietos), nunca congelados en la pose clave.
3. **Descansos automáticos:** la voz cuenta las repeticiones al ritmo de la pose; al acabar la serie, pasa sola al descanso. «SERIE HECHA» se queda para terminar antes.
4. **Descanso:** el muñeco en postura de descanso (de pie, manos en la cadera) respira una vez y se queda quieto (R23 de Instrumento). En uno de cada dos descansos, «BEBE UN POCO DE AGUA» con la postura de beber. Abajo, en mono, «SIGUIENTE · [EJERCICIO]».
5. **Cambio de ejercicio** (el descanso entre ejercicios): cuenta atrás; el muñeco nuevo hace una repetición; al llegar a cero arranca solo. «YA» para empezar antes y «PAUSA». Fila «TU VARIANTE · [NOMBRE] ›», que abre «Tu variante». En el piloto, el ejercicio que llega tras la sentadilla es el reto (plancha chocando manos, «RODILLAS APOYADAS»), como anuncia la línea «SIGUIENTE» de la última serie.
6. **Bien hecho** y después **«Lo que te llevas»** (R37). Arriba, lo medido: minutos, minutos a la vez con Ana, minutos al aire libre y el anillo de la semana (minutos de la semana sobre 150, la recomendación de la OMS). Si los minutos con Ana o al aire libre coinciden con el total, una sola cifra y debajo «TODO CON ANA · AL AIRE LIBRE». Debajo, **«Lo que pasa dentro», sobre pantalla negra** (la única de la vista, R7 de Instrumento): 2 lecturas, distintas cada vez según la sesión, cada una con su medidor de 8 LED y su etiqueta visible debajo («30 DE 45 MIN»), y «¿De dónde sale?», que abre la fuente. Los medidores se encienden uno tras otro, una sola vez y en menos de 5 s en total; con movimiento reducido, el fotograma final.
7. **Terminar antes:** «Lo hecho cuenta: 18 minutos.», el anillo de la semana y 1 lectura sobre pantalla.

Lecturas y cuándo salen (en `src/piloto/lecturas.json`, con su texto, su condición, su dosis de referencia y su fuente, para añadir más sin tocar código). El medidor compara **la dosis de hoy con la del estudio**, nunca una medida en la persona; se llena al llegar a la referencia y no pasa de ahí.

| Lectura | Sale si | Medidor (hoy frente a la referencia) | Fuente |
|---|---|---|---|
| «Endocannabinoides en marcha: la química del buen humor.» | 30 min o más a ritmo moderado | minutos frente a 45 a ritmo moderado | https://pubmed.ncbi.nlm.nih.gov/33582575/ |
| «BDNF arriba: el abono de tus neuronas.» | cualquier sesión | sin medidor hasta comprobar la duración típica del estudio; solo el texto | https://pubmed.ncbi.nlm.nih.gov/25455510/ |
| «Moveros a la vez une: acerca y hace aguantar más.» | en pareja o en grupo | minutos a la vez frente a 45 | https://pmc.ncbi.nlm.nih.gov/articles/PMC2817271/ y https://pmc.ncbi.nlm.nih.gov/articles/PMC4985033/ |
| «Cinco minutos al aire libre ya suben el ánimo.» | al aire libre | minutos al aire libre frente a 5 | https://pubmed.ncbi.nlm.nih.gov/20337470/ |
| «80 minutos a la semana: la dosis que los estudios ven buena para el ánimo después del parto.» | solo si el perfil lo dice | minutos de la semana frente a 80 | https://pubmed.ncbi.nlm.nih.gov/39500542/ |
| «Caminar, el yoga y la fuerza son de lo que más ayuda al ánimo.» (semanal, en «Hecho») | cada semana | el anillo de la semana sobre 150 | https://pmc.ncbi.nlm.nih.gov/articles/PMC10870815/ |
| Relaciones y salud (Holt-Lunstad et al., 2010, PLoS Medicine) | — | — | enlace pendiente de comprobar: **no se publica** hasta tenerlo |

### Después de entrenar (flujo 4)

Menos de 20 s. Solo la primera pantalla es obligatoria (R30).

1. **01 · ¿Repetirías con Ana?** (pareja). Tres teclas privadas: «Repetiría», «Mejor con otra persona», «No era lo mío». Ana no ve tu respuesta (R8).
2. **01b · ¿Volverías a este plan?** (grupo). «Repetiría», «Mejor otro plan», «No era lo mío» y, opcional, «¿Con quién repetirías?» con las personas del grupo como teclas enclavadas (R29).
3. **02 · Compatibilidad y sellos** (opcional, «SALTAR»). Cinco teclas del 1 al 5, privadas y solo para emparejar (R11), y de 0 a 3 sellos, que se publican cuando las dos personas han valorado o a las 48 h (R20).
4. **03 · Una pregunta de la ficha** (opcional, R17). «Después de entrenar…» con cuatro teclas: «UN CAFÉ», «UN PASEO», «DEPENDE» y «A LO MÍO». Sin campo de texto (R25).
5. **04 · Hecho.** No dice nada de la otra persona. Cifras: sesiones hechas, personas distintas con las que has entrenado y reencuentros (los minutos de hoy ya están en «Lo que te llevas»). Debajo, una lectura semanal de `lecturas.json` con el anillo de la semana sobre 150 y «¿De dónde sale?». Después, «ESTA SEMANA, CERCA DE TI» con la tarjeta del plan que mejor encaja con tu horario; tecla principal «VER EL PLAN» y secundaria «VOLVER A CERCA».
6. **05 · Sí mutuo** (más tarde, con notificación). Arriba, los canales «TÚ» y «ANA» (el mismo componente de «¿Empezamos?») encendidos, que se juntan con el acorde: una vez y en menos de 5 s (R23 de Instrumento), fotograma final con movimiento reducido (R24) y sonido opcional (R10). «Ana también repetiría». La quedada, como **pase** sobre pantalla negra (la única de la vista): un billete con talón (`C · Pase`, Instrumento v0.28). En el talón, «REENCUENTRO», «Nº 1» y «SÍ MUTUO»; en el cuerpo, «TU PRÓXIMO PLAN», «CON ANA», «Vie 4 · 8:00» en grande y en azul tiempo de pantalla (`--color-tiempo-pantalla`), el sitio con su cuadro ocre y el entreno. Aparte, con candado abierto: «Teléfono y correo, abiertos. Podéis daros el teléfono en el chat.» (R6). Teclas: «REPETIR · VIE 8:00» (tinta) y «OTRA HORA».
7. **06 · Sellos en «Yo»** a las 48 h, con su recuento (R20). Sin tecla de sonido: el sonido vive en **«Yo › Ajustes»**, en la fila «SONIDO Y VIBRACIÓN» con su interruptor. A Ajustes se llega desde Yo: la tecla «AJUSTES» arriba o el menú «···»; nunca desde una fila dentro de Sellos.
8. **07 · Quien organiza** un plan de grupo solo ve un total privado («6 VOLVERÍAN», sin «de cuántas»), nunca quién ni las otras respuestas, y solo cuando han contestado al menos 4 personas (R29). Texto: solo «Sale con 4 respuestas o más.» Pantalla: «SOLO LO VES TÚ», «VIE · 17:10», el 6 y sus LED (solo quien volvería, nunca sobre el total). Tecla «REPETIR · VIE 17:10», en una línea.

---

## Lo que se elimina

| Se elimina | Por qué |
|---|---|
| Obligar a que la primera vez sea en grupo | Era una barrera alta. Lo que protege es el sitio y la verificación. |
| Un onboarding con 8 preguntas antes de ver a nadie | Barrera de entrada. Las preguntas llegan de una en una, después de cada sesión. |
| Numerología como juego principal | No tiene base científica. La sustituye «tu tipo de compañero» (cronotipo y rasgos); la numerología queda como guiño etiquetado. |
| Mensajes entre desconocidos antes de aceptar una quedada | El chat se abre cuando las dos personas aceptan. |
| Estrellas y medias públicas | Se inflan y castigan una mala tarde. Las sustituyen sellos positivos y señales de lo que has hecho. |
| Ofrecer primero una clase de pago a quien está solo | Lo gratis va primero (auditoría, F15). |

---

## Modelo de datos

```ts
// Registro: solo esto es obligatorio, y solo al pulsar «me apunto»
type Nivel = 'activo' | 'en_marcha' | 'en_forma' | 'potencia' | 'elite'   // el motor guarda su 1–5 como equivalencia
type FormatoPlan = 'pareja' | 'grupo_pequeno' | 'clase_local' | 'instalacion_municipal'   // el `Modo` del código se deriva: todo lo que no es pareja es grupo

type Registro = {
  zona: { barrio: string; celda: string }   // nunca coordenadas exactas (A2 de app core); la celda es de unos 1 km
  nivel: Nivel
  cuenta: 'google' | 'apple' | 'correo'  // el correo, con enlace mágico; nunca visible para otras personas
  identidad?: { comprobada: true; fecha: string; via: 'proveedor' | 'recepcion' }   // Movi no guarda ni imágenes ni datos del DNI. Fuera solo se ve «Identidad comprobada»; sin ella, nada
  avisos: { push: boolean; correo: boolean }   // los dos a la vez se pueden; el SMS queda opcional y para más adelante
}

// La ficha se completa poco a poco: una pregunta después de cada sesión
type FichaCompanero = {
  disponibilidad?: { dias: ('lun' | 'mar' | 'mie' | 'jue' | 'vie' | 'sab' | 'dom')[]; desde: number; hasta: number }  // horas 7–22
  vieneCon?: 'solo' | 'carrito' | 'perro' | 'ninos'
  charla?: 'charla' | 'un_poco' | 'silencio'
  puntualidad?: 'puntual' | 'mas_o_menos' | 'llego_cuando_llego'
  despues?: 'cafe' | 'paseo' | 'depende' | 'a_lo_mio'
  motivacion?: 'reirme' | 'superarme' | 'desconectar'
  conQuien: 'solo_mujeres' | 'solo_hombres' | 'me_da_igual'
  franjaEdad?: '18_29' | '30_39' | '40_49' | '50_64' | '65_mas'
  tipo?: TipoCompanero
  mesNacimiento?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12   // dato curioso; nunca día ni año
  saludo?: Grabacion
}

// «Tu tipo de compañero»: cronotipo y rasgos inspirados en el TIPI (10 ítems, Gosling)
type TipoCompanero = {
  cronotipo: 'alondra' | 'buho' | 'intermedio'
  energia: 'tira_del_grupo' | 'constante' | 'a_su_ritmo'
  sociabilidad: 'charlatana' | 'equilibrada' | 'tranquila'
  arquetipo: string                      // «la alondra charlatana»
}

type Grabacion = {
  uso: 'saludo' | 'mensaje'
  duracionMs: number                     // máximo 20000
  recorte: { inicioMs: number; finMs: number }
  alternativaTexto?: string
  estado: 'activa' | 'denunciada' | 'retirada'
}

// Puntos Movi
type PuntoMovi = {
  nombre: string
  tipo: 'gimnasio_aire_libre' | 'calistenia' | 'biosaludable' | 'camino'
      | 'zona_perros' | 'pista_libre' | 'plaza' | 'instalacion_municipal' | 'local_asociado'
  puntoExacto: string                    // «junto al cartel de las máquinas»
  foto: string
  etiquetas: ('maquinas' | 'mayores' | 'perros' | 'carrito' | 'ruta' | 'ninos')[]
  equipamiento: string[]                 // lo usa el motor de entrenamiento
}

// Ayuntamiento: bono de bienvenida en compañía
type BonoBienvenida = {
  instalacion: string                    // polideportivo municipal
  sesiones: 5
  usadas: 0 | 1 | 2 | 3 | 4 | 5          // la tarjeta perforada
  titulares: [string, string]            // las dos personas
  acceso: 'qr_tornos' | 'qr_personal'
}

// La primera vez
type PrimeraVez = {
  formato: FormatoPlan
  lugar: PuntoMovi
  franja: 'diurna'
  fichaEntrenoId: string                 // la ficha que las dos ven antes
  avisoInicio: boolean
  avisoFin: boolean
  ubicacionEnDirecto?: boolean           // 1 hora, el día de la quedada
  llamadaVozPrevia: boolean           // solo de voz, en directo, sin grabar (R5)
}

// Plan en pareja: quien lo crea decide si pide identidad comprobada (R1)
type PlanPareja = {
  soloIdentidadComprobada: boolean       // encendido por defecto
}

// Proponer otra cosa (R33): una ronda por persona
type Contrapropuesta = {
  planId: string
  de: string                             // quien propone
  cambia: 'hora' | 'sitio' | 'ejercicio'
  antes: string
  despues: string
  saludo?: Grabacion                     // máximo 20 s
  estado: 'enviada' | 'aceptada' | 'esta_vez_no'   // nunca «rechazada»
  pideIdentidad: boolean                 // la del plan original
}

// Chat: solo a partir de una quedada aceptada
type Chat = {
  abiertoDesde: 'quedada_aceptada'
  mensajes: (
    | { tipo: 'texto'; texto: string }
    | { tipo: 'rapido'; clave: 'llego_5' | 'estoy_aqui' | 'nos_vemos' | 'otro_dia' }   // «¿Otro día?» abre la tarjeta de otra hora
    | { tipo: 'audio'; grabacion: Grabacion }
    | { tipo: 'tarjeta_quedada'; dia: string; hora: string; puntoId: string; estado: 'propuesta' | 'aceptada' | 'otra_hora' | 'pospuesta_identidad' }
  )[]
  estado: 'activo' | 'archivado'         // se archiva si no hay sí mutuo
}

// El día de la quedada (flujo 2)
type Encuentro = {
  retraso?: 5 | 10 | 15                   // «LLEGO TARDE»; quien espera: «VOY CALENTANDO» o «LA ESPERO»
  porMiCuenta?: { de: string; hecho: string; plazo: string }   // R35: la otra persona tiene hasta `plazo` (3 días como máximo)
  queHacemos?: 'por_mi_cuenta' | 'esperar_10' | 'irme'          // a la hora + 10 min sin respuesta
  quedadaId: string
  yaVoy?: string                          // hora del aviso de inicio; la otra persona solo ve los minutos que faltan
  estoyAqui?: string                      // hora; con las dos, la señal de encuentro
  confianza?: { enlaceCaduca: string }    // enlace de ubicación en directo; no se guarda el contacto
  plantonRegistrado?: boolean             // solo si la otra persona no pulsó «Estoy aquí»
  terminado?: string                      // «Hemos terminado»: aviso de fin y aviso a la persona de confianza
}

// Valoraciones: tres capas separadas
type Valoracion = {
  respuesta: 'repetiria' | 'otra_persona' | 'no_era_lo_mio'   // privada; en grupo, 'otra_persona' es «Mejor otro plan»
  conQuienRepetiria?: string[]                                 // solo en grupo, privada; un sí mutuo entre dos personas propone quedar en pareja más adelante
  compatibilidad?: 1 | 2 | 3 | 4 | 5                          // privada, solo emparejamiento; cinco teclas
  sellos?: ('puntual' | 'buena_conversacion' | 'me_motivo' | 'paciencia' | 'buen_humor' | 'me_enseno')[]
}

type Reputacion = {                      // lo único público
  identidadComprobada: boolean           // el sello «IDENTIDAD COMPROBADA», con el nombre de pila
  sesionesHechas: number
  personasQueRepiten: number
  sellos: { sello: string; veces: number }[]
}

type DespuesDelPlanton = {                // R36: privado; nunca se ve fuera
  quePaso: 'no_vino' | 'vino_tarde' | 'no_fui_yo'
  decision?: 'otro_dia' | 'no_volver' | 'bloquear'
}

// Solo lo ve el equipo. Categorías de «Algo no fue bien» (app core, 1.2); el plantón no es un aviso: va en Encuentro.plantonRegistrado (R28)
type Aviso = {
  categoria: 'incomodidad' | 'insistencia' | 'sexual' | 'dinero_datos' | 'identidad' | 'violencia' | 'otra' | 'filtro_automatico' | 'avisos_falsos'   // avisos_falsos: solo la base de datos (app core 2.3)
  texto?: string                          // «Cuéntanos», hasta 1.000 caracteres (R25)
  prioridad: 'urgente' | 'alta' | 'normal'
  estado: 'abierto' | 'en_revision' | 'cerrado'
  planId?: string
}
```

---

## Reglas duras

1. **R1 —** La primera vez es siempre de día y en un punto Movi, un local asociado o una instalación municipal. En pareja, quien crea el plan decide si pide identidad comprobada («Solo con identidad comprobada», encendido por defecto); en un grupo con quien organiza, en una clase o en una instalación municipal nunca se pide. En la primera vez, los planes terminan antes de anochecer: el selector de horas llega hasta la puesta de sol y el atajo NOCHE no aparece hasta después de la primera sesión.
2. **R2 —** Una pareja mixta, la primera vez, solo si las dos lo han marcado.
3. **R3 —** El formato de la primera vez lo elige la persona: pareja (por defecto), grupo pequeño, clase o instalación municipal.
4. **R4 —** Antes de la primera vez suena el saludo de la otra persona, si lo tiene.
5. **R5 —** La llamada previa es opcional, en directo, no se graba y es solo de voz («Llamada de voz»): la cara, en persona (R26).
6. **R6 —** Antes de conocerse, el teléfono y el correo no se comparten: un mensaje que los lleve no sale, y el chat lo explica («Este mensaje no sale»). Se pueden compartir solo después de la primera quedada y si las dos personas han respondido «repetiría».
7. **R7 —** Bloquear y «Algo no fue bien» están a un toque en cualquier pantalla con otra persona: el menú «···» arriba a la derecha.
8. **R8 —** Repetir requiere un sí de las dos personas. Un «no» nunca se comunica.
9. **R9 —** Tras tres «no era lo mío» seguidos, se propone otro formato.
10. **R10 —** La numerología, si aparece, lleva la etiqueta «sin base científica» y nunca entra en el emparejamiento.
11. **R11 —** Ningún porcentaje de compatibilidad salvo el calculado de señales reales.
12. **R12 —** El saludo dura como máximo 20 s, se puede escuchar, recortar, borrar y regrabar, se puede denunciar, y tiene alternativa en texto.
13. **R13 —** A quien está solo, primero se le ofrece lo gratis: puntos Movi e instalaciones municipales.
14. **R14 —** La clase en compañía es para dos: Movi empareja antes de reservar.
15. **R15 —** Se puede ver quién entrena cerca sin registrarse: iniciales, nivel, hora y sitio aproximado. Con cuenta, en lugar de las iniciales, el nombre de pila (C8, v0.17). Nunca el sitio exacto ni la cara. Antes de apuntarte, del punto Movi solo se ve el nombre, el tipo y los minutos andando; el punto exacto y su foto se ven al apuntarte.
16. **R16 —** Antes de quedar hay 2 pasos obligatorios, la cuenta y el nivel. Solo si el plan en pareja la pide, se comprueba además la identidad, después de «ME APUNTO» y con el sitio ya guardado (ver «Comprobar la identidad»). La zona sale de la ubicación y se cambia desde la cabecera de Cerca. Nadie del equipo ve imágenes. Fuera solo se ve el sello «IDENTIDAD COMPROBADA» con el nombre de pila (sin género, ver `docs/voice.md`); quien no la ha comprobado no muestra nada. Va encendida por defecto porque sin ella el filtro «solo mujeres» no protege. *Organizar no es apuntarse (v0.16):* quien organiza una quedada de grupo de hasta 6 personas en un punto Movi comprueba su identidad una vez, y vale para todos sus planes; quien convoca a desconocidos responde por el grupo. Apuntarse a un grupo sigue sin pedir nada (`specs/app-core/spec.md`, 6).
17. **R17 —** Después de cada sesión se hace una sola pregunta de la ficha, como mucho.
18. **R18 —** El chat solo se abre cuando las dos personas aceptan una quedada. Se archiva por inactividad, a los 7 días sin mensajes y para todo el mundo, nunca según las respuestas de después de entrenar: así nadie puede deducir un «no» (R8). Al bloquear, el chat desaparece al momento para quien bloquea; para la otra persona sigue igual y se archiva por inactividad, como cualquier chat, para que no pueda deducir el bloqueo (`specs/app-core/spec.md`, 1.1).
19. **R19 —** La ficha del entreno se ve antes de quedar, con vídeo corto por ejercicio y la variante de cada persona.
20. **R20 —** Nada negativo es público: ni medias, ni estrellas, ni comentarios. Los sellos son solo positivos y se publican cuando las dos personas han valorado, o a las 48 h.
21. **R21 —** Cada punto Movi tiene su punto exacto de encuentro, una foto y etiquetas, y el entreno usa su equipamiento.
22. **R22 —** El bono municipal es para dos personas que entran juntas: 5 sesiones en franjas de poca demanda, con la tarjeta perforada como pase.
23. **R23 —** La primera pantalla al abrir la app muestra planes concretos (hoy, mañana, esta semana), nunca un formulario ni un tutorial.
24. **R24 —** Si no hay planes cerca esta semana, se ofrece crear uno en un punto Movi o unirse a una sesión municipal gratuita, nunca una pantalla vacía.
25. **R25 —** Cada paso del registro y de la ficha se responde con una tecla o una rueda, con su sonido y su respuesta inmediata; ningún campo de texto salvo el correo, si no se entra con Google o Apple. *Excepción (v0.15):* el paso «Cuéntanos» de «Algo no fue bien» lleva un campo de texto libre y opcional, hasta 1.000 caracteres, porque en un aviso hace falta poder explicarse (`specs/app-core/spec.md`, 1.2). *Excepción (v0.18):* el nombre de pila, hasta 20 caracteres y solo el nombre: en «¿Cómo te llamamos?», dentro del paso de cuenta, y para cambiarlo, arriba en Yo › Tu ficha (`specs/app-core/spec.md`, 2.3). Fuera del chat, son los únicos.
26. **R26 —** Ninguna persona ve la cara de otra antes de conocerse. Se reconocen con la señal de encuentro: cuando las dos pulsan «Estoy aquí», los dos móviles encienden el mismo patrón en el anillo de 40 luces, suena el mismo acorde y vibran con el mismo ritmo (`navigator.vibrate` con el patrón de la quedada; con movimiento reducido también vibran; donde no se puede vibrar, quedan la luz y el acorde). Debajo, la pista opcional que deja cada persona («Llevo un carrito azul»). Ver `C · Señal de encuentro` en `specs/foundations/instrumento.md`. En grupo, la enciende quien organiza: su móvil y los de quienes van llegando y pulsan «Estoy aquí» encienden el mismo patrón; es el «aquí es» del grupo (`specs/app-core/spec.md`, 8).
27. **R27 —** Identidad sin comprobar a tiempo (solo en planes que la piden; si el plan no la pide, tampoco hay «Poco margen»: «ME APUNTO» directo). Se puede comprobar hasta 12 h antes de la quedada. Si a 12 h sigue sin comprobar, la quedada pasa a `pospuesta_identidad`: no se cancela. Las dos personas reciben un aviso sin culpa, «Os proponemos otro día.», con la tarjeta de otra hora, sin decir de quién falta. Si hay un plan de grupo cerca a esa hora, se les ofrece como alternativa; nunca se cambia solo. Si alguien se apunta a un plan que la pide con menos de 12 h de margen y aún no tiene la identidad comprobada, se comprueba en ese momento desde el móvil, antes de guardar el sitio: el sitio no se guarda sin comprobar. Texto: «Para quedar hoy a solas, comprueba que eres tú ahora. Es 1 minuto.» Teclas: COMPROBAR Y APUNTARME · 1 MIN (tinta) y VER PLANES EN GRUPO.
28. **R28 —** Llegar y terminar. «Ya voy» manda el aviso de inicio; la otra persona solo ve cuánto te falta, nunca tu posición ni un mapa. El mapa en directo es solo para tu persona de confianza: «Compartir mi ubicación» abre el menú de compartir del móvil con un enlace que caduca en 1 hora o con «Hemos terminado». Apagado por defecto y sin guardar su teléfono ni su contacto. Si la otra persona no llega, a la hora + 5 min «Avisar a Ana» (tinta) manda «Estoy aquí, ¿todo bien?»; a la hora + 10 min, «¿Qué hacemos?» (entrenar por tu cuenta, R35; esperar 10 min más; irte). El plantón se registra solo cuando la otra persona no pulsa «Estoy aquí»: nadie tiene que denunciarlo. Si quien no llega es quien organiza un grupo, se registra igual como plantón suyo y cuenta para la R36, aunque al grupo se le presente como cancelación, sin culpa (`specs/app-core/spec.md`, 8). «Algo no fue bien» queda como enlace de texto, para comportamientos, por el canal privado (R7). «Hemos terminado» manda el aviso de fin, apaga el enlace y avisa a la persona de confianza de que todo fue bien.
29. **R29 —** Después de un plan de grupo: «¿Volverías a este plan?» («Repetiría · Mejor otro plan · No era lo mío») y, opcional, «¿Con quién repetirías?», con las personas del grupo como teclas enclavadas. Un sí mutuo entre dos personas del grupo hace que más adelante se les proponga quedar en pareja. Quien organiza solo ve un total privado («6 VOLVERÍAN»), sin denominador y solo cuando han contestado al menos 4 personas, para que no se pueda adivinar quién contestó qué.
30. **R30 —** Después de entrenar dura menos de 20 s: solo «¿Repetirías?» es obligatoria; compatibilidad y sellos van juntos en una pantalla opcional con «SALTAR», y la pregunta de la ficha también es opcional. El sí mutuo propone la misma hora y el mismo sitio con un toque.
31. **R31 —** Antes del camino desde el móvil, consentimiento explícito con una casilla sin marcar. La pantalla nombra al proveedor (Didit) con `PROVEEDOR_IDENTIDAD` y resume: QUIÉN LO VE «Solo el proveedor, para comprobarlo» · CUÁNTO DURA «Se borra a los 7 días» · QUÉ GUARDA MOVI «Comprobado» y la fecha. Casilla: «Acepto que [proveedor] compare mi cara con la foto de mi DNI (datos biométricos) solo para comprobar mi identidad. Puedo retirar este permiso cuando quiera.», con enlace a la política de privacidad. «Prefiero hacerlo en persona» está siempre visible y lleva a la recepción de un sitio Movi (lo exige la AEPD para datos biométricos: tiene que haber alternativa sin biometría).
32. **R32 —** Qué ve cada cual: la otra persona solo ve el sello «COMPROBADA» (`C · Sello comprobada`) junto al nombre de pila. Movi guarda solo «comprobado» y la fecha; el proveedor borra la foto y el DNI a los 7 días; se puede pedir que borremos el sello cuando se quiera. El detalle del plan lo dice antes de apuntarse: «IDENTIDAD COMPROBADA» (en pareja, si la pide), «CLASE GUIADA», «INSTALACIÓN MUNICIPAL». Sin presuponer el género de quien guía la clase (nada de «monitora» ni «monitor» en etiquetas ni títulos). Los 7 días los cumple el servidor (ver «Nota técnica: borrado en Didit»).
33. **R33 —** Proponer otra cosa, solo en pareja: hora, sitio o ejercicio, con un saludo opcional de 20 s como máximo. Quien recibe ve el antes y el después con el color de su función y responde «ACEPTAR» o «ESTA VEZ NO»; «ESTA VEZ NO» manda una respuesta amable ya escrita y no pide motivos; quien propuso ve «Esta vez no puede», nunca «rechazado» (R20). Una ronda por persona: «Cada cual propone una vez. Si no encaja, otro plan.»; el chat solo se abre con una propuesta aceptada (R18). Si el plan pedía identidad comprobada, se mantiene. En grupo, «Proponer otro plan» crea uno nuevo.
34. **R34 —** «Plan hecho» cierra el apuntarse en pareja: «Tú y Ana · día, hora», el punto exacto, la onda y los ejercicios, «VER LA SESIÓN» (tinta) y «AÑADIR AL CALENDARIO». El anillo se enciende una vez en menos de 5 s (R23 de Instrumento), queda fijo con movimiento reducido (R24) y el acorde es opcional (R10).
35. **R35 —** Entrenar por tu cuenta, asíncrono. Si la otra persona no aparece, puedes hacer la misma sesión con tu variante; la otra persona tiene 3 días como máximo para hacer su parte. Un anillo compartido de dos mitades de LED: cada mitad se enciende cuando esa persona completa su parte y el anillo se cierra con las dos. Cifras: minutos, series y días seguidos; nunca calorías.
36. **R36 —** Después de un plantón, todo es privado (R20; R18 de Instrumento): «¿Qué pasó?», «INTENTARLO OTRO DÍA», «PREFIERO NO VOLVER A QUEDAR» (silencioso: dejáis de veros) y «Bloquear» a un toque. Regla interna, nunca visible: con 2 plantones, solo planes de grupo durante 30 días.
37. **R37 —** Lo que te llevas: lo medido arriba (minutos, minutos a la vez con la otra persona, al aire libre y la semana sobre 150, OMS) y, debajo, lo que ven los estudios, nunca lo que midamos en ti. Nunca calorías, nunca «has creado neuronas», nunca tono médico. Cada lectura enseña su fuente. El medidor compara la dosis de hoy con la dosis de referencia del estudio y lleva su etiqueta visible («30 DE 45 MIN»); si el estudio no da una dosis comprobada, la lectura va sin medidor. Una lectura sin enlace comprobado a su fuente no se publica.

---

## Criterios de aceptación

- [x] **C1 —** Se puede llegar a «Cerca» y ver sesiones sin crear cuenta.
- [x] **C2 —** «Me apunto» lleva a un registro de menos de 60 segundos: cuenta con un toque, nivel y, si el plan en pareja la pide, la comprobación. Ninguna pantalla pide el teléfono. Apuntarse a un grupo, a una clase o a una instalación municipal no comprueba la identidad ni pide el DNI. La identidad solo se pide a quien organiza una quedada de grupo de hasta 6, una vez (R16). Las clases y las instalaciones municipales no las abre una persona: las publican los locales y el equipo (`specs/app-core/spec.md`, 12), así que en el piloto no se abren (v0.17).
- [x] **C3 —** Después de cada sesión hay como mucho una pregunta de la ficha; la ficha completa también se puede hacer desde «Yo».
- [x] **C4 —** La propuesta de primera vez muestra el saludo, el formato, el nombre y el tipo del punto Movi con los minutos andando, la hora y la ficha del entreno. El punto exacto y su foto aparecen al apuntarte, en «Estás dentro».
- [x] **C5 —** No existe ningún camino que proponga una primera vez de noche o fuera de un lugar seguro, ni que deje entrar sin comprobar en un plan que pide identidad comprobada.
- [x] **C13 —** «Proponer otra cosa» solo existe en pareja, una ronda por persona, y nunca dice «rechazado».
- [x] **C14 —** «Plan hecho» llega después de «Identidad comprobada» o directo, y su anillo no se mueve más de 5 s.
- [x] **C6 —** El chat tiene tarjeta de quedada, respuestas rápidas y audio opcional, y no existe antes de aceptar.
- [x] **C7 —** Después de entrenar: tres respuestas privadas (la única pantalla obligatoria), la compatibilidad opcional con cinco teclas y los sellos, en menos de 20 s. Nunca se revela nada de la otra persona; el chat no se archiva por las respuestas.
- [x] **C12 —** En grupo, «¿Volverías a este plan?» y «¿Con quién repetirías?»; quien organiza solo ve un total.
- [ ] **C8 —** En los planes, sin cuenta, se ven las iniciales y el nivel; con cuenta, el nombre de pila y el nivel (R15, R16). El perfil público es el bloque de reputación y solo muestra el sello de identidad comprobada, sesiones, personas que repiten, sellos y, si la persona los ha rellenado, su tipo de compañero (`FichaCompanero.tipo`) y lo que hace después (`FichaCompanero.despues`) (v0.17).
- [ ] **C9 —** La tarjeta perforada del bono muestra a las dos personas, las 5 sesiones y el QR. *No aplica al piloto: el bono espera al convenio municipal (R7 de producto).*
- [x] **C10 —** Desde que se abre la app hasta apuntarse a un plan hay menos de 2 minutos y como mucho 4 pantallas con decisiones.
- [ ] **C11 —** Se mide el tiempo hasta la primera inscripción y el porcentaje de quienes se apuntan a algo en su primera visita. *No aplica al piloto: se mide en la app core (`specs/app-core/spec.md`, 13).*

### Nota técnica: borrado en Didit

Didit guarda las sesiones **1 mes como mínimo**: su retención no baja a 7 días. Para cumplir «se borra en 7 días» (R31, R32), el servidor de Movi borra la sesión por API en cuanto recibe el resultado (webhook de decisión): `DELETE /v3/session/{session_id}/delete/`, con la clave de API en el servidor y nunca en el cliente. Movi guarda solo «comprobado», la vía y la fecha. Si el borrado falla, se reintenta y se avisa al equipo; nunca se guarda la imagen para reintentar.

---

## Fuera de alcance

- **Integración real con el proveedor de identidad.** En el piloto, simulada (`PROVEEDOR_IDENTIDAD` = Didit). Falta firmar con Didit el contrato de encargo del tratamiento.
- **SMS.** Los avisos llegan por notificación o por correo; el SMS queda opcional y para más adelante.
- **Integración con los tornos municipales.** En el piloto, el personal comprueba el QR en pantalla. La integración con Deporsite depende del convenio.
- **Pagos dentro de la app.**
- **Grabar vídeos con IA para explicar ejercicios.** La técnica necesita vídeo real.

---

## Trazabilidad

- **Diseño:**
  - `AppM · Cerca` (sin registro)
  - `AppM · Registro` (3 pasos)
  - `AppM · Primera vez`
  - `AppM · Ficha del entreno`
  - `AppM · Chat de quedada`
  - Paper, página «Piloto 4 · Después de entrenar»: `AppM · Después · 01` a `07` y `01b`
  - `AppM · Tarjeta perforada`
  - `AppM · Mensaje a Ana`
  - Referencias: `design/instrumento/referencia/grabadora.dc.html`, `design/instrumento/referencia/primera-interaccion.dc.html` y `design/instrumento/referencia/ejercicio-en-luces.dc.html`, `design/instrumento/referencia/onda-o-puntos.html` y `design/instrumento/referencia/perfil-exploracion.html`
- **Specs relacionadas:**
  - `specs/foundations/instrumento.md` (C · Grabadora)
  - `specs/foundations/producto.md`
  - `specs/workout-engine.md` (equipamiento del punto)
  - `specs/program/spec.md` (rama `feat/programa`)
  - `specs/app-core/spec.md` (v0.4): pide los cambios de la v0.15 y la v0.16
- **Fuentes:**
  - Ayuntamiento de Las Rozas: Carta de Servicios de Deportes, Normativa del Bonodeporte, notas de prensa de las zonas de calistenia (2023) y del gimnasio al aire libre (2025).
  - Comunidad de Madrid: parques biosaludables.
  - Apps: MuscleWiki API, Hyperhuman, Nike Training Club, consejos de seguridad de Wallapop, Uber (valoraciones e insignias).
  - Investigación: Fradkin, Grewal y Holtz (Airbnb); TIPI de Gosling; metaanálisis del efecto de la edad relativa (Sports Medicine, 2018).
