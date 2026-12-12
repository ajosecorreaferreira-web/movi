"""Lote del rodaje: vídeos -> poses crudas (formato 1) -> poses para dibujar (formato 2), 12 dic 2026.

Uso (con MediaPipe instalado; el modelo .task no va al repo):
  python3 lote.py "<carpeta de vídeos por familia>" <caché .npz> <salida> lista.txt --modelo pose_landmarker_full.task
  lista.txt: una línea por vídeo, «familia/nombre» sin .mp4 (por ejemplo «01-pierna/zancada_estandar_lado»).

Igual que extraer_pose.py (misma lectura y la proporción corregida), pero la repetición se elige por la junta que
trabaja cada ejercicio (tabla P) y su reposo (tabla REPOSO: arriba, abajo o la postura del principio), no solo por la
cadera. Los puntos de cada vídeo se guardan en la caché para volver a elegir sin leer el vídeo otra vez.
Luego, la pierna lejana con pierna_lejana.py, como siempre.
"""
import sys, os, json, math, numpy as np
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
p('elevacion-talones_con-apoyo_lado elevacion-talones_una-pierna-der_lado elevacion-talones_una-pierna-izq_lado', 'talon', 1, ['tobillo'], False, [{'tipo': 'palo'}])
p('elevacion-talones_libre_lado', 'talon', 1, ['tobillo'], False)
p('sentadilla-pared_alta_lado sentadilla-pared_media_lado sentadilla-pared_90_lado', 'cadera', 1, ['rodilla'], True, [{'tipo': 'pared'}], True)
p('flexion_pared_lado', 'hombro', 0, ['codo'], True, PD)
p('flexion_banco_lado flexion_banco_lado_toma2', 'hombro', 1, ['codo'], True, [{'tipo': 'banco', 'mano': True}])
p('flexion_suelo_lado', 'hombro', 1, ['codo'], True)
p('fondos-banco_pies-cerca_lado fondos-banco_piernas-estiradas_lado', 'cadera', 1, ['codo'], True, [{'tipo': 'banco', 'mano': True}])
p('fondos-banco_una-pierna-der_lado fondos-banco_una-pierna-izq_lado', 'cadera', 1, ['codo'], False, [{'tipo': 'banco', 'mano': True}])
p('press-hombros-banda_silla_lado', 'muneca', 1, ['codo'], True, [{'tipo': 'silla'}])
p('press-hombros-banda_de-pie_lado press-hombros-banda_alterno_lado press-hombros-banda_una-mano-izq_lado2', 'muneca', 1, ['codo'], True)
p('press-pecho-banda_estandar_lado remo-banda_de-pie_lado remo-banda_de-pie_lado_toma2 remo-banda_una-mano-der_lado remo-banda_una-mano-izq_lado', 'muneca', 0, ['codo'], True)
p('jalon-banda_silla_frente', 'muneca', 1, ['codo'], True, [{'tipo': 'silla'}])
p('jalon-banda_de-pie_frente', 'muneca', 1, ['codo'], True)
p('apertura-banda_estandar_frente', 'manos', 0, ['muneca'], True)
p('pallof-banda_de-pie_frente', 'muneca', 2, ['muneca'], True)
p('plancha-chocar-manos_completa_lado plancha-chocar-manos_rodillas_lado', 'muneca', 1, ['muneca'], True, PD)

r('alto', 'apertura-banda_estandar_frente zancada_estandar_lado zancada_estandar_lado2 zancada_apoyo-mano_lado zancada_apoyo-mano-alterna_lado zancada-atras_estandar_lado zancada-atras_der_lado zancada-atras_izq_lado zancada-atras_izq_lado_toma2 flexion_banco_lado flexion_banco_lado_toma2 flexion_suelo_lado fondos-banco_pies-cerca_lado fondos-banco_piernas-estiradas_lado fondos-banco_una-pierna-der_lado fondos-banco_una-pierna-izq_lado jalon-banda_silla_frente jalon-banda_de-pie_frente')
r('bajo', 'puente-gluteo_pausa_lado puente-gluteo_una-pierna-alterna_lado puente-gluteo_cruzada-der_lado puente-gluteo_cruzada-izq_lado elevacion-talones_con-apoyo_lado elevacion-talones_una-pierna-der_lado elevacion-talones_una-pierna-izq_lado elevacion-talones_libre_lado press-hombros-banda_silla_lado press-hombros-banda_de-pie_lado press-hombros-banda_alterno_lado press-hombros-banda_una-mano-izq_lado2 plancha-chocar-manos_completa_lado plancha-chocar-manos_rodillas_lado')

def nivel(s, fps, modo):
    if modo == 'alto': return np.percentile(s, 3)
    if modo == 'bajo': return np.percentile(s, 97)
    return np.median(s[: max(5, int(0.4 * fps))])  # empieza quieto (2 s en las instrucciones)

