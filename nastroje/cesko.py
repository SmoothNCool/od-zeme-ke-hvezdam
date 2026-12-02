# Domácí zeměpis: doplní do ../data/geo.json české řeky, přehrady, pohoří a vrcholy, které v datech Natural Earth chybí nebo mají německé jméno.
# Spuštění ze složky nastroje/: python cesko.py   (jde pustit opakovaně, položky se nezdvojí)
# Zdroje: toky řek OpenStreetMap (Overpass API, © přispěvatelé OpenStreetMap, ODbL), přehrady Natural Earth (lakes_europe), výšky a polohy vrcholů Wikidata.
import io, json, os, subprocess, time

G = 'geodata/stazene/'; os.makedirs(G, exist_ok=True)
UA = 'EducationalGlobeBuild/1.0 (one-off data build)'
BOX = '(47.5,12,51.2,19.2)'  # jih, západ, sever, východ: jen toky ve střední Evropě (Morava je i v Srbsku)
RIVERS = [('Vltava', 5), ('Morava', 5), ('Ohře', 6), ('Sázava', 6), ('Berounka', 6), ('Dyje', 6)]  # jméno v OpenStreetMap, řád (5 = jako Labe)
LAKES = [('Lipno', 48.72, 14.08), ('Orlík', 49.44, 14.19), ('Nové Mlýny', 48.88, 16.5)]  # přehrady: bod uvnitř mnohoúhelníku Natural Earth
RANGES = [('Šumava', 49.05, 13.45, 5), ('Krkonoše', 50.74, 15.62, 5), ('Jeseníky', 50.08, 17.2, 5), ('Beskydy', 49.5, 18.45, 5), ('Českomoravská vrchovina', 49.45, 15.75, 5),
          ('Vysoké Tatry', 49.2, 20.05, 5), ('Nízké Tatry', 48.93, 19.6, 5)]  # poloha jmenovky, ne měřený údaj
RENAME = {'Böhmerwald': None, 'Krkonošsko-jesenická subprovincie': None}  # německé a úřední jméno nahradí Šumava, Krkonoše a Jeseníky
PEAKS = {'Praděd': (50.08, 17.23), 'Lysá hora': (49.55, 18.45), 'Klínovec': (50.4, 12.97), 'Plechý': (48.77, 13.86)}  # jméno a přibližná poloha (stejně se jmenuje víc hor), výšku a přesnou polohu dodají Wikidata

def curl(args, path):  # stáhne a uloží; přetížený server odpoví textem místo JSON, pak se čeká a zkouší znovu
    for wait in (0, 20, 40, 80, 160):
        time.sleep(wait)
        if not os.path.exists(path): subprocess.run(['curl', '-sS', '-m', '170', '-A', UA, '-o', path] + args, check=True)
        with io.open(path, encoding='utf-8') as f: txt = f.read()
        try: return json.loads(txt)
        except ValueError: os.remove(path)
    raise SystemExit('nepodařilo se stáhnout ' + path)
def dp(pts, tol):  # Douglas–Peucker
    if len(pts) < 3: return pts[:]
    keep = [False] * len(pts); keep[0] = keep[-1] = True; stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop(); (x1, y1), (x2, y2) = pts[a], pts[b]; dx, dy = x2 - x1, y2 - y1; L = (dx * dx + dy * dy) ** .5 or 1e-12; best, bi = 0, -1
        for i in range(a + 1, b):
            d = abs(dy * (pts[i][0] - x1) - dx * (pts[i][1] - y1)) / L
            if d > best: best, bi = d, i
        if best > tol: keep[bi] = True; stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]
def enc(pts):  # rozdíly v tisícinách stupně, stejně jako zbytek geo.json
    out = []; px = py = 0
    for x, y in pts:
        qx, qy = round(x * 1000), round(y * 1000); out += [qx - px, qy - py]; px, py = qx, qy
    return out
