"""Pose cruda (formato 1, salida de extraer_pose.py) → pose para dibujar (formato 2).

Uso:
  python3 preprocesar.py crudas/sentadilla_estandar_lado.pose.json sentadilla_estandar_lado.pose.json --pies-fijos
  (rutas relativas a design/instrumento/poses/)

Formato 2 (specs/workout-engine.md, «Figura de luces»):
  - Suavizado temporal gaussiano (sigma 1,6 fotogramas) de x, y, z.
  - `ladoCercano` decidido UNA vez por pose: media de z de los hombros (0 = izquierdo, 1 = derecho).
  - `piesFijos`: tobillo, talón y punta clavados a su mediana (sentadilla, zancada estática, remo inclinado).
  - Huesos rígidos con su longitud mediana. La pierna (muslo + tibia) mide el percentil 95 de la distancia
    cadera–tobillo, repartida como sus medianas: de pie queda recta. De lado, la rodilla por IK de dos huesos,
    del mismo lado que en la pose clave. Codo y muñeca desde el hombro, conservando la dirección. Tronco y
    cuello rígidos; la cabeza sigue la dirección del tronco (cuello mínimo 0,34 torsos).
  - Pies cortos: del tobillo hacia la punta, al 55 %; el pie lleva 1 o 2 tramos.
  - `cabeza`: centro de la cabeza por fotograma.
  - `huesos`: [a, b, n] con un número FIJO de puntos por hueso (n tramos; 1 luz cada 0,17 torsos).
    33 = centro de los hombros, 34 = centro de las caderas (puntos virtuales).
  - `apoyos` (opcional): banco, cajón, silla, pared o palo (bajo la mano: talones con apoyo). La cruda dice `tipo` (y `pie`, `mano: true` si en el banco se
    apoyan las manos, o `lado: "delante"` si la pared la tocan las manos); aquí se calculan sus líneas, fijas en todo el clip. Para una pose ya preparada:
      python3 preprocesar.py sentadilla_silla_lado.pose.json sentadilla_silla_lado.pose.json --solo-apoyos
Mismo algoritmo que el panel «Propuesta» de design/instrumento/referencia/muneco-fluido.html.
"""
import argparse, json, math, os

FORMATO = 2
SIGMA = 1.6
SEPARACION = 0.17  # torsos entre luces
PIE = 0.55  # largo del pie dibujado
PIERNA_PERCENTIL = 0.95
PIERNA_MIN = 0.75  # por debajo, la pierna no se estira en todo el clip
L = {'hombro': (11, 12), 'codo': (13, 14), 'muneca': (15, 16), 'cadera': (23, 24), 'rodilla': (25, 26),
     'tobillo': (27, 28), 'talon': (29, 30), 'punta': (31, 32)}
RADIO = 0.3 * SEPARACION  # radio de una luz, en torsos
QUIETO = 0.02  # torsos por fotograma: por debajo, el pie está quieto
CABEZA = 0.4 + 2 * 0.19  # del hombro a lo alto de la cabeza (CUELLO y RADIO_CABEZA de src/ds/figura.ts)
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'design', 'instrumento', 'poses')


