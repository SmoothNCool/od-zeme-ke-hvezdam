# Mořské proudy: vyrobí ../data/proudy.png, pole průměrné roční rychlosti povrchových proudů pro animaci částic na zeměkouli.
# Obrázek 720×360 (0,5°), levý okraj 180° z. d., horní okraj 90° s. š. R = složka k východu, G = složka k severu: rychlost v m/s = (hodnota − 128) / 85, tedy ±1,5 m/s.
# B = 255 kde jsou data (oceán), 0 = pevnina nebo bez dat. Mezery v oceánu do 3° od měření jsou doplněné průměrem sousedů, dál (moře pod ledem, uzavřená moře) zůstávají prázdné.
# Spuštění: uv run --with netCDF4 --with numpy --with pillow python nastroje/proudy.py   (stažené podklady zůstanou v geodata/stazene/, pro čerstvá data je smaž)
# Zdroj: NOAA Global Drifter Program, klimatologie z driftujících bójí v hloubce 15 m, verze 3.10, data do 28. 2. 2023, licence CC BY 4.0.
#   Citace: Laurindo, L., A. Mariano, R. Lumpkin (2017): An improved near-surface velocity climatology for the global ocean from drifter observations. Deep-Sea Res. I, 124, 73–92, doi:10.1016/j.dsr.2017.04.009
# Pevnina (jen aby se nedoplňovala): Natural Earth ne_50m_land, volné dílo.
import json, os, subprocess
import numpy as np, netCDF4
from PIL import Image, ImageDraw

os.chdir(os.path.dirname(os.path.abspath(__file__)))
G = 'geodata/stazene/'; os.makedirs(G, exist_ok=True)
KROKY = 6  # kolik buněk (po 0,5°) od měření se mezery doplňují
MERITKO = 85  # 127,5 / 1,5 m/s

def stahni(soubor, url):
    if not os.path.exists(G + soubor): subprocess.run(['curl', '-sS', '-L', '-f', '--remove-on-error', '-m', '600', '-A', 'EducationalGlobeBuild/1.0', '-o', G + soubor, url], check=True)
    return G + soubor
def okoli(a):  # součet buňky a jejích 8 sousedů; na délce se pokračuje přes 180° dokola
    a = np.pad(a, ((1, 1), (0, 0))); a = a[:-2] + a[1:-1] + a[2:]
    return np.roll(a, 1, 1) + a + np.roll(a, -1, 1)

d = netCDF4.Dataset(stahni('drifter_annualmeans.nc', 'https://erddap.aoml.noaa.gov/gdp/erddap/griddap/drifter_annualmeans.nc?U,V'))
d.set_auto_mask(False)  # zdroj má u zeměpisné délky prohozené valid_min a valid_max, knihovna by ji celou skryla; chybějící rychlosti jsou NaN
assert d['U'].dimensions == ('longitude', 'latitude') and d['longitude'][0] == -179.875 and d['latitude'][0] == -72.875 and d['U'].shape == (1440, 632), 'zdroj změnil mřížku'
uv = np.stack([d[k][:].astype(float).T for k in 'UV'])  # [složka, šířka od jihu, délka od 180° z. d.] po 0,25°
uv[:, np.isnan(uv).any(0)] = np.nan
cele = np.full((2, 720, 1440), np.nan); cele[:, 68:700] = uv  # doplnění na celou zeměkouli: zdroj sahá od 73° j. š. do 85° s. š.
b = cele[:, ::-1].reshape(2, 360, 2, 720, 2); n = np.isfinite(b).sum((2, 4))
uv = np.where(n > 0, np.nansum(b, (2, 4)) / np.maximum(n, 1), np.nan)  # průměr čtveřic na 0,5°, sever nahoře
mereno = np.isfinite(uv[0])

S = 4  # pevnina se kreslí čtyřikrát jemněji, buňka je pevnina, když jí zabírá víc než půlku
img = Image.new('L', (720 * S, 360 * S), 0); kresli = ImageDraw.Draw(img)
with open(stahni('ne_50m_land.geojson', 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson'), encoding='utf-8') as f:
    for ft in json.load(f)['features']:
        g = ft['geometry']
        for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
            for i, ring in enumerate(poly): kresli.polygon([((x + 180) * 2 * S, (90 - y) * 2 * S) for x, y in ring], fill=0 if i else 255)
pevnina = np.asarray(img.resize((720, 360), Image.BOX)) > 127

for _ in range(KROKY):
    ok = np.isfinite(uv[0]); kolik = okoli(ok.astype(float)); nove = ~ok & ~pevnina & (kolik > 0)
    uv[:, nove] = np.stack([okoli(np.where(ok, c, 0)) for c in uv])[:, nove] / kolik[nove]
ok = np.isfinite(uv[0])

px = np.zeros((360, 720, 4), np.uint8); px[..., 3] = 255; px[..., 2] = ok * 255
px[..., :2] = np.clip(np.rint(128 + np.where(ok, uv, 0) * MERITKO), 0, 255).transpose(1, 2, 0)
Image.fromarray(px, 'RGBA').save('../data/proudy.png', optimize=True)
print('proudy.png: %d B, buněk s měřením %d, doplněno %d, oceán bez dat %d' % (os.path.getsize('../data/proudy.png'), mereno.sum(), (ok & ~mereno).sum(), (~ok & ~pevnina).sum()))

# kontrola na známých proudech, čte se zpátky z hotového obrázku: odhalí převrácenou osu nebo prohozené složky
p = np.asarray(Image.open('../data/proudy.png')).astype(float)
for jmeno, lat, lon, slozka, znak in [('Golfský proud, Floridský průliv', 27, -79.75, 1, 1), ('Kurošio jižně od Japonska', 33, 136, 0, 1), ('Antarktický cirkumpolární proud, jižní Pacifik', -55, -130, 0, 1),
                                      ('Humboldtův proud u Chile', -30, -73, 1, 1), ('Jižní rovníkový proud, Tichý oceán', 0, -120, 0, -1), ('Severní rovníkový proud, Tichý oceán', 12, -140, 0, -1)]:
    r, g, bb, _ = p[int((90 - lat) * 2), int((lon + 180) * 2)]; u, v = (r - 128) / MERITKO, (g - 128) / MERITKO
    print('  %-48s %5.2f m/s, kurz %3.0f° (0 = sever, 90 = východ), u %+.2f, v %+.2f' % (jmeno, np.hypot(u, v), np.degrees(np.arctan2(u, v)) % 360, u, v))
    assert bb == 255 and (u, v)[slozka] * znak > 0.02, 'nesedí směr: ' + jmeno