PIE_LARGO = 0.36  # torsos: largo del pie dibujado de lado; con menos, la elevación de talones no se entiende
PIE_DIR = {}  # 'cabeza' (plancha, flexión en el suelo): la punta hacia la cabeza; 'contra' (puente): al revés
def pd(modo, nombres):
    for n in nombres.split(): PIE_DIR[n] = modo
pd('cabeza', 'flexion_suelo_lado plancha-chocar-manos_completa_lado plancha-chocar-manos_rodillas_lado')
pd('contra', 'puente-gluteo_pausa_lado puente-gluteo_cruzada-der_lado puente-gluteo_cruzada-izq_lado puente-gluteo_una-pierna-alterna_lado')

def suelo_de(cruda):
    """Lo más bajo de manos y pies en la pose cruda (con el talón y la punta reales)."""
    return round(float(np.percentile([max(f[j][1] for j in (15, 16, 27, 28, 29, 30, 31, 32)) for f in cruda['fotogramas']], 90)), 4)

def pie_al_suelo(pose, nombre):
    """De lado, el pie apunta hacia donde mira el cuerpo y la punta se queda en el suelo mientras el tobillo esté
    cerca (talones, zancadas, plancha): así se entiende la elevación de talones. En el aire, el pie va casi plano."""
    if pose['vista'] != 'lado': return
    F, c = pose['fotogramas'], pose['ladoCercano']
    modo = PIE_DIR.get(nombre, 'mira')
    cab = lambda f: f[0]
    if modo == 'mira':
        d = 1 if np.median([f[0][0] - f[7 + c][0] for f in F]) > 0 else -1
    else:
        d = 1 if np.median([f[0][0] - f[27 + c][0] for f in F]) > 0 else -1
        if modo == 'contra': d = -d
    suelo = pose['suelo']
    def punta(T):
        dy = suelo - T[1]
        if dy < 1.6 * PIE_LARGO:  # de puntillas (plancha, flexión) el tobillo queda más alto que el largo del pie
            dx = math.sqrt(max(0.0, PIE_LARGO ** 2 - max(0.0, dy) ** 2)); return [T[0] + d * dx, T[1] + max(0.0, dy)]
        return [T[0] + d * PIE_LARGO * 0.95, T[1] + PIE_LARGO * 0.3]
    for f in F:
        for e in (0, 1):
            q = punta(f[27 + e]); f[31 + e][0], f[31 + e][1] = round(q[0], 4), round(q[1], 4)
    for q in pose.get('lejana', []):
        r = punta(q[2]); q[3] = [round(r[0], 4), round(r[1], 4)]

BANDA = {}  # ancla de la banda elástica: 'pies', 'manos', 'delante', 'detras', 'lado' (+ altura: 'suelo' o 'pecho')
def bd(ancla, nombres, altura='mano'):
    for n in nombres.split(): BANDA[n] = (ancla, altura)
bd('pies', 'press-hombros-banda_silla_lado press-hombros-banda_de-pie_lado press-hombros-banda_alterno_lado press-hombros-banda_una-mano-izq_lado2')
bd('manos', 'jalon-banda_silla_frente jalon-banda_de-pie_frente apertura-banda_estandar_frente')
bd('lado', 'pallof-banda_de-pie_frente')
bd('detras', 'press-pecho-banda_estandar_lado', 'pecho')
bd('delante', 'remo-banda_de-pie_lado', 'suelo')
bd('delante', 'remo-banda_de-pie_lado_toma2 remo-banda_una-mano-der_lado remo-banda_una-mano-izq_lado', 'pecho')

def banda(pose, nombre):
    """La banda elástica: de la mano (o de las dos) a su ancla, fija en todo el clip. `punto` en torsos."""
    if nombre not in BANDA: return
    ancla, altura = BANDA[nombre]; F = pose['fotogramas']; lado = pose['vista'] == 'lado'; c = pose.get('ladoCercano', 1)
    mun = [f[15 + c] for f in F] if lado else [f[j] for f in F for j in (15, 16)]
    suelo = max(f[31 + e][1] for f in F for e in (0, 1))
    mira = 1 if np.median([f[0][0] - f[7 + c][0] for f in F]) > 0 else -1
    pecho = float(np.median([f[11 + c][1] for f in F])) + 0.25
    y = {'suelo': suelo - 0.05, 'pecho': pecho, 'mano': float(np.median([m[1] for m in mun]))}[altura]
    if ancla == 'pies':
        p = [float(np.median([(f[27 + c][0] + f[31 + c][0]) / 2 for f in F])) if lado else 0.0, suelo]
    elif ancla == 'manos':
        p = None
    elif ancla == 'lado':
        p = [max(m[0] for m in mun) + 1.6, y]
    else:
        s = mira if ancla == 'delante' else -mira
        p = [s * (max(s * m[0] for m in mun) + 1.2) if ancla == 'delante' else s * (max(s * f[k][0] for f in F for k in (11, 12, 23, 24)) + 1.0), y]
    pose['banda'] = {'ancla': ancla, **({'punto': [round(p[0], 4), round(p[1], 4)]} if p else {})}

