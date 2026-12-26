// Oceány: třetí záložka kapitoly Země nad mapou světa. Je to režim wx.mode === 'more' záložkového stroje z 12-pocasi.js (zapínání, návrat mapy, adresa), obsah je tady.
// Teplota hladiny, její odchylka od normálu a mořský led: denní snímky NASA GIBS (produkt MUR, JPL), jeden obrázek celé Země na den, jde listovat do minulosti.
// Hloubky: data/hloubky.webp (ETOPO1, viz nastroje/hloubky_more.py). Moře v místě po ťuknutí: Open-Meteo Marine. Proudy: stávající vrstva mapy.
// Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
const OC_WMS = 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&CRS=EPSG:4326&BBOX=-90,-180,90,180&FORMAT=image/png&TRANSPARENT=true';
const OC_LAY = { voda: 'GHRSST_L4_MUR_Sea_Surface_Temperature', odch: 'GHRSST_L4_MUR_Sea_Surface_Temperature_Anomalies', led: 'GHRSST_L4_MUR_Sea_Ice_Concentration' };
const oc = { last: '', lastAt: 0, img: new Map(), busy: '', failAt: 0, cur: null, curAt: 0, want: '', wantAt: 0, play: 0, pal: null, dep: null, depTx: null };
wx.fill.more = 'voda'; Object.assign(lay, { prikopy: 0 });

/* ---------- průsvitná koule nad mapou: snímek dne, nebo hloubky ---------- */
const ocU = { map: { value: null }, kind: { value: 1 } };
const ocBall = new THREE.Mesh(new THREE.SphereGeometry(1.0009, 160, 100), new THREE.ShaderMaterial({
  uniforms: ocU, transparent: true, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  // kind 1 = snímek (barvu na průhledném okraji je třeba vrátit z prolnutí s průhlednou černou), 2 = hloubky: R nese odmocninu z hloubky / 11 000 m, G pevninu
  fragmentShader: 'uniform sampler2D map;uniform float kind;varying vec2 vUv;void main(){vec4 t=texture2D(map,vUv),c;' +
    'if(kind<1.5)c=vec4(t.rgb/max(t.a,0.01),t.a*0.92);' +
    'else{float d=t.r*t.r*11000.0;vec3 k=d<200.0?mix(vec3(0.72,0.90,0.98),vec3(0.42,0.72,0.93),d/200.0):d<2000.0?mix(vec3(0.42,0.72,0.93),vec3(0.16,0.42,0.75),(d-200.0)/1800.0):d<4000.0?mix(vec3(0.16,0.42,0.75),vec3(0.07,0.20,0.50),(d-2000.0)/2000.0):d<7000.0?mix(vec3(0.07,0.20,0.50),vec3(0.03,0.07,0.26),(d-4000.0)/3000.0):mix(vec3(0.50,0.15,0.62),vec3(0.98,0.50,0.88),clamp((d-7000.0)/3500.0,0.0,1.0));c=vec4(k,(1.0-smoothstep(0.3,0.6,t.g))*0.95);}' +
    'if(c.a<0.004)discard;gl_FragColor=c;}',
}));
ocBall.visible = false; ocBall.renderOrder = -.5; gM.add(ocBall);
const OC_DEPTHS = [['#b8e6fa', 'do 200 m, šelf'], ['#6bb8ed', 'do 2 000 m'], ['#296bbf', 'do 4 000 m'], ['#123380', 'do 7 000 m'], ['#b04ab0', 'přes 7 000 m, příkopy']];

