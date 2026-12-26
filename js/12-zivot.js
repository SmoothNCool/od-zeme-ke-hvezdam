// Život na Zemi: čtvrtá záložka kapitoly Země nad mapou světa, režim wx.mode === 'zivot' záložkového stroje z 12-pocasi.js.
// Zeleň: data/zelen-1.webp až 4 (průměrný rok po měsících, NASA MODIS), krajina: data/krajina.png (obojí nastroje/zivot_zelen.py).
// Tahy zvířat: data/tahy.json (hejna bodů po měsících z pozorování v GBIF, nastroje/zivot_tahy.py). Zvířata v místě po ťuknutí: iNaturalist.
// Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
const LIFE_LAND = [null, ['Jehličnatý les', '#1f6b4a'], ['Stálezelený listnatý les', '#0f7a2a'], ['Opadavý listnatý les', '#63b34a'], ['Smíšený les', '#3f9468'], ['Křoviny', '#b89a72'], ['Savana a řídký les', '#c4b23a'], ['Travnatá krajina', '#e3cf7a'],
  ['Mokřady', '#3b8ea5'], ['Pole', '#f3ec9a'], ['Města', '#d64545'], ['Led a sníh', '#ffffff'], ['Poušť a skály', '#d9ad84']]; // čísla skupin zapisuje do krajina.png nastroje/zivot_zelen.py
const LIFE_SP = {
  cap: { name: 'Čáp bílý', art: 'bird', col: '#ffffff', txt: 'Bílá hejna jsou čápi. Na jaře letí z Afriky do Evropy hnízdit a na podzim se vracejí. Moře většinou oblétají přes Gibraltar nebo Bospor, protože nad vodou chybějí stoupavé proudy teplého vzduchu, ve kterých plachtí. Část čápů zůstává na jihu Evropy i přes zimu.' },
  vlastovka: { name: 'Vlaštovka obecná', art: 'bird', col: '#9fd0ff', txt: 'Modrá hejna jsou vlaštovky. Hnízdí v Evropě, Asii i Severní Americe a na zimu odlétají na jih. Evropské letí do Afriky až za Saharu.' },
  rybak: { name: 'Rybák dlouhoocasý', art: 'bird', col: '#ffe08a', txt: 'Žlutá hejna jsou rybáci dlouhoocasí. Hnízdí na dalekém severu a pak letí až k Antarktidě, takže zažijí dvě léta za rok. Sledovaní ptáci z Grónska a Islandu uletěli za rok průměrně 70 900 km.' },
  kolibrik: { name: 'Kolibřík rubínohrdlý', art: 'bird', col: '#ff9ab5', txt: 'Růžová hejna jsou kolibříci rubínohrdlí. Hnízdí na východě Severní Ameriky a zimu tráví hlavně v Mexiku a Střední Americe.' },
  keporkak: { name: 'Keporkak', art: 'whale', col: '#a8f0e4', txt: 'Zelenomodře plavou keporkaci, velké velryby. V létě se krmí ve studených mořích blíž k pólům a na zimu plavou do teplých moří u tropů, kde se jim rodí mláďata. Na jižní polokouli je léto, když je u nás zima, proto tamní velryby plavou opačně než severní.' },
};
// místa, kam stojí za to ťuknout; karta ukáže, co se tam podle iNaturalistu pozoruje
const LIFE_SPOTS = [['Serengeti', -2.4, 34.8], ['Amazonie', -3.2, -60.4], ['Galapágy', -.6, -90.4], ['Madagaskar', -18.9, 48.4], ['Borneo', 5.4, 117.9], ['Špicberky', 78.2, 15.6], ['Velký bariérový útes', -16.9, 145.9], ['Yellowstone', 44.6, -110.5], ['Pantanal', -17.5, -57], ['Antarktický poloostrov', -64.8, -62.9], ['Klokaní ostrov', -35.8, 137.2]];
const zi = { sp: 'cap', tex: null, land: null, green: null, landTx: null, herds: null, msg: '', want: 0 };
wx.fill.zivot = 'zelen'; Object.assign(lay, { zivot: 0 });