# Largo de los huesos en torsos. Pierna: 1,58 torsos, la mediana de las poses aprobadas del 10 y 11 dic (las caderas de
# MediaPipe quedan más bajas que las de la antropometría). Brazo: la proporción de Drillis y Contini (1966) respecto a la
# pierna (1,16 / 1,70), con brazo y antebrazo como 0,65 : 0,51. Las de MediaPipe cambian de un fotograma a otro y el
# brazo que apunta a la cámara sale corto.
MEDIDA = {'muslo': 0.80, 'tibia': 0.78, 'brazo': 0.605, 'antebrazo': 0.475}
QUIETO_PIE, QUIETO_MANO = 0.06, 0.12  # torsos: lo que puede moverse un apoyo y seguir siendo un apoyo

def fijo(pts, tope):
    """Si la mano o el pie está quieto en casi todo el clip (apoyado), su punto; si no, None."""
    xs, ys = [q[0] for q in pts], [q[1] for q in pts]
    if np.percentile(xs, 90) - np.percentile(xs, 10) < tope and np.percentile(ys, 90) - np.percentile(ys, 10) < tope:
        return [float(np.median(xs)), float(np.median(ys))]
    return None

def ik2(R, T, l1, l2, M):
    """Dos huesos de R a T, con la junta del medio del lado en que estaba M."""
    d0 = math.dist(R, T) or 1e-6; d = min(l1 + l2 - 1e-3, max(abs(l1 - l2) + 1e-3, d0))
    u = [(T[0] - R[0]) / d0, (T[1] - R[1]) / d0]
    a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = math.sqrt(max(0.0, l1 * l1 - a * a))
    P = [R[0] + u[0] * a, R[1] + u[1] * a]
    k1, k2 = [P[0] - u[1] * h, P[1] + u[0] * h], [P[0] + u[1] * h, P[1] - u[0] * h]
    lado = lambda k: (T[0] - R[0]) * (k[1] - R[1]) - (T[1] - R[1]) * (k[0] - R[0])
    mid = k1 if (lado(k1) >= 0) == (lado(M) >= 0) else k2
    end = [R[0] + u[0] * d, R[1] + u[1] * d]
    return mid, end

def cadena(R, M, T, l1, l2, fija):
    """Con el extremo apoyado, IK hasta él; si no, la dirección de cada hueso del vídeo con su largo de referencia."""
    R, M, T = R[:2], M[:2], T[:2]
    a, b = [R[0] - M[0], R[1] - M[1]], [T[0] - M[0], T[1] - M[1]]
    recta = (a[0] * b[0] + a[1] * b[1]) / ((math.hypot(*a) * math.hypot(*b)) or 1) < -0.96  # más de 164°: estirada
    if fija and recta:  # plancha, flexión: la pierna recta en el vídeo se queda recta, aunque mida algo menos
        return [R[0] + (fija[0] - R[0]) * l1 / (l1 + l2), R[1] + (fija[1] - R[1]) * l1 / (l1 + l2)], list(fija)
    if fija: return ik2(R, fija, l1, l2, M)
    v = [M[0] - R[0], M[1] - R[1]]; n = math.hypot(*v) or 1; M2 = [R[0] + v[0] * l1 / n, R[1] + v[1] * l1 / n]
    w = [T[0] - M[0], T[1] - M[1]]; m = math.hypot(*w) or 1
    return M2, [M2[0] + w[0] * l2 / m, M2[1] + w[1] * l2 / m]

RECTAS = set('flexion_banco_lado flexion_banco_lado_toma2 flexion_suelo_lado flexion_pared_lado plancha-chocar-manos_completa_lado fondos-banco_piernas-estiradas_lado'.split())