def med(v):
    b = sorted(v)
    return b[len(b) // 2]


def percentil(v, q):
    b = sorted(v)
    return b[min(len(b) - 1, int(round(q * (len(b) - 1))))]


def dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def hacia(a, b, largo):
    d = dist(a, b) or 1
    return [a[0] + (b[0] - a[0]) / d * largo, a[1] + (b[1] - a[1]) / d * largo]


def medio(f, a, b):
    return [(f[a][0] + f[b][0]) / 2, (f[a][1] + f[b][1]) / 2]


def suavizar(F, sigma=SIGMA):
    n, j, r = len(F), len(F[0]), math.ceil(sigma * 3)
    w = [math.exp(-k * k / (2 * sigma * sigma)) for k in range(-r, r + 1)]
    out = []
    for i in range(n):
        fr = []
        for p in range(j):
            v = []
            for c in range(3):
                s = ws = 0.0
                for k in range(-r, r + 1):
                    t = min(n - 1, max(0, i + k))
                    s += F[t][p][c] * w[k + r]
                    ws += w[k + r]
                v.append(s / ws)
            fr.append(v)
        out.append(fr)
    return out


def ik(H, A, Lm, Lt, signo):
    """Rodilla por IK de dos huesos: muslo Lm desde la cadera H, tibia Lt hasta el tobillo A, en el lado `signo`."""
    d0 = dist(H, A) or 1e-6
    d = min(Lm + Lt - 1e-3, max(abs(Lm - Lt) + 1e-3, d0))
    ux, uy = (A[0] - H[0]) / d0, (A[1] - H[1]) / d0
    a = (Lm * Lm - Lt * Lt + d * d) / (2 * d)
    h = math.sqrt(max(0.0, Lm * Lm - a * a))
    px, py = H[0] + ux * a, H[1] + uy * a
    k1, k2 = [px - uy * h, py + ux * h], [px + uy * h, py - ux * h]
    cruz = lambda k: (A[0] - H[0]) * (k[1] - H[1]) - (A[1] - H[1]) * (k[0] - H[0])
    return k1 if (1 if cruz(k1) >= 0 else -1) == signo else k2


def pie_apoyado(pose, pie):
    """Tobillo del pie apoyado en los fotogramas en que está quieto: el que se dibuja (el de `lejana`, si es el lejano)."""
    e = {'izq': 0, 'der': 1}[pie]
    if pose.get('lejana') and e != pose['ladoCercano']:
        t = [q[2] for q in pose['lejana']]
    else:
        t = [f[L['tobillo'][e]][:2] for f in pose['fotogramas']]
    quietos = [p for i, p in enumerate(t) if dist(p, t[max(0, i - 1)]) < QUIETO and dist(p, t[min(len(t) - 1, i + 1)]) < QUIETO]
    if not quietos:
        raise ValueError(f"{pose['ejercicio']}: el pie {pie} no está quieto en ningún fotograma")
    return quietos


def mano_apoyada(pose):
    """Muñeca cercana en los fotogramas en que está quieta: las manos en el banco (flexión en banco, fondos)."""
    c = pose['ladoCercano']
    t = [f[L['muneca'][c]][:2] for f in pose['fotogramas']]
    quietas = [p for i, p in enumerate(t) if dist(p, t[max(0, i - 1)]) < QUIETO and dist(p, t[min(len(t) - 1, i + 1)]) < QUIETO]
    return quietas or t


def situar_apoyos(pose):
    """Líneas de cada apoyo, [x0, y0, x1, y1] en torsos, sacadas de la pose ya preparada. y1 = None: hasta el suelo."""
    F, lado, c = pose['fotogramas'], pose['vista'] == 'lado', pose['ladoCercano']
    lados = [c] if lado else [0, 1]
    muslo = percentil([dist(f[L['cadera'][e]], f[L['rodilla'][e]]) for f in F for e in lados], PIERNA_PERCENTIL)
    ancho = 0.6 * muslo
    # Hacia dónde mira: del tobillo a la punta del pie cercano.
    mira = 1 if med([f[L['punta'][c]][0] - f[L['tobillo'][c]][0] for f in F]) > 0 else -1
    extremo = lambda juntas, s: s * (max(s * f[j][0] for f in F for j in juntas) + RADIO)
    for a in pose['apoyos']:
        if a['tipo'] in ('banco', 'cajon'):
            t = mano_apoyada(pose) if a.get('mano') else pie_apoyado(pose, a['pie'])
            if a['tipo'] == 'cajon':
                # En la subida, el pie también está quieto en el suelo: el cajón va donde está quieto arriba.
                fondo = max(p[1] for p in t)
                t = [p for p in t if p[1] < fondo - 0.25] or t
            x, y = sum(p[0] for p in t) / len(t), max(p[1] for p in t) + RADIO
            x0, x1 = x - ancho / 2, x + ancho / 2
            lineas = [[x0, y, x1, y], [x0, y, x0, None], [x1, y, x1, None]]
        elif a['tipo'] == 'silla':
            cadera = lambda f: f[L['cadera'][c]][:2] if lado else medio(f, 23, 24)
            x, y = max((cadera(f) for f in F), key=lambda p: p[1])
            # De frente, el respaldo sobresale por los dos lados de la cadera.
            x0, x1 = x - ancho / 2, x + ancho / 2
            lineas = [[x0, y, x1, y], [x0, y, x0, None], [x1, y, x1, None]]
            if lado:
                detras = x1 if mira < 0 else x0
                lineas.append([detras, y, detras, y - ancho])
            else:
                lineas += [[x0, y, x0, y - ancho], [x1, y, x1, y - ancho], [x0, y - ancho, x1, y - ancho]]
        elif a['tipo'] == 'palo':
            # Un palo o el respaldo de una silla bajo la mano cercana: de su punto quieto al suelo.
            t = mano_apoyada(pose)
            x, y = sum(p[0] for p in t) / len(t), sum(p[1] for p in t) / len(t) + RADIO
            lineas = [[x, y, x, None]]
        elif a['tipo'] == 'pared':
            alto = min(f[L['hombro'][c]][1] for f in F)
            if a.get('lado') == 'delante':
                x, alto = extremo(L['muneca'], mira), alto - CABEZA
            else:
                # Hasta el hombro: la cabeza se dibuja en la prolongación del tronco y, más arriba, la atravesaría.
                x = extremo([L['hombro'][c], L['cadera'][c]], -mira)
            lineas = [[x, alto, x, None]]
        else:
            raise ValueError(f"apoyo desconocido: {a['tipo']}")
        a['lineas'] = [[None if v is None else round(v, 4) for v in l] for l in lineas]


def preprocesar(pose, pies_fijos):
    lado = pose['vista'] == 'lado'
    crudo = pose['fotogramas']
    F0 = suavizar(crudo)
    n = len(F0)
    z = [sum(f[11 + e][2] for f in crudo) / n for e in (0, 1)]
    cerca = 0 if z[0] < z[1] else 1
    lados = [cerca] if lado else [0, 1]
    kf = pose['fotogramaClave']

    fijo = {}
    if pies_fijos:
        for e in (0, 1):
            for k in ('tobillo', 'talon', 'punta'):
                j = L[k][e]
                fijo[j] = [med([f[j][c] for f in F0]) for c in range(3)]

    largo = lambda a, b: med([dist(f[a], f[b]) for f in F0])
    cab = lambda f: [(f[0][0] + f[7][0] + f[8][0]) / 3, (f[0][1] + f[7][1] + f[8][1]) / 3]
    cad0 = lambda f: f[L['cadera'][cerca]][:2] if lado else medio(f, 23, 24)
    hom0 = lambda f: f[L['hombro'][cerca]][:2] if lado else medio(f, 11, 12)
    lon = {}
    for e in lados:
        m, t = largo(L['cadera'][e], L['rodilla'][e]), largo(L['rodilla'][e], L['tobillo'][e])
        pierna = percentil([dist(f[L['cadera'][e]], f[L['tobillo'][e]]) for f in F0], PIERNA_PERCENTIL)
        # Posturas en las que la pierna nunca se estira (sentadilla en pared, puente con la pierna cruzada):
        # el percentil la acorta y la IK la dibuja recta. Si no llega al 75 % de muslo + tibia, se usa muslo + tibia.
        # Lo mismo si la cruda trae `piernaDoblada` y la rodilla no pasa de 155° en todo el clip (fondos con los pies
        # cerca, 12 dic): el percentil la deja corta y arriba la pierna sale recta. Solo con el campo: las poses ya
        # aprobadas no cambian si se vuelven a preparar.
        def angulo(f):
            A, K, T = f[L['cadera'][e]], f[L['rodilla'][e]], f[L['tobillo'][e]]
            u, v = [A[0] - K[0], A[1] - K[1]], [T[0] - K[0], T[1] - K[1]]
            return math.degrees(math.acos(max(-1, min(1, (u[0] * v[0] + u[1] * v[1]) / ((math.hypot(*u) * math.hypot(*v)) or 1)))))
        if pierna < PIERNA_MIN * (m + t) or (pose.get('piernaDoblada') and percentil([angulo(f) for f in F0], PIERNA_PERCENTIL) < 155):
            pierna = 0.98 * (m + t)
        lon[('muslo', e)] = pierna * m / (m + t)
        lon[('tibia', e)] = pierna * t / (m + t)
        lon[('brazo', e)] = largo(L['hombro'][e], L['codo'][e])
        lon[('ante', e)] = largo(L['codo'][e], L['muneca'][e])
    tronco = med([dist(cad0(f), hom0(f)) for f in F0])
    cuello = max(0.34, med([dist(hom0(f), cab(f)) for f in F0]))
    signo = {}
    for e in lados:
        H, A, K = F0[kf][L['cadera'][e]], F0[kf][L['tobillo'][e]], F0[kf][L['rodilla'][e]]
        s = (A[0] - H[0]) * (K[1] - H[1]) - (A[1] - H[1]) * (K[0] - H[0])
        signo[e] = 1 if s >= 0 else -1

    F, cabezas = [], []
    for f in F0:
        g = [list(p) for p in f]
        for j, v in fijo.items():
            g[j] = list(v)
        Hm, S0 = cad0(f), hom0(f)
        Sm = hacia(Hm, S0, tronco)
        dS = [Sm[0] - S0[0], Sm[1] - S0[1]]
        for e in lados:
            jh, jc, jm = L['hombro'][e], L['codo'][e], L['muneca'][e]
            g[jh][:2] = Sm if lado else [f[jh][0] + dS[0], f[jh][1] + dS[1]]
            if lado:
                g[L['rodilla'][e]][:2] = ik(f[L['cadera'][e]], g[L['tobillo'][e]], lon[('muslo', e)], lon[('tibia', e)], signo[e])
            g[jc][:2] = hacia(g[jh], f[jc], lon[('brazo', e)])
            mov = [f[jm][0] + g[jc][0] - f[jc][0], f[jm][1] + g[jc][1] - f[jc][1]]
            g[jm][:2] = hacia(g[jc], mov, lon[('ante', e)])
        for e in (0, 1):
            ta, pu = L['tobillo'][e], L['punta'][e]
            g[pu][:2] = [g[ta][0] + (g[pu][0] - g[ta][0]) * PIE, g[ta][1] + (g[pu][1] - g[ta][1]) * PIE]
        # Cabeza: desde el hombro, en la dirección del tronco (cadera → hombro), a la distancia del cuello.
        # Así la línea de los brazos nunca atraviesa el anillo de la cabeza en la sentadilla abajo.
        base = Sm if lado else medio(g, 11, 12)
        cabezas.append(hacia(base, [base[0] + (base[0] - Hm[0]), base[1] + (base[1] - Hm[1])], cuello))
        F.append(g)

    def tramos(a, b):
        P = lambda f, j: medio(f, 11, 12) if j == 33 else medio(f, 23, 24) if j == 34 else f[j]
        return max(1, round(med([dist(P(f, a), P(f, b)) for f in F]) / SEPARACION))

    pares = []
    for e in lados:
        for A, B in (('hombro', 'codo'), ('codo', 'muneca'), ('cadera', 'rodilla'), ('rodilla', 'tobillo'), ('tobillo', 'punta')):
            pares.append((L[A][e], L[B][e]))
    if lado:
        pares.append((L['cadera'][cerca], L['hombro'][cerca]))
    else:
        pares += [(11, 12), (23, 24), (34, 33)]
    pies = {(L['tobillo'][e], L['punta'][e]) for e in (0, 1)}
    huesos = [[a, b, min(2, tramos(a, b)) if (a, b) in pies else tramos(a, b)] for a, b in pares]

    r4 = lambda v: round(v, 4)
    out = {k: v for k, v in pose.items() if k != 'fotogramas'}
    out.update({
        'formato': FORMATO,
        'ladoCercano': cerca,
        'piesFijos': bool(pies_fijos),
        'suavizado': {'sigma': SIGMA},
        'separacion': SEPARACION,
        'pie': PIE,
        'piernaPercentil': PIERNA_PERCENTIL,
        'huesos': huesos,
        'cabeza': [[r4(c[0]), r4(c[1])] for c in cabezas],
        'fotogramas': [[[r4(v) for v in p[:3]] for p in f] for f in F],
    })
    if out.get('apoyos'):
        situar_apoyos(out)
    return out


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('entrada')
    ap.add_argument('salida')
    ap.add_argument('--pies-fijos', action='store_true', help='sentadilla, zancada estática, remo inclinado')
    ap.add_argument('--solo-apoyos', action='store_true', help='la entrada ya está preparada: solo recalcula sus apoyos')
    a = ap.parse_args()
    ruta = lambda p: p if os.path.isabs(p) else os.path.join(DIR, p)
    pose = json.load(open(ruta(a.entrada)))
    if a.solo_apoyos:
        situar_apoyos(pose)
    else:
        pose = preprocesar(pose, a.pies_fijos)
    json.dump(pose, open(ruta(a.salida), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('ok', a.salida)