/* ---------- průsvitná koule nad mapou: zeleň mezi dvěma měsíci, nebo krajina ---------- */
const ziU = { a: { value: null }, b: { value: null }, ca: { value: V(1, 0, 0) }, cb: { value: V(0, 1, 0) }, k: { value: 0 }, land: { value: null }, kind: { value: 1 }, pal: { value: LIFE_LAND.map(l => new THREE.Vector3(...(l ? l[1].match(/\w\w/g).map(h => parseInt(h, 16) / 255) : [0, 0, 0]))) } };
const ziBall = new THREE.Mesh(new THREE.SphereGeometry(1.0009, 160, 100), new THREE.ShaderMaterial({
  uniforms: ziU, transparent: true, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  // krajina.png nese číslo skupiny × 20, 0 = voda; čte se ve čtyřech bodech, ať nejsou pobřeží a hranice zubaté
  fragmentShader: 'uniform sampler2D a,b,land;uniform vec3 ca,cb,pal[13];uniform float k,kind;varying vec2 u;' +
    'vec3 ramp(float v){return v<0.1?mix(vec3(0.95,0.94,0.90),vec3(0.87,0.78,0.59),v/0.1):v<0.3?mix(vec3(0.87,0.78,0.59),vec3(0.75,0.72,0.36),(v-0.1)/0.2):v<0.55?mix(vec3(0.75,0.72,0.36),vec3(0.43,0.66,0.22),(v-0.3)/0.25):mix(vec3(0.43,0.66,0.22),vec3(0.05,0.34,0.13),clamp((v-0.55)/0.35,0.0,1.0));}' +
    'void main(){float n=0.0;vec3 c=vec3(0.0);for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.0)-0.5,floor(float(i)/2.0)-0.5)*vec2(0.00049,0.00098);float g=floor(texture2D(land,u+o).r*12.75+0.5);if(g>0.5){n+=1.0;for(int j=1;j<13;j++)if(abs(float(j)-g)<0.5)c+=pal[j];}}' +
    'if(n<0.5)discard;c/=n;if(kind<1.5){float v=mix(dot(texture2D(a,u).rgb,ca),dot(texture2D(b,u).rgb,cb),k)*1.02;c=ramp(v);}gl_FragColor=vec4(c,n/4.0*0.94);}',
}));
ziBall.visible = false; ziBall.renderOrder = -.5; gM.add(ziBall);

