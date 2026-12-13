// Kapitola Vesmírná stanice: 3D modely stanice od NASA. Zvenku (tex/stanice.glb, zmenšený ISS_stationary.glb) jde ťukat na moduly,
// uvnitř (tex/stanice-uvnitr.glb, zmenšený ISS (E) internal) se přelétá mezi moduly a ťuká na vybavení.
// Modely i zavaděč se stahují až při prvním vstupu. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
gI.add(new THREE.AmbientLight(0xffffff, .35));
const ST_SUN = V(6, 5, 8).normalize();
const iLight = new THREE.DirectionalLight(0xffffff, 1.6); iLight.position.copy(ST_SUN).multiplyScalar(10); gI.add(iLight);
gJ.add(new THREE.AmbientLight(0xffffff, .55)); { const l = new THREE.DirectionalLight(0xffffff, .25); l.position.set(1, 2, 3); gJ.add(l); } // uvnitř svítí zářivky ze všech stran
// Země, Slunce a Měsíc kolem stanice; skupina se stěhuje mezi pohledem zvenku a zevnitř (z kupole je Země vidět okny)
// Země: koule je blíž a menší než ve skutečnosti, ale ve stejném poměru (poloměr 6 371 km, stanice 400 km nad povrchem), takže zabírá na obloze stejný úhel
const stSpace = new THREE.Group(); gI.add(stSpace);
const ST_LON = 180; // natočení Země kolem osy: nad kterým poledníkem prohlídka začíná
const ST_ED = 3000, ST_ER = ST_ED * 6371 / 6771, stEarth = new THREE.Group(); stEarth.position.y = -ST_ED; stSpace.add(stEarth); // směrem k Zemi míří v modelu kupole, tedy dolů
// zblízka by běžná textura Země byla rozmazaná: stanice dostane podrobnější snímek (načte se až při vstupu) a mraky se zdrobní druhou, hustší vrstvou téhož vzoru
const stEarthMat = earthMat(ST_SUN); stEarthMat.uniforms.clouds = { value: 1 }; stEarthMat.uniforms.dayT = { value: dayT };
{ const f = 'float cl=texture2D(cloudT,vec2(vUv.x+shift,vUv.y)).r*clouds;'; console.assert(stEarthMat.fragmentShader.includes(f), 'stínovač Země se změnil');
  stEarthMat.fragmentShader = stEarthMat.fragmentShader.replace(f, 'float c1=texture2D(cloudT,vec2(vUv.x+shift,vUv.y)).r;float c2=texture2D(cloudT,vec2(vUv.x*24.0+shift*3.0,vUv.y*12.0)).r;float cl=clamp(c1*(0.25+1.5*c2),0.0,1.0)*clouds;'); }
