/**
 * La capa de datos (A4 de app core): todo lo que en el piloto se simula pasa por aquí, con dos versiones.
 * `datos` es la demo, que sigue moviendo el piloto y /equipo (AC4). `datosReales` es Supabase (2.2): hoy la usa
 * solo el enlace mágico de «Registro 1 de 2»; cada pantalla pasa a `real` con su spec.
 */
export { datosDemo as datos, useDatosDemo as useDatos, AHORA_DEMO, YO } from './demo'
export * from './tipos'
export { cola, limite, plazoTexto, prioridadDe, estadoTrasAviso, buscarPersonas, norma, plazoConfirmacion, normaEnTexto, NORMAS, PLAZO_HORAS, MAX_CUENTANOS } from './reglas'
export type { Norma } from './reglas'
export type { QuedadaDemo } from './demo'
export { datosReales, modoDatos } from './real'
export type { ResultadoEnlace, RevisionReal } from './real'
