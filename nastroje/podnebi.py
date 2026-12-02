# Podnebné pásy: z map Köppenovy–Geigerovy klasifikace (období 1991–2020, mřížka 0,1°) vyrobí ../data/podnebi.png, 2048×1024, equirectangular, vlevo 180° z. d., nahoře 90° s. š.
# Spuštění z kořene projektu: uv run --with numpy --with pillow --with tifffile --with imagecodecs python nastroje/podnebi.py   (jde pustit opakovaně, stažený archiv 125 MB se použije znovu)
# Zdroj: Beck, H. E., T. R. McVicar, N. Vergopolan, A. Berg, N. J. Lutsko, A. Dufour, Z. Zeng, X. Jiang, A. I. J. M. van Dijk, and D. G. Miralles. High-resolution (1 km) Köppen-Geiger maps for 1901–2099 based on constrained CMIP6 projections, Scientific Data 10, 724 (2023).
# Data: https://doi.org/10.6084/m9.figshare.21789074 (verze 2, soubor koppen_geiger_tif.zip), licence CC BY 4.0.
import io, os, subprocess, zipfile
import numpy as np, tifffile
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ZIP = os.path.join(HERE, 'geodata', 'stazene', 'koppen_geiger_tif.zip'); OUT = os.path.join(HERE, '..', 'data', 'podnebi.png')
URL = 'https://ndownloader.figshare.com/files/61012822'; UA = 'EducationalGlobeBuild/1.0'
W, H = 2048, 1024
# pořadí = pořadí v legendě; čísla jsou hodnoty v GeoTIFFu podle legend.txt v archivu (1 Af … 30 EF, 0 = moře)
TRIDY = [('Tropický deštný les', '#0B5D3B', [1, 2]),                      # Af, Am
         ('Savana', '#B8C44A', [3]),                                      # Aw (včetně As)
         ('Poušť', '#F3DFA2', [4, 5]),                                    # BWh, BWk
         ('Step', '#B5651D', [6, 7]),                                     # BSh, BSk
         ('Středomořské', '#C8456B', [8, 9, 10]),                         # Csa, Csb, Csc
         ('Mírné vlhké', '#58B368', [11, 12, 13, 14, 15, 16]),            # Cwa, Cwb, Cwc, Cfa, Cfb, Cfc
         ('Kontinentální', '#7FB2E5', [17, 18, 21, 22, 25, 26]),          # Dsa, Dsb, Dwa, Dwb, Dfa, Dfb
         ('Subarktické (tajga)', '#2F5C9E', [19, 20, 23, 24, 27, 28]),    # Dsc, Dsd, Dwc, Dwd, Dfc, Dfd
         ('Tundra', '#9E9E9E', [29]),                                     # ET
         ('Věčný led', '#FFFFFF', [30])]                                  # EF
MISTA = [('Praha', 50.08, 14.43, (5, 6)), ('Sahara', 23, 10, (2,)), ('Manaus', -3.1, -60, (0,)), ('Řím', 41.9, 12.5, (4,)), ('Jakutsk', 62.03, 129.73, (7,)),
         ('Grónsko', 72, -40, (9,)), ('Dodoma', -6.17, 35.74, (1, 3, 5)), ('Sydney', -33.87, 151.2, (5,))]  # kontrola: místo, šířka, délka, přípustné třídy (index do TRIDY)

os.makedirs(os.path.dirname(ZIP), exist_ok=True)
if not os.path.exists(ZIP): subprocess.run(['curl', '-sSL', '-A', UA, '-o', ZIP, URL], check=True)
with zipfile.ZipFile(ZIP) as z: src = tifffile.imread(io.BytesIO(z.read('1991_2020/koppen_geiger_0p1.tif')))
assert src.shape == (1800, 3600), src.shape  # celý svět po 0,1°, řádek 0 = 90° s. š., sloupec 0 = 180° z. d.

lut = np.zeros((256, 4), np.uint8)  # hodnota 0 a vše neznámé zůstane průhledné
idx = np.full(256, -1)
for i, (_, hexa, kody) in enumerate(TRIDY):
    for k in kody: lut[k] = [int(hexa[j:j + 2], 16) for j in (1, 3, 5)] + [255]; idx[k] = i
# nejbližší soused: střed každého výstupního pixelu padne do jedné buňky zdroje, barvy tříd se nemíchají
kody = src[((np.arange(H) + .5) * 1800 / H).astype(int)][:, ((np.arange(W) + .5) * 3600 / W).astype(int)]
Image.fromarray(lut[kody], 'RGBA').save(OUT, optimize=True)

for jmeno, lat, lon, ok in MISTA:
    t = idx[kody[int((90 - lat) / 180 * H), int((lon + 180) / 360 * W)]]
    print(jmeno, '=', TRIDY[t][0] if t >= 0 else 'moře'); assert t in ok, jmeno
print('zapsáno', os.path.normpath(OUT), os.path.getsize(OUT), 'B; pevnina', round(100 * (kody > 0).mean(), 1), '% pixelů')