// dráha stanice je skloněná 51,6° k rovníku: osa Země svírá s osou oběhu (X) tenhle úhel, takže stanice přelétá mezi 51,6° severní a jižní šířky a nikdy nad póly
const stGlobe = new THREE.Mesh(new THREE.SphereGeometry(ST_ER, 192, 128), stEarthMat), stTilt = new THREE.Group(); stTilt.rotation.z = -rad(90 - 51.6); stGlobe.rotation.y = rad(ST_LON); stTilt.add(stGlobe); stEarth.add(stTilt);
let stHi = false;
const stAir = atmosphere(1, ST_SUN); stAir.scale.setScalar(ST_ER * .985); stAir.position.y = -ST_ED; stSpace.add(stAir);
const stSun = glow(0xfff1cf, 900); stSun.position.copy(ST_SUN).multiplyScalar(5200); stSpace.add(stSun);
const stMoon = new THREE.Mesh(new THREE.SphereGeometry(5000 * Math.tan(rad(.26)), 24, 16), new THREE.MeshLambertMaterial({ map: moonT })); stSpace.add(stMoon); // skutečná úhlová velikost, půl stupně
// stanice obletí Zemi asi za 90 minut, krajina pod ní ubíhá touhle rychlostí; Měsíc stojí vůči Slunci podle své dnešní fáze
// Podrobná Země pod stanicí: satelitní dlaždice (stejné jako na mapě) se skládají na glóbus až za obzor, ve dvou stupních podrobnosti:
// jemné pod stanicí, hrubší dál k obzoru. Celá viditelná Země je tak z jednoho zdroje a nejsou vidět přechody barev.
// Dlaždice jsou děti glóbu, takže ubíhají s ním; co je daleko za stanicí, se uvolní.
const stTile = new Map(); let stTileN = 0;
const deg = r => r * 180 / Math.PI;
function stTiles() {
  if (stTileN++ % 30) return;
  const fine = W >= 900 && !lite(), p = stGlobe.worldToLocal(stSpace.getWorldPosition(V())).normalize(), lat = deg(Math.asin(p.y)), lon = deg(Math.atan2(-p.z, p.x)), want = new Set();
  for (const [z, R] of fine ? [[5, 26], [7, 8]] : [[4, 26], [6, 9]]) { // [stupeň, poloměr ve stupních kolem bodu pod stanicí]; obzor je ze 400 km asi 20° daleko
    const n = 2 ** z, ty = a => Math.floor((1 - Math.log(Math.tan(rad(a)) + 1 / Math.cos(rad(a))) / Math.PI) / 2 * n), dl = Math.min(180, R / Math.cos(rad(Math.min(75, Math.abs(lat) + R * .6))));
    for (let y = Math.max(0, ty(Math.min(84, lat + R))); y <= Math.min(n - 1, ty(Math.max(-84, lat - R))); y++)
      for (let x = Math.floor((lon - dl + 180) / 360 * n); x <= Math.floor((lon + dl + 180) / 360 * n); x++) want.add(z + '/' + (((x % n) + n) % n) + '/' + y + '/' + R);
  }
  for (const [k, m] of stTile) if (!want.has(k) && m.position.dot(p) < Math.cos(rad(Math.min(80, m.userData.R * 2)))) { stGlobe.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); stTile.delete(k); }
  for (const k of want) if (!stTile.has(k)) {
    const [z, x, y, R] = k.split('/').map(Number), n = 2 ** z, g = new THREE.PlaneGeometry(1, 1, 8, 8), pos = g.attributes.position, uv = g.attributes.uv, mid = V();
    for (let i = 0; i < pos.count; i++) { // vrchol dlaždice na kouli: zeměpisná délka lineárně, šířka z Mercatorova zobrazení; jemnější stupeň leží o vlásek výš
      const u = uv.getX(i), v = 1 - uv.getY(i), la = deg(Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + v) / n)))), q = latLon(la, (x + u) / n * 360 - 180).multiplyScalar(ST_ER * (1.0002 + z * .00003));
      pos.setXYZ(i, q.x, q.y, q.z); mid.add(q);
    }
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xd8d8d8, transparent: true, depthWrite: false })); m.position.copy(mid.normalize()); m.userData.R = R; m.renderOrder = z - 40; /* průhledné díly stanice (okna kupole) se musí kreslit až po Zemi */ m.visible = false; m.frustumCulled = false; stTile.set(k, m);
    // poloha uzlu slouží jen k měření vzdálenosti od stanice, vrcholy jsou v souřadnicích glóbu
    pos.applyMatrix4(new THREE.Matrix4().makeTranslation(-m.position.x, -m.position.y, -m.position.z)); stGlobe.add(m);
    m.material.map = tileLoader.load(IMG_URL(z, x, y), t => { t.anisotropy = renderer.capabilities.getMaxAnisotropy(); m.visible = true; stEarthMat.uniforms.clouds.value = 0; }, undefined, () => {}); // mraky kreslí zvlášť vrstva nad dlaždicemi
  }
}
// Oblačnost nad dlaždicemi: kde mraky jsou, určuje (rozmazaně) stejný snímek oblačnosti jako jinde na webu, jejich tvar ale počítá šum přímo
// ve stínovači, takže zůstávají hladké při jakémkoli přiblížení (zvětšený snímek byl zblízka hranatý). Je ilustrační, ne dnešní počasí.
const stCloud = new THREE.Mesh(new THREE.SphereGeometry(ST_ER * 1.0012, 192, 128), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { cloudT: { value: cloudT }, sunDir: { value: ST_SUN } },
  vertexShader: 'varying vec2 vUv;varying vec3 vN;varying vec3 vL;varying vec3 vW;void main(){vUv=uv;vL=normalize(position);vW=(modelMatrix*vec4(position,1.0)).xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'precision highp float;uniform sampler2D cloudT;uniform vec3 sunDir;varying vec2 vUv;varying vec3 vN;varying vec3 vL;varying vec3 vW;'
    + 'float h(vec3 p){p=fract(p*0.3183099+vec3(0.1,0.2,0.3));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}'
    + 'float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}'
    + 'void main(){vec3 p=normalize(vL);float c=texture2D(cloudT,vUv).r;float f=0.0,a=0.5,s=38.0;float g=clamp(dot(normalize(vN),normalize(cameraPosition-vW))*3.0,0.0,1.0);for(int i=0;i<7;i++){f+=a*n(p*s)*(i<4?1.0:g);s*=2.07;a*=0.5;}'
    + 'float al=smoothstep(0.40,0.66,f*(0.5+1.0*c));float d=max(dot(normalize(vN),sunDir),0.0);gl_FragColor=vec4(vec3(0.6+0.4*d)*(0.86+0.14*f),al*0.92);}' }));
