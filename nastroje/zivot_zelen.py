# Zeleň po měsících a krajina pro záložku Život. Zdroj: NASA GIBS, MODIS/Terra NDVI (měsíční) a MODIS IGBP Land Cover (roční).
# Spuštění: uv run --no-project --with numpy --with pillow python nastroje/zivot_zelen.py <složka na stažené snímky>
# → data/zelen-1.webp až 4 (tři měsíce v kanálech R, G, B; hodnota = NDVI × 250, průměr let 2023 až 2025), data/krajina.png (šedá = číslo skupiny × 20)
import io, json, os, sys, time, urllib.request, concurrent.futures as cf
import numpy as np
from PIL import Image
CACHE = sys.argv[1]; W, H = 1440, 720
pal = json.load(open('data/barvy-more.json', encoding='utf-8'))
def get(layer, day, w, h):
    f = f'{CACHE}/{layer}-{day}-{w}.png'
    if not os.path.exists(f):
        u = f'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&SRS=EPSG:4326&BBOX=-180,-90,180,90&WIDTH={w}&HEIGHT={h}&FORMAT=image/png&TRANSPARENT=true&LAYERS={layer}&TIME={day}'
        for k in range(4):
            try: b = urllib.request.urlopen(u, timeout=90).read(); Image.open(io.BytesIO(b)).load(); break
            except Exception as e: err = e; time.sleep(3 * (k + 1))
        else: raise err
        open(f, 'wb').write(b)
    return np.asarray(Image.open(f).convert('RGBA')).astype(int)
def values(img, kind):  # barva → hodnota stupnice, průhledné = nan
    c = pal[kind]['c']; rgb = np.array([[int(c[i + j:i + j + 2], 16) for j in (0, 2, 4)] for i in range(0, len(c), 6)]); v = np.array(pal[kind]['v'], float)
    key = img[..., 0] << 16 | img[..., 1] << 8 | img[..., 2]; u, inv = np.unique(key, return_inverse=True)
    near = np.array([((rgb - [k >> 16, k >> 8 & 255, k & 255]) ** 2).sum(1).argmin() for k in u])
    return np.where(img[..., 3] > 127, v[near][inv.reshape(key.shape)], np.nan)
N = 'MODIS_Terra_L3_NDVI_Monthly'; days = {m: [f'{y}-{m:02d}-01' for y in (2023, 2024, 2025)] for m in range(1, 13)}
with cf.ThreadPoolExecutor(5) as ex: list(ex.map(lambda d: get(N, d, W, H), sum(days.values(), [])))
a = []
for m, ds in days.items():
    s = np.stack([values(get(N, d, W, H), 'zelen') for d in ds]); n = (~np.isnan(s)).sum(0)
    a.append(np.where(n, np.nansum(s, 0) / np.maximum(n, 1), np.nan)); print(m, 'rozsah', np.nanmin(a[-1]), np.nanmax(a[-1]), 'podíl', round(float((n > 0).mean()), 3))
a = np.clip(np.nan_to_num(np.stack(a), nan=0), 0, 1)  # polární noc a voda = 0; pevninu od vody rozliší krajina.png
for q in range(4): Image.fromarray(((a[q * 3:q * 3 + 3].transpose(1, 2, 0) * 250 / 8).round() * 8).clip(0, 255).astype('uint8')).save(f'data/zelen-{q + 1}.webp', lossless=True, quality=100, method=6)  # bezeztrátově: ztrátová komprese by slila barevné kanály, tedy různé měsíce
SK = [1, 2, 1, 3, 4, 5, 5, 6, 6, 7, 8, 9, 10, 9, 11, 12, 0, 0]  # 17 tříd IGBP → skupiny webu (LIFE_LAND v js/12-zivot.js)
k = values(get('MODIS_Combined_L3_IGBP_Land_Cover_Type_Annual', '2023-01-01', 2048, 1024), 'krajina'); g = np.array(SK)[np.nan_to_num(k, nan=16).astype(int)]
Image.fromarray((g * 20).astype('uint8')).save('data/krajina.png', optimize=True); print('skupiny', np.bincount(g.ravel()))
at = lambda arr, la, lo: arr[int((90 - la) / 180 * arr.shape[0]), int((lo + 180) / 360 * arr.shape[1])]
for n, la, lo in (('Amazonie', -4, -65), ('Sahara', 23, 10), ('Grónsko', 72, -40), ('Čechy', 49.6, 15), ('Sahel', 12, 5), ('Sibiř', 60, 100)): print(n, 'leden %.2f červenec %.2f' % (at(a[0], la, lo), at(a[6], la, lo)), 'krajina', at(g, la, lo))
