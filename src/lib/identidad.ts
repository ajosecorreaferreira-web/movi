/**
 * Proveedor europeo que compara la cara con el DNI (specs/conexion/spec.md, «Comprobar la identidad»).
 * En el piloto se simula: nunca se abre la cámara ni se pide el DNI.
 */
export const PROVEEDOR_IDENTIDAD = 'Didit'

/** Días que el proveedor guarda la foto y el DNI antes de borrarlos (R32 de conexión). */
export const DIAS_BORRADO = 7
