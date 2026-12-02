# Poses reales · prueba de concepto (26 nov 2026)

- `extraer_pose.py`: de vídeo a pose. MediaPipe Pose Landmarker (modelo `pose_landmarker_full.task`, no incluido; ponlo junto al script).
  Uso: `python3 extraer_pose.py video.mp4 --nombre sentadilla --vista lado --clave rodilla_izq --duracion 3000`
- `poses/*.pose.json`: sentadilla de lado (2) y de frente (2). 90 fotogramas, 30 fps, 33 puntos normalizados (cadera en el centro, 1 = un torso) y `fotogramaClave`.
- `muneco-real-sentadilla.html`: vista previa sobre pantalla.

Los JSON no contienen imagen: solo coordenadas. Los vídeos originales no se guardan en el repositorio.
Ubicación propuesta en el repo: `design/instrumento/poses/` (los JSON) y `tools/poses/` (el script).
- `figura_svg.py`: de pose a figura de luces en SVG (puntos) para Paper. Es lo que dibuja la sentadilla real en `C · Figura de luces` y en el flujo 3.
- `preprocesar.py`: de pose cruda (formato 1, en `poses/crudas/`) a pose para dibujar (formato 2): suavizado gaussiano, lado cercano una vez, pies fijos, huesos rígidos con IK de rodilla y luces fijas por hueso. Uso: `python3 preprocesar.py crudas/lado_v2.pose.json lado_v2.pose.json --pies-fijos`. Ver R21 de Instrumento y `specs/workout-engine.md`.
