# Vyfotí plakáty na úvodní stěnu do tex/plakat/<id>.jpg přímo ze scén. Spuštění z kořene projektu: python nastroje/plakaty.py [id ...]
# Potřebuje Chrome a grafickou kartu (testy/snimek.mjs s GPU=1) a Pillow. Řádek: id, adresa pohledu, co ve scéně nastavit, výřez (střed x, y a šířka jako díl snímku).
import json, os, subprocess, sys
from PIL import Image
HIDE = "(()=>{setBare(true);document.querySelector('#names').checked=false;const s=document.createElement('style');s.textContent='body>*:not(#c):not(#vytah){display:none!important}#vyHud,#vyAlt,#vyShade{display:none!important}';document.head.append(s);return 1})()"
P = [('mapa', '#domov', "mapFly(46,11,1.42)", (.5, .5, .8)), ('pocasi', '#pocasi', "mapFly(25,-55,2.5)", (.5, .5, .8)), ('more', '#oceany', "mapFly(30,-50,2.1)", (.5, .5, .8)),
  ('zvirata', '#zivot', "ziShow('cap');playing=false;simMs=Date.UTC(2027,3,12);mapFly(37,24,1.75)", (.5, .5, .8)), ('obloha', '#obloha', "simMs=Date.UTC(2027,0,15,21);setTimeout(()=>{lookSky(skyWorld(5.55,2));camera.fov=38;resize()},300)", (.5, .5, .9)), ('podzemi', '#pod-povrchem', "liftGo(13)", (.5, .52, .92)), ('mraky', '#nad-hlavou', "liftGo(7)", (.5, .5, .92)),
  ('stanice', '#vesmirna-stanice', "", (.5, .5, .8)), ('druzice', '#obezna-draha', "", (.48, .42, .62)), ('mesic', '#mesic', "playing=false;const m=moon.getWorldPosition(V()),d=m.clone().normalize();controls.minDistance=.1;controls.target.copy(m);camera.position.copy(m).add(d.clone().multiplyScalar(-.1)).add(V(SUN_DIR.x,.25,SUN_DIR.z+.55).normalize().multiplyScalar(1.15))", (.5, .5, .8)), ('planety', '#slunce-a-planety', "setFocus(planets[5])", (.52, .47, .8)),
  ('slunce', '#slunce', "", (.5, .45, .72)), ('galaxie', '#galaxie', "", (.5, .48, .78)), ('vesmir', '#vesmir', "vxPick(1)", (.5, .4, .8)), ('pocatek', '#pocatek', "setTimeout(()=>{eraRun=false;eraTo=null;eraHold=1e9;era=.235;applyEra()},2500)", (.5, .5, .9))]
only = sys.argv[1:]; todo = [p for p in P if not only or p[0] in only]; os.makedirs('testy/snimky/plakat', exist_ok=True); jobs = []
for part in range(3):
    s = [{"w": 1600, "h": 1000, "ev": "1", "wait": 200}]
    for i, (n, h, e, _) in enumerate(todo):
        if i % 3 == part: s += [{"ev": f"(setTimeout(()=>location.href='/?p={i}{h}',20),1)", "wait": 7000}, {"ev": f"((()=>{{{e}}})(),1)", "wait": 4200}, {"ev": HIDE, "wait": 500, "shot": 'plakat/' + n}]
    f = f'testy/snimky/plakat/{part}.json'; json.dump(s, open(f, 'w', encoding='utf-8')); jobs.append(subprocess.Popen(['node', 'testy/snimek.mjs', f, '#domov'], env={**os.environ, 'GPU': '1'}, stdout=subprocess.DEVNULL))
[j.wait() for j in jobs]
for n, _, _, (cx, cy, w) in todo:
    im = Image.open(f'testy/snimky/plakat/{n}.png').convert('RGB'); W, H = im.size; cw = W * w; ch = min(H, cw / 1.6); x = min(max(0, W * cx - cw / 2), W - cw); y = min(max(0, H * cy - ch / 2), H - ch)
    if n == 'obloha': im = im.point(lambda v: min(255, int(255 * (v / 255) ** .62 * 1.15)))  # hvězdy na malém plakátu zesvětlit
    im.crop((int(x), int(y), int(x + cw), int(y + ch))).resize((1000, round(1000 * ch / cw)), Image.LANCZOS).save(f'tex/plakat/{n}.jpg', quality=80, optimize=True, progressive=True)
