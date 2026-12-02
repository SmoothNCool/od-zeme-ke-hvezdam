# Hustota zalidnění: vyrobí ../data/hustota.png (equirectangular 2048×1024, vlevo 180° z. d., nahoře 90° s. š.), pevnina obarvená podle počtu lidí na km².
# Spuštění z kořene projektu: uv run --with numpy --with pillow --with rasterio python nastroje/hustota.py   (podklad 482 MB stáhne jen jednou)
# Zdroj: GHS-POP R2023A, epocha 2020, 30 obloukových vteřin WGS84 (Evropská komise, Společné výzkumné středisko JRC), hodnota buňky = počet lidí v buňce.
# Licence: © Evropská unie, opakované použití povoleno s uvedením zdroje (reuse notice Evropské komise, obsah EU pod CC BY 4.0).
# Citace: Schiavina M., Freire S., Carioli A., MacManus K. (2023): GHS-POP R2023A - GHS population grid multitemporal (1975-2030). European Commission, Joint Research Centre (JRC). doi: 10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE
import os, subprocess, sys, zipfile
import numpy as np, rasterio
from rasterio.windows import Window
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__)); G = os.path.join(HERE, 'geodata', 'stazene'); os.makedirs(G, exist_ok=True)
NAME = 'GHS_POP_E2020_GLOBE_R2023A_4326_30ss_V1_0'
URL = 'https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_POP_GLOBE_R2023A/GHS_POP_E2020_GLOBE_R2023A_4326_30ss/V1-0/' + NAME + '.zip'
W, H, R = 2048, 1024, 6371.0088  # rozměr obrázku, střední poloměr Země v km
CLASSES = [(1, 'méně než 1', None), (10, '1–10', '#fff3b0'), (50, '10–50', '#fdbb5a'), (200, '50–200', '#f07030'), (1000, '200–1000', '#c41e3a'), (float('inf'), 'víc než 1000', '#5a0030')]  # horní mez (lidí na km²), popis, barva; None = průhledná
ALPHA = 225
CHECK = [('Dháka, delta Gangy', 23.8, 90.4, (4, 5)), ('Sahara', 23, 10, (0,)), ('Vysočina, střed Česka', 49.4, 15.6, (3, 4)), ('Praha', 50.08, 14.43, (4, 5)), ('Sibiř, tajga', 62, 100, (0, 1)), ('Jáva', -7.3, 110.5, (4, 5)), ('Tichý oceán', 0, -140, (0,))]  # místo, šířka, délka, přípustné třídy

zp, tif = os.path.join(G, NAME + '.zip'), os.path.join(G, NAME + '.tif')
if not os.path.exists(tif):
    if not os.path.exists(zp): subprocess.run(['curl', '-sS', '-f', '-m', '3000', '-A', 'EducationalGlobeBuild/1.0', '-o', zp, URL], check=True)
    with zipfile.ZipFile(zp) as z: z.extract(NAME + '.tif', G)

pop = np.zeros((H, W))  # lidé v každém pixelu obrázku
with rasterio.open(tif) as ds:
    t = ds.transform; assert t.b == 0 and t.d == 0 and t.e < 0, 'čekám rastr orientovaný na sever'
    lon = t.c + t.a * (np.arange(ds.width) + .5); top = t.f + t.e * np.arange(ds.height + 1)  # středy sloupců, hrany řádků
    oc = np.clip(((lon + 180) / 360 * W).astype(int), 0, W - 1); orow = np.clip(((90 - (top[:-1] + top[1:]) / 2) / 180 * H).astype(int), 0, H - 1)
    starts = np.flatnonzero(np.diff(oc, prepend=-1)); assert len(starts) == W  # zdroj je jemnější než obrázek: každý sloupec obrázku má své zdrojové sloupce
    for r in range(0, ds.height, 256):  # po pásech, celý rastr by zabral gigabajty
        n = min(256, ds.height - r); a = ds.read(1, window=Window(0, r, ds.width, n)); assert a.min() >= 0  # oceán má ve zdroji nulu, ne značku „bez dat“
        np.add.at(pop, orow[r:r + n], np.add.reduceat(a, starts, axis=1))

total = pop.sum(); print('lidí celkem: %.3f mld.' % (total / 1e9)); assert 7.5e9 < total < 8.5e9, 'součet lidí nesedí na rok 2020'
edge = np.radians(90 - 180 * np.arange(H + 1) / H); area = R * R * (2 * np.pi / W) * (np.sin(edge[:-1]) - np.sin(edge[1:]))  # skutečná plocha pixelu v km², k pólům se zmenšuje
dens = pop / area[:, None]  # shortcut: dělí se celou plochou pixelu včetně moře, pobřežní pixely proto vyjdou řidší; při potřebě přesného pobřeží dělit jen plochou pevniny z masky
cls = np.digitize(dens, [c[0] for c in CLASSES[:-1]])  # 0 = méně než 1 … 5 = víc než 1000
rgba = np.zeros((H, W, 4), 'uint8')
for i, (_, label, hexa) in enumerate(CLASSES):
    print('%-13s %-9s %5.1f %% povrchu Země, %4.1f %% lidí' % (label, hexa or 'průhledná', 100 * (area[:, None] * (cls == i)).sum() / area.sum() / W, 100 * pop[cls == i].sum() / total))
    if hexa: rgba[cls == i] = [int(hexa[j:j + 2], 16) for j in (1, 3, 5)] + [ALPHA]
for name, la, lo, allowed in CHECK:
    y, x = int((90 - la) / 180 * H), int((lo + 180) / 360 * W); print('%-22s %7.1f lidí/km²  třída %s' % (name, dens[y, x], CLASSES[cls[y, x]][1]))
    assert cls[y, x] in allowed, name + ': nečekaná třída, obrázek je nejspíš posunutý nebo převrácený'
out = os.path.join(HERE, '..', 'data', 'hustota.png'); Image.fromarray(rgba).save(out, optimize=True); print('uloženo', os.path.normpath(out), os.path.getsize(out), 'B')