stCloud.renderOrder = -10; stGlobe.add(stCloud);
function stStep(dt) { intStep(dt); stTiles();
  // Model vnitřku nemá vnější plášť, mezi panely jsou škvíry. Aby jimi neprosvítala Země a hvězdy, je okolí stanice zevnitř vidět jen z kupole (a při odletu z ní).
  if (L.id === 'uvnitr') { if (INT.at === 'kupole') INT.out = true; else if (!intFly) INT.out = false; sky.visible = INT.out; }
  stSpace.visible = L.id !== 'uvnitr' || INT.out; if (stMan && !reduced) { const t = performance.now() / 1000; stMan.position.copy(stMan.userData.at).add(V(Math.sin(t * .31) * .012, Math.sin(t * .23) * .02, Math.cos(t * .27) * .012)); stMan.rotation.z = Math.sin(t * .19) * .12; } $('#tileCredit').hidden = false; stEarth.rotation.x += dt * TAU / (92 * 60); stMoon.position.copy(ST_SUN).applyAxisAngle(V(0, 1, 0), moonPhi(simMs)).multiplyScalar(5000); }

// zavaděč modelů glTF a rozbalovač geometrie (meshopt) z jsdelivr, jednou pro oba modely
let stLib = null;
const stScript = (src, integrity) => new Promise((ok, fail) => { const s = document.createElement('script'); Object.assign(s, { src, integrity, crossOrigin: 'anonymous', onload: ok, onerror: fail }); document.head.append(s); });
function stGltf(file) {
  stLib = stLib || Promise.all([stScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js', 'sha384-fljlqkjWlmSFjkESkQvm77heIZpoWmXEOzlCA7kOpGUH+95Zk0yGfQieWM2q136E'),
    stScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/meshopt_decoder.js', 'sha384-Ua4+miEfAhtQpWvzgEohUG5UfbDPgyuYVVT+sgb2QvRC3fjACMsy7LV3Zoxnv2xf')]);
  return stLib.then(() => new Promise((ok, fail) => new THREE.GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(SITE + file, ok, e => { stPct = e.total ? Math.round(e.loaded / e.total * 100) : 0; stMsg(); }, fail)));
}
// stav načítání je vidět uprostřed scény, karta bývá na telefonu sbalená
let stPct = 0; const stMsgEl = Object.assign(document.createElement('div'), { id: 'stMsg', hidden: true }); stMsgEl.setAttribute('role', 'status'); document.body.append(stMsgEl);
function stMsg() {
  const o = L.id === 'stanice' ? STN : L.id === 'uvnitr' ? INT : null; stMsgEl.hidden = !o || o.state === 2 || o.state === 0; if (stMsgEl.hidden) return;
  if (o.state === 1) return stMsgEl.replaceChildren('Načítám model stanice' + (stPct ? ', ' + stPct + ' %' : '…'));
  stMsgEl.replaceChildren('Model stanice se nepodařilo načíst. ', pill('Zkusit znovu', () => { o.state = 0; stLib = null; stPct = 0; stEnter(); }));
}
// podrobný snímek Země se stahuje až po modelu (ať se s ním nedělí o linku) a sdílí se s mapou, do té doby stačí běžný
function stEarthHi() {
  if (stHi) return; stHi = true; cloudT.anisotropy = renderer.capabilities.getMaxAnisotropy(); cloudT.needsUpdate = true;
  if (W < 900 || lite() || renderer.capabilities.maxTextureSize < 8192) return; // stejná podmínka jako u mapy: na telefonu by zabral přes 150 MB grafické paměti
  if (!photo8k) photo8k = loader.load(SITE + 'tex/earth_daymap_8k.jpg', t => { t.anisotropy = renderer.capabilities.getMaxAnisotropy(); });
  const w = setInterval(() => { if (photo8k.image) { clearInterval(w); stEarthMat.uniforms.dayT.value = photo8k; } }, 300);
}
const stState = o => o.state < 0 ? 'Model stanice se nepodařilo načíst. Zkus stránku obnovit.' : o.state < 2 ? 'Načítám model stanice…' : '';

/* ---------- stanice zvenku ---------- */
const STN = { root: null, state: 0, parts: {}, cards: {}, loose: [], max: 99 }; // state: 0 nic, 1 stahuje se, 2 hotovo, -1 chyba
// [klíč karty v data/stanice.js, číslo dílu v modelu NASA, text jmenovky, 1 = jmenovka je vidět i zdálky; pořadí = přednost jmenovky při kolizi]
const ST_PARTS = [['kupole', 38, 'Kupole'], ['canadarm', 11, 'Canadarm2'], ['panely', 8, 'Sluneční panely', 1], ['zvezda', 5, 'Zvezda', 1], ['kibo', 30, 'Kibó', 1], ['destiny', 9, 'Destiny'], ['columbus', 27, 'Columbus'], ['harmony', 26, 'Harmony'],
  ['unity', 2, 'Unity'], ['zarja', 1, 'Zarja'], ['tranquility', 37, 'Tranquility'], ['quest', 12, 'Quest'], ['leonardo', 40, 'Leonardo'], ['nosnik', 14, 'Nosník'], ['ams', 42, 'AMS-02'], ['rassvet', 39, 'Rassvet'], ['poisk', 34, 'Poisk'], ['pirs', 13, 'Pirs']];
const ST_SIZE = 10; // delší rozměr stanice ve scéně; ve skutečnosti 109 m
function stLoad() {
  if (STN.state) return; STN.state = 1;
  stGltf('tex/stanice.glb').then(g => { const root = g.scene;
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(V()), k = ST_SIZE / Math.max(size.x, size.y, size.z);
    root.scale.setScalar(k); root.position.copy(box.getCenter(V())).multiplyScalar(-k);
    STN.root = root; gI.add(root); gI.updateMatrixWorld(true);
    root.traverse(o => { const m = /^(\d\d)[ _]/.exec(o.name); if (m && !STN.parts[+m[1]]) STN.parts[+m[1]] = o; }); // díly modelu nesou číslo v pořadí montáže
    root.traverse(o => { if (!o.isMesh) return; let n = 99; for (let p = o; p && p !== root; p = p.parent) { const m = /^(\d\d)[ _]/.exec(p.name); if (m) { n = +m[1]; break; } } STN.loose.push([o, n]); }); // každá síť patří k nejbližšímu očíslovanému dílu nad sebou (díly jsou v modelu zavěšené do sebe), bez čísla až k hotové stanici
    for (const [id, n, short, big] of ST_PARTS) { // jmenovka sedí ve středu dílu, počátek dílu bývá jinde
      const part = STN.parts[n], c = window.STANICE && STANICE.karty[id]; if (!part || !c) continue;
      const at = new THREE.Object3D(); new THREE.Box3().setFromObject(part).getCenter(at.position); gI.add(at);
      const o = Object.assign({ obj: at, note: '', inside: INT_WP[id] ? id : null }, c); STN.cards[id] = o; // do modulů, které má i model vnitřku, jde z karty vstoupit
      label(short, at, .12, () => L.id === 'stanice' && n <= STN.max && (big || camera.position.distanceTo(controls.target) < 11 || stB >= 0 && STANICE.montaz[stB][0] === id), () => cardAt(o, 5), 'tag').solo = true; // zdálky by se jmenovky modulů slily do sloupce
    }
    STN.state = 2; stAstro();
  }, () => { STN.state = -1; }).then(() => { stEarthHi(); stMsg(); if (L.id === 'stanice' && !info) { card(baseCard()); acts(); } });
}
// Astronaut na výstupu u přechodové komory Quest, ve skutečné velikosti vůči stanici (model skafandru EMU od NASA). Lehce se pohupuje, ať je scéna živější.
const ST_ASTRO = { name: 'Astronaut na výstupu', txt: 'Astronaut ve skafandru při práci venku na stanici. Ven a zpátky se chodí přechodovou komorou Quest, ve které se skafandry také připravují a opravují.',
  note: 'Model skafandru vytvořila NASA. Astronaut je v modelu ve správné velikosti vůči stanici, která je dlouhá asi 109 metrů.', facts: [] };
let stMan = null;
function stAstro() {
  const quest = STN.parts[12]; if (!quest || stMan) return;
  stGltf('tex/astronaut.glb').then(g => {
    const b = new THREE.Box3().setFromObject(quest), c = b.getCenter(V()), out = c.clone().setY(0).normalize(), h = new THREE.Group();
    g.scene.scale.setScalar(ST_SIZE / 109); g.scene.rotation.y = Math.PI; // model je v metrech a dívá se směrem −Z
    h.add(g.scene); h.position.copy(c).addScaledVector(out, b.getSize(V()).length() * .32).add(V(0, .12, 0)); h.lookAt(c); gI.add(h); stMan = h; h.userData.at = h.position.clone();
    ST_ASTRO.obj = h; ST_ASTRO.inside = 'quest'; label('Astronaut', h, .12, () => L.id === 'stanice' && h.visible, () => cardAt(ST_ASTRO, 1.1), 'tag');
  }, () => {});
}
/* ---------- jak stanice rostla: díly se objevují v pořadí montáže (čísla dílů v modelu NASA, data z ověřeného seznamu STANICE.montaz) ---------- */
const ST_BN = { nosnik: 6 }; // první díl nosníku (Z1) má v modelu číslo 6, karta nosníku jinak sedí na středním dílu
let stB = -1; // krok stavby, -1 = celá stanice
function stShow(max) { STN.max = max; document.body.classList.toggle('stavba', max < 99); /* při stavbě drží tlačítka kroků na dolním okraji karty */ STN.loose.forEach(([o, n]) => o.visible = n <= max); if (stMan) stMan.visible = max >= 45; }
function stBuild(i) {
  const M = STANICE.montaz; i = Math.max(0, Math.min(M.length - 1, i)); stB = i; const [id, kdy] = M[i], c = STANICE.karty[id];
  stShow(ST_BN[id] || ST_PARTS.find(p => p[0] === id)[1]);
  // kamera zabere to, co už stojí, a kroužek ukáže nový díl
  const box = new THREE.Box3(); STN.loose.forEach(([o]) => { if (o.visible) box.expandByObject(o); });
  const mid = box.getCenter(V()), d = THREE.MathUtils.clamp(box.getSize(V()).length() * 1.1 + 1.2, 2.2, 17), dir = camera.position.clone().sub(controls.target).normalize();
  flyTo = { target: mid, pos: mid.clone().addScaledVector(dir, d) }; spotObj = STN.cards[id] ? STN.cards[id].obj : null;
  showInfo({ name: 'Jak stanice rostla', txt: kdy[0].toUpperCase() + kdy.slice(1) + ': ' + c.name + '. ' + c.txt, facts: [], chipsTitle: 'Krok za krokem', chips: M.map(([d, k], j) => [k.split(' (')[0] + ' · ' + STANICE.karty[d].name, () => stBuild(j)]),
    note: 'Krok ' + (i + 1) + ' z ' + M.length + '. Model ukazuje díly tam, kde jsou na hotové stanici, i když některé byly během stavby dočasně jinde.', onClose: () => { stB = -1; stShow(99); flyTo = home0(); } });
}
// základní karta kapitoly: údaje o celé stanici a seznam částí, na které jde přiletět
function stCard() {
  const c = window.STANICE && STANICE.karty.stanice; if (!c) return L;
  return Object.assign({}, c, { name: L.name, txt: stState(STN) || c.txt, chipsTitle: 'Části stanice', chips: ST_PARTS.filter(p => STN.cards[p[0]]).map(p => [STN.cards[p[0]].name, () => cardAt(STN.cards[p[0]], 5)]) });
}

/* ---------- stanice zevnitř: stojíme v modulu, tažením se rozhlížíme, ťuknutím na šipku přeletíme do sousedního ---------- */
// Model je v decimetrech, scéna v metrech. Zastávky = středy modulů v souřadnicích modelu; výchozí leží v počátku scény.
const INT_K = .1, INT_START = 'destiny';
const INT_WP = { destiny: [85, 0, -35], unity: [0, 0, -34], harmony: [146, 0, -34], columbus: [150, 1, 17], kibo: [150, 0, -100], tranquility: [0, 0, -72], kupole: [0, -21, -98], quest: [0, 0, 10], leonardo: [51, 0, -98] };
const INT_NEXT = { destiny: ['harmony', 'unity'], unity: ['destiny', 'tranquility', 'quest'], harmony: ['destiny', 'columbus', 'kibo'], columbus: ['harmony'], kibo: ['harmony'], tranquility: ['unity', 'kupole', 'leonardo'], kupole: ['tranquility'], quest: ['unity'], leonardo: ['tranquility'] };
const INT_NAME = { destiny: 'Destiny', unity: 'Unity', harmony: 'Harmony', columbus: 'Columbus', kibo: 'Kibó', tranquility: 'Tranquility', kupole: 'Kupole', quest: 'Quest', leonardo: 'Leonardo' };
// vybavení: [klíč karty, modul, poloha v modelu, text jmenovky]
const INT_ITEMS = [['jidelna', 'unity', [-19, 1, -46], 'Jídelní kout'], ['kajuty', 'harmony', [122, 0, -42], 'Kajuty'], ['pas', 'tranquility', [8, 0, -68], 'Běžecký pás'], ['toaleta', 'tranquility', [5, -1, -83], 'Záchod'],
  ['rotoped', 'destiny', [75, -7, -41], 'Rotoped'], ['cal', 'destiny', [80, -1, -45], 'Studené atomy'], ['pec', 'destiny', [56, 13, -33], 'Pec'], ['mrazak', 'destiny', [77, 13, -35], 'Mrazáky'], ['worf', 'destiny', [66, -14, -33], 'Okno k Zemi'],
  ['veggie', 'columbus', [164, 6, 11], 'Veggie'], ['robotika', 'kupole', [5, -23, -98], 'Robotické pracoviště'], ['komora', 'kibo', [151, -4, -140], 'Přechodová komora']];
// Ostré textury: model se stahuje s malými (512 px), jinak by zabral stovky MB grafické paměti. Modul, ve kterém návštěvník stojí
// (na širší obrazovce i ten předchozí), si dotáhne textury 2048 px z tex/stanice/ a po odchodu je zase uvolní.
const INT_NODE = { US_Lab: 'destiny', Node1: 'unity', Node2: 'harmony', Columbus: 'columbus', JPM: 'kibo', JLP: 'kibo', Node3: 'tranquility', Cupola: 'kupole', Airlock_Int_Sys: 'quest', PMM: 'leonardo' };
function intMaps(g) {
  const json = g.parser.json, aniso = renderer.capabilities.getMaxAnisotropy();
  g.scene.traverse(o => {
    if (!o.isMesh || !o.material.map) return; const a = g.parser.associations.get(o.material), md = a && json.materials[a.index], ti = md && md.pbrMetallicRoughness && md.pbrMetallicRoughness.baseColorTexture;
    const td = ti && json.textures[ti.index], src = td && (td.source !== undefined ? td.source : td.extensions && td.extensions.EXT_texture_webp && td.extensions.EXT_texture_webp.source), name = json.images[src] && json.images[src].name; if (!name) return; /* obrázky webp mají zdroj v rozšíření */
    const e = INT.maps[name] || (INT.maps[name] = { low: o.material.map, hi: null, mats: new Set() }); e.mats.add(o.material); e.low.anisotropy = aniso;
    for (let p = o; p; p = p.parent) if (INT_NODE[p.name]) { (INT.mod[INT_NODE[p.name]] || (INT.mod[INT_NODE[p.name]] = new Set())).add(name); break; }
  });
  intSharp(INT.at);
}
function intSharp(id) {
  if (INT.state !== 2 && !Object.keys(INT.maps).length) return;
  INT.hot = lite() ? [] : [id, ...INT.hot.filter(x => x !== id)].slice(0, W >= 900 ? 2 : 1);
  const want = new Set(INT.hot.flatMap(m => [...(INT.mod[m] || [])])), aniso = renderer.capabilities.getMaxAnisotropy();
  for (const n in INT.maps) {
    const e = INT.maps[n], put = t => e.mats.forEach(m => { m.map = t; m.needsUpdate = true; });
    if (want.has(n) && !e.hi) e.hi = loader.load(SITE + 'tex/stanice/' + n + '.webp', t => { if (e.hi !== t) return t.dispose(); Object.assign(t, { flipY: e.low.flipY, encoding: e.low.encoding, wrapS: e.low.wrapS, wrapT: e.low.wrapT, anisotropy: aniso }); t.needsUpdate = true; put(t); });
    else if (!want.has(n) && e.hi) { put(e.low); e.hi.dispose(); e.hi = null; }
  }
}
const INT = { state: 0, at: INT_START, org: INT_START, next: null, root: null, cards: {}, items: {}, maps: {}, mod: {}, hot: [] };
// počátek scény leží v modulu, do kterého se vstoupilo (kamera pohledu vždy začíná v počátku); při vstupu jinam se model i značky posunou
const intP = a => V(a[0] - INT_WP[INT.org][0], a[1] - INT_WP[INT.org][1], a[2] - INT_WP[INT.org][2]).multiplyScalar(INT_K);
const intAnchors = [];
function intOrigin(id) { INT.org = INT.at = id; if (INT.root) INT.root.position.copy(intP([0, 0, 0])); intAnchors.forEach(([o, p]) => o.position.copy(intP(p))); }
function intEnter(id) { INT.next = id; closeAll(); go(LV.findIndex(l => l.id === 'uvnitr')); }
const intData = id => window.STANICE && STANICE.uvnitr && STANICE.uvnitr[id];
function intLoad() {
  if (INT.state) return; INT.state = 1;
  stGltf('tex/stanice-uvnitr.glb').then(g => { const root = g.scene; intMaps(g); root.scale.setScalar(INT_K); INT.root = root; root.position.copy(intP([0, 0, 0])); gJ.add(root);
    root.traverse(o => { if (/^Cupola_WC_\d\d(_Roll)?$/.test(o.name)) o.visible = false; }); /* okenice kupole jsou v modelu zavřené, bez nich je vidět Země */ INT.state = 2; }, () => { INT.state = -1; })
    .then(() => { stEarthHi(); stMsg(); if (L.id === 'uvnitr' && !info) { card(baseCard()); acts(); } });
}
// přelet do modulu: díváme se ve směru letu
function intGo(id) {
  if (!INT_WP[id] || tr) return; const to = intP(INT_WP[id]), dir = to.clone().sub(controls.target);
  INT.at = id; intSharp(id); closeAll(); if (dir.lengthSq() < 1e-6) { card(baseCard()); acts(); return; }
  if (id === 'kupole') dir.set(.12, -1, .05); // v kupoli se díváme středovým oknem dolů na Zemi
  intFly = { target: to, dir: dir.normalize() }; card(baseCard()); acts();
}
// otočí pohled k věci v modulu
function intLook(p) { const t = intFly ? intFly.target : controls.target.clone(); intFly = { target: t, dir: p.clone().sub(t).normalize() }; } // i během přeletu: doletí a otočí se
// přelet a otočení pohledu: střed otáčení jede k cíli, směr pohledu se stáčí k cílovému směru, kamera je vždy 9 cm za středem
let intFly = null;
function intStep(dt) {
  if (!intFly || L.id !== 'uvnitr') { intFly = null; return; }
  if (tr) return; // během přeletu mezi pohledy řídí kameru přelet
  const k = Math.min(1, dt * 3.2), d = controls.target.clone().sub(camera.position).normalize();
  if (d.dot(intFly.dir) < -.97) d.add(V(.3, .05, .3)); // přesně za zády: lineární stáčení by prošlo nulou
  d.lerp(intFly.dir, k).normalize(); controls.target.lerp(intFly.target, k); camera.position.copy(controls.target).addScaledVector(d, -.09);
  if (d.dot(intFly.dir) > .9995 && controls.target.distanceTo(intFly.target) < .02) { controls.target.copy(intFly.target); camera.position.copy(intFly.target).addScaledVector(intFly.dir, -.09); intFly = null; }
}
for (const id in INT_WP) { const at = new THREE.Object3D(); at.position.copy(intP(INT_WP[id])); gJ.add(at); intAnchors.push([at, INT_WP[id]]); label('➜ ' + INT_NAME[id], at, 0, () => L.id === 'uvnitr' && INT.state === 2 && INT_NEXT[INT.at].includes(id), () => intGo(id), 'home').edge = true; }
for (const [id, wp, pos, short] of INT_ITEMS) {
  const at = new THREE.Object3D(); at.position.copy(intP(pos)); gJ.add(at); intAnchors.push([at, pos]);
  const open = () => { const c = intData(id); if (!c) return; intLook(at.position); showInfo(Object.assign({ note: '' }, c)); };
  INT.items[id] = open; label(short, at, 0, () => L.id === 'uvnitr' && INT.state === 2 && INT.at === wp && !!intData(id), open, 'tag');
}
// karta modulu, ve kterém právě jsme: co tu je a kam se dá letět dál
function intCard() {
  const c = intData(INT.at) || { name: INT_NAME[INT.at], txt: L.txt, facts: [] };
  return Object.assign({}, c, { note: (c.note ? c.note + ' ' : '') + 'Tažením se rozhlížíš, šipky vedou do sousedních modulů. ' + L.note, txt: stState(INT) || c.txt, chipsTitle: 'Co je tady', chips: INT_ITEMS.filter(i => i[1] === INT.at && intData(i[0])).map(i => [i[3], INT.items[i[0]]]) });
}
// vstup do pohledu: vždy začínáme v laboratoři Destiny a díváme se chodbou k modulu Harmony
function stEnter() {
  if (L.id === 'stanice') { gI.add(stSpace); stLoad(); if (stB >= 0) { stB = -1; stShow(99); } }
  if (L.id === 'uvnitr') { gJ.add(stSpace); intOrigin(INT.next || INT_START); INT.next = null; intFly = { target: V(), dir: INT.at === 'kupole' ? V(.12, -1, .05).normalize() : intP(INT_WP[INT_NEXT[INT.at][0]]).normalize() }; /* po příletu se díváme k sousednímu modulu (v kupoli dolů na Zemi), ne do stěny */ intLoad(); intSharp(INT.at); }
  stPct = 0; stMsg();
}
$('#lite').onchange = () => { try { localStorage.setItem('lite', lite() ? '1' : '0'); } catch (e) { /* nevadí */ } resize(); if (L.id === 'uvnitr') intSharp(INT.at); if (!lite()) { stHi = false; if (STN.state === 2 || INT.state === 2) stEarthHi(); } };
