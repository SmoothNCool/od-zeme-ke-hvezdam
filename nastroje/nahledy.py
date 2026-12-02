# Vyfotí náhledy témat do temata/nahledy/<slug>.jpg: spustí průvodce tématu, skočí na krok `thumb` a sejme scénu bez titulku.
# Spuštění z kořene projektu: python nastroje/nahledy.py [slug ...]   (bez slugů přefotí všechna témata)
# Potřebuje Chrome a grafickou kartu (testy/snimek.mjs s GPU=1) a Pillow. Po focení pustit node nastroje/stranky.mjs.
import json, os, subprocess, sys, tempfile
from PIL import Image

topics = json.load(open('temata/seznam.json', encoding='utf-8'))
only = sys.argv[1:]
os.makedirs('temata/nahledy', exist_ok=True)
for t in topics:
    if only and t['slug'] not in only: continue
    steps = [
        {"w": 960, "h": 540, "wait": 1500},
        {"ev": "document.querySelector('#clanekGo').click(); 1", "wait": 2500},
        {"ev": f"tour.paused = true; tourStep({t.get('thumb', 0)}); document.querySelector('#tour').style.visibility = 'hidden'; document.querySelector('#labels').style.visibility = 'hidden'; document.querySelector('#spot').style.visibility = 'hidden'; 1", "wait": 9000, "shot": "nahled"},
    ]
    with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8') as f: json.dump(steps, f)
    subprocess.run(['node', 'testy/snimek.mjs', f.name, f"temata/{t['slug']}/"], env={**os.environ, 'GPU': '1'}, check=True, stdout=subprocess.DEVNULL)
    os.unlink(f.name)
    Image.open('testy/snimky/nahled.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(f"temata/nahledy/{t['slug']}.jpg", quality=84, optimize=True)
    print('náhled', t['slug'])
