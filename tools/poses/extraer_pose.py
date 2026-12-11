"""Vídeo de un ejercicio → pose de luces (JSON) + vista previa HTML.

Uso:
  python3 extraer_pose.py video.mp4 --nombre sentadilla --vista lado --clave rodilla_izq --duracion 3000

Pasos: MediaPipe Pose Landmarker (33 puntos por fotograma) → suavizado →
detección de repeticiones por la altura de la cadera → la repetición más limpia →
remuestreo a 30 fps con la duración pedida → normalización (cadera al centro,
escala por el torso) → JSON con el tipo Pose de workout-engine.md. La persona
grabada nunca aparece: solo se guardan coordenadas.
"""
import argparse, json, sys
import cv2, numpy as np
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

NOMBRES = ['nariz','ojo_int_izq','ojo_izq','ojo_ext_izq','ojo_int_der','ojo_der','ojo_ext_der','oreja_izq','oreja_der',
  'boca_izq','boca_der','hombro_izq','hombro_der','codo_izq','codo_der','muneca_izq','muneca_der','menique_izq','menique_der',
  'indice_izq','indice_der','pulgar_izq','pulgar_der','cadera_izq','cadera_der','rodilla_izq','rodilla_der',
  'tobillo_izq','tobillo_der','talon_izq','talon_der','pie_izq','pie_der']

def leer(video, modelo):
    cap = cv2.VideoCapture(video)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    op = vision.PoseLandmarkerOptions(base_options=mpt.BaseOptions(model_asset_path=modelo),
                                      running_mode=vision.RunningMode.VIDEO, num_poses=1)
    det = vision.PoseLandmarker.create_from_options(op)
    marcos, i = [], 0
    while True:
        ok, frame = cap.read()
        if not ok: break
        img = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
        r = det.detect_for_video(img, int(i * 1000 / fps))
        if r.pose_landmarks:
            lm = r.pose_landmarks[0]
            # MediaPipe da x e y entre 0 y 1 del ancho y del alto: en un vídeo vertical (1080 × 1920)
            # la x mide 1,78 veces más de la cuenta. Se pasa todo a la escala del alto (z va con x).
            k = frame.shape[1] / frame.shape[0]
            marcos.append([[p.x * k, p.y, p.z * k, p.visibility] for p in lm])
        else:
            marcos.append(None)
        i += 1
    cap.release()
    return np.array([m if m is not None else [[np.nan]*4]*33 for m in marcos], dtype=float), fps

def rellenar_y_suavizar(a, ventana=5):
    a = a.copy()
    for j in range(33):
        for k in range(3):
            s = a[:, j, k]; idx = np.arange(len(s)); ok = ~np.isnan(s)
            if ok.sum() < 2: continue
            s[~ok] = np.interp(idx[~ok], idx[ok], s[ok])
            n = ventana; s[:] = np.convolve(np.pad(s, n//2, mode='edge'), np.ones(n)/n, mode='valid')
    return a

def repeticiones(a):
    """Cortes entre repeticiones: el punto más alto de la cadera entre dos fondos.
    Así cada repetición empieza y acaba de pie, con el fondo en medio."""
    y = (a[:, 23, 1] + a[:, 24, 1]) / 2
    rango = np.nanmax(y) - np.nanmin(y)
    bajo = np.nanmax(y) - rango * 0.35          # zona «abajo»
    fondos, i = [], 0
    while i < len(y):
        if y[i] > bajo:
            j = i
            while j < len(y) and y[j] > bajo: j += 1
            fondos.append(i + int(np.argmax(y[i:j]))); i = j
        else: i += 1
    cortes = []
    if fondos: cortes.append(int(np.argmin(y[:fondos[0]])) if fondos[0] > 0 else 0)
    for f0, f1 in zip(fondos, fondos[1:]): cortes.append(f0 + int(np.argmin(y[f0:f1])))
    if fondos and fondos[-1] < len(y) - 1: cortes.append(fondos[-1] + int(np.argmin(y[fondos[-1]:])))
    return cortes, y

def normalizar(rep):
    cad = (rep[:, 23, :2] + rep[:, 24, :2]) / 2
    hom = (rep[:, 11, :2] + rep[:, 12, :2]) / 2
    torso = np.nanmedian(np.linalg.norm(hom - cad, axis=1))
    centro = np.nanmedian(cad, axis=0)
    out = rep.copy()
    out[:, :, :2] = (rep[:, :, :2] - centro) / torso    # 1 = un torso
    out[:, :, 2] = rep[:, :, 2] / torso
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video'); ap.add_argument('--modelo', default='pose_landmarker_full.task')
    ap.add_argument('--nombre', default='ejercicio'); ap.add_argument('--vista', default='lado', choices=['lado','frente'])
    ap.add_argument('--clave', default='rodilla_izq'); ap.add_argument('--duracion', type=int, default=3000)
    ap.add_argument('--salida', default=None)
    a = ap.parse_args()
    datos, fps = leer(a.video, a.modelo)
    validos = int((~np.isnan(datos[:, 0, 0])).sum())
    print(f'{len(datos)} fotogramas, {validos} con persona detectada, {fps:.0f} fps')
    if validos < fps: sys.exit('No hay suficiente cuerpo detectado. Revisa encuadre, luz y ropa.')
    datos = rellenar_y_suavizar(datos)
    cortes, y = repeticiones(datos)
    if len(cortes) >= 2:
        largos = np.diff(cortes); i = int(np.argmin(np.abs(largos - np.median(largos))))
        ini, fin = cortes[i], cortes[i + 1]
        print(f'{len(cortes)-1} repeticiones; me quedo con la {i+1} ({(fin-ini)/fps:.1f} s)')
    else:
        ini, fin = 0, len(datos) - 1
        print('No encuentro repeticiones claras; uso el vídeo entero como una (isométrico o vídeo corto).')
    rep = datos[ini:fin + 1]
    n = max(2, round(a.duracion / 1000 * 30))
    t0 = np.linspace(0, 1, len(rep)); t1 = np.linspace(0, 1, n)
    rem = np.stack([np.stack([np.interp(t1, t0, rep[:, j, k]) for k in range(4)], -1) for j in range(33)], 1)
    rem = normalizar(rem)
    # fotograma clave: el de cadera más baja (y mayor en imagen)
    clave = int(np.argmax((rem[:, 23, 1] + rem[:, 24, 1]) / 2))
    pose = {
        'ejercicio': a.nombre, 'vista': a.vista, 'vistaPrincipal': a.vista,
        'fps': 30, 'duracionMs': a.duracion, 'articulacionClave': a.clave,
        'fotogramaClave': clave, 'puntos': NOMBRES,
        'fotogramas': [[[round(float(p[0]), 4), round(float(p[1]), 4), round(float(p[2]), 4)] for p in f] for f in rem],
        'origen': {'video': a.video.split('/')[-1], 'repeticion': [int(ini), int(fin)], 'fps': round(fps, 2)},
    }
    salida = a.salida or f'{a.nombre}.pose.json'
    json.dump(pose, open(salida, 'w'))
    print(f'Guardado {salida}: {n} fotogramas, fotograma clave {clave}')

if __name__ == '__main__':
    main()