const ziTex = (im, f) => { const t = new THREE.Texture(im); t.minFilter = t.magFilter = f; t.generateMipmaps = false; t.needsUpdate = true; return t; };
const ziLoad = () => zi.wait || (zi.wait = Promise.all([wxImage('data/krajina.png'), ...[1, 2, 3, 4].map(n => wxImage('data/zelen-' + n + '.webp')), fetch(SITE + 'data/tahy.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })]).then(([land, a, b, c, d, herds]) => {
  zi.landTx = ziTex(land, THREE.NearestFilter); zi.land = wxCanvas(land); zi.tex = [a, b, c, d].map(im => ziTex(im, THREE.LinearFilter)); zi.green = [a, b, c, d].map(wxCanvas); zi.herds = herds; zi.msg = '';
}).catch(() => { zi.msg = 'Data se nepodařilo stáhnout, zkouším to znovu.'; setTimeout(() => { zi.wait = null; }, 8000); }));
// kde v roce jsme: hodnota patří doprostřed měsíce; [měsíc, další měsíc, podíl]
function ziMonth(ms) { const d = new Date(ms), y = d.getUTCFullYear(), m = d.getUTCMonth(), t0 = Date.UTC(y, m), f = (ms - t0) / (Date.UTC(y, m + 1) - t0) - .5; return f < 0 ? [(m + 11) % 12, m, f + 1] : [m, (m + 1) % 12, f]; }
console.assert((([a, b, k]) => a === 11 && b === 0 && k > .4 && k < .6)(ziMonth(Date.UTC(2026, 0, 1))) && ziMonth(Date.UTC(2026, 6, 16, 12))[0] === 6, 'ziMonth: přelom roku a střed července');
const ziLandAt = (lat, lon) => zi.land ? Math.round(zi.land.getImageData(Math.min(2047, Math.floor((lon + 180) / 360 * 2048)), Math.min(1023, Math.floor((90 - lat) / 180 * 1024)), 1, 1).data[0] / 20) : 0; // 0 = voda
const ziGreenAt = (lat, lon) => { const x = Math.min(1439, Math.floor((lon + 180) * 4)), y = Math.min(719, Math.floor((90 - lat) * 4)); return zi.green.flatMap(g => [...g.getImageData(x, y, 1, 1).data].slice(0, 3).map(v => v / 250)); }; // dvanáct měsíců

/* ---------- hejna: každý bod letí po měsících z místa na místo, za sebou nechává krátkou stopu ---------- */
const ziArt = (kind, up) => canvasTex((g, s) => {
  g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = s * .085; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,20,40,.9)'; g.shadowBlur = s * .05; g.beginPath();
  if (kind === 'bird') { const y = up ? .3 : .58; g.moveTo(s * .1, s * y); g.quadraticCurveTo(s * .32, s * (up ? .28 : .36), s * .5, s * .52); g.quadraticCurveTo(s * .68, s * (up ? .28 : .36), s * .9, s * y); g.stroke(); }
  else { const t = up ? 0 : .07; g.moveTo(s * .06, s * .6); g.bezierCurveTo(s * .08, s * .34, s * .42, s * .3, s * .62, s * .52); g.quadraticCurveTo(s * .74, s * .62, s * .82, s * (.4 + t)); g.quadraticCurveTo(s * .68, s * (.36 + t), s * .66, s * (.22 + t)); g.quadraticCurveTo(s * .8, s * (.2 + t), s * .86, s * (.3 + t)); g.quadraticCurveTo(s * .9, s * (.18 + t), s * .98, s * (.16 + t)); g.quadraticCurveTo(s * .99, s * (.34 + t), s * .9, s * (.42 + t)); g.bezierCurveTo(s * .86, s * .8, s * .5, s * .84, s * .26, s * .78); g.quadraticCurveTo(s * .08, s * .76, s * .06, s * .6); g.fill(); if (up) { g.lineWidth = s * .04; g.beginPath(); g.moveTo(s * .27, s * .34); g.quadraticCurveTo(s * .26, s * .16, s * .14, s * .14); g.moveTo(s * .27, s * .34); g.quadraticCurveTo(s * .28, s * .16, s * .4, s * .14); g.stroke(); } } // velryba z boku: velká hlava, zvednutá ocasní ploutev a výdech
}, 64);
const ZI_ART = Object.fromEntries(['bird', 'whale'].map(k => [k, [ziArt(k, true), ziArt(k, false)]])), ZI_N = 260;
const ziPts = points(new Float32Array(ZI_N * 3), new THREE.PointsMaterial({ size: 24, sizeAttenuation: false, map: ZI_ART.bird[0], transparent: true, depthTest: false, depthWrite: false }));
const ziTrail = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ transparent: true, opacity: .3, depthTest: false, depthWrite: false }));
ziTrail.geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(ZI_N * 6), 3));
for (const o of [ziPts, ziTrail]) { o.frustumCulled = false; o.visible = false; gM.add(o); } ziTrail.renderOrder = 2; ziPts.renderOrder = 3;
const ziA = V(), ziB = V(), ziP = V(), ziQ = V();
function ziSpot(row, i, ms, out) { // poloha bodu i v čase ms: po nejkratší cestě mezi místy dvou měsíců, každý pták s malým zpožděním
  const [m, n, k0] = ziMonth(ms - (i % 13) * 6e7), k = k0 * k0 * (3 - 2 * k0), at = j => latLon(row[j * 2], row[j * 2 + 1]); ziA.copy(at(m)); ziB.copy(at(n));
  const w = Math.acos(THREE.MathUtils.clamp(ziA.dot(ziB), -1, 1)); if (w < 1e-4 || w > 3.1) return out.copy(k < .5 ? ziA : ziB);
  return out.copy(ziA).multiplyScalar(Math.sin((1 - k) * w) / Math.sin(w)).addScaledVector(ziB, Math.sin(k * w) / Math.sin(w));
}
function ziHerd(now) {
  const rows = zi.sp && zi.herds ? zi.herds[zi.sp] : null; ziPts.visible = ziTrail.visible = !!rows; if (!rows) return;
  const sp = LIFE_SP[zi.sp], pos = ziPts.geometry.attributes.position.array, tr2 = ziTrail.geometry.attributes.position.array, eye = ziQ.copy(camera.position), dist = eye.length(), rim = 1 / dist; eye.divideScalar(dist);
  ziPts.material.map = ZI_ART[sp.art][reduced ? 0 : Math.floor(now / (sp.art === 'bird' ? 260 : 700)) % 2]; ziPts.material.color.set(sp.col); ziTrail.material.color.set(sp.col); ziPts.material.size = (W <= 700 ? 18 : 24) * (sp.art === 'whale' ? 1.25 : 1);
  for (let i = 0; i < ZI_N; i++) {
    const p = rows[i] ? ziSpot(rows[i], i, simMs, ziP) : null, seen = p && p.dot(eye) > rim; // body za obzorem se schovají za kameru
    if (seen && !reduced) { p.x += Math.sin(now / 900 + i * 2.1) * .0035; p.z += Math.cos(now / 1100 + i * 1.7) * .0035; }
    if (seen) p.multiplyScalar(1.006); else ziP.copy(eye).multiplyScalar(dist * 2);
    ziP.toArray(pos, i * 3);
    const o = i * 6; if (seen) { tr2.set([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], o); const q = ziSpot(rows[i], i, simMs - 3 * 864e5, ziP); if (q.dot(eye) > rim) tr2.set([q.x * 1.006, q.y * 1.006, q.z * 1.006], o + 3); else tr2.copyWithin(o + 3, o, o + 3); } else tr2.fill(0, o, o + 6);
  }
  ziPts.geometry.attributes.position.needsUpdate = ziTrail.geometry.attributes.position.needsUpdate = true;
}