/* ---------- barevné stupnice NASA: z barvy bodu snímku se čte hodnota ---------- */
const ocPalLoad = () => oc.palWait || (oc.palWait = fetch(SITE + 'data/barvy-more.json').then(r => r.json()).then(d => { for (const k in d) { d[k].memo = new Map(); d[k].n = d[k].v.length; d[k].rgb = Uint8Array.from(d[k].c.match(/../g), h => parseInt(h, 16)); } oc.pal = d; if (wx.on && wx.mode === 'more' && !info) acts(); }).catch(() => { oc.palWait = null; }));
function ocVal(kind, r, g, b) { // hodnota nejbližší barvy stupnice; výsledky se pamatují, snímek má jen pár set různých barev
  const p = oc.pal[kind], key = r << 16 | g << 8 | b; let v = p.memo.get(key); if (v !== undefined) return v;
  let bd = 1e9; for (let i = 0; i < p.n; i++) { const e = (p.rgb[i * 3] - r) ** 2 + (p.rgb[i * 3 + 1] - g) ** 2 + (p.rgb[i * 3 + 2] - b) ** 2; if (e < bd) { bd = e; v = p.v[i]; } }
  p.memo.set(key, v); return v;
}
const ocCol = (kind, val) => { const p = oc.pal[kind]; let i = 0; while (i < p.n - 1 && p.v[i] < val) i++; return '#' + p.c.slice(i * 6, i * 6 + 6); }; // barva stupnice pro hodnotu (do legendy)

/* ---------- snímek dne ---------- */
function ocLast() { // poslední den, pro který NASA data má; bývá to včera nebo předevčírem
  if (Date.now() - oc.lastAt < 36e5) return; oc.lastAt = Date.now();
  fetch('https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi?SERVICE=WMTS&REQUEST=DescribeDomains&VERSION=1.0.0&LAYER=' + OC_LAY.voda + '&TILEMATRIXSET=1km', { signal: AbortSignal.timeout(15000) }).then(r => r.text()).then(t => { const m = t.match(/(\d{4}-\d\d-\d\d)\/P1D<\/Domain>/); if (m) oc.last = m[1]; }).catch(() => {});
}
const ocLastDay = () => oc.last || new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
const ocFirst = () => wxFill() === 'odch' ? '2019-07-23' : '2002-06-01'; // odkdy NASA vrstvu nabízí
const ocDay = () => { const d = new Date(simMs).toISOString().slice(0, 10), last = ocLastDay(), first = ocFirst(); return d > last ? last : d < first ? first : d; };
function ocImage(fill, day) { // stáhne snímek a připraví ho; led se rovnou přebarví na bílou podle podílu ledu, hodnoty se schovají pro kartu místa
  if (oc.busy || Date.now() - oc.failAt < 15000) return; const key = fill + day; oc.busy = key;
  const big = W >= 900 && !lite(), im = new Image(); im.crossOrigin = 'anonymous';
  im.onerror = () => { oc.busy = ''; oc.failAt = Date.now(); oc.msg = 'Snímek z družic se teď nepodařilo stáhnout.'; };
  im.onload = () => {
    const g = wxCanvas(im), w = im.naturalWidth, h = im.naturalHeight, d = g.getImageData(0, 0, w, h), a = d.data, ice = fill === 'led' ? new Uint8Array(w * h) : null; let any = false;
    for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 127) { any = true; if (ice) { const v = ice[i >> 2] = ocVal('led', a[i], a[i + 1], a[i + 2]); a[i] = a[i + 1] = a[i + 2] = 255; a[i + 3] = v < 15 ? 0 : 80 + v * 1.75; } } else if (ice) a[i + 3] = 0; /* pod 15 % se moře za zamrzlé nepočítá */
    if (ice) g.putImageData(d, 0, 0);
    const tx = new THREE.CanvasTexture(g.canvas); tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.generateMipmaps = false;
    oc.img.set(key, { tx, g, ice, w, h, any, day, fill }); oc.busy = ''; oc.msg = '';
    if (oc.img.size > 8) { const old = [...oc.img.keys()].find(k => oc.img.get(k) !== oc.cur); oc.img.get(old).tx.dispose(); oc.img.delete(old); }
  };
  im.src = OC_WMS + '&LAYERS=' + OC_LAY[fill] + '&WIDTH=' + (big ? 2048 : 1024) + '&HEIGHT=' + (big ? 1024 : 512) + '&TIME=' + day;
}
function ocAt(lat, lon) { // hodnota právě zobrazeného snímku v místě; null = pevnina nebo bez dat
  const e = oc.cur; if (!e || !oc.pal) return null; const x = Math.min(e.w - 1, Math.floor((lon + 180) / 360 * e.w)), y = Math.min(e.h - 1, Math.floor((90 - lat) / 180 * e.h));
  if (e.ice) return e.ice[y * e.w + x]; const p = e.g.getImageData(x, y, 1, 1).data; return p[3] > 127 ? ocVal(e.fill, p[0], p[1], p[2]) : null;
}
/* ---------- hloubky ---------- */
const ocDepthLoad = () => oc.depWait || (oc.depWait = wxImage('data/hloubky.webp').then(im => { const tx = new THREE.Texture(im); tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.generateMipmaps = false; tx.needsUpdate = true; oc.depTx = tx; oc.dep = wxCanvas(im); }).catch(() => { oc.depWait = null; }));
function ocDepthAt(lat, lon) { // { land, m }: nejhlubší bod pole 0,25°; null, dokud data nejsou
  if (!oc.dep) return null; const p = oc.dep.getImageData(Math.min(1439, Math.floor((lon + 180) * 4)), Math.min(719, Math.floor((90 - lat) * 4)), 1, 1).data;
  return { land: p[1] > 127, m: (p[0] / 255) ** 2 * 11000 };
}
const ocM = m => m < 300 ? Math.round(m / 10) * 10 : Math.round(m / 100) * 100;
// nejhlubší místa oceánů; jmenovky jsou vidět s vrstvou Hloubky
const OC_DEEPS = [['Mariánský příkop', 11.37, 142.59, 'Tichý oceán', '10 935 m', 'Prohlubeň Challenger v Mariánském příkopu je nejhlubší známé místo všech oceánů. Mount Everest by se do ní schoval celý a nad vrcholem by zbyly ještě přes 2 km vody.'],
  ['Tonžský příkop', -23.26, -174.73, 'Tichý oceán', 'asi 10 800 m', 'Prohlubeň Horizon v Tonžském příkopu je druhé nejhlubší místo oceánů. U severního konce příkopu se tichomořská deska zasouvá pod sousední desku až 24 cm za rok, rychleji, než se naměřilo kdekoli jinde na Zemi.'],
  ['Portorický příkop', 19.71, -67.31, 'Atlantský oceán', 'asi 8 400 m', 'Nejhlubší místo Atlantského oceánu leží severně od ostrova Portoriko.'],
  ['Jávský příkop', -11.13, 114.94, 'Indický oceán', 'asi 7 200 m', 'Nejhlubší místo Indického oceánu. Příkop se táhne podél indonéských ostrovů Sumatra a Jáva.'],
  ['Jihosandwichský příkop', -60.48, -25.54, 'Jižní oceán', 'asi 7 400 m', 'Nejhlubší místo Jižního oceánu, který obklopuje Antarktidu a začíná na 60. rovnoběžce jižní šířky. Příkop pokračuje na sever do Atlantiku a tam je ještě hlubší, přes 8 200 m.'],
  ['Molloyova hlubina', 79.14, 2.82, 'Severní ledový oceán', 'asi 5 550 m', 'Nejhlubší místo Severního ledového oceánu leží mezi Grónskem a Špicberky. Není to příkop, ale propadlina u zlomu mezi dvěma deskami, které se od sebe vzdalují.', 'Hloubky se měří sonarem z lodí a různá měření se o desítky metrů liší.']];
