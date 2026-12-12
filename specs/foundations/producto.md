# producto.md — Hábito, métricas y límites

**Versión:** 0.4
**Fecha:** 2026-12-12
**Cambios 0.4 (José, 12 dic):** sección «Para quién» con los seis usuarios principales (`docs/audience.md` v3.1). No cambia ninguna regla.
**Cambios 0.3 (pedido por `specs/app-core/spec.md` v0.4, 3 dic):** `Notificacion.motivo` con los motivos de la sección 10 de app core, más `canal` y `enviada`. R10 solo para personas mayores: Movi es para personas adultas.
**Cambios 0.2 (pedido por `specs/app-core/spec.md`, 2 dic):** R3 aclara que los avisos de una quedada en curso no cuentan para el límite de uno al día.
**Estado:** aprobada por José (26 nov 2026)
**Origen:** análisis «Dónde estamos y qué falta» (claude.ai, 24 nov 2026). Objetivo de José: adopción rápida y uso constante y continuado, con patrones de enganche usados para el bien.

---

## Principio

Movi engancha con una persona que te espera, no con notificaciones: cada sesión deja puesta la siguiente, se celebra la relación y la vuelta, y si un día quedáis sin abrir la app, eso cuenta como éxito.

---

## Para quién

Movi es para cualquier adulto que quiere moverse con otras personas. Los usuarios principales son:

1. Madres recientes (3 a 6 meses posparto).
2. Personas mayores.
3. Personas que se mudan de ciudad por trabajo y empiezan de cero.
4. Personas que se separan y tienen que mudarse o rehacer su grupo social.
5. Adultos que vuelven a moverse o a hacer deporte.
6. Deportistas aburridos de la monotonía (siempre las mismas rutas y ejercicios) o que entrenan sin nadie y quieren un empuje.

Otros perfiles, evidencia y quién paga en cada caso: `docs/audience.md` (v3.1). Solo mayores de 18.

---

## Lo que se elimina

| Se elimina | Por qué |
|---|---|
| La racha como mecánica | Se rompe con una mala noche y ese día se abandona. La sustituye la constancia flexible. |
| Puntos sueltos (25 acompañado, 10 solo) | No significan nada para nadie. Los sustituyen contadores con sentido. |
| Notificaciones genéricas («te echamos de menos») | Culpan y no llevan a ningún plan. |

---

## Modelo de datos

```ts
// Métrica estrella
type Reencuentro = {
  semana: string               // ISO
  sesionId: string
  personasQueRepiten: number   // ≥ 2 personas que ya habían entrenado juntas
}

// Gamificación
type Hito =
  | { tipo: 'relacion'; con: string; veces: 3 | 10 | 25 }   // «3ª vez con Ana»
  | { tipo: 'traer_a_alguien' }
  | { tipo: 'vuelta'; semanasFuera: number }               // celebrar volver
  | { tipo: 'sitio'; sesiones: 10 | 25 | 50 }              // al estilo parkrun
  | { tipo: 'reto_grupo'; objetivo: string; logrado: boolean }
  | { tipo: 'temporada'; personas: number; sesiones: number }

type Constancia = { ultimas4Semanas: 0 | 1 | 2 | 3 | 4 }  // «3 de las últimas 4»

type Notificacion = {
  motivo:
    | 'cita_manana' | 'persona_confirma' | 'propuesta_siguiente' | 'vuelta'
    // v0.3, de la sección 10 de app core:
    | 'apuntado_a_tu_plan' | 'te_proponen' | 'respuesta_propuesta' | 'dia_antes' | 'quedada_en_curso'
    | 'plan_cancelado' | 'si_mutuo' | 'sellos_nuevos' | 'te_guardo_tu_parte' | 'decision_aviso'
  canal: 'push' | 'correo'
  enviada: string              // ISO
  conPersona: boolean          // siempre true salvo 'vuelta'
}
```

---

## Reglas duras

1. **R1 — Al terminar cada sesión, la siguiente queda propuesta** (misma hora la semana siguiente, con la misma persona si hubo sí mutuo). Se acepta en un toque y se cambia en un toque.
2. **R2 — Toda propuesta lleva día, hora, sitio y persona.** Nunca «entrena esta semana».
3. **R3 — Como mucho una notificación al día**, siempre con una persona o un plan concreto. Los avisos de una quedada en curso (el día antes, «Ya voy», «Estoy aquí», retrasos, «Hemos terminado») no cuentan para ese límite: son parte de quedar (v0.2).
4. **R4 — Cancelar son dos toques** y avisa a la otra persona con un mensaje amable ya escrito.
5. **R5 — Volver después de faltar se celebra igual que la primera vez** y se propone una sesión corta para volver.
6. **R6 — Nunca:** rankings individuales entre desconocidos, rachas que se rompen, progreso que se pierde, escasez falsa, notificaciones que culpan, calorías o comparación de cuerpos, recompensas al azar a cambio de dinero.
7. **R7 — Sin dinero en juego** (fianzas o penalizaciones) mientras se valida el producto.
8. **R8 — Prueba social solo con cifras reales.**
9. **R9 — Los puntos y logros se pueden desactivar desde «Yo»** sin perder ninguna función.
10. **R10 — Con personas mayores, sin comparación, ranking ni urgencia.** Movi es solo para personas adultas, de 18 años o más (`specs/app-core/spec.md`, 1.4).
11. **R11 — Si una mecánica sube el uso pero baja la confianza o el bienestar declarado, se quita.**

---

## Criterios de aceptación

- [ ] **C1 —** La métrica estrella (reencuentros por semana) se puede calcular con los datos que guarda la app.
- [ ] **C2 —** Se miden las señales del piloto: segunda sesión con la misma persona en 14 días, asistencia a la primera, activos en semana 8 (3 de 4 semanas), programas completados, personas traídas por otra persona, incidentes de seguridad y «¿te sientes menos sola o solo que hace un mes?».
- [ ] **C2b —** Se cuentan las relaciones que siguen quedando por su cuenta, como éxito.
- [ ] **C3 —** Ninguna pantalla ni notificación incumple R6.
- [ ] **C4 —** Cada hito de `Hito` tiene su celebración diseñada; ninguno es una racha.

---

## Fuera de alcance

- **Compromisos con dinero** (fianzas tipo stickK). Solo se valorarían después de la puerta 2 del piloto y siempre voluntarios.
- **Ligas, rankings y clasificaciones.** No encajan con la tesis.

---

## Trazabilidad

- Specs relacionadas: `specs/conexion/spec.md`, `specs/workout-engine.md` (gamificación de relación), `specs/foundations/instrumento.md` (celebraciones: anillo y acorde).
- Umbrales del piloto (propuesta, no cifras del sector): 40% repite con la misma persona en 14 días · 70% asiste a la primera · 30% de la lista de espera llega a la primera · 25% activos en semana 8 · 50% de programas completados · 1 de cada 5 traídos por otra persona · 0 incidentes.
- Evidencia: megaestudio de Milkman y colegas (Nature, 2021; 61.293 socios de gimnasio): solo 24 de 53 intervenciones cambiaron la conducta; la mejor premiaba volver tras faltar.
