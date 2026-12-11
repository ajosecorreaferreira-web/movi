/**
 * La capa de datos (A4 de app core): todo lo que en el piloto se simula pasa por aquí, con dos versiones.
 * `datos` es la demo, que sigue moviendo el piloto y /equipo (AC4). `datosReales` es Supabase (2.2): hoy la usa
 * el registro (enlace mágico, «¿Cómo te llamamos?» y el nivel, 2.3) y Yo › Tu ficha; cada pantalla pasa a `real` con su spec.
 */
export { datosDemo as datos, useDatosDemo as useDatos, AHORA_DEMO, YO } from './demo'
export * from './tipos'
export { cola, limite, plazoTexto, prioridadDe, estadoTrasAviso, buscarPersonas, norma, plazoConfirmacion, normaEnTexto, NORMAS, PLAZO_HORAS, MAX_CUENTANOS } from './reglas'
export type { Norma } from './reglas'
export type { QuedadaDemo } from './demo'
export { CIFRAS_CODIGO, datosReales, leerCodigo, modoDatos, REENVIO_S } from './real'
export type { ResultadoCodigo, ResultadoEnlace, RevisionReal } from './real'
export { errorNombre, limpiarNombre, nombreDeGoogle, MAX_NOMBRE, NOMBRE_PILA, TEXTO_ERROR_NOMBRE } from './nombre'
export type { ErrorNombre } from './nombre'