for (const [name, lat, lon, ocean, deep, txt, note] of OC_DEEPS) mapLabel(name, lat, lon, 9, 'sea', 'prikopy', () => { mapSelect({ lat, lon, name }); showInfo({ name, txt, note: note || 'Většina hlubokomořských příkopů vzniká tam, kde se jedna deska zemské kůry zasouvá pod druhou. Hloubky se měří sonarem z lodí a různá měření se o desítky metrů liší.', facts: [['Největší hloubka', deep], ['Oceán', ocean]] }); }, note ? 'hlubina' : 'příkop');

/* ---------- karta, legenda a tlačítka ---------- */
const OC_TXT = {
  voda: 'Barvy ukazují teplotu hladiny moří, jak ji pro ten den NASA spočítala z měření družic a bójí. Nejteplejší voda, kolem 30 °C, je v tropech, kde sluneční světlo dopadá nejstrměji. K pólům teplota klesá a může být i pod nulou, protože slaná mořská voda zamrzá až kolem −1,8 °C. Ťukni na moře a uvidíš teplotu vody, vlny a příliv.',
  odch: 'Mapa ukazuje, o kolik je hladina moře teplejší (žlutá až červená) nebo chladnější (modrá až fialová) než dlouhodobý průměr pro tenhle den v roce. Když je teplejší než obvykle pruh Tichého oceánu podél rovníku, říká se tomu El Niño, když chladnější, La Niña. Oba výkyvy mění počasí na velké části světa.',
  led: 'Bílá barva je mořský led, zamrzlá hladina oceánu. V Arktidě ho je nejvíc v březnu a nejmíň v září, kolem Antarktidy je to obráceně. Mořský led plave na vodě, takže když roztaje, hladina moří se tím skoro nezvedne. Posouvej čas po měsících a sleduj, jak led během roku roste a ubývá.',
  hloubka: 'Čím tmavší modrá, tím je oceán hlubší. Světlý lem kolem pevnin je šelf, mělké moře na okraji kontinentů. Průměrná hloubka oceánu je asi 3 700 m. Fialově jsou vyznačené hlubokomořské příkopy, nejhlubší místa na Zemi. Ťukni na jméno příkopu nebo kamkoli na moře.',
  '': 'Ťukni na moře a uvidíš teplotu vody, vlny, příliv a hloubku v tom místě.',
};
function ocCard() {
  const f = wxFill(), cur = lay.proudy ? ' Proudící čárky jsou mořské proudy: ukazují, kudy se voda u hladiny dlouhodobě pohybuje.' : '';
  const src = f === 'hloubka' ? 'Hloubky: model ETOPO1 (NOAA NCEI) v síti po čtvrt stupni. V každém poli je vidět jeho nejhlubší bod, aby úzké příkopy nezmizely.'
    : f ? 'Data: NASA, produkt MUR (JPL), přes službu NASA GIBS. ' + (f === 'led' ? 'Podíl ledu přebírá MUR z evropské služby EUMETSAT OSI SAF. ' : 'Teplotu skládá z měření několika družic a bójí. ') + (f === 'odch' ? 'Odchylka se počítá proti průměru let 2003 až 2014. ' : '') + 'Nový den přibývá se zpožděním jednoho až dvou dnů. Lištou času jde listovat až do ' + (f === 'odch' ? 'července 2019.' : 'roku 2002.') : '';
  return { name: 'Oceány', txt: OC_TXT[f] + cur, note: (oc.cur && !oc.cur.any && f && f !== 'hloubka' ? 'Pro tento den NASA data nemá. ' : '') + src + (lay.proudy ? ' Proudy: roční průměr, rychlost čárek je zvýrazněná.' : ''), facts: [] };
}
function ocChip() { const f = wxFill(); return !f || f === 'hloubka' ? '' : oc.cur && oc.cur.fill === f ? 'Stav ke dni ' + fmtD.format(new Date(oc.cur.day + 'T12:00Z')) : oc.msg || 'Stahuji data z družic…'; }
function ocLegend() {
  const f = wxFill(), deg = v => wxMinus(String(v)) + ' °C';
  if (f === 'hloubka') return legendShow('Hloubka moře', OC_DEPTHS);
  if (f === 'led') return legendShow('Mořský led', [['#ffffff', 'souvislý led'], ['rgba(255,255,255,.5)', 'řídký led, od 15 % hladiny']]);
  if (!f || !oc.pal) { $('#legend').hidden = true; return; }
  if (f === 'voda') legendShow('Teplota hladiny moře', [0, 5, 10, 15, 20, 25, 30].map(v => [ocCol('voda', v), deg(v)]));
  else legendShow('Odchylka od normálu', [[-3, 'o 3 °C chladnější'], [-1.5, 'o 1,5 °C'], [0, 'normál'], [1.5, 'o 1,5 °C'], [3, 'o 3 °C teplejší']].map(([v, t]) => [ocCol('odch', v), t]));
}
const ocAway = () => new Date(simMs).toISOString().slice(0, 10) < ocLastDay();
function ocMonth(d) { const t = new Date(simMs); simMs = Math.min(Date.now(), Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + d, t.getUTCDate(), 12)); playing = false; syncPlay(); oc.play = 0; setTimeout(acts, 60); }
function ocPlay() { // rok po měsících: od stejného dne před rokem po poslední den; další měsíc přijde, až je ten předchozí vidět
  const t = new Date(ocLastDay() + 'T12:00Z'); simMs = Date.UTC(t.getUTCFullYear() - 1, t.getUTCMonth(), t.getUTCDate(), 12); playing = false; syncPlay(); oc.play = 12; setTimeout(acts, 60);
}
function ocCur(on) { lay.proudy = on ? 1 : 0; if (on && !curNamed) buildCurrents(); layPanel(); } /* bez karty vrstvy, kterou by otevřelo setLay */
function ocActs(a) {
  const f = wxFill(), fill = (text, key) => Object.assign(pill(text, () => { oc.play = 0; wxSet('fill', key); }, f === key), { id: 'oc-' + key });
  a.append(fill('Teplota vody', 'voda'), fill('Odchylka od normálu', 'odch'), fill('Mořský led', 'led'), fill('Hloubky', 'hloubka'), Object.assign(pill('Proudy', () => { ocCur(!lay.proudy); card(baseCard()); acts(); }, !!lay.proudy), { id: 'oc-proudy' }));
  if (f && f !== 'hloubka') {
    a.append(Object.assign(pill('◀ Měsíc', () => ocMonth(-1)), { id: 'oc-zpet' }), Object.assign(pill('Měsíc ▶', () => ocMonth(1)), { id: 'oc-vpred' }), Object.assign(pill(oc.play ? '⏸ Zastavit' : '▶ Rok po měsících', () => { if (oc.play) { oc.play = 0; acts(); } else ocPlay(); }), { id: 'oc-rok' }));
    if (ocAway() && !oc.play) a.append(Object.assign(pill('↺ Poslední den', () => { simMs = Date.now(); setTimeout(acts, 60); }), { id: 'oc-dnes' }));
  }
  ocLegend();
}
function ocLays() { // jména moří místo jmen států, jmenovky příkopů jen u hloubek; volá se při vstupu, odchodu a změně vrstvy
  const on = wx.on && wx.mode === 'more'; if (on) { lay.staty = 0; lay.more = 1; } else if (wx.on) { lay.staty = 1; lay.more = 0; }
  lay.prikopy = on && wxFill() === 'hloubka' ? 1 : 0; if (!on) { ocBall.visible = false; oc.play = 0; lay.proudy = 0; }
}

