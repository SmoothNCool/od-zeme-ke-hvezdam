// Slunce dnes: záložka kapitoly Slunce a planety (vlastní pohled slunce). Skutečné poslední snímky Slunce a měření kosmického počasí.
// Vše poskytuje NOAA SWPC (services.swpc.noaa.gov): snímky z družic SDO (NASA), GOES (NOAA) a SOHO (ESA a NASA), oblasti se skvrnami, erupce, sluneční vítr a index Kp.
// Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
const SL_API = 'https://services.swpc.noaa.gov/';
// R1 = poloměr Slunce jako díl poloviny šířky snímku, když je Země od Slunce 1 au; half = snímek bez měřítka Slunce (koronograf); cut = kde se snímek plynule ořízne, aby zmizel popisek v rohu
const SL_IMG = {
  k195: { tab: 'Koróna', url: 'images/animations/suvi/primary/195/latest.png', R1: .5998, cut: [1.34, 1.47], who: 'družice GOES (NOAA), přístroj SUVI, vlnová délka 19,5 nm' },
  k304: { tab: 'Chromosféra', url: 'images/animations/suvi/primary/304/latest.png', R1: .5998, cut: [1.34, 1.47], who: 'družice GOES (NOAA), přístroj SUVI, vlnová délka 30,4 nm' },
  hmi: { tab: 'Skvrny', url: 'images/animations/sdo-hmii/latest.jpg', R1: .8897, cut: [1.003, 1.012], who: 'družice SDO (NASA), přístroj HMI' },
  c3: { tab: 'Okolí Slunce', url: 'images/animations/lasco-c3/latest.jpg', half: 1.55, cut: [.92, .95], who: 'sonda SOHO (ESA a NASA), koronograf LASCO C3' },
};
const sl = { img: 'k195', tex: {}, busy: '', failAt: 0, msg: '', at: 0, regs: [], day: '', flares: null, kp: null, wind: null, ova: null, cyc: null };
const slAu = ms => { const g = rad(357.529 + .98560028 * (ms - J2000) / 864e5); return 1.00014 - .01671 * Math.cos(g) - .00014 * Math.cos(2 * g); }; // vzdálenost Země od Slunce v au
const slB0 = ms => Math.asin(Math.sin(rad(7.25)) * Math.sin(sunLamAt(ms) - rad(75.8))); // o kolik je k Zemi přikloněný severní pól Slunce
// poloha na kotouči v poloměrech Slunce: šířka, délka od středu kotouče k západu, sklon osy; sever je nahoře a západ vpravo, jak Slunce vidíme ze severní polokoule Země
const slPos = (lat, lonW, b0) => { const la = rad(lat), lo = rad(lonW); return [Math.sin(lo) * Math.cos(la), Math.sin(la) * Math.cos(b0) - Math.cos(la) * Math.cos(lo) * Math.sin(b0)]; };
console.assert(Math.abs(slAu(Date.UTC(2026, 0, 3)) - .9833) < .001 && Math.abs(slAu(Date.UTC(2026, 6, 5)) - 1.0167) < .001, 'slAu: přísluní v lednu, odsluní v červenci');
console.assert(Math.abs(slB0(Date.UTC(2026, 8, 8)) - rad(7.25)) < rad(.2) && Math.abs(slB0(Date.UTC(2026, 11, 7))) < rad(.4), 'slB0: v září je k nám přikloněný severní pól, začátkem prosince žádný');
console.assert(slPos(18, -11, 0)[0] < 0 && slPos(18, -11, 0)[1] > 0 && slPos(-18, 43, 0)[0] > 0, 'slPos: východ vlevo, sever nahoře');

/* ---------- scéna: snímek jako kotouč o poloměru 1, Země ve stejném měřítku a značky aktivních oblastí ---------- */
const slU = { map: { value: null }, c0: { value: 1 }, c1: { value: 1 }, tint: { value: 0 } };
const slDisc = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: slU,
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  /* tint: černobílý snímek ve viditelném světle se obarví do žluta a zvýší se mu kontrast, ať jsou skvrny vidět */
  fragmentShader: 'uniform sampler2D map;uniform float c0,c1,tint;varying vec2 u;void main(){float r=length(u-0.5)*2.0;vec3 t=texture2D(map,u).rgb;if(tint>0.5){float g=clamp((t.r-0.12)*1.75,0.0,1.0);t=vec3(pow(g,0.8),pow(g,1.25)*0.92,pow(g,2.6)*0.55);}gl_FragColor=vec4(t*(1.0-smoothstep(c0,c1,r)),1.0);}' }));
