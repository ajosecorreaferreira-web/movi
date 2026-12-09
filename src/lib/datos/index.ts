/**
 * La capa de datos (A4 de app core): todo lo que en el piloto se simula pasa por aquí. Hoy solo existe `demo`;
 * la versión `real` (Supabase) llegará con las mismas funciones y se elegirá aquí.
 */
export { datosDemo as datos, useDatosDemo as useDatos, AHORA_DEMO, YO } from './demo'
export * from './tipos'
export { cola, limite, plazoTexto, prioridadDe, estadoTrasAviso, buscarPersonas, norma, plazoConfirmacion, normaEnTexto, NORMAS, PLAZO_HORAS, MAX_CUENTANOS } from './reglas'
export type { Norma } from './reglas'
export type { QuedadaDemo } from './demo'