/* ---------- karta, legenda a tlačítka ---------- */
const ZI_TXT = {
  zelen: 'Sleduj, jak se Země během roku zelená. Na severu zeleň v létě přibývá a v zimě mizí, na jihu je to obráceně. Deštné lesy kolem rovníku zůstávají zelené po celý rok, poušť skoro nikdy.',
  krajina: 'Barvy ukazují, co kde na Zemi převládá: lesy, savany, pole, pouště nebo led. Rozhoduje hlavně to, jak je v místě teplo a kolik tam prší.',
  '': '',
};
const ziTab = {
  card() {
    const f = wxFill(), s = LIFE_SP[zi.sp];
    return { name: 'Život na Zemi', txt: [s ? s.txt : '', ZI_TXT[f], 'Ťukni kamkoli na mapu a uvidíš, jaká zvířata tam lidé pozorují.'].filter(Boolean).join(' '), facts: [], note: [f === 'zelen' ? 'Zeleň: index NDVI z přístroje MODIS na družici Terra (NASA), průměr let 2023 až 2025. Bílá znamená sníh, led nebo místo bez dat, třeba za polární noci.' : f === 'krajina' ? 'Krajina: MODIS, třídy IGBP za rok 2023 (NASA), sloučené do dvanácti skupin. Tundra tu nemá vlastní barvu, patří podle porostu mezi křoviny, trávu nebo skály.' : '',
      s ? 'Hejna jsou ilustrace podle skutečných pozorování v databázi GBIF: ukazují, kde se druh v kterém měsíci vídá častěji v poměru k ostatním ' + (zi.sp === 'keporkak' ? 'velrybám a delfínům' : 'ptákům') + '. Nejsou to dráhy jednotlivých zvířat ani jejich počty. Kde nikdo nepozoruje, tam na mapě chybějí.' : ''].filter(Boolean).join(' ') };
  },
  chip: () => zi.msg || (zi.tex ? 'Průměrný rok: ' + WX_MONTHS[new Date(simMs).getUTCMonth()] : 'Stahuji mapy…'),
  legend() { const f = wxFill(); if (f === 'zelen') legendShow('Zeleň', [['#f2f0e6', 'sníh, led'], ['#dec796', 'poušť, skály'], ['#bfb85c', 'řídká tráva'], ['#6ea838', 'pole, louky'], ['#0d5721', 'hustý les']]); else if (f === 'krajina') legendShow('Krajina', LIFE_LAND.slice(1).map(([n, c]) => [c, n])); else $('#legend').hidden = true; },
  acts(a) {
    const f = wxFill(), fill = (text, key) => Object.assign(pill(text, () => wxSet('fill', key), f === key), { id: 'zi-' + key });
    a.append(grp('Kdo táhne'), ...Object.entries(LIFE_SP).map(([k, s]) => Object.assign(pill(s.name, () => ziShow(zi.sp === k ? '' : k), zi.sp === k), { id: 'zi-' + k })), grp('Mapa'), fill('Zeleň', 'zelen'), fill('Krajina', 'krajina')); ziTab.legend();
  },
  tap: (lat, lon) => ziTap(lat, lon),
  step(now) {
    ziLoad(); wxBall.visible = wxG.visible = ocBall.visible = false; const f = wxFill(), [m, n, k] = ziMonth(simMs); ziBall.visible = !!f && !!zi.tex;
    if (zi.tex) { ziU.kind.value = f === 'krajina' ? 2 : 1; ziU.land.value = zi.landTx; ziU.a.value = zi.tex[Math.floor(m / 3)]; ziU.b.value = zi.tex[Math.floor(n / 3)]; ziU.ca.value.set(+(m % 3 === 0), +(m % 3 === 1), +(m % 3 === 2)); ziU.cb.value.set(+(n % 3 === 0), +(n % 3 === 1), +(n % 3 === 2)); ziU.k.value = k; }
    if (vec) { vec.border.material.opacity = .2; zi.dim = true; } // bílé hranice by se pletly s hejny
    ziHerd(now);
  },
};
WX_TABS.zivot = ziTab;
function ziShow(sp) { zi.sp = sp; if (info) closeAll(); card(baseCard()); acts(); }
function ziLays() { // volá se při vstupu, odchodu a přepnutí záložky
  const on = wx.on && wx.mode === 'zivot'; lay.zivot = on ? 1 : 0; if (on) lay.staty = 0; else { ziBall.visible = ziPts.visible = ziTrail.visible = false; if (zi.dim) { vec.border.material.opacity = .6; zi.dim = false; } }
}
for (const [name, lat, lon] of LIFE_SPOTS) mapLabel(name, lat, lon, 9, 'sky', 'zivot', () => ziTap(lat, lon, name), 'místo se zvířaty');

