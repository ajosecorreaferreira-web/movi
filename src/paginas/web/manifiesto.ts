import { MARCA } from '@/lib/marca'

/** El manifiesto de José para /por-que (specs/web-lista/spec.md v0.2). Texto tal cual; la marca, por MARCA. */
export const MANIFIESTO: { titulo: string; parrafos: string[]; lista?: boolean }[] = [
  {
    titulo: 'Un banco en un parque',
    parrafos: [
      'Era una mañana cualquiera en Zaragoza. Había ido a acompañar a mi hijo a la última prueba de su oposición y, mientras esperábamos, salimos a caminar.',
      'En un banco, una mujer de unos sesenta años ayudaba a otra, mayor que ella, a levantarse. Y a sentarse. Y a levantarse otra vez.',
      'No había música, ni espejos, ni nadie mirando. Solo dos personas, un banco y una paciencia infinita.',
      'Me quedé mirándolas más tiempo del que debía. Y entendí algo que llevaba toda la vida sabiendo sin saberlo: moverse junto a alguien es una forma de cuidarse.',
    ],
  },
  {
    titulo: 'De dónde vengo',
    parrafos: [
      'Crecí en el norte de Argentina, entre los verdes de las Yungas, con más horizonte que pantallas.',
      'Allí el deporte no era un plan: era la vida. Era donde se hacían los amigos, donde se aprendía a perder y a volver a intentarlo.',
      'Mi padre no paraba nunca. De él aprendí que un cuerpo en movimiento también es una manera de estar con los demás.',
    ],
  },
  {
    titulo: 'Lo que he visto',
    parrafos: [
      'He visto a personas llenas de vida quedarse, con los años, sin nadie con quien compartir un paseo. Pienso en mi tía, que lo tenía todo para seguir en marcha, y a quien le faltó alguien al lado.',
      'He visto crecer a una generación rodeada de pantallas: tan conectada y, a la vez, tan lejos.',
      'Y he visto cómo, demasiadas veces, a la soledad se la mira desde la pena.',
    ],
  },
  {
    titulo: 'Otra manera',
    parrafos: [
      'Yo creo en otra. Estamos hechos para movernos juntos.',
      'A la soledad no se la vence con lástima, sino con compañía. Con energía y con empatía. Con compasión, que es tener pasión por el otro.',
      `Por eso ${MARCA} no te pregunta qué te falta. Te pregunta cuándo te viene bien.`,
    ],
  },
  {
    titulo: 'La excusa',
    parrafos: [
      'El deporte es la excusa. Lo que queda es la conexión.',
      'Treinta minutos caminando al lado de alguien dan para más que un año de «hola» en el ascensor. Un «¿repetimos el jueves?» puede cambiar una semana. Y una semana puede cambiar una vida.',
    ],
  },
  {
    titulo: 'Para ti',
    lista: true,
    parrafos: [
      'Para quien acaba de traer una vida al mundo y echa de menos una conversación entre adultos.',
      'Para quien empieza de nuevo.',
      'Para quien todavía no ha encontrado a su gente.',
      'Para quien quiere volver a sentir lo que sentía en el recreo.',
      'Para nuestros mayores, que quieren seguir fuertes para jugar con sus nietos.',
      'Para quien pasea a su perro y prefiere no hacerlo a solas.',
      'Para quien siempre ha vivido el deporte y quiere compartirlo.',
    ],
  },
  {
    titulo: 'Empieza aquí',
    parrafos: [
      'Empezamos en Las Rozas, mi pueblo: un lugar que no para de moverse. Si aquí prende la chispa, puede prender en cualquier parte.',
      `No sé cuántas vidas cambiará ${MARCA}. Me basta con una.`,
      'Quizá sea la tuya. Quizá sea la de alguien a quien todavía no conoces.',
      'En enero salimos al parque. ¿Vienes?',
    ],
  },
]
