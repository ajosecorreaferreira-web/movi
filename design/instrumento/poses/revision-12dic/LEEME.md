# Poses del rodaje del 12 dic · en revisión

41 poses (formato 2) y las 43 crudas. Ninguna está en la app todavía: esperan a que José las revise en `galeria.html` (cada muñeco en bucle, con el código de la app; se rehace con `node tools/poses/galeria-animada.ts`).

Hechas con `tools/poses/lote.py` (lista en `tools/poses/lote-12dic.txt`) y `pierna_lejana.py`, con la proporción del vídeo vertical corregida.

## Segunda vuelta (comentarios de José, 12 dic)
- **Pies de lado:** más largos (3 tramos) y con la punta en el suelo; se ve la elevación de talones y la plancha ya no flota.
- **Banda elástica:** línea de luces de la mano a su ancla (spec 1.15). La galería la dibuja; `FiguraLuces` todavía no.
- **Banco bajo las manos** en flexión en banco y fondos; **cajón** en las dos subidas.
- **Pierna lejana en gris en las dos versiones** de talones, puente cruzado, fondos y zancada atrás (antes solo en una). Fondos y zancada atrás con el modo nuevo `cadera` de `pierna_lejana.py` (sin clavar el pie).

## Tercera vuelta
- **Brazos a medida:** brazo 0,57 y antebrazo 0,52 torsos en todas (la mediana de las poses del 10 y 11 dic); de lado, el brazo que apunta a la cámara salía corto (0,44).
- **Zancadas:** muslo 0,76–0,83 y tibia 0,75–0,82 torsos, como la zancada con banco del 10 dic (0,82 y 0,77).
- **Zancada atrás:** de pie, la pierna lejana se junta con la cercana; abajo, va atrás. Queda solo la de la pierna derecha (`zancada-atras_der_lado`): la izquierda es su espejo (`--espejo`), y sus crudas se quedan para sacar la pierna lejana.

## Cuarta vuelta (José: «repiensa proporciones»)
- **Huesos de referencia** en todas las de lado: muslo 0,80, tibia 0,78, brazo 0,605 y antebrazo 0,475 torsos (pierna: la mediana de las poses aprobadas; brazo: la proporción de Drillis y Contini). Sustituye a «brazos a medida».
- **Apoyos quietos:** si una mano o un pie se mueve menos de lo que mide una luz en casi todo el clip, se clava en su sitio y el codo o la rodilla salen por IK. Las manos ya no bailan sobre el banco.
- **Cuerpo en tabla** (flexiones, plancha completa, fondos con piernas estiradas): pierna recta.
- **Talones con apoyo:** un palo bajo la mano (`tipo: 'palo'`), en vez de la estantería.
- **Banda:** línea fina de puntos pequeños, naranja al 60 % (lo pidió José).
- **Apertura:** empieza con los brazos cerrados.
- De frente no se toca nada: con el largo de referencia, las rodillas se abrían.

- Plancha chocando manos: de una toma solo sale una mano; hay que grabarla alternando las dos.
- Press de hombros alterno: de lado no se ve el brazo lejano (propuesta: brazo lejano en gris, como la pierna).
- Zancadas: comparar proporciones con las del 10 dic.
- Tomas repetidas (`zancada-atras_izq_lado_toma2`, `flexion_banco_lado_toma2`, `remo-banda_de-pie_lado_toma2`): elegir una.
