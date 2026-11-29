/** Los cuatro destinos de la navegación (CM · Navegación). */
export const DESTINOS = ['CERCA', 'ENTRENAR', 'MI GENTE', 'YO'] as const
export type Destino = (typeof DESTINOS)[number]

/** Los seis sellos: solo en positivo (R18 de Instrumento, R20 de conexión). */
export const SELLOS = ['PUNTUAL', 'BUENA CONVERSACIÓN', 'ME MOTIVÓ', 'PACIENCIA', 'BUEN HUMOR', 'ME ENSEÑÓ'] as const
export type NombreSello = (typeof SELLOS)[number]