/* ---------- moře v místě: teplota vody, vlny a příliv (Open-Meteo Marine), hloubka a hodnota ze snímku ---------- */
function ocTide(h, now) { // z hodinové výšky hladiny: rozdíl přílivu a odlivu za den, nejbližší vrchol a dno, jestli hladina stoupá
  const t = h.time.map(x => Date.parse(x + 'Z')) /* časy jsou místní čas místa bez zóny; čtou se jako UTC a stejně se i vypisují */, v = h.sea_level_height_msl, i0 = Math.max(1, t.findIndex(x => x >= now)), day = v.slice(i0 - 1, i0 + 25).filter(x => x != null); if (day.length < 12) return null;
  const turn = up => { for (let i = i0; i < v.length - 1; i++) if (up ? v[i] >= v[i - 1] && v[i] > v[i + 1] : v[i] <= v[i - 1] && v[i] < v[i + 1]) return t[i]; return 0; };
  return { range: Math.max(...day) - Math.min(...day), rising: v[i0] > v[i0 - 1], high: turn(true), low: turn(false) };
}
console.assert((r => Math.abs(r.range - 4) < .01 && r.rising && r.high === 3 * 36e5 && r.low === 9 * 36e5)(ocTide({ time: Array.from({ length: 40 }, (_, i) => new Date(i * 36e5).toISOString().slice(0, 16)), sea_level_height_msl: Array.from({ length: 40 }, (_, i) => 2 * Math.sin(i / 12 * TAU)) }, 36e5)), 'ocTide: vlna s periodou 12 hodin');
function ocTideChart(h, now) {
  const Wd = 320, Hd = 130, L0 = 26, R0 = 314, T0 = 8, B0 = 108, t = h.time.map(x => Date.parse(x + 'Z')), v = h.sea_level_height_msl, n = Math.min(t.length, 60), t0 = t[0], t1 = t[n - 1], lo = Math.min(...v.slice(0, n)), hi = Math.max(...v.slice(0, n)), pad = Math.max(.1, (hi - lo) * .1), X = x => L0 + (x - t0) / (t1 - t0) * (R0 - L0), Y = y => B0 - (y - lo + pad) / (hi - lo + 2 * pad) * (B0 - T0), cm = y => (y < 0 ? '−' : '') + dec1(Math.abs(y)).replace(/,0$/, '');
  const svg = slEl('svg', { viewBox: `0 0 ${Wd} ${Hd}`, role: 'img', class: 'wxDia slCh', 'aria-label': 'Výška hladiny moře na tři dny: kolísá mezi ' + cm(lo) + ' a ' + cm(hi) + ' m.' });
  slDayTicks(svg, t0, t1, X, T0, B0, true);
  for (const y of [lo, hi]) svg.append(slEl('line', { x1: L0, x2: R0, y1: Y(y), y2: Y(y), class: 'grid' }), slEl('text', { x: L0 - 4, y: Y(y) + 3.5, 'text-anchor': 'end', class: 'tT' }, cm(y)));
  svg.append(slEl('polyline', { points: t.slice(0, n).map((x, i) => X(x).toFixed(1) + ',' + Y(v[i]).toFixed(1)).join(' '), class: 'temp', style: 'stroke:#4aa8e8' }), slEl('line', { x1: X(now), x2: X(now), y1: T0, y2: B0, class: 'now' }), slEl('text', { x: X(now) + 3, y: T0 + 8, class: 'tM' }, 'teď'));
  return svg;
}
function ocTap(lat, lon) {
  const tok = ++wx.tap, dep = ocDepthAt(lat, lon), title = 'Moře, ' + wxLL(lat, lon), base = { name: title, wxAt: [lat, lon], open: true }, f = wxFill(), val = f && f !== 'hloubka' ? ocAt(lat, lon) : null;
  if (dep && dep.land && (val == null || f === 'led' && val < 15)) { /* u ledu je na pevnině nula, ne prázdno */ mapSelect({ lat, lon, name: wxPlace(lat, lon) }); return showInfo({ name: wxPlace(lat, lon), txt: 'Tohle místo leží na pevnině. Ťukni na moře a uvidíš teplotu vody, vlny, příliv a hloubku.', note: '', facts: [] }); }
  mapSelect({ lat, lon, name: title });
  const mine = [...(dep && !dep.land ? [['Hloubka', 'asi ' + num(ocM(dep.m)) + ' m']] : []), ...(val == null ? [] : f === 'voda' ? [['Teplota hladiny ' + fmtD2.format(new Date(oc.cur.day + 'T12:00Z')), wxT1(val)]] : f === 'odch' ? [['Proti normálu ' + fmtD2.format(new Date(oc.cur.day + 'T12:00Z')), Math.abs(val) < .25 ? 'skoro přesně normál' : 'o ' + dec1(Math.abs(val)) + ' °C ' + (val > 0 ? 'teplejší' : 'chladnější')]] : [['Mořský led ' + fmtD2.format(new Date(oc.cur.day + 'T12:00Z')), val >= 15 ? 'pokrývá asi ' + Math.round(val) + ' % hladiny' : 'žádný']])];
  showInfo({ ...base, txt: 'Stahuji údaje o moři v tomhle místě…', note: '', facts: mine });
  fetch('https://marine-api.open-meteo.com/v1/marine?latitude=' + lat.toFixed(3) + '&longitude=' + lon.toFixed(3) + '&current=sea_surface_temperature,wave_height,wave_period&hourly=sea_level_height_msl&forecast_days=3&timezone=auto', { signal: AbortSignal.timeout(20000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
    if (tok !== wx.tap || !info || !info.wxAt) return;
    const c = d.current || {}, now = Date.parse(c.time + 'Z') || Date.now(), tide = d.hourly && d.hourly.sea_level_height_msl.some(x => x != null) ? ocTide(d.hourly, now) : null, hm = ms => new Date(ms).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }), facts = [];
    if (c.sea_surface_temperature != null) facts.push(['Teplota vody teď', wxT1(c.sea_surface_temperature)]);
    if (c.wave_height != null) facts.push(['Vlny teď', 'vysoké ' + dec1(c.wave_height) + ' m' + (c.wave_period != null ? ', jedna za ' + Math.round(c.wave_period) + ' s' : '')]);
    if (tide) { facts.push(['Rozdíl přílivu a odlivu', tide.range < .1 ? 'neznatelný' : dec1(tide.range) + ' m'], ['Hladina teď', tide.rising ? 'stoupá' : 'klesá']); if (tide.range >= .1) { if (tide.high) facts.push(['Nejbližší vrchol přílivu', hm(tide.high)]); if (tide.low) facts.push(['Nejbližší dno odlivu', hm(tide.low)]); } }
    if (!facts.length) return showInfo({ ...base, txt: 'Pro tohle místo model moře údaje nemá. Zkus bod dál od břehu.', note: '', facts: mine });
    const txt = (c.sea_surface_temperature != null ? 'Voda tu má teď ' + wxT1(c.sea_surface_temperature) + (c.wave_height != null ? ' a vlny jsou vysoké ' + dec1(c.wave_height) + ' m. ' : '. ') : '') + (tide ? tide.range < .1 ? 'Příliv a odliv tu skoro není znát.' : 'Hladina tu během dne kolísá asi o ' + dec1(tide.range) + ' m, právě ' + (tide.rising ? 'stoupá' : 'klesá') + '.' : '');
    showInfo({ ...base, txt, graf: tide ? ocTideChart(d.hourly, now) : null, grafT: tide ? 'Výška hladiny na tři dny v metrech proti střední hladině moří. Vlny křivky jsou hlavně příliv a odliv, trochu ji mění i tlak vzduchu a proudy.' : '', facts: [...facts, ...mine], chips: [['Příliv a odliv: proč moře stoupá a klesá', () => openTopic('priliv-a-odliv')]], chipsTitle: 'Přečíst víc',
      note: 'Časy jsou v místním čase toho místa. Teplotu, vlny a výšku hladiny počítají modely moře (Open-Meteo Marine), nejsou to měření a nehodí se pro plavbu. ' + (dep && !dep.land ? 'Hloubka: ETOPO1 (NOAA), nejhlubší bod pole o straně čtvrt stupně.' : '') });
  }).catch(() => { if (tok === wx.tap && info && info.wxAt) showInfo({ ...base, txt: 'Údaje o moři v tomhle místě se nepodařilo stáhnout. Zkus to za chvíli znovu.', note: '', facts: mine }); });
}

