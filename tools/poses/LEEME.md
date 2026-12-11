# Poses reales · prueba de concepto (26 nov 2026)

- `extraer_pose.py`: de vídeo a pose. Corrige la proporción del vídeo (11 dic): antes, en vertical, todo salía ensanchado 1,78 veces. MediaPipe Pose Landmarker (modelo `pose_landmarker_full.task`, no incluido; ponlo junto al script).
  Uso: `python3 extraer_pose.py video.mp4 --nombre sentadilla --vista lado --clave rodilla_izq --duracion 3000`
- `poses/*.pose.json`: sentadilla de lado (2) y de frente (2). 90 fotogramas, 30 fps, 33 puntos normalizados (cadera en el centro, 1 = un torso) y `fotogramaClave`.
- `muneco-real-sentadilla.html`: vista previa sobre pantalla.

Los JSON no contienen imagen: solo coordenadas. Los vídeos originales no se guardan en el repositorio.
Ubicación propuesta en el repo: `design/instrumento/poses/` (los JSON) y `tools/poses/` (el script).
- `figura-svg.ts`: de pose a SVG para Paper, con el mismo código que la app y los colores en hex. Uso: `node tools/poses/figura-svg.ts design/instrumento/poses/sentadilla_estandar_lado.pose.json 256 320 --tarjeta`. Es el único camino: `figura_svg.py` se retiró (11 dic) porque dibujaba distinto que la app. En Paper, el SVG se importa con `<img src="paper-asset:///ruta.svg">` y queda como trazos.
- `pierna_lejana.py`: la pierna lejana de los movimientos de una pierna (R16 de Instrumento), sacada de la toma del otro lado. El modo va en su cabecera.
- `preprocesar.py`: de pose cruda (formato 1, en `poses/crudas/`) a pose para dibujar (formato 2): suavizado gaussiano, lado cercano una vez, pies fijos, huesos rígidos con IK de rodilla y luces fijas por hueso. Uso: `python3 preprocesar.py crudas/sentadilla_estandar_lado.pose.json sentadilla_estandar_lado.pose.json --pies-fijos`. Ver R21 de Instrumento y `specs/workout-engine.md`.
