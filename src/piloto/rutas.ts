/**
 * Adónde lleva apuntarse o aceptar una propuesta en pareja (conexión C5 y R1): si el plan pide identidad
 * comprobada y aún no la tienes, primero «Tu sitio está guardado» y la comprobación; si no, «Plan hecho».
 */
export function trasApuntarseEnPareja({ pideIdentidad, identidadComprobada }: { pideIdentidad: boolean; identidadComprobada: boolean }) {
  return pideIdentidad && !identidadComprobada ? '/piloto/1/sitio' : '/piloto/1/plan-hecho'
}