slDisc.visible = false; gH.add(slDisc);
const slEarth = new THREE.Mesh(new THREE.CircleGeometry(1 / 109.2, 24), basic(0x4a90d9)); slEarth.position.set(1.3, -1.1, .01); gH.add(slEarth);
const slFar = () => !!SL_IMG[sl.img].half, slSeen = () => L.id === 'slunce' && slDisc.visible;
label('Země ve stejném měřítku', slEarth, .03, () => L.id === 'slunce' && (sl.view === 'model' || slDisc.visible && !slFar()), () => showInfo({ name: 'Země vedle Slunce', txt: 'Modrá tečka je Země ve stejném měřítku jako Slunce na snímku. Do průměru Slunce by se vešlo 109 Zemí vedle sebe a do jeho objemu víc než milion.', note: 'Jen velikost je ve správném poměru. Vzdálenost ne: Země je od Slunce asi 107 slunečních průměrů daleko, na obrazovku by se nevešla.', facts: [['Průměr Slunce', 'asi 1,39 milionu km'], ['Průměr Země', '12 742 km'], ['Vzdálenost Země od Slunce', '150 milionů km']] }));
const slMid = new THREE.Object3D(); gH.add(slMid);
label('Slunce je schované za clonou', slMid, .12, () => slSeen() && slFar());
const slMarks = Array.from({ length: 14 }, () => {
  const o = new THREE.Mesh(new THREE.RingGeometry(.04, .047, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 })), m = { o, reg: null }; o.visible = false; gH.add(o);
  m.l = label('', o, .05, () => slSeen() && !slFar() && !!m.reg, () => slRegion(m.reg)); return m;
});
function slPlace() { // oblasti se od času zprávy pootočily se Sluncem: asi o 13,2° za den k západu
  const now = Date.now(), b0 = slB0(now), turn = sl.day ? (now - Date.parse(sl.day) - 864e5) / 864e5 * 13.2 : 0, list = sl.regs.filter(r => Math.abs(r.lon + turn) < 85);
  slMarks.forEach((m, i) => {
    const r = list[i] || null; m.reg = r; m.o.visible = !!r && !slFar(); if (!r) return;
    const [x, y] = slPos(r.lat, r.lon + turn, b0); m.o.position.set(x, y, .01);
    if (m.l.el.textContent !== String(r.n)) { m.l.el.textContent = r.n; m.l.el.setAttribute('aria-label', 'Aktivní oblast ' + r.n); m.l.w = 0; }
  });
}

/* ---------- snímek: poslední zveřejněný, znovu se stahuje nejdřív po deseti minutách ---------- */
function slApply() {
  const im = SL_IMG[sl.img], t = sl.tex[sl.img]; if (!t) { slDisc.visible = false; slMarks.forEach(m => m.o.visible = false); return; }
  const R = im.half ? 1 : im.R1 / slAu(Date.now()), half = im.half || 1 / R; // Slunce má ve scéně vždy poloměr 1, i když je na snímcích různě velké
  slU.map.value = t.tx; slU.tint.value = sl.img === 'hmi' ? 1 : 0; slU.c0.value = im.cut[0] * R; slU.c1.value = im.cut[1] * R; slDisc.scale.setScalar(half); slDisc.visible = true; slEarth.visible = !im.half; slPlace();
}
function slImage() {
  const k = sl.img, im = SL_IMG[k], stamp = Math.floor(Date.now() / 6e5), have = sl.tex[k];
  if (have && have.stamp === stamp || sl.busy || Date.now() - sl.failAt < 3e4) return;
  sl.busy = k; if (!have) sl.msg = 'Stahuji snímek Slunce…'; const url = SL_API + im.url + '?' + stamp;
  loader.load(url, tx => {
    tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.generateMipmaps = false; if (have) have.tx.dispose();
    const t = sl.tex[k] = { tx, stamp, when: 0 }; sl.busy = ''; sl.msg = ''; if (sl.img === k) slApply();
    fetch(url, { method: 'HEAD' }).then(r => { t.when = Date.parse(r.headers.get('last-modified')) || 0; }).catch(() => {}); // kdy NOAA snímek zveřejnila
  }, undefined, () => { sl.busy = ''; sl.failAt = Date.now(); sl.msg = have ? '' : 'Snímek Slunce se teď nepodařilo stáhnout. Zkusím to znovu.'; });
}

