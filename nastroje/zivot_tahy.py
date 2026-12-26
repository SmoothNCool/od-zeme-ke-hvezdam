# Tahy zvířat pro záložku Život: z měsíčních pozorování v GBIF (mapové dlaždice s počty) spočítá hejna bodů a jejich cestu během roku.
# Spuštění: uv run --no-project --with mapbox-vector-tile --with numpy --with scipy python nastroje/zivot_tahy.py  → data/tahy.json
# Počty se dělí počtem všech záznamů celé skupiny (ptáci, kytovci) ve stejném poli a měsíci, jinak by mapa ukazovala hlavně to, kde je nejvíc pozorovatelů.
import json, os, sys, time, urllib.error, urllib.request, concurrent.futures as cf
import numpy as np, mapbox_vector_tile as mvt
from scipy.ndimage import gaussian_filter
from scipy.optimize import linear_sum_assignment
SP = {'cap': (2481912, 212), 'vlastovka': (9515886, 212), 'rybak': (5229230, 212), 'kolibrik': (5228514, 212), 'keporkak': (5220086, 733)}
N, SQ = 260, 64  # bodů v hejnu; pole mřížky 64/4096 dlaždice přiblížení 1 = 1,40625° (na přiblížení 0 GBIF slévá záznamy do bloků po 11° a mapa má díry)
G = 2 * 4096 // SQ; CACHE = sys.argv[1]
def tile(key, month, x, y):
    f = f'{CACHE}/z1-{key}-{month}-{x}-{y}.mvt'
    if not os.path.exists(f):
        u = f'https://api.gbif.org/v2/map/occurrence/adhoc/1/{x}/{y}.mvt?srs=EPSG:4326&bin=square&squareSize={SQ}&taxonKey={key}&basisOfRecord=HUMAN_OBSERVATION&basisOfRecord=MACHINE_OBSERVATION&month={month}'
        for k in range(4):
            try: b = urllib.request.urlopen(u, timeout=90).read(); break
            except urllib.error.HTTPError as e:
                if e.code == 400 and b'missing the expected layer' in e.read(): b = b''; break  # takhle GBIF hlásí dlaždici bez záznamů
                err = e; time.sleep(3 * (k + 1))
            except Exception as e: err = e; time.sleep(3 * (k + 1))
        else: raise err
        open(f, 'wb').write(b)
    return open(f, 'rb').read()
def grid(key, month):  # řádek 0 = sever, sloupec 0 = 180° z. d.
    g = np.zeros((G, 2 * G))
    for x, y in [(x, y) for x in range(4) for y in (0, 1)]:
        b = tile(key, month, x, y)
        for ft in (mvt.decode(b, default_options={'y_coord_down': True})['occurrence']['features'] if b else []):
            c = ft['geometry']['coordinates'][0]; px, py = min(p[0] for p in c), min(p[1] for p in c)
            if 0 <= px < 4096 and 0 <= py < 4096: g[(y * 4096 + py) // SQ, (x * 4096 + px) // SQ] += ft['properties']['total']
    g[G // 2 - 2:G // 2 + 2, G - 2:G + 2] = 0  # záznamy bez polohy se hlásí na 0° s. š., 0° v. d.
    return gaussian_filter(g, 1, mode=('nearest', 'wrap'))
jobs = [(k, m, x, y) for k in {v for s in SP.values() for v in s} for m in range(1, 13) for x in range(4) for y in (0, 1)]
with cf.ThreadPoolExecutor(8) as ex: list(ex.map(lambda j: tile(*j), jobs))
rng = np.random.default_rng(7); D = 180 / G; out = {}
LAT = 90 - (np.arange(G) + .5) * D; LON = -180 + (np.arange(2 * G) + .5) * D; LA, LO = np.meshgrid(LAT, LON, indexing='ij')
# oddělené populace se počítají zvlášť, aby body nepřeskakovaly přes oceán nebo rovník: (oblast, podíl hejna, vyhlazení proti polím s málo pozorovateli)
REG = {'cap': [((LO > -20) & (LO < 80), 1, 600)], 'vlastovka': [(LO < -30, .4, 600), ((LO > -20) & (LO < 60), .4, 600), (LO > 60, .2, 600)], 'rybak': [(LO < 60, 1, 60)],
  'kolibrik': [((LO < -50) & (LA > 5), 1, 600)], 'keporkak': [(LA > 3, .5, 40), (LA < 3, .5, 40)]}
xyz = lambda p: np.stack([np.cos(np.radians(p[:, 0])) * np.cos(np.radians(p[:, 1])), np.cos(np.radians(p[:, 0])) * np.sin(np.radians(p[:, 1])), np.sin(np.radians(p[:, 0]))], 1)
for name, (key, grp) in SP.items():
    rows = []
    for reg, share, soft in REG[name]:
        pts = []; n = round(N * share)
        for m in list(range(1, 13)):
            s, a = grid(key, m) * reg, grid(grp, m); w = np.where(s >= 3, s / (a + soft), 0) * np.cos(np.radians(LA))
            w[w < w.max() * .06] = 0; w = np.minimum(w, np.quantile(w[w > 0], .93)); c = np.cumsum(w.ravel() / w.sum())
            i = np.searchsorted(c, (np.arange(n) + rng.random()) / n).clip(0, c.size - 1) # rovnoměrný výběr: pole dostane počet bodů podle své váhy
            p = np.stack([90 - (i // (2 * G) + rng.random(n)) * D, -180 + (i % (2 * G) + rng.random(n)) * D], 1)
            if pts: # každý bod dostane v dalším měsíci cíl tak, aby hejno dohromady uletělo co nejméně
                p = p[linear_sum_assignment(np.arccos((xyz(pts[-1]) @ xyz(p).T).clip(-1, 1)) ** 1.5)[1]]
            pts.append(p)
        cost = lambda a, b: np.arccos((xyz(a) @ xyz(b).T).clip(-1, 1)) ** 1.5
        for _ in range(8): # rok je kruh: každý měsíc se znovu spáruje s předchozím i následujícím, aby body neskákaly mezi prosincem a lednem
            for m in range(12): pts[m] = pts[m][linear_sum_assignment(cost(pts[m - 1], pts[m]) + cost(pts[(m + 1) % 12], pts[m]))[1]]
        d = [np.degrees(np.arccos((xyz(pts[m]) * xyz(pts[(m + 1) % 12])).sum(1).clip(-1, 1))) for m in range(12)]
        print(name, 'průměrná šířka po měsících', *('%.0f' % p[:, 0].mean() for p in pts), '| přesun za měsíc: medián %.0f°, nejvíc %.0f°' % (np.median(d), np.max(d)))
        rows += [[round(float(v), 1) for m in range(12) for v in pts[m][i]] for i in range(n)]
    out[name] = rows
json.dump(out, open('data/tahy.json', 'w'), separators=(',', ':')); print(os.path.getsize('data/tahy.json'))