def chain(ways):  # úseky toku poskládá za sebe: nejdřív podle společných konců, pak přes mezery do 5 km (nádrže a jezy tok v datech přerušují)
    segs = []; ways = [w for w in ways if len(w) > 1]
    while ways:
        line = ways.pop(max(range(len(ways)), key=lambda i: len(ways[i]))); grew = True
        while grew:
            grew = False
            for i, w in enumerate(ways):
                if w[0] == line[-1]: line += w[1:]
                elif w[-1] == line[-1]: line += w[-2::-1]
                elif w[-1] == line[0]: line = w[:-1] + line
                elif w[0] == line[0]: line = w[:0:-1] + line
                else: continue
                ways.pop(i); grew = True; break
        segs.append(line)
    gap = lambda a, b: ((a[0] - b[0]) ** 2 * .42 + (a[1] - b[1]) ** 2) ** .5  # stupně, délka zkrácená kosinem šířky
    line = segs.pop(max(range(len(segs)), key=lambda i: len(segs[i]))); grew = True
    while grew and segs:
        grew = False; best = None
        for i, w in enumerate(segs):
            for d, how in ((gap(line[-1], w[0]), 0), (gap(line[-1], w[-1]), 1), (gap(line[0], w[-1]), 2), (gap(line[0], w[0]), 3)):
                if d < .045 and (not best or d < best[0]): best = (d, i, how)
        if best:
            w = segs.pop(best[1]); how = best[2]; grew = True
            line = line + w if how == 0 else line + w[::-1] if how == 1 else w + line if how == 2 else w[::-1] + line
    return line

geo = json.load(io.open('../data/geo.json', encoding='utf-8'))
# řeky
names = {n for n, _ in RIVERS}; geo['rivers'] = [r for r in geo['rivers'] if r[0] not in names]
for name, rank in RIVERS:
    d = curl(['--data-urlencode', 'data=[out:json][timeout:120];relation["waterway"="river"]["name"~"^%s( |$)"]%s;out geom;' % (name, BOX), 'https://overpass-api.de/api/interpreter'], G + 'osm_%s.json' % name)
    ways = [[(round(p['lon'], 5), round(p['lat'], 5)) for p in m['geometry']] for e in d['elements'] for m in e['members'] if m['type'] == 'way' and m.get('geometry') and m.get('role') != 'side_stream']
    line = dp(chain(ways), .004); assert len(line) > 8, (name, len(line))
    geo['rivers'].append([name, float(rank), enc(line)]); print('řeka', name, len(line), 'bodů', line[0], line[-1])
# přehrady
ne = json.load(io.open(G + 'ne_10m_lakes_europe.geojson', encoding='utf-8'))
have = {l[0] for l in geo['lakeNames']}
for name, la, lo in LAKES:
    if name in have: continue
    ring = None
    for f in ne['features']:
        g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for poly in polys:
            r = poly[0]
            if any(abs(x - lo) < .03 and abs(y - la) < .03 for x, y, *_ in r): ring = [(x, y) for x, y, *_ in r]
    assert ring, name
    geo['lakes'].append(enc(dp(ring, .002))); cx = sum(p[0] for p in ring) / len(ring); cy = sum(p[1] for p in ring) / len(ring)
    geo['lakeNames'].append([name, round(cy, 2), round(cx, 2), 6]); print('přehrada', name, len(ring))
# pohoří
geo['phys'] = [p for p in geo['phys'] if p[0] not in RENAME and p[0] not in {r[0] for r in RANGES}]
for name, la, lo, rank in RANGES: geo['phys'].append([name, la, lo, rank, 'pohoří'])
# vrcholy: poloha a výška z Wikidat
q = 'SELECT ?l ?coord ?elev WHERE { VALUES ?l { %s } ?m rdfs:label ?l; wdt:P625 ?coord; wdt:P2044 ?elev. }' % ' '.join('"%s"@cs' % p for p in PEAKS)
io.open(G + 'q_cesko.rq', 'w', encoding='utf-8').write(q)
d = curl(['-G', 'https://query.wikidata.org/sparql', '--data-urlencode', 'format=json', '--data-urlencode', 'query@' + G + 'q_cesko.rq'], G + 'wd_cesko.json')
found = {}
for b in d['results']['bindings']:
    lo, la = map(float, b['coord']['value'][6:-1].split()); el = float(b['elev']['value'])
    n = b['l']['value']
    if abs(la - PEAKS[n][0]) < .08 and abs(lo - PEAKS[n][1]) < .08 and el > found.get(n, (0,))[0]: found[n] = (el, la, lo)
geo['peaks'] = [p for p in geo['peaks'] if p[0] not in PEAKS]
for name in PEAKS:
    assert name in found, name; el, la, lo = found[name]
    geo['peaks'].append([name, round(la, 2), round(lo, 2), round(el), 9]); print('vrchol', name, round(el), 'm', round(la, 3), round(lo, 3))
io.open('../data/geo.json', 'w', encoding='utf-8', newline='').write(json.dumps(geo, ensure_ascii=False, separators=(',', ':')))
print('hotovo:', len(geo['rivers']), 'řek,', len(geo['lakes']), 'jezer')
