# Barevné stupnice vrstev NASA GIBS pro záložku Oceány: data/barvy-more.json. Podle nich se z barvy bodu snímku čte hodnota (teplota, odchylka, podíl ledu).
# c = barvy za sebou jako rrggbb, v = střed rozsahu hodnot každé barvy. Zdroj: gibs.earthdata.nasa.gov/colormaps/v1.3/. Spuštění: python nastroje/barvy_more.py
import json, re, urllib.request
out = {}
for key, name in [('voda', 'GHRSST_Sea_Surface_Temperature'), ('odch', 'GHRSST_Sea_Surface_Temperature_Anomalies'), ('led', 'GHRSST_Sea_Ice_Concentration')]:
    s = urllib.request.urlopen(urllib.request.Request(f'https://gibs.earthdata.nasa.gov/colormaps/v1.3/{name}.xml', headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read().decode()
    c, v = '', []
    for r, g, b, rng in re.findall(r'ColorMapEntry rgb="(\d+),(\d+),(\d+)" transparent="false" sourceValue="([^"]+)"', s):
        lo, hi = (re.sub(r'[\[\]()]', '', rng).split(',') + [None])[:2]
        nums = [float(x) for x in (lo, hi) if x and 'INF' not in x]
        c += '%02x%02x%02x' % (int(r), int(g), int(b)); v.append(round(sum(nums) / len(nums), 2))
    assert len(v) > 50 and v == sorted(v), (key, len(v))
    out[key] = {'c': c, 'v': v}
# záložka Život: zeleň (index NDVI, ve zdroji násobený 10 000) a krajinný pokryv (18 tříd IGBP, hodnota = pořadí třídy)
s = urllib.request.urlopen(urllib.request.Request('https://gibs.earthdata.nasa.gov/colormaps/v1.3/MODIS_L3_NDVI.xml', headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read().decode()
c, v = '', []
for r, g, b, lo, hi in re.findall(r'ColorMapEntry rgb="(\d+),(\d+),(\d+)" transparent="false" sourceValue="\[(-?\d+),(-?\d+)[\])]"', s):
    c += '%02x%02x%02x' % (int(r), int(g), int(b)); v.append(round((int(lo) + int(hi)) / 20000, 3))
assert len(v) > 100 and v == sorted(v) and 0 <= v[0] < .1 and v[-1] > .9, (len(v), v[:2], v[-2:])
out['zelen'] = {'c': c, 'v': v}
s = urllib.request.urlopen(urllib.request.Request('https://gibs.earthdata.nasa.gov/colormaps/v1.3/MODIS_IGBP_Land_Cover_Type.xml', headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read().decode()
e = re.findall(r'<LegendEntry rgb="(\d+),(\d+),(\d+)" tooltip="([^"]+)" id="(\d+)"', s)
assert len(e) == 18 and e[1][3] == 'Evergreen Broadleaf Forests' and e[15][3] == 'Barren', e
out['krajina'] = {'c': ''.join('%02x%02x%02x' % (int(r), int(g), int(b)) for r, g, b, _, _ in e), 'v': list(range(18))}
assert out['led']['v'][-1] == 100 and out['voda']['v'][0] == 0 and out['odch']['v'][0] == -3
json.dump(out, open('data/barvy-more.json', 'w'), separators=(',', ':'))
print({k: (len(x['v']), x['v'][0], x['v'][-1]) for k, x in out.items()})
