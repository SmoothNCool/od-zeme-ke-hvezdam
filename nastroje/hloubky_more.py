# Hloubky oceánů pro záložku Oceány: data/hloubky.webp (bezztrátově), síť 0,25°, sever nahoře, začíná na 180° západní délky.
# Zdroj: ETOPO1 (NOAA NCEI, volná data) přes ERDDAP NOAA CoastWatch. Stahuje se po 5 úhlových minutách a do pole 0,25° se bere NEJHLUBŠÍ bod,
# aby úzké hlubokomořské příkopy nezmizely. R = hloubka: odmocnina z (hloubka / 11 000 m) × 255; G = 255 na pevnině.
# Spuštění: python nastroje/hloubky_more.py
import re, struct, sys, urllib.request
import numpy as np
from PIL import Image

URL = 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.dods?altitude%5B(-90):5:(90)%5D%5B(-180):5:(180)%5D'
raw = urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0'}), timeout=600).read()
head, data = raw.split(b'\nData:\n', 1)
shape = [int(n) for n in re.findall(r'= (\d+)\]', re.search(r'Int16 altitude((?:\[[^\]]+\])+);', head.decode()).group(1))]
n = shape[0] * shape[1]
assert struct.unpack('>II', data[:8]) == (n, n), shape
a = np.frombuffer(data, '>i4', n, 8).reshape(shape).astype('f4')  # Int16 jde po drátě jako 32 bitů
assert shape == [2161, 4321], shape
a = a[::-1][:2160, :4320]  # sever nahoru; poslední řádek a sloupec jsou navíc (jižní pól, 180° podruhé)
deep = a.reshape(720, 3, 1440, 3).min(axis=(1, 3))  # nejhlubší bod pole 0,25°
mean = a.reshape(720, 3, 1440, 3).mean(axis=(1, 3))
land = mean >= 0
depth = np.clip(-deep, 0, 11000)

at = lambda la, lo: (int((90 - la) * 4), int((lo + 180) * 4))
y, x = at(11.35, 142.2)   # Mariánský příkop, prohlubeň Challenger: skoro 11 km
print('Mariánský příkop %.0f m' % depth[y - 2:y + 3, x - 2:x + 3].max(), file=sys.stderr)
assert depth[y - 2:y + 3, x - 2:x + 3].max() > 10000
y, x = at(49.8, 15.5); assert land[y, x]            # Česko je pevnina
y, x = at(0, -30); assert not land[y, x] and 2000 < depth[y, x] < 8000   # střed Atlantiku na rovníku
y, x = at(56, 3); assert not land[y, x] and depth[y, x] < 300            # Severní moře je mělké

rgb = np.stack([np.round(np.sqrt(depth / 11000) * 255), land * 255, np.zeros_like(depth)], axis=-1).astype('u1')
Image.fromarray(rgb).save('data/hloubky.webp', lossless=True, method=6)
print('hotovo: data/hloubky.webp', file=sys.stderr)
