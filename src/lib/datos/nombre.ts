/**
 * El nombre de pila (app core 2.3, D7): sin espacios a los lados, 1 a 20 caracteres, solo letras y, entre ellas,
 * espacio, guion o apóstrofo. El mismo patrón está en la migración `20261209180000_app_core_d7_d10.sql`.
 * «Sin apellidos» es una guía en el texto: no se comprueba.
 */
const LETRAS = 'A-Za-zÀ-ÖØ-öø-ÿĀ-ž'
export const NOMBRE_PILA = new RegExp(`^[${LETRAS}]+([ '’-][${LETRAS}]+)*$`)
export const MAX_NOMBRE = 20

export type ErrorNombre = 'vacio' | 'letras'
export const TEXTO_ERROR_NOMBRE: Record<ErrorNombre, string> = {
  vacio: 'Escribe tu nombre.',
  letras: 'Solo letras, sin números ni símbolos.',
}

/** Lo que se guarda: sin espacios a los lados y, como mucho, 20 caracteres. */
export const limpiarNombre = (texto: string) => texto.trim().slice(0, MAX_NOMBRE).trim()

export function errorNombre(texto: string): ErrorNombre | null {
  const n = limpiarNombre(texto)
  if (!n) return 'vacio'
  return NOMBRE_PILA.test(n) ? null : 'letras'
}

/** Con Google, el nombre que da (`given_name`), cortado a 20; si no cumple el patrón, el campo sale vacío. */
export function nombreDeGoogle(meta: Record<string, unknown> | undefined): string {
  const n = typeof meta?.given_name === 'string' ? limpiarNombre(meta.given_name) : ''
  return errorNombre(n) ? '' : n
}
