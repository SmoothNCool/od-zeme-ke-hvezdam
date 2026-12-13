# Dlouhodobé měsíční průměry (1981 až 2010) pro kapitolu Počasí a podnebí: data/normaly.webp a data/normaly-vitr.webp (bezztrátově).
# Pevnina: University of Delaware v5.01 (teplota a srážky, síť 0,5°, ze staničních měření).
# Oceány a místa bez stanic: teplota z NCEP/NCAR Reanalysis 1, srážky z GPCP v2.3. Vítr v 10 m: NCEP/NCAR Reanalysis 1.
# Vše se stahuje přes OPeNDAP z NOAA PSL (psl.noaa.gov), bez knihovny netCDF. Spuštění: python nastroje/podnebi_normaly.py
import re, struct, sys, urllib.request
import numpy as np
from PIL import Image

BASE = 'https://psl.noaa.gov/thredds/dodsC/Datasets/'
DTYPE = {'Float32': '>f4', 'Float64': '>f8', 'Int16': '>i4', 'Int32': '>i4'}  # Int16 jde po drátě jako 32 bitů


def dods(path, query):
    """Vrátí slovník {jméno: pole} pro proměnné v dotazu (v pořadí odpovědi)."""
    req = urllib.request.Request(BASE + path + '.dods?' + query, headers={'User-Agent': 'Mozilla/5.0'})
    raw = urllib.request.urlopen(req, timeout=300).read()
    head, data = raw.split(b'\nData:\n', 1)
    out, pos = {}, 0
    for typ, name, dims in re.findall(r'^\s*(Float32|Float64|Int16|Int32) (\w+)((?:\[[^\]]+\])+);', head.decode(), re.M):
        shape = [int(n) for n in re.findall(r'= (\d+)\]', dims)]
        n = int(np.prod(shape))
        assert struct.unpack('>II', data[pos:pos + 8]) == (n, n), (name, shape)
        dt = np.dtype(DTYPE[typ])
        out[name] = np.frombuffer(data, dt, n, pos + 8).reshape(shape).astype('f8')
        pos += 8 + n * dt.itemsize
    return out


def regrid(a, lat, lon, tlat, tlon):
    """Bilineárně převzorkuje pole [12, lat, lon] na cílovou síť; délka je periodická, chybějící hodnoty jsou NaN."""
    if lat[0] > lat[-1]:
        lat, a = lat[::-1], a[:, ::-1]
    lon2 = np.concatenate([lon - 360, lon, lon + 360])
    a2 = np.concatenate([a, a, a], axis=2)
    j = np.clip(np.searchsorted(lon2, tlon) - 1, 0, len(lon2) - 2)
    fx = (tlon - lon2[j]) / (lon2[j + 1] - lon2[j])
    b = a2[:, :, j] * (1 - fx) + a2[:, :, j + 1] * fx
    i = np.clip(np.searchsorted(lat, tlat) - 1, 0, len(lat) - 2)
    fy = np.clip((tlat - lat[i]) / (lat[i + 1] - lat[i]), 0, 1)[None, :, None]
    return b[:, i] * (1 - fy) + b[:, i + 1] * fy


def atlas(months):
    """12 měsíců [12, h, w, kanály] poskládá do mřížky 4 × 3."""
    return np.concatenate([np.concatenate(list(months[r * 4:r * 4 + 4]), axis=1) for r in range(3)], axis=0)


def load(path, var):
    d = dods(path, f'{var}.{var},lat,lon')
    a = d[var]
    a[np.abs(a) > 1e30] = np.nan
    return a, d['lat'], d['lon']


W, H = 720, 360
tlat = 89.75 - np.arange(H) * .5  # obrázek má sever nahoře
tlon = -179.75 + np.arange(W) * .5  # a začíná na 180° západní délky, stejně jako textura zeměkoule
DAYS = np.array([31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])[:, None, None]