def restricciones(pose, nombre=''):
    """Huesos a medida y manos y pies apoyados quietos: así las manos no «bailan» sobre el banco."""
    F = pose['fotogramas']; lado = pose['vista'] == 'lado'
    if not lado: return  # de frente, la profundidad acorta los huesos: con el largo de referencia, las rodillas se abren
    # Siempre las de referencia: el largo «estirado» del vídeo engaña cuando la pierna nunca se estira (fondos).
    lados = (pose['ladoCercano'],) if lado else (0, 1)
    med = dict(MEDIDA)
    for e in lados:
        for raiz, medio, fin, l1, l2, tope in ((23, 25, 27, 'muslo', 'tibia', QUIETO_PIE), (11, 13, 15, 'brazo', 'antebrazo', QUIETO_MANO)):
            fija = fijo([f[fin + e] for f in F], tope)
            for f in F:
                if raiz == 23 and nombre in RECTAS:  # cuerpo en tabla: pierna recta de la cadera al pie
                    R, A = f[raiz + e][:2], (fija or f[fin + e][:2]); d = math.dist(R, A) or 1; L2 = med[l1] + med[l2]
                    T = [R[0] + (A[0] - R[0]) * L2 / d, R[1] + (A[1] - R[1]) * L2 / d]
                    M = [R[0] + (T[0] - R[0]) * med[l1] / L2, R[1] + (T[1] - R[1]) * med[l1] / L2]
                else:
                    M, T = cadena(f[raiz + e], f[medio + e], f[fin + e], med[l1], med[l2], fija)
                f[medio + e][:2] = [round(M[0], 4), round(M[1], 4)]; f[fin + e][:2] = [round(T[0], 4), round(T[1], 4)]
    L = pose.get('lejana')
    if L:
        fija = fijo([q[2] for q in L], QUIETO_PIE)
        for q in L:
            M, T = cadena(q[0], q[1], q[2], med['muslo'], med['tibia'], fija)
            q[1], q[2] = [round(M[0], 4), round(M[1], 4)], [round(T[0], 4), round(T[1], 4)]
    if pose.get('apoyos'):
        from preprocesar import situar_apoyos
        situar_apoyos(pose)

def lejana_de_pie(pose):
    """Zancada atrás: de pie, las dos piernas juntas. La pierna lejana va hacia la cercana según sube la cadera."""
    F, L, c = pose['fotogramas'], pose.get('lejana'), pose['ladoCercano']
    if not L: return
    y = [f[23 + c][1] for f in F]; lo, hi = min(y), max(y)
    for f, q in zip(F, L):
        w = ((f[23 + c][1] - lo) / ((hi - lo) or 1)) ** 0.7  # 0 de pie, 1 abajo
        for i, j in ((1, 25), (2, 27), (3, 31)):
            q[i] = [round(f[j + c][0] * (1 - w) + q[i][0] * w, 4), round(f[j + c][1] * (1 - w) + q[i][1] * w, 4)]

def pies_visibles(pose):
    """Pie de 3 tramos: la punta no lleva luz (es una junta pequeña), así que con 1 o 2 tramos de lado apenas se ve."""
    pose['huesos'] = [[a, b, 3] if b in (31, 32) else [a, b, n] for a, b, n in pose['huesos']]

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
    if sj == 'manos': cands = [np.hypot(d[:, 15, 0] - d[:, 16, 0], d[:, 15, 1] - d[:, 16, 1])] * 2
    else: cands = [d[:, J[sj], eje], d[:, J[sj] + 1, eje]]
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
    if nombre.startswith('subida-banco'):  # el cajón, bajo el pie cercano, que es el que sube
        from preprocesar import situar_apoyos
        pose['apoyos'] = cruda['apoyos'] = [{'tipo': 'cajon', 'pie': 'der' if pose['ladoCercano'] else 'izq'}]
        situar_apoyos(pose)
    restricciones(pose, nombre)
    pose['suelo'] = suelo_de(cruda)
    pie_al_suelo(pose, nombre)
    pies_visibles(pose)
    banda(pose, nombre)
    c = pose['ladoCercano'] if vista == 'lado' else 1
    idx = [J[k] + c for k in clave]
    for q in (cruda, pose):
        q['articulacionClave'] = f"{clave[-1]}_{'der' if c else 'izq'}"; q['clave'] = idx
    json.dump(cruda, open(f'{out}/crudas/{nombre}.pose.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(pose, open(f'{out}/{nombre}.pose.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{nombre}: {nota}, {n} fotogramas, clave {fk}, cercano {pose["ladoCercano"]}')

if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == '--pies':
    # python3 lote.py --pies pose.json [nombre]: el pie al suelo en una pose ya hecha (después de pierna_lejana.py)
    q = json.load(open(sys.argv[2]))
    q['suelo'] = suelo_de(json.load(open(os.path.join(os.path.dirname(sys.argv[2]), 'crudas', os.path.basename(sys.argv[2])))))
    nombre = sys.argv[3] if len(sys.argv) > 3 else q['ejercicio']
    if nombre.startswith('zancada-atras'): lejana_de_pie(q)
    restricciones(q, nombre)
    pie_al_suelo(q, nombre); pies_visibles(q)
    json.dump(q, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':')); sys.exit()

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
