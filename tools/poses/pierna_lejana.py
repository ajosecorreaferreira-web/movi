"""La pierna lejana, sacada de la toma del otro lado (R16 y R21 de Instrumento, aprobada el 11 dic).

De lado, el detector se inventa la pierna que queda detrás. Aquí sale de otra toma del mismo ejercicio en la que esa
pierna hace lo mismo pero es la cercana. Solo para los movimientos de una pierna.

Uso: python3 pierna_lejana.py base.pose.json otra.pose.json salida.json --modo pie-fijo|pierna-libre|talones|cadera [--clave 24,26]
  base  toma que se ve entera (su pierna cercana y el cuerpo)
  otra  toma en la que la pierna que le falta a la base es la cercana
Las dos crudas (formato 1) y de lado. Si miran hacia lados distintos, la otra se refleja; si miran igual, no hace falta.

Modo `cadera` (12 dic): como pie-fijo, por la altura de la cadera, pero sin clavar ningún pie: fondos con una pierna
arriba, zancada atrás (el pie de atrás se mueve).

Tiempo: cada repetición se parte en ida y vuelta por su punto clave, y se empareja por lo lejos que va (cadera o
tronco), no por el reloj. Espacio: la pierna se cuelga de la cadera de la base, a la escala de su pierna cercana; con
`pie-fijo` (zancada con banco), el pie se clava a su mediana y la rodilla sale por IK.
"""
import argparse, json, math
from preprocesar import L, ik, med, percentil, preprocesar, situar_apoyos, dist

P = argparse.ArgumentParser()
P.add_argument('base'); P.add_argument('otra'); P.add_argument('salida')
P.add_argument('--modo', choices=['pie-fijo', 'pierna-libre', 'talones', 'cadera'], required=True)
P.add_argument('--clave', help='juntas en naranja, siempre de la pierna cercana')
a = P.parse_args()


leer = lambda ruta: json.load(open(ruta))
A = preprocesar(leer(a.base), a.modo not in ('talones', 'cadera'))
B = preprocesar(leer(a.otra), a.modo == 'pie-fijo')
ca, cb = A['ladoCercano'], B['ladoCercano']


def mira(p):
    """+1 a la derecha, -1 a la izquierda: de la oreja cercana a la nariz (el pie del banco no sirve)."""
    c = p['ladoCercano']
    return 1 if sum(f[0][0] - f[7 + c][0] for f in p['fotogramas']) > 0 else -1


espejo = -1 if mira(A) != mira(B) else 1
print('mira', mira(A), mira(B), '-> se refleja' if espejo < 0 else '-> no hace falta reflejar')


def hondura(p):
    """Lo lejos que va cada fotograma, de 0 a 1: giro del tronco (pierna libre) o altura de la cadera (hacia abajo con el pie fijo, hacia arriba en talones)."""
    c = p['ladoCercano']
    v = []
    for f in p['fotogramas']:
        H, S = f[23 + c], f[11 + c]
        v.append(abs(math.atan2(S[0] - H[0], H[1] - S[1])) if a.modo == 'pierna-libre' else -H[1] if a.modo == 'talones' else H[1])
    lo, hi = min(v), max(v)
    return [(x - lo) / (hi - lo) for x in v]


def fases(v):
    """Bajada y subida sin retrocesos: en cada una, la posición fraccionaria crece con la hondura."""
    k = v.index(max(v))
    baja, m = [], 0
    for x in v[:k + 1]:
        m = max(m, x); baja.append(m)
    sube, m = [], 0
    for x in reversed(v[k:]):
        m = max(m, x); sube.append(m)
    return k, baja, sube[::-1]


def donde(lista, x, creciente):
    """Índice fraccionario en el que la lista llega a x."""
    l = lista if creciente else lista[::-1]
    if x <= l[0]:
        i = 0.0
    elif x >= l[-1]:
        i = len(l) - 1.0
    else:
        j = next(n for n in range(1, len(l)) if l[n] >= x)
        i = j - 1 + (x - l[j - 1]) / ((l[j] - l[j - 1]) or 1)
    return i if creciente else len(l) - 1 - i


