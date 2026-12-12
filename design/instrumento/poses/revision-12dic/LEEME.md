# Poses del rodaje del 12 dic · en revisión

44 vídeos → 43 poses (formato 2) y sus crudas, más 5 con la pierna lejana. Ninguna está todavía en la app: esperan a que José las revise en `galeria.html` (cinco momentos de cada repetición, dibujados con el mismo código que la app).

Hechas con `tools/poses/lote.py` (lista en `tools/poses/lote-12dic.txt`) y `pierna_lejana.py`. La proporción del vídeo vertical va corregida, como desde el 11 dic.

## Pierna lejana
| Pose | De | Modo | A revisar |
|---|---|---|---|
| zancada_estandar-lejana_lado | zancada_estandar_lado + `_lado2` (otro costado, reflejada) | pie-fijo | Estira la pierna 1,15 veces en algún fotograma |
| fondos-banco_una-pierna_lado | pierna derecha + izquierda | pie-fijo | |
| puente-gluteo_cruzada_lado | pierna derecha + izquierda | talones | |
| elevacion-talones_una-pierna_lado_12dic | pierna derecha + izquierda | talones | El pie lejano sale 0,17 torsos por encima del suelo: mejor la del 10 dic |
| zancada-atras_lado | pierna derecha + izquierda | pie-fijo | El pie lejano flota al empezar: este modo no sirve para la zancada atrás (el pie de atrás se mueve) |

## Sin apoyo dibujado todavía
Flexión en banco (manos en la silla), fondos (manos en el banco detrás) y subidas al cajón: `preprocesar.py` no tiene un apoyo para las manos, y el cajón necesita el pie que se queda arriba. Se propone después de la revisión.

## Tomas repetidas
`zancada-atras_izq_lado_toma2`, `flexion_banco_lado_toma2` y `remo-banda_de-pie_lado_toma2`: se elige una al revisar y la otra se borra de aquí (el vídeo se queda en el Escritorio).
