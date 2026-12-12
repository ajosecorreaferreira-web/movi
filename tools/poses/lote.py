"""Lote del rodaje: vídeos -> poses crudas (formato 1) -> poses para dibujar (formato 2), 12 dic 2026.

Uso (con MediaPipe instalado; el modelo .task no va al repo):
  python3 lote.py "<carpeta de vídeos por familia>" <caché .npz> <salida> lista.txt --modelo pose_landmarker_full.task
  lista.txt: una línea por vídeo, «familia/nombre» sin .mp4 (por ejemplo «01-pierna/zancada_estandar_lado»).

Igual que extraer_pose.py (misma lectura y la proporción corregida), pero la repetición se elige por la junta que
trabaja cada ejercicio (tabla P) y su reposo (tabla REPOSO: arriba, abajo o la postura del principio), no solo por la
cadera. Los puntos de cada vídeo se guardan en la caché para volver a elegir sin leer el vídeo otra vez.
Luego, la pierna lejana con pierna_lejana.py, como siempre.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extraer_pose import rellenar_y_suavizar, normalizar, NOMBRES, leer
from preprocesar import preprocesar

J = {'hombro': 11, 'codo': 13, 'muneca': 15, 'cadera': 23, 'rodilla': 25, 'tobillo': 27, 'talon': 29}
PD = [{'tipo': 'pared', 'lado': 'delante'}]
P = {}  # nombre: (senal joint, eje, clave, pies, apoyos, iso)
REPOSO = {}
def p(nombres, sj, eje, clave, pies, apoyos=None, iso=False):
    for n in nombres.split(): P[n] = (sj, eje, clave, pies, apoyos, iso)
def r(modo, nombres):
    for n in nombres.split(): REPOSO[n] = modo
p('zancada_estandar_lado zancada_estandar_lado2', 'cadera', 1, ['cadera', 'rodilla'], True)
p('zancada_apoyo-mano_lado zancada_apoyo-mano-alterna_lado', 'cadera', 1, ['rodilla'], False, PD)
p('zancada-atras_estandar_lado zancada-atras_der_lado zancada-atras_izq_lado zancada-atras_izq_lado_toma2', 'cadera', 1, ['rodilla'], False)
p('subida-banco_rodilla-arriba_lado subida-banco_rodilla-arriba-silla_lado', 'cadera', 1, ['rodilla'], False)
p('puente-gluteo_pausa_lado', 'cadera', 1, ['cadera'], True)
p('puente-gluteo_una-pierna-alterna_lado puente-gluteo_cruzada-der_lado puente-gluteo_cruzada-izq_lado', 'cadera', 1, ['cadera'], False)
p('elevacion-talones_con-apoyo_lado elevacion-talones_una-pierna-der_lado elevacion-talones_una-pierna-izq_lado', 'talon', 1, ['tobillo'], False, PD)
p('elevacion-talones_libre_lado', 'talon', 1, ['tobillo'], False)
p('sentadilla-pared_alta_lado sentadilla-pared_media_lado sentadilla-pared_90_lado', 'cadera', 1, ['rodilla'], True, [{'tipo': 'pared'}], True)
p('flexion_pared_lado', 'hombro', 0, ['codo'], True, PD)
p('flexion_banco_lado flexion_banco_lado_toma2 flexion_suelo_lado', 'hombro', 1, ['codo'], True)
p('fondos-banco_pies-cerca_lado fondos-banco_piernas-estiradas_lado', 'cadera', 1, ['codo'], True)
p('fondos-banco_una-pierna-der_lado fondos-banco_una-pierna-izq_lado', 'cadera', 1, ['codo'], False)
p('press-hombros-banda_silla_lado', 'muneca', 1, ['codo'], True, [{'tipo': 'silla'}])
p('press-hombros-banda_de-pie_lado press-hombros-banda_alterno_lado press-hombros-banda_una-mano-izq_lado2', 'muneca', 1, ['codo'], True)
p('press-pecho-banda_estandar_lado remo-banda_de-pie_lado remo-banda_de-pie_lado_toma2 remo-banda_una-mano-der_lado remo-banda_una-mano-izq_lado', 'muneca', 0, ['codo'], True)
p('jalon-banda_silla_frente', 'muneca', 1, ['codo'], True, [{'tipo': 'silla'}])
p('jalon-banda_de-pie_frente', 'muneca', 1, ['codo'], True)
p('apertura-banda_estandar_frente', 'muneca', 0, ['muneca'], True)
p('pallof-banda_de-pie_frente', 'muneca', 2, ['muneca'], True)
p('plancha-chocar-manos_completa_lado plancha-chocar-manos_rodillas_lado', 'muneca', 1, ['muneca'], True, PD)

r('alto', 'zancada_estandar_lado zancada_estandar_lado2 zancada_apoyo-mano_lado zancada_apoyo-mano-alterna_lado zancada-atras_estandar_lado zancada-atras_der_lado zancada-atras_izq_lado zancada-atras_izq_lado_toma2 flexion_banco_lado flexion_banco_lado_toma2 flexion_suelo_lado fondos-banco_pies-cerca_lado fondos-banco_piernas-estiradas_lado fondos-banco_una-pierna-der_lado fondos-banco_una-pierna-izq_lado jalon-banda_silla_frente jalon-banda_de-pie_frente')
r('bajo', 'puente-gluteo_pausa_lado puente-gluteo_una-pierna-alterna_lado puente-gluteo_cruzada-der_lado puente-gluteo_cruzada-izq_lado elevacion-talones_con-apoyo_lado elevacion-talones_una-pierna-der_lado elevacion-talones_una-pierna-izq_lado elevacion-talones_libre_lado press-hombros-banda_silla_lado press-hombros-banda_de-pie_lado press-hombros-banda_alterno_lado press-hombros-banda_una-mano-izq_lado2 plancha-chocar-manos_completa_lado plancha-chocar-manos_rodillas_lado')

def nivel(s, fps, modo):
    if modo == 'alto': return np.percentile(s, 3)
    if modo == 'bajo': return np.percentile(s, 97)
    return np.median(s[: max(5, int(0.4 * fps))])  # empieza quieto (2 s en las instrucciones)

def moda(s):
    """El nivel donde el cuerpo pasa más tiempo: el reposo entre repeticiones."""
    h, b = np.histogram(s, bins=40, range=(np.nanpercentile(s, 1), np.nanpercentile(s, 99)))
    k = int(np.argmax(h)); return (b[k] + b[k + 1]) / 2

def elegir(s, fps, iso, modo='inicio'):
    n = len(s)
    if iso:  # el tramo quieto central: 3 s alrededor del centro de la zona más baja
        c = int(np.argmax(np.convolve(s, np.ones(int(fps)), 'same')))
        h = int(1.5 * fps); a = max(0, min(n - 2 * h, c - h)); return a, min(n - 1, a + 2 * h), 'isométrico'
    reposo = nivel(s, fps, modo)
    d = np.abs(s - reposo); d = np.clip(d / (np.percentile(d, 98) or 1), 0, 1)
    picos, i = [], 0
    while i < n:
        if d[i] > 0.5:
            j = i
            while j < n and d[j] > 0.5: j += 1
            picos.append(i + int(np.argmax(d[i:j]))); i = j
        else: i += 1
    if len(picos) < 1: return 0, n - 1, 'sin repeticiones'
    cortes = [int(np.argmin(d[:picos[0]])) if picos[0] > 0 else 0]
    for a, b in zip(picos, picos[1:]): cortes.append(a + int(np.argmin(d[a:b])))
    cortes.append(picos[-1] + int(np.argmin(d[picos[-1]:])))
    reps = [(a, b) for a, b in zip(cortes, cortes[1:]) if b - a > 0.6 * fps]
    if not reps: return 0, n - 1, 'sin repeticiones'
    largos = np.array([b - a for a, b in reps]); k = int(np.argmin(np.abs(largos - np.median(largos))))
    return reps[k][0], reps[k][1], f'{len(reps)} repeticiones, la {k + 1}'

def uno(npz, nombre, video, out):
    sj, eje, clave, pies, apoyos, iso = P[nombre]
    z = np.load(npz); d, fps = z['datos'], float(z['fps'])
    d = rellenar_y_suavizar(d)
    cands = [d[:, J[sj], eje], d[:, J[sj] + 1, eje]]
    s = max(cands, key=lambda v: np.nanpercentile(v, 95) - np.nanpercentile(v, 5))
    if sj in ('cadera', 'hombro') and eje == 1: s = (cands[0] + cands[1]) / 2
    if iso: s = (d[:, 23, 1] + d[:, 24, 1]) / 2
    modo = REPOSO.get(nombre, 'inicio'); ini, fin, nota = elegir(s, fps, iso, modo)
    rep = d[ini:fin + 1]
    n = max(2, round((fin - ini) / fps * 30)) if not iso else 90
    t0, t1 = np.linspace(0, 1, len(rep)), np.linspace(0, 1, n)
    rem = normalizar(np.stack([np.stack([np.interp(t1, t0, rep[:, j, k]) for k in range(4)], -1) for j in range(33)], 1))
    sr = np.interp(t1, t0, s[ini:fin + 1]); ref = nivel(s, fps, modo)
    fk = int(np.argmax(np.abs(sr - ref))) if not iso else n // 2
    vista = 'frente' if nombre.endswith('_frente') else 'lado'
    cruda = {'ejercicio': nombre, 'vista': vista, 'vistaPrincipal': vista, 'fps': 30, 'duracionMs': round(n / 30 * 1000),
             'articulacionClave': None, 'fotogramaClave': fk, 'puntos': NOMBRES,
             'fotogramas': [[[round(float(q[0]), 4), round(float(q[1]), 4), round(float(q[2]), 4)] for q in f] for f in rem],
             'origen': {'video': video, 'repeticion': [int(ini), int(fin)], 'fps': round(fps, 2), 'proporcion': 'x·1080/1920 (vídeo vertical)'}}
    if apoyos: cruda['apoyos'] = json.loads(json.dumps(apoyos))
    pose = preprocesar(json.loads(json.dumps(cruda)), pies)
    c = pose['ladoCercano'] if vista == 'lado' else 1
    idx = [J[k] + c for k in clave]
    for q in (cruda, pose):
        q['articulacionClave'] = f"{clave[-1]}_{'der' if c else 'izq'}"; q['clave'] = idx
    json.dump(cruda, open(f'{out}/crudas/{nombre}.pose.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(pose, open(f'{out}/{nombre}.pose.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{nombre}: {nota}, {n} fotogramas, clave {fk}, cercano {pose["ladoCercano"]}')

if __name__ == '__main__':
    import argparse
    ap = argparse.ArgumentParser(); ap.add_argument('videos'); ap.add_argument('cache'); ap.add_argument('salida'); ap.add_argument('lista')
    ap.add_argument('--modelo', default='pose_landmarker_full.task'); a = ap.parse_args()
    os.makedirs(f'{a.salida}/crudas', exist_ok=True); os.makedirs(a.cache, exist_ok=True)
    for l in open(a.lista):
        l = l.strip()
        if not l: continue
        n = l.split('/')[-1]; f = f'{a.cache}/{n}.npz'
        if not os.path.exists(f):
            d, fps = leer(f'{a.videos}/{l}.mp4', a.modelo); np.savez(f, datos=d, fps=fps)
        try: uno(f, n, n + '.mp4', a.salida)
        except Exception as e: print(f'{n}: ERROR {e}')