/* ---------- život v místě: krajina, zeleň během roku a zvířata, která tam lidé pozorují (iNaturalist) ---------- */
function ziChart(v) { // sloupec = zeleň v měsíci
  const X = m => 12 + m * 25, top = v.indexOf(Math.max(...v)), svg = slEl('svg', { viewBox: '0 0 320 96', role: 'img', class: 'wxDia', 'aria-label': 'Zeleň během roku: nejvíc jí je v měsíci ' + WX_MONTHS[top] + '.' });
  v.forEach((x, m) => { const h = Math.max(2, x * 74); svg.append(slEl('rect', { x: X(m), y: 78 - h, width: 18, height: h, rx: 2, style: 'fill:' + (x < .1 ? '#d8c08f' : x < .3 ? '#bfb85c' : x < .55 ? '#6ea838' : '#2c8a3a') }), slEl('text', { x: X(m) + 9, y: 91, 'text-anchor': 'middle', class: 'tM' }, 'LÚBDKČČSZŘLP'[m])); });
  return svg;
}
const ziFree = p => !!p && !!ZI_CC[p.license_code] && /^https:\/\/inaturalist-open-data\.s3\.amazonaws\.com\//.test(p.square_url || ''); // jen fotky s licencí, která dovoluje použití i ořez
const ZI_ICO = { Mammalia: '🐾', Aves: '🐦', Reptilia: '🦎', Amphibia: '🐸', Actinopterygii: '🐟' }, ZI_CC = { cc0: 'CC0', 'cc-by': 'CC BY', 'cc-by-sa': 'CC BY-SA', 'cc-by-nc': 'CC BY-NC', 'cc-by-nc-sa': 'CC BY-NC-SA' };
const ziCap = t => t.split(' ').map((w, i) => i ? /(ého|ův|ova|ovo)$/.test(w) ? w : w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)).join(' '); // Kachna Divoká → Kachna divoká, jména po lidech zůstanou
console.assert(ziCap('kachna Divoká') === 'Kachna divoká' && ziCap('Kůň Převalského') === 'Kůň Převalského', 'ziCap');
function ziAnimals(list) { // dlaždice s fotkou; autoři fotek jdou do poznámky
  const box = document.createElement('div'); box.className = 'ziGrid';
  for (const { taxon: t, count } of list) {
    const e = document.createElement('a'), ph = t.default_photo, ok = ziFree(ph), pic = document.createElement(ok ? 'img' : 'span');
    e.href = 'https://www.inaturalist.org/taxa/' + (+t.id); e.target = '_blank'; e.rel = 'noopener'; if (ok) { pic.src = ph.square_url; pic.alt = ''; pic.loading = 'lazy'; } else { pic.textContent = ZI_ICO[t.iconic_taxon_name] || '🐾'; pic.setAttribute('aria-hidden', 'true'); }
    e.append(pic, Object.assign(document.createElement('b'), { textContent: ziCap(t.preferred_common_name || t.name) }), Object.assign(document.createElement('small'), { textContent: num(count) + '×' })); box.append(e);
  }
  return box;
}
const ziCredit = list => list.map(r => r.taxon.default_photo).filter(ziFree).map(p => (p.attribution || '').replace(/^\(c\)\s*/i, '').split(/, (?:some|no|all) rights|, uploaded/)[0] + ' (' + ZI_CC[p.license_code] + ')').join(', ');
async function ziNear(lat, lon, sea) { // nejčastěji pozorovaná zvířata do 50 km, v pusté krajině do 300 km
  for (const radius of [50, 300]) {
    const r = await fetch('https://api.inaturalist.org/v1/observations/species_counts?lat=' + lat.toFixed(2) + '&lng=' + lon.toFixed(2) + '&radius=' + radius + '&locale=cs&per_page=9&quality_grade=research&captive=false&without_taxon_id=43584&iconic_taxa=' + (sea ? 'Mammalia,Aves,Reptilia,Actinopterygii' : 'Mammalia,Aves,Reptilia,Amphibia'), { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(r.status);
    const d = await r.json(); if (d.results.length < 6 && radius < 300) continue;
    const bare = d.results.filter(x => !ziFree(x.taxon.default_photo)); // hlavní fotka druhu nemusí mít volnou licenci, pak se vezme první volná z ostatních
    if (bare.length) await fetch('https://api.inaturalist.org/v1/taxa/' + bare.map(x => +x.taxon.id).join(','), { signal: AbortSignal.timeout(12000) }).then(r => r.json()).then(t => t.results.forEach(q => { const p = (q.taxon_photos || []).map(x => x.photo).find(ziFree), x = bare.find(x => x.taxon.id === q.id); if (p && x) x.taxon.default_photo = p; })).catch(() => {});
    return { list: d.results, total: d.total_results, radius };
  }
}
function ziTap(lat, lon, name) {
  const tok = ++wx.tap, title = name || wxPlace(lat, lon), k = ziLandAt(lat, lon), base = { name: title, wxAt: [lat, lon], open: true }, v = k && zi.green ? ziGreenAt(lat, lon) : null, hi = v ? Math.max(...v) : 0, lo = v ? Math.min(...v) : 0; mapSelect({ lat, lon, name: title });
  const facts = k ? [['Krajina', LIFE_LAND[k][0]], ...(hi >= .15 ? [['Zeleň během roku', hi - lo < .15 ? 'skoro stejná' : 'nejvíc ' + WX_MONTHS[v.indexOf(hi)] + ', nejmíň ' + WX_MONTHS[v.indexOf(lo)]]] : [['Zeleň během roku', 'skoro žádná']])] : zi.land ? [['Krajina', 'moře nebo jezero']] : [];
  const cap = t => Object.assign(document.createElement('small'), { textContent: t }), green = v && hi >= .15 ? [cap('Kolik je tu zeleně v jednotlivých měsících'), ziChart(v)] : [], graf = (...top) => { const b = document.createElement('div'); b.className = 'wxBox'; b.append(...top, ...green); return b; };
  showInfo({ ...base, txt: 'Hledám zvířata, která tu lidé pozorují…', note: '', facts, graf: green.length ? graf() : null });
  ziNear(lat, lon, !k).then(({ list, total, radius }) => {
    if (tok !== wx.tap || !info || !info.wxAt) return; const where = 'do ' + radius + ' km odsud', n = num(total);
    if (!list.length) return showInfo({ ...base, txt: 'Ani v okolí 300 km tu nikdo do databáze iNaturalist zvíře nezapsal. Neznamená to, že tu žádná nežijí.', note: '', facts, graf: green.length ? graf() : null });
    showInfo({ ...base, txt: 'Tohle jsou zvířata, která lidé ' + where + ' zapisují nejčastěji.', facts: [...facts, ['Zapsané druhy zvířat', n]], graf: graf(ziAnimals(list), cap('Fotky: ' + ziCredit(list) + ', iNaturalist.')),
      note: 'Pozorování: iNaturalist (inaturalist.org), ověřené záznamy savců, ptáků, plazů a ' + (k ? 'obojživelníků' : 'ryb') + ' ' + where + '. Číslo u zvířete je počet záznamů, ne počet zvířat: častěji se zapisuje to, co je dobře vidět, a tam, kam jezdí hodně lidí.', chips: [['Život na Zemi: kde co roste a žije', () => openTopic('zivot-na-zemi')]], chipsTitle: 'Přečíst víc' });
  }).catch(() => { if (tok === wx.tap && info && info.wxAt) showInfo({ ...base, txt: 'Seznam zvířat se nepodařilo stáhnout. Zkus to za chvíli znovu.', note: '', facts, graf: green.length ? graf() : null }); });
}
// záložka Život kapitoly Země, hned za Oceány
{ const b = pill('Život', () => wxOpen('zivot'), false); b.id = 'sub-zivot'; b.dataset.kap = kap('domov'); $('#sub-more').after(b); }