/* ---------- krok scény (volá wxStep, když je otevřená záložka Oceány) ---------- */
function ocStep(now) {
  ocLast(); ocPalLoad(); ocDepthLoad(); const f = wxFill(); wxBall.visible = wxG.visible = false; if (lay.prikopy !== (f === 'hloubka' ? 1 : 0)) ocLays();
  if (f === 'hloubka') { ocU.kind.value = 2; ocU.map.value = oc.depTx; ocBall.visible = !!oc.depTx; return; }
  if (!f) { ocBall.visible = false; return; }
  const day = ocDay(); if (day !== oc.want) { oc.want = day; oc.wantAt = now; } // při běžícím čase počkat, až se datum ustálí
  const e = oc.img.get(f + day); if (!e && oc.pal && (now - oc.wantAt > 500 || !oc.cur)) ocImage(f, day);
  if (e && e !== oc.cur) { oc.cur = e; oc.curAt = now; if (!info) { card(baseCard()); acts(); } } else if (oc.cur && oc.cur.fill !== f) oc.cur = null;
  if (oc.play && e && oc.cur === e && now - oc.curAt > 1300) { if (--oc.play) { const t = new Date(simMs); simMs = Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), 12); } else { simMs = Date.now(); acts(); } }
  ocU.kind.value = 1; if (oc.cur) ocU.map.value = oc.cur.tx; ocBall.visible = !!oc.cur;
}
WX_TABS.more = { card: ocCard, legend: ocLegend, acts: ocActs, chip: ocChip, tap: ocTap, step: ocStep };
// záložka Oceány kapitoly Země, hned za Počasí a podnebí
{ const b = pill('Oceány', () => wxOpen('more'), false); b.id = 'sub-more'; b.dataset.kap = KAP.findIndex(k => k.slug === 'domov'); $('#sub-wx').after(b); }