va, vb = hondura(A), hondura(B)
ka, ba, sa = fases(va)
kb, bb, sb = fases(vb)
nA = len(va)
xs = []
for i in range(nA):
    if i <= ka:
        porFondo, porReloj = donde(bb, ba[i], True), i / max(1, ka) * kb
        u = i / max(1, ka)
    else:
        porFondo, porReloj = kb + donde(sb, sa[i - ka], False), kb + (i - ka) / max(1, nA - 1 - ka) * (len(vb) - 1 - kb)
        u = (nA - 1 - i) / max(1, nA - 1 - ka)
    # Cerca del inicio y del final (quieto) no hay hondura que comparar: manda el reloj.
    w = min(1, u / 0.25)
    xs.append(w * porFondo + (1 - w) * porReloj)
# Suavizado corto: sin tirones entre fotogramas.
xs = [sum(xs[max(0, min(nA - 1, i + d))] for d in range(-3, 4)) / 7 for i in range(nA)]
xs = [max(xs[:i + 1]) for i in range(nA)]

FA, FB = A['fotogramas'], B['fotogramas']


def en(x, j):
    i = min(len(FB) - 2, max(0, int(x))); t = min(1, max(0, x - i))
    return [(FB[i][j][c] * (1 - t) + FB[i + 1][j][c] * t) * (espejo if c == 0 else 1) for c in range(2)]


def largoPierna(F, c):
    return percentil([dist(f[23 + c], f[27 + c]) for f in F], 0.95)


escala = largoPierna(FA, ca) / largoPierna(FB, cb) if a.modo == 'pierna-libre' else 1
cuelga = []
for i, x in enumerate(xs):
    H, Hb = FA[i][23 + ca], en(x, 23 + cb)
    cuelga.append([[H[0] + (p[0] - Hb[0]) * escala, H[1] + (p[1] - Hb[1]) * escala] for p in (en(x, j + cb) for j in (23, 25, 27, 31))])
if a.modo == 'pie-fijo':
    T = [med([q[2][c] for q in cuelga]) for c in (0, 1)]
    pie = [med([q[3][c] - q[2][c] for q in cuelga]) for c in (0, 1)]
    Lm, Lt = med([dist(q[0], q[1]) for q in cuelga]), med([dist(q[1], q[2]) for q in cuelga])
    for q in cuelga:
        H, K, Ti = q[0], q[1], q[2]
        signo = 1 if (Ti[0] - H[0]) * (K[1] - H[1]) - (Ti[1] - H[1]) * (K[0] - H[0]) >= 0 else -1
        # Si la pierna no llega al pie clavado, se estira lo justo en los dos huesos por igual.
        f = max(1, dist(H, T) / (Lm + Lt - 1e-3))
        q[1], q[2], q[3] = ik(H, T, Lm * f, Lt * f, signo), list(T), [T[0] + pie[0], T[1] + pie[1]]
        q.append(f)
    print('estirado máximo', round(max(q.pop() for q in cuelga), 3))
paso = max(dist(p, q) for u, v in zip(cuelga, cuelga[1:]) for p, q in zip(u, v))
print('fotogramas', nA, '· paso máximo', round(paso, 3), '· hueco del bucle', round(max(dist(p, q) for p, q in zip(cuelga[0], cuelga[-1])), 3), '· escala', round(escala, 3), '· hondo', ka, kb)
print('suelo: pie cercano', round(FA[0][27 + ca][1], 2), 'pie lejano al empezar', round(cuelga[0][2][1], 2))
A['lejana'] = [[[round(c, 4) for c in p] for p in q] for q in cuelga]
# El banco va debajo del pie lejano, que ahora ya es el bueno.
if A.get('apoyos'):
    situar_apoyos(A)
A['fotogramaClave'] = ka
A['ejercicio'] = a.salida.split('/')[-1].replace('.pose.json', '')
if a.clave:
    A['clave'] = [int(j) for j in a.clave.split(',')]
A['origen'] = {'base': A.get('origen'), 'lejana': B.get('origen')}
json.dump(A, open(a.salida, 'w'), ensure_ascii=False, separators=(',', ':'))
