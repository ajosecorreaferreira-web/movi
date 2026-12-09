"""Dibuja Las Rozas una vez, desde OpenStreetMap, con el estilo de Instrumento (app core, sección 5).

Entrada: design/instrumento/mapa/las-rozas.osm.json (consulta de Overpass guardada en el repo).
Salida: src/piloto/mapa/lasRozas.ts — calles en dos trazos, zonas verdes como matriz de puntos y nombres.
Sin colores: el componente los pone con tokens. Datos © OpenStreetMap (ODbL).

Uso: python3 tools/mapa/las_rozas.py
"""
import json
import math
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
ENTRADA = RAIZ / 'design/instrumento/mapa/las-rozas.osm.json'
SALIDA = RAIZ / 'src/piloto/mapa/lasRozas.ts'

# Encuadre: 358 × 300 px (el ancho de la pantalla menos los márgenes), 10 000 px por grado de latitud.
ANCHO, ALTO = 358, 300
CENTRO = (40.5005, -3.8820)
PX_LAT = 10000
PX_LON = PX_LAT * math.cos(math.radians(CENTRO[0]))
PASO_PUNTOS = 6  # matriz de puntos de las zonas verdes


def proyectar(lat, lon):
    return (ANCHO / 2 + (lon - CENTRO[1]) * PX_LON, ALTO / 2 - (lat - CENTRO[0]) * PX_LAT)


def simplificar(puntos, minimo=1.6):
    fuera = [puntos[0]]
    for p in puntos[1:-1]:
        if math.dist(p, fuera[-1]) >= minimo:
            fuera.append(p)
    fuera.append(puntos[-1])
    return fuera


def dentro_encuadre(puntos, margen=20):
    return any(-margen <= x <= ANCHO + margen and -margen <= y <= ALTO + margen for x, y in puntos)


def a_path(puntos):
    return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in puntos)


def dentro(pt, anillo):
    x, y = pt
    res = False
    j = len(anillo) - 1
    for i in range(len(anillo)):
        xi, yi = anillo[i]
        xj, yj = anillo[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi:
            res = not res
        j = i
    return res


def main():
    datos = json.loads(ENTRADA.read_text())
    principales, secundarias, verdes, etiquetas = [], [], [], []
    for e in datos['elements']:
        t = e.get('tags', {})
        if e['type'] == 'node' and 'place' in t:
            x, y = proyectar(e['lat'], e['lon'])
            if 10 < x < ANCHO - 10 and 10 < y < ALTO - 10:
                etiquetas.append({'x': round(x), 'y': round(y), 'texto': t['name'].upper()})
            continue
        geometrias = []
        if e['type'] == 'way' and 'geometry' in e:
            geometrias = [[proyectar(p['lat'], p['lon']) for p in e['geometry']]]
        elif e['type'] == 'relation':
            anillo = []
            for m in e.get('members', []):
                if m.get('role') == 'outer' and 'geometry' in m:
                    anillo += [proyectar(p['lat'], p['lon']) for p in m['geometry']]
            if anillo:
                geometrias = [anillo]
        for g in geometrias:
            if len(g) < 2 or not dentro_encuadre(g):
                continue
            via = t.get('highway')
            if via in ('motorway', 'trunk', 'primary', 'secondary') or t.get('railway') == 'rail':
                principales.append(a_path(simplificar(g)))
            elif via:
                secundarias.append(a_path(simplificar(g)))
            elif len(g) > 3:
                verdes.append(g)

    puntos = []
    for y in range(PASO_PUNTOS // 2, ALTO, PASO_PUNTOS):
        for x in range(PASO_PUNTOS // 2, ANCHO, PASO_PUNTOS):
            if any(dentro((x, y), anillo) for anillo in verdes):
                puntos.append((x, y))

    nombres_parques = []
    for e in datos['elements']:
        t = e.get('tags', {})
        if t.get('leisure') == 'park' and t.get('name') in ('Dehesa de Navalcarbón', 'Parque París') and 'geometry' in e:
            pts = [proyectar(p['lat'], p['lon']) for p in e['geometry']]
            cx = sum(p[0] for p in pts) / len(pts)
            cy = sum(p[1] for p in pts) / len(pts)
            nombres_parques.append({'x': round(cx), 'y': round(cy), 'texto': t['name'].upper()})

    ts = [
        '/* Generado por tools/mapa/las_rozas.py desde design/instrumento/mapa/las-rozas.osm.json. No editar a mano. */',
        '/* Datos © OpenStreetMap, con licencia ODbL (app core, sección 5). */',
        f'export const MAPA = {{ ancho: {ANCHO}, alto: {ALTO}, centro: [{CENTRO[0]}, {CENTRO[1]}] as const, pxLat: {PX_LAT}, pxLon: {PX_LON:.3f} }}',
        '',
        '/** De latitud y longitud a píxeles del mapa. */',
        'export function proyectar(lat: number, lon: number): [number, number] {',
        '  return [MAPA.ancho / 2 + (lon - MAPA.centro[1]) * MAPA.pxLon, MAPA.alto / 2 - (lat - MAPA.centro[0]) * MAPA.pxLat]',
        '}',
        '',
        f'export const CALLES_PRINCIPALES = {json.dumps(" ".join(principales))}',
        f'export const CALLES = {json.dumps(" ".join(secundarias))}',
        f'export const VERDES: [number, number][] = {json.dumps(puntos, separators=(",", ":"))}',
        f'export const NOMBRES: {{ x: number; y: number; texto: string }}[] = {json.dumps(etiquetas + nombres_parques, ensure_ascii=False)}',
        '',
    ]
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text('\n'.join(ts))
    print(f'{SALIDA.relative_to(RAIZ)}: {len(principales)} principales, {len(secundarias)} calles, {len(puntos)} puntos verdes, '
          f'{len(etiquetas) + len(nombres_parques)} nombres, {SALIDA.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