/* ---------- měření: oblasti se skvrnami, erupce, index Kp a sluneční vítr ---------- */
const slJson = path => fetch(SL_API + path, { signal: AbortSignal.timeout(25000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
function slRegs(rows) { // poslední denní zpráva; poloha je zapsaná jako N18E11 (18° severně, 11° východně od středu kotouče), oblasti za okrajem mají hvězdičku a vynechají se
  const day = rows.reduce((d, r) => r.observed_date > d ? r.observed_date : d, '');
  return { day, regs: rows.filter(r => r.observed_date === day).map(r => { const m = /^([NS])(\d+)([EW])(\d+)$/.exec(r.location || ''); return m && { n: r.region, lat: (m[1] === 'N' ? 1 : -1) * m[2], lon: (m[3] === 'W' ? 1 : -1) * m[4], spots: r.number_spots || 0, area: r.area || 0, mag: r.mag_class || '', c: r.c_flare_probability, m: r.m_flare_probability, x: r.x_flare_probability, first: r.first_date }; }).filter(Boolean).sort((a, b) => b.area - a.area) };
}
console.assert((r => r.day === '2026-12-16' && r.regs.length === 1 && r.regs[0].lat === -18 && r.regs[0].lon === -43)(slRegs([{ observed_date: '2026-12-15', region: 1, location: 'N01W01' }, { observed_date: '2026-12-16', region: 4593, location: 'S18E43', area: 20 }, { observed_date: '2026-12-16', region: 4591, location: 'N18W0*' }])), 'slRegs');
function slLoad() {
  sl.at = Date.now();
  Promise.allSettled([slJson('json/solar_regions.json'), slJson('json/goes/primary/xray-flares-7-day.json'), slJson('products/noaa-planetary-k-index-forecast.json'), slJson('products/geospace/propagated-solar-wind-1-hour.json')]).then(([r, f, k, w]) => {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) { const x = slRegs(r.value); sl.day = x.day; sl.regs = x.regs; }
    if (f.status === 'fulfilled' && Array.isArray(f.value)) sl.flares = f.value.filter(x => x.max_xrlong > 0 && x.max_class).map(x => ({ t: Date.parse(x.max_time), f: x.max_xrlong, c: x.max_class }));
    if (k.status === 'fulfilled' && Array.isArray(k.value)) sl.kp = k.value.filter(x => x.kp != null).map(x => ({ t: Date.parse(x.time_tag + 'Z'), kp: +x.kp, fc: x.observed === 'predicted' }));
    if (w.status === 'fulfilled' && Array.isArray(w.value)) { const h = w.value[0], row = w.value.slice(1).reverse().find(x => x[h.indexOf('speed')] != null); if (row) sl.wind = Object.fromEntries(h.map((key, i) => [key, row[i]])); }
    if ($('#tedSlunce')) $('#tedSlunce').textContent = slLine();
    slPlace(); slModelSpots(); if (L.id === 'slunce' && !info) card(baseCard());
  });
}
const SL_KP = ['klid', 'klid', 'klid', 'mírný neklid', 'zvýšená aktivita', 'slabá bouře', 'střední bouře', 'silná bouře', 'velmi silná bouře', 'mimořádně silná bouře'];
const SL_CLS = { A: 'velmi slabá', B: 'velmi slabá', C: 'slabá', M: 'střední', X: 'silná' };
const slKp = v => String(Math.round(v)) + ' z 9, ' + SL_KP[Math.max(0, Math.min(9, Math.round(v)))], slCls = c => 'třída ' + c.replace('.', ',') + ', ' + (SL_CLS[c[0]] || '');
const slKpNow = () => { const o = (sl.kp || []).filter(x => !x.fc); return o.length ? o[o.length - 1].kp : null; };
const slKpAhead = h => (sl.kp || []).filter(x => x.fc && x.t > Date.now() - 108e5 && x.t < Date.now() + h * 36e5).reduce((a, x) => a && a.kp >= x.kp ? a : x, null); // nejvyšší předpověděné Kp v nejbližších h hodinách
const slTop = h => (sl.flares || []).filter(x => x.t > Date.now() - h * 36e5).reduce((a, x) => a && a.f >= x.f ? a : x, null);
const slLine = () => { const n = sl.regs.filter(r => r.spots > 0).length, t = slTop(24); return 'Slunce dnes' + (!sl.day ? '' : ': ' + (n ? n + (n === 1 ? ' skupina' : n < 5 ? ' skupiny' : ' skupin') + ' skvrn' : 'bez skvrn') + (t ? ', ' + (SL_CLS[t.c[0]] || '') + ' erupce' : '')); }; // řádek Právě teď v přehledu
function slAuroraCz() { // co čekat v Česku podle nejvyššího Kp teď a v nejbližších 24 hodinách
  const now = slKpNow(), a = slKpAhead(24), v = Math.round(Math.max(now == null ? 0 : now, a ? a.kp : 0)); if (now == null && !a) return '';
  return v >= 8 ? 'možná, při jasné a tmavé obloze i pouhým okem' : v >= 7 ? 'možná nízko nad severním obzorem, spíš na fotografiích' : v >= 5 ? 'málo pravděpodobná, vidět bývá na severu Evropy' : 'nepravděpodobná';
}

/* ---------- grafy do karty ---------- */
const slEl = (tag, at, text) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; return e; };
const SL_DAYS = ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'];
function slDayTicks(svg, t0, t1, X, y0, y1, utc) { // svislé čáry o půlnoci našeho času a zkratky dnů pod osou; utc = časy jsou místní čas jiného místa zapsaný jako UTC
  const d = new Date(t0); if (utc) d.setUTCHours(24, 0, 0, 0); else d.setHours(24, 0, 0, 0);
  for (; d.getTime() < t1; d.setTime(d.getTime() + 864e5)) { const x = X(d.getTime()); svg.append(slEl('line', { x1: x, x2: x, y1: y0, y2: y1, class: 'grid' })); if (X(d.getTime() + 432e5) < X(t1)) svg.append(slEl('text', { x: X(d.getTime() + 432e5), y: y1 + 13, 'text-anchor': 'middle', class: 'tM' }, SL_DAYS[utc ? d.getUTCDay() : d.getDay()])); }
}
function slFlareChart() { // každá erupce je čárka v čase svého vrcholu; svislá osa je desetinásobná, každá třída je desetkrát silnější než předchozí
  const Wd = 320, Hd = 150, L0 = 20, R0 = 314, T0 = 8, B0 = 128, t1 = Date.now(), t0 = t1 - 7 * 864e5, X = t => L0 + (t - t0) / (t1 - t0) * (R0 - L0), Y = f => B0 - (Math.log10(Math.max(1e-7, Math.min(1e-3, f))) + 7) / 4 * (B0 - T0);
  const list = sl.flares.filter(x => x.t > t0), top = slTop(168), svg = slEl('svg', { viewBox: `0 0 ${Wd} ${Hd}`, role: 'img', class: 'wxDia slCh', 'aria-label': 'Erupce za posledních 7 dní: celkem ' + list.length + (top ? ', nejsilnější třídy ' + top.c.replace('.', ',') : '') + '.' });
  slDayTicks(svg, t0, t1, X, T0, B0);
  'BCMX'.split('').forEach((c, i) => svg.append(slEl('line', { x1: L0, x2: R0, y1: Y(10 ** (i - 7)), y2: Y(10 ** (i - 7)), class: i ? 'grid' : 'zero' }), slEl('text', { x: L0 - 5, y: Y(10 ** (i - 6.5)) + 3.5, 'text-anchor': 'end', class: 'tT' }, c)));
  for (const x of list) { const col = { M: '#f5a83a', X: '#ff5a3c', C: '#f6e04a' }[x.c[0]] || '#8fa3b8'; svg.append(slEl('line', { x1: X(x.t), x2: X(x.t), y1: B0, y2: Y(x.f), stroke: col, 'stroke-width': 1.6 }), slEl('circle', { cx: X(x.t), cy: Y(x.f), r: 2.4, fill: col })); }
  return svg;
}
function slKpChart() { // sloupec = tři hodiny; bledé sloupce jsou předpověď
  const Wd = 320, Hd = 150, L0 = 20, R0 = 314, T0 = 8, B0 = 128, now = Date.now(), rows = sl.kp.filter(x => x.t > now - 2.5 * 864e5), t0 = rows[0].t, t1 = rows[rows.length - 1].t + 108e5, X = t => L0 + (t - t0) / (t1 - t0) * (R0 - L0), Y = v => B0 - v / 9 * (B0 - T0), bw = (R0 - L0) / ((t1 - t0) / 108e5);
  const a = slKpAhead(72), svg = slEl('svg', { viewBox: `0 0 ${Wd} ${Hd}`, role: 'img', class: 'wxDia slCh', 'aria-label': 'Index Kp: teď ' + (slKpNow() == null ? 'neznámý' : Math.round(slKpNow())) + (a ? ', nejvyšší v předpovědi na 3 dny ' + Math.round(a.kp) : '') + '. Od hodnoty 5 jde o geomagnetickou bouři.' });
  slDayTicks(svg, t0, t1, X, T0, B0);
  for (const v of [0, 3, 5, 7, 9]) svg.append(slEl('line', { x1: L0, x2: R0, y1: Y(v), y2: Y(v), class: v === 5 ? 'zero' : 'grid' }), slEl('text', { x: L0 - 5, y: Y(v) + 3.5, 'text-anchor': 'end', class: 'tT' }, String(v)));
  for (const x of rows) svg.append(slEl('rect', { x: X(x.t) + .5, y: Y(x.kp), width: Math.max(1, bw - 1), height: Math.max(1, B0 - Y(x.kp)), fill: x.kp >= 4.67 ? '#ff5a3c' : x.kp >= 3.67 ? '#f6e04a' : '#5cb85c', opacity: x.fc ? .45 : 1 }));
  svg.append(slEl('line', { x1: X(now), x2: X(now), y1: T0, y2: B0, class: 'now' }), slEl('text', { x: X(now) + 3, y: T0 + 8, class: 'tM' }, 'teď'), slEl('text', { x: R0, y: Y(5) - 3, 'text-anchor': 'end', class: 'tM' }, 'bouře'));
  return svg;
}
function slCycleChart(c) { // měsíční číslo skvrn od roku 1997, silná čára je vyhlazený průměr, čárkovaně předpověď
  const Wd = 320, Hd = 150, L0 = 26, R0 = 314, T0 = 8, B0 = 128, y0 = 1997, y1 = Math.ceil(c.pred.length ? c.pred[c.pred.length - 1][0] : c.obs[c.obs.length - 1][0]) + 1, top = Math.ceil(Math.max(...c.obs.map(x => x[1])) / 50) * 50, X = y => L0 + (y - y0) / (y1 - y0) * (R0 - L0), Y = v => B0 - v / top * (B0 - T0), path = a => a.map(([y, v]) => X(y).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ');
  const svg = slEl('svg', { viewBox: `0 0 ${Wd} ${Hd}`, role: 'img', class: 'wxDia slCh', 'aria-label': 'Číslo slunečních skvrn od roku 1997: maxima kolem let ' + c.peaks.map(p => Math.round(p[0])).join(', ') + '.' });
  for (let v = 0; v <= top; v += 50) svg.append(slEl('line', { x1: L0, x2: R0, y1: Y(v), y2: Y(v), class: v ? 'grid' : 'zero' }), slEl('text', { x: L0 - 4, y: Y(v) + 3.5, 'text-anchor': 'end', class: 'tT' }, String(v)));
  for (let y = 2000; y < y1; y += 5) svg.append(slEl('line', { x1: X(y), x2: X(y), y1: T0, y2: B0, class: 'grid' }), slEl('text', { x: X(y), y: B0 + 13, 'text-anchor': 'middle', class: 'tM' }, String(y)));
  svg.append(slEl('polyline', { points: path(c.obs), class: 'thin' }), slEl('polyline', { points: path(c.sm), class: 'temp' }), slEl('polyline', { points: path(c.pred), class: 'temp dash' }));
  return svg;
}

/* ---------- karty ---------- */
const SL_TXT = {
  hmi: 'Takhle vypadá Slunce právě teď ve viditelném světle. Snímek je černobílý, žlutou barvu mu dodal počítač. Tmavé tečky jsou sluneční skvrny. Jsou to místa se silným magnetickým polem, která jsou chladnější než okolí, a proto vypadají tmavě. Ke kraji kotouč tmavne, protože se tam díváme šikmo do vyšších a chladnějších vrstev. Čísla označují aktivní oblasti, ťukni na ně.',
  k195: 'Slunce právě teď v ultrafialovém světle, které oko nevidí. Snímek ukazuje korónu, vnější atmosféru Slunce horkou přes milion stupňů. Jasná místa jsou aktivní oblasti, kde magnetické pole drží horký plyn ve smyčkách. Tmavé plochy jsou koronální díry, ze kterých proudí rychlý sluneční vítr. Barvu snímku dodal počítač.',
  k304: 'Ultrafialový snímek chladnější vrstvy sluneční atmosféry těsně nad povrchem, které se říká chromosféra. Plyn tu má desítky tisíc stupňů. Na okraji kotouče bývají vidět protuberance, oblaka plynu, která nad povrchem drží magnetické pole. Barvu snímku dodal počítač.',
  c3: 'Koronograf zakrývá Slunce clonou, aby vyniklo jeho slabě zářící okolí. Bílý kroužek uprostřed ukazuje, jak velké je Slunce za clonou. Světlé paprsky jsou proudy plynu, který ze Slunce odtéká jako sluneční vítr. Když Slunce vyvrhne oblak plynu, je tu vidět jako rozpínající se bublina. Tečky v pozadí jsou hvězdy, tmavý pruh je držák clony. Barvu snímku dodal počítač.',
};
function slCard() {
  const im = SL_IMG[sl.img], top = slTop(24), kp = slKpNow(), cz = slAuroraCz(), spots = sl.regs.filter(r => r.spots > 0).length, facts = [];
  if (sl.day) facts.push(['Oblastí se skvrnami na přivrácené straně', String(spots)]);
  if (sl.flares) facts.push(['Nejsilnější erupce za 24 hodin', top ? slCls(top.c) : 'žádná']);
  if (sl.wind) facts.push(['Sluneční vítr u Země', num(Math.round(sl.wind.speed)) + ' km/s']);
  if (kp != null) facts.push(['Neklid magnetického pole Země (Kp)', slKp(kp)]);
  if (cz) facts.push(['Polární záře v Česku', cz]);
  const today = [sl.day ? spots + (spots === 1 ? ' oblast' : spots >= 2 && spots <= 4 ? ' oblasti' : ' oblastí') + ' se skvrnami' : '', sl.flares ? (top ? 'nejsilnější erupce za 24 hodin třídy ' + top.c.replace('.', ',') : 'za 24 hodin žádná erupce') : '', sl.wind ? 'sluneční vítr ' + num(Math.round(sl.wind.speed)) + ' km/s' : '', cz ? 'polární záře v Česku ' + cz.split(',')[0] : ''].filter(Boolean).join(', '); /* dnešní stav je první věta, ať je vidět i ve sbalené kartě */
  return { name: 'Slunce dnes', txt: (today ? 'Dnes: ' + today + '. ' : '') + SL_TXT[sl.img], note: 'Snímek: ' + im.who + '. Snímky i měření poskytuje NOAA Space Weather Prediction Center.' + (sl.at && !facts.length ? ' Dnešní měření se zatím nepodařilo stáhnout.' : ''), facts };
}
const slChip = () => { const t = sl.tex[sl.img]; return info || sl.view === 'model' ? '' : sl.msg || (t && t.when ? 'Snímek zveřejněný ' + fmtDT2.format(t.when) : ''); };
const SL_MAG = [['D', 'velmi složité, opačné póly těsně u sebe (delta)'], ['G', 'složité, póly promíchané (gama)'], ['B', 'dva opačné póly vedle sebe (beta)'], ['A', 'jednoduché, jeden pól (alfa)']];
function slRegion(r) {
  const mag = SL_MAG.find(m => r.mag.toUpperCase().includes(m[0])), km = r.area * 3.04, lat = Math.abs(r.lat) + '° ' + (r.lat >= 0 ? 'severně' : 'jižně') + ' od rovníku Slunce', pct = v => v == null ? '?' : v + ' %';
  showInfo({ name: 'Aktivní oblast ' + r.n, open: true,
    txt: 'Aktivní oblast je místo, kde z nitra Slunce vystupuje silné magnetické pole. Ve viditelném světle v ní bývají skvrny, v ultrafialovém jasně září. Právě nad aktivními oblastmi vznikají erupce. Oblasti se číslují v pořadí, jak se objevují, tahle má číslo ' + r.n + '.',
    note: 'Slunce se otáčí, při pohledu ze Země jednou asi za 27 dní. Oblast proto každý den popojde zhruba o 13° k pravému okraji kotouče. Cesta přes celý kotouč trvá necelé dva týdny. Značka na snímku je přibližná. Zdroj: denní zpráva NOAA SWPC.',
    facts: [['Kde je', lat], ['Počet skvrn', r.spots ? String(r.spots) : 'žádné, jen jasná oblast'], ...(r.area ? [['Plocha skvrn', 'asi ' + num(Math.round(km)) + ' milionů km²' + (r.area >= 84 ? ', asi ' + dec1(r.area / 168).replace(/,0$/, '') + '× povrch Země' : '')]] : []), ...(mag ? [['Magnetické pole', mag[1]]] : []), ['Šance na erupci do 24 hodin', 'slabou (C) ' + pct(r.c) + ', střední (M) ' + pct(r.m) + ', silnou (X) ' + pct(r.x)], ...(r.first ? [['Poprvé zaznamenána', fmtD.format(Date.parse(r.first + 'Z'))]] : [])] });
}
const slMore = (text, slug) => ({ chips: [[text, () => openTopic(slug)]], chipsTitle: 'Přečíst víc' });
function slFlares() {
  const d = sl.flares, top = d && slTop(24), week = d && slTop(168), big = d ? d.filter(x => x.t > Date.now() - 7 * 864e5 && 'MX'.includes(x.c[0])).length : 0;
  showInfo({ name: 'Sluneční erupce', open: true, ...slMore('Slunce, naše hvězda', 'slunce'), graf: d ? slFlareChart() : null, grafT: d ? 'Erupce za posledních 7 dní. Čím výš čárka sahá, tím byla erupce silnější.' : '',
    txt: 'Sluneční erupce je náhlý výbuch v atmosféře Slunce nad aktivní oblastí. Během minut až hodin uvolní obrovské množství energie jako záblesk světla, rentgenového a ultrafialového záření. K Zemi záblesk doletí za 8 minut. Síla erupcí se značí písmeny A, B, C, M a X a každá další třída je desetkrát silnější.',
    note: (d ? '' : 'Dnešní měření erupcí se nepodařilo stáhnout. ') + 'Erupce měří družice GOES (NOAA) podle rentgenového záření Slunce. Atmosféra Země tohle záření pohltí, takže lidem na zemi neublíží. Silné erupce ale na osvětlené straně Země ruší krátkovlnné rádiové spojení.',
    facts: d ? [['Nejsilnější za 24 hodin', top ? slCls(top.c) + ', ' + fmtDT2.format(top.t) : 'žádná'], ['Nejsilnější za 7 dní', week ? slCls(week.c) + ', ' + fmtDT2.format(week.t) : 'žádná'], ['Erupcí za 7 dní', String(d.filter(x => x.t > Date.now() - 7 * 864e5).length) + ', z toho středních a silných ' + big]] : [] });
}
function slWind() {
  const w = sl.wind, days = w && 149.6e6 / w.speed / 86400;
  showInfo({ name: 'Sluneční vítr', open: true, ...slMore('Heliosféra: kam až vítr dosáhne', 'heliosfera'),
    txt: 'Ze Slunce neustále proudí do všech stran řídký plyn z nabitých částic, hlavně protonů a elektronů. Říká se mu sluneční vítr. Cesta k Zemi mu trvá obvykle dva až pět dní. Před větrem nás chrání magnetické pole Země. Vítr ale tohle pole rozkolísá a dodává energii polární záři.',
    note: (w ? '' : 'Dnešní měření slunečního větru se nepodařilo stáhnout. ') + 'Vítr měří družice asi 1,5 milionu km od Země směrem ke Slunci. Odtud k nám doletí za 15 až 60 minut, proto slouží jako včasná výstraha. Když magnetické pole větru míří k jihu, snáz se propojí s polem Země a polární záře zesílí. Zdroj: NOAA SWPC.',
    facts: w ? [['Rychlost teď', num(Math.round(w.speed)) + ' km/s, tedy ' + dec1(w.speed * 3600 / 1e6) + ' milionu km/h'], ['Touhle rychlostí trvá cesta ze Slunce k Zemi', dec1(days) + ' dne'], ...(w.density != null ? [['Hustota', dec1(w.density) + ' částice v cm³']] : []), ...(w.bz != null ? [['Magnetické pole větru', 'míří k ' + (w.bz < 0 ? 'jihu' : 'severu') + (w.bt != null ? ', síla ' + dec1(w.bt) + ' nT' : '')]] : []), ['Obvyklá rychlost', '300 až 800 km/s']] : [['Obvyklá rychlost', '300 až 800 km/s']] });
}
function slOvation(d) { // model OVATION: pravděpodobnost záře pro každý stupeň šířky a délky; vezme se náš poledník
  const lon = ((Math.round(HOME[1]) % 360) + 360) % 360, col = d.coordinates.filter(c => c[0] === lon && c[1] > 0), at = col.find(c => c[1] === Math.round(HOME[0])), seen = col.filter(c => c[2] >= 10).map(c => c[1]);
  return { here: at ? at[2] : 0, south: seen.length ? Math.min(...seen) : null };
}
console.assert((o => o.here === 3 && o.south === 64)(slOvation({ coordinates: [[Math.round(HOME[1]), Math.round(HOME[0]), 3], [Math.round(HOME[1]), 64, 12], [Math.round(HOME[1]), 70, 40], [Math.round(HOME[1]) + 1, 30, 90], [Math.round(HOME[1]), -70, 50]] })), 'slOvation');
function slAurora() {
  const kp = slKpNow(), a = slKpAhead(72), cz = slAuroraCz(), o = sl.ova;
  if (!o && !sl.ovaBusy) { sl.ovaBusy = true; slJson('json/ovation_aurora_latest.json').then(d => { sl.ova = slOvation(d); if (info && info.name === 'Polární záře dnes') slAurora(); }).catch(() => {}).finally(() => { sl.ovaBusy = false; setTimeout(() => { sl.ova = null; }, 6e5); }); }
  showInfo({ name: 'Polární záře dnes', open: true, ...slMore('Polární záře: jak vzniká', 'polarni-zare'), graf: sl.kp ? slKpChart() : null, grafT: sl.kp ? 'Index Kp po třech hodinách: poslední dva dny a předpověď na tři dny (bledé sloupce).' : '',
    txt: 'Polární záři rozsvěcují nabité částice, které rozbouřené magnetické pole Země urychlí a svede k pólům. Energii k tomu dodává sluneční vítr. Částice vysoko nad zemí narážejí do vzduchu a ten začne svítit, nejčastěji zeleně. Čím je magnetické pole Země rozbouřenější, tím dál od pólů je záře vidět. Neklid pole udává index Kp od 0 do 9.',
    note: (sl.kp ? '' : 'Dnešní hodnoty indexu Kp se nepodařilo stáhnout. ') + 'Od Kp 5 jde o geomagnetickou bouři. Záře je vidět jen za tmy a jasné oblohy, nejlíp daleko od světel měst. Index a předpověď: NOAA SWPC, pravděpodobnost záře z modelu OVATION.',
    facts: [...(kp != null ? [['Index Kp teď', slKp(kp)]] : []), ...(a ? [['Nejvyšší Kp v předpovědi na 3 dny', slKp(a.kp) + ', ' + fmtDT2.format(a.t)]] : []), ...(cz ? [['Záře v Česku nejbližší noc', cz]] : []), ...(o ? [['Kam až teď záře na našem poledníku sahá', o.south == null ? 'nikam, je slabá' : 'asi k ' + o.south + '° severní šířky'], ['Pravděpodobnost záře nad Českem teď', o.here + ' %']] : [])] });
}
function slCycle() {
  const c = sl.cyc;
  if (!c && !sl.cycBusy) { sl.cycBusy = true; Promise.all([slJson('json/solar-cycle/observed-solar-cycle-indices.json'), slJson('json/solar-cycle/predicted-solar-cycle.json').catch(() => [])]).then(([o, p]) => {
    const yr = s => +s.slice(0, 4) + (+s.slice(5, 7) - .5) / 12, rows = o.filter(x => x['time-tag'] >= '1997-01'), obs = rows.filter(x => x.observed_swpc_ssn >= 0).map(x => [yr(x['time-tag']), x.observed_swpc_ssn, x['time-tag']]), sm = rows.filter(x => x.smoothed_swpc_ssn >= 0).map(x => [yr(x['time-tag']), x.smoothed_swpc_ssn, x['time-tag']]);
    const peaks = [[1997, 2006], [2006, 2017], [2017, 2100]].map(([a, b]) => sm.filter(x => x[0] >= a && x[0] < b).reduce((m, x) => m && m[1] >= x[1] ? m : x, null)).filter(Boolean); // vrcholy tří posledních cyklů ve vyhlazené řadě
    sl.cyc = { obs, sm, peaks, pred: p.filter(x => x.predicted_ssn >= 0).map(x => [yr(x['time-tag']), x.predicted_ssn]) }; if (info && info.name === 'Sluneční cyklus') slCycle();
  }).catch(() => { sl.cycFail = true; if (info && info.name === 'Sluneční cyklus') slCycle(); }).finally(() => { sl.cycBusy = false; }); }
  const last = c && c.obs[c.obs.length - 1], mon = s => WX_MONTHS[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4), pk = c && c.peaks[c.peaks.length - 1];
  showInfo({ name: 'Sluneční cyklus', open: true, ...slMore('Slunce, naše hvězda', 'slunce'), graf: c ? slCycleChart(c) : null, grafT: c ? 'Číslo slunečních skvrn od roku 1997: tenká čára měsíc po měsíci, silná vyhlazený průměr, čárkovaná předpověď.' : '',
    txt: 'Počet skvrn na Slunci pravidelně roste a klesá v cyklu dlouhém asi 11 let. V minimu bývá Slunce i celé týdny bez skvrn. V maximu jich jsou desítky a erupce i polární záře jsou časté. Kolem maxima se navíc magnetické pole Slunce přepóluje, severní a jižní pól si vymění místa. Cykly se číslují od roku 1755, teď probíhá pětadvacátý.',
    note: (c ? 'Graf ukazuje číslo skvrn, které každý měsíc počítá NOAA SWPC. Není to prostý počet skvrn: za každou skupinu skvrn se přičítá deset a za každou skvrnu jedna. Předpověď je od téže instituce.' : sl.cycFail ? 'Data o slunečním cyklu se nepodařilo stáhnout.' : 'Stahuji data o slunečním cyklu…'),
    facts: c ? [['Poslední měsíc', mon(last[2]) + ': ' + Math.round(last[1])], ...(pk ? [['Dosavadní vrchol 25. cyklu (vyhlazená řada NOAA)', mon(pk[2]) + ': ' + Math.round(pk[1])]] : []), ['25. cyklus začal', 'v prosinci 2019'], ['Délka cyklu', 'průměrně 11 let']] : [['Délka cyklu', 'průměrně 11 let']] });
}

/* ---------- tlačítka, přepínání a krok scény ---------- */
function slShow(k) { sl.img = k; sl.view = 'foto'; if (info) closeAll(); slApply(); slImage(); card(baseCard()); acts(); }
function slActs(a) {
  if (sl.view === 'model') return slModelActs(a);
  a.append(Object.assign(pill('← Model Slunce', () => slView('model')), { id: 'sl-model' }));
  for (const k in SL_IMG) a.append(Object.assign(pill(SL_IMG[k].tab, () => slShow(k), sl.img === k), { id: 'sl-' + k }));
  a.append(Object.assign(pill('Erupce', slFlares), { id: 'sl-erupce' }), Object.assign(pill('Sluneční vítr', slWind), { id: 'sl-vitr' }), Object.assign(pill('Polární záře', slAurora), { id: 'sl-zare' }), Object.assign(pill('Sluneční cyklus', slCycle), { id: 'sl-cyklus' }));
}
function slStep() { // volá hlavní smyčka v pohledu slunce
  if (Date.now() - sl.at > 6e5) slLoad(); // měření se obnovují po deseti minutách
  slModelStep(); if (sl.view === 'model') return;
  slImage(); if (!sl.tex[sl.img] !== !slDisc.visible || (slDisc.visible && slU.map.value !== sl.tex[sl.img].tx)) slApply();
}
// záložka v nabídce kapitoly: Slunce dnes je vlastní pohled, ostatní položky z něj nejdřív přeletí zpátky k planetám
const slGo = () => go(lv('slunce'));
SUBS.soustava.splice(1, 0, ['Slunce dnes', slGo]);
SUBS.slunce = SUBS.soustava.map(([t, fn], k) => [t, k === 1 ? () => {} : () => goThen(lv('soustava'), () => { fn(); document.querySelectorAll('#sub .dyn').forEach(x => x.setAttribute('aria-pressed', x.textContent === t)); })]); /* nabídka se po příletu kreslí znovu, zmáčknutá má být zvolená položka */