print('stahuji…', file=sys.stderr)
ut, ulat, ulon = load('udel.airt.precip/air.mon.v501.ltm.1981-2010.nc', 'air')
up, _, _ = load('udel.airt.precip/precip.mon.v501.ltm.1981-2010.nc', 'precip')
nt, nlat, nlon = load('ncep.reanalysis.derived/surface_gauss/air.2m.mon.ltm.1981-2010.nc', 'air')
gp, glat, glon = load('gpcp/precip.mon.ltm.1981-2010.nc', 'precip')
uu, wlat, wlon = load('ncep.reanalysis.derived/surface_gauss/uwnd.10m.mon.ltm.1981-2010.nc', 'uwnd')
vv, _, _ = load('ncep.reanalysis.derived/surface_gauss/vwnd.10m.mon.ltm.1981-2010.nc', 'vwnd')


def udel(a):  # síť Delaware je stejná jako cílová, jen začíná na nultém poledníku a může být od jihu
    if ulat[0] < ulat[-1]:
        a = a[:, ::-1]
    assert abs(ulon[0] - .25) < 1e-3 and a.shape[1:] == (H, W)
    return np.roll(a, W // 2, axis=2)


lt, lp = udel(ut), udel(up) * 10  # cm → mm za měsíc
ot = regrid(nt - 273.15, nlat, nlon, tlat, tlon)
op = regrid(gp * DAYS, glat, glon, tlat, tlon)
land = ~np.isnan(lt) & ~np.isnan(lp)
T = np.where(land, lt, ot)
P = np.where(land, lp, op)
assert not np.isnan(T).any() and not np.isnan(P).any()

# kontrola proti známým hodnotám: Praha má červenec kolem 19 °C a leden kolem −1 °C, Sahara skoro bez srážek, Singapur přes 2 000 mm ročně
at = lambda la, lo: (int(round((89.75 - la) * 2)), int(round((lo + 179.75) * 2)))
y, x = at(50.1, 14.4)
print('Praha: leden %.1f °C, červenec %.1f °C, srážky %.0f mm za rok' % (T[0, y, x], T[6, y, x], P[:, y, x].sum()), file=sys.stderr)
assert -4 < T[0, y, x] < 1 and 17 < T[6, y, x] < 21 and 400 < P[:, y, x].sum() < 700
y, x = at(23, 10)
assert P[:, y, x].sum() < 60, P[:, y, x].sum()
y, x = at(1.3, 103.8)
assert P[:, y, x].sum() > 1800 and 25 < T[:, y, x].mean() < 29

# R = teplota po 0,5 °C od −70 °C, G = srážky (odmocnina, 0 až 1 600 mm za měsíc), B = 255 tam, kde jsou data ze stanic na pevnině
rgb = np.stack([np.clip(np.round((T + 70) * 2), 0, 255), np.clip(np.round(np.sqrt(np.clip(P, 0, 1600) / 1600) * 255), 0, 255), land * 255], axis=-1).astype('u1')
Image.fromarray(atlas(rgb)).save('data/normaly.webp', lossless=True, method=6)

# vítr po 2°: R = k východu, G = k severu, 128 = bezvětří, krok 20/127 m/s
wlat2 = 89 - np.arange(90) * 2.0
wlon2 = -179 + np.arange(180) * 2.0
u, v = regrid(uu, wlat, wlon, wlat2, wlon2), regrid(vv, wlat, wlon, wlat2, wlon2)
enc = lambda a: np.clip(np.round(a / 20 * 127 + 128), 0, 255)
wind = np.stack([enc(u), enc(v), np.full(u.shape, 255)], axis=-1).astype('u1')
Image.fromarray(atlas(wind)).save('data/normaly-vitr.webp', lossless=True, method=6)
# pasáty: v lednu fouká nad Atlantikem na 15° s. š. od severovýchodu (složka k východu i k severu záporná)
y, x = int((89 - 15) / 2), int((-40 + 179) / 2)
assert u[0, y, x] < -3 and v[0, y, x] < 0, (u[0, y, x], v[0, y, x])
print('hotovo: data/normaly.webp, data/normaly-vitr.webp', file=sys.stderr)
