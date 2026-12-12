# Poses del rodaje del 12 dic · en revisión

43 poses (formato 2) y sus crudas. Ninguna está en la app todavía: esperan a que José las revise en `galeria.html` (cada muñeco en bucle, con el código de la app; se rehace con `node tools/poses/galeria-animada.ts`).

Hechas con `tools/poses/lote.py` (lista en `tools/poses/lote-12dic.txt`) y `pierna_lejana.py`, con la proporción del vídeo vertical corregida.

## Segunda vuelta (comentarios de José, 12 dic)
- **Pies de lado:** más largos (3 tramos) y con la punta en el suelo; se ve la elevación de talones y la plancha ya no flota.
- **Banda elástica:** línea de luces de la mano a su ancla (spec 1.15). La galería la dibuja; `FiguraLuces` todavía no.
- **Banco bajo las manos** en flexión en banco y fondos; **cajón** en las dos subidas.
- **Pierna lejana en gris en las dos versiones** de talones, puente cruzado, fondos y zancada atrás (antes solo en una). Fondos y zancada atrás con el modo nuevo `cadera` de `pierna_lejana.py` (sin clavar el pie).

## Pendiente
- Puente cruzado y zancada atrás: la pierna lejana todavía no casa bien en todos los fotogramas.
- Plancha chocando manos: de una toma solo sale una mano; hay que grabarla alternando las dos.
- Press de hombros alterno: de lado no se ve el brazo lejano (propuesta: brazo lejano en gris, como la pierna).
- Zancadas: comparar proporciones con las del 10 dic.
- Tomas repetidas (`zancada-atras_izq_lado_toma2`, `flexion_banco_lado_toma2`, `remo-banda_de-pie_lado_toma2`): elegir una.
