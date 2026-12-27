// Počasí a podnebí: záložka kapitoly Země nad mapou světa se dvěma režimy (teď, dlouhodobý průměr) (pohled mapa v jiném režimu, řídí ho wx.want).
// Počasí dnes: model GFS (NOAA) přes ERDDAP, snímek Země z družice (NASA GIBS), počasí v místě po ťuknutí (Open-Meteo).
// Podnebí: dlouhodobé měsíční průměry 1981 až 2010 v data/normaly.webp (viz nastroje/podnebi_normaly.py) a mapa podnebných pásů.
// Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
const WX_GFS = 'https://pae-paha.pacioos.hawaii.edu/erddap/griddap/ncep_global.dods?', WX_VARS = ['ugrd10m', 'vgrd10m', 'tmp2m', 'prmslmsl', 'pratesfc'];
const WX_GW = 180, WX_GH = 91, WX_RW = 360, WX_RH = 181, WX_STEP = 108e5; /* srážky jsou drobnější než ostatní pole, proto mají síť po 1°: v síti po 2° se dešťové pásy ztrácely mezi body */ // síť modelu po 2° (od jižního pólu, od nultého poledníku), snímky po 3 hodinách
const wx = { on: false, mode: 'dnes', fill: { dnes: 'tep', klima: 'tep' }, vitr: 1, tlak: 1, frames: new Map(), busy: 0, a: null, b: null, k: 0, field: null, keep: null, msg: '', photoDay: '', photoAt: 0, photoMsg: '', atlas: null, wind: null, koppen: null, isoKey: '', tap: 0 };
const wxOn = () => !!wx.want && KAP[kapI].slug === 'domov' && L.id === 'mapa'; // wx.want = záložka, kterou si návštěvník otevřel (dnes, klima), jinak je mapa obyčejná mapa světa
const wxFill = () => wx.fill[wx.mode];
const WX_TABS = {}, wxTab = () => WX_TABS[wx.mode]; // záložky nad stejným strojem s vlastním obsahem: more = Oceány (12-ocean.js), zivot = Život (12-zivot.js)
const WX_GUIDE = { dnes: ['počasí', 'pocasi'], klima: ['podnebí', 'podnebi'], more: ['oceány', 'oceany'], zivot: ['život', 'zivot-na-zemi'] }; // průvodce záložek: název a článek
const WX_HASH = { '#pocasi': 'dnes', '#podnebi': 'klima', '#oceany': 'more', '#zivot': 'zivot' }, wxYear = m => m === 'klima' || m === 'zivot'; // adresy záložek; režimy, ve kterých běží rok po měsících

/* ---------- barevné stupnice: stejné zarážky kreslí stínovač i legenda ---------- */
const WX_TEMP = [[-50, '#e8d7f5'], [-40, '#b48ad6'], [-30, '#6a4fb3'], [-20, '#2f4fb0'], [-10, '#3f8fd6'], [0, '#a8dcf0'], [5, '#7fcfa0'], [10, '#5cb85c'], [15, '#b6d84c'], [20, '#f6e04a'], [25, '#f5a83a'], [30, '#e8642b'], [35, '#c4262e'], [40, '#8a1238'], [50, '#4a0a2a']];
const WX_RAIN = [[.1, '#9fd8f5'], [1, '#3f8fd6'], [3, '#2f4fb0'], [8, '#7a3fb3'], [20, '#d63fa0'], [40, '#ffd0e8']]; // mm za hodinu
const WX_PREC = [[0, '#efe3bd'], [10, '#dfe0a3'], [25, '#b9dc8f'], [50, '#7fcf8f'], [100, '#3fae9f'], [200, '#2b7fb8'], [400, '#2a3f9e'], [800, '#5b2a86']]; // mm za měsíc
const wxTempX = t => (t + 60) / 120, wxRainX = r => Math.sqrt(Math.min(40, Math.max(0, r)) / 40), wxPrecX = p => Math.log(1 + p / 10) / Math.log(81);
function wxRamp(stops, toX) { // pruh 256 × 1 bodů, stínovač do něj sahá hodnotou převedenou na 0 až 1
  const t = canvasTex((g, s) => { const gr = g.createLinearGradient(0, 0, s, 0); for (const [v, c] of stops) gr.addColorStop(Math.min(1, Math.max(0, toX(v))), c); g.fillStyle = gr; g.fillRect(0, 0, s, s); }, 256);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
const wxMinus = s => s.replace('-', '−'), wxT = x => wxMinus(String(Math.round(x) || 0)) + ' °C', wxT1 = x => wxMinus((Math.round(x * 10) / 10 || 0).toFixed(1).replace('.', ',')) + ' °C';
const WX_LEG = {
  tep: ['Teplota vzduchu', [-30, -10, 0, 10, 20, 30, 40].map(v => [WX_TEMP.find(s => s[0] === v)[1], wxT(v)])],
  sraz: ['Srážky za hodinu', [['#9fd8f5', 'slabé, od 0,1 do 1 mm'], ['#2f4fb0', 'mírné, kolem 3 mm'], ['#7a3fb3', 'silné, kolem 8 mm'], ['#d63fa0', 'přívalové, od 20 mm']]],
  radar: ['Srážky z radaru', [['#b6a97e', 'velmi slabé'], ['#2f9fe0', 'déšť'], ['#ff8fb0', 'sníh'], ['rgba(0,0,0,.6)', 'bez radaru']]],
  srazK: ['Srážky za měsíc', [[WX_PREC[0][1], 'skoro žádné'], [WX_PREC[2][1], '25 mm'], [WX_PREC[3][1], '50 mm'], [WX_PREC[4][1], '100 mm'], [WX_PREC[5][1], '200 mm'], [WX_PREC[6][1], '400 mm'], [WX_PREC[7][1], '800 mm a víc']]],
};

/* ---------- průsvitná koule s daty nad mapou; čáry hranic a jmenovky zůstávají nad ní ---------- */
const wxU = {
  fill: { value: 0 }, dim: { value: 0 }, k: { value: 0 }, tA: { value: null }, tB: { value: null }, rA: { value: null }, rB: { value: null }, rad: { value: null }, radHi: { value: null }, cov: { value: null }, rOn: { value: 0 }, rBox: { value: new THREE.Vector4() }, photo: { value: null }, hi: { value: null }, hiOn: { value: 0 }, hiBox: { value: new THREE.Vector4() }, atlas: { value: null }, koppen: { value: null },
  m0: { value: 0 }, m1: { value: 1 }, mk: { value: 0 }, rampT: { value: wxRamp(WX_TEMP, wxTempX) }, rampR: { value: wxRamp(WX_RAIN, wxRainX) }, rampP: { value: wxRamp(WX_PREC, wxPrecX) },
};
const wxBall = new THREE.Mesh(new THREE.SphereGeometry(1.0009, 160, 100), new THREE.ShaderMaterial({
  uniforms: wxU, transparent: true, depthWrite: false, depthTest: false, // stejně jako ostatní plošné vrstvy mapy: bez hloubky, kreslí se jen přivrácená polokoule
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  // fill: 1 teplota teď, 2 srážky teď, 3 snímek z družice, 4 průměrná teplota, 5 průměrné srážky, 6 podnebné pásy, 7 radar; dim ztlumí podklad pod čárkami větru
  fragmentShader: 'uniform float fill,dim,k,m0,m1,mk;uniform float hiOn,rOn;uniform vec4 hiBox,rBox;uniform sampler2D rad,radHi,cov,hi,tA,tB,rA,rB,photo,atlas,koppen,rampT,rampR,rampP;varying vec2 vUv;' +
    'vec4 mon(float m){float c=mod(m,4.0),r=floor(m/4.0);return texture2D(atlas,vec2((c+clamp(vUv.x,0.0007,0.9993))/4.0,1.0-(r+clamp(1.0-vUv.y,0.0014,0.9986))/3.0));}' +
    'void main(){vec4 c=vec4(0.0);' +
    'if(fill>0.5&&fill<2.5){vec2 g=vec2(fract(vUv.x+0.5)*(180.0/181.0)+0.5/181.0,(vUv.y*90.0+0.5)/91.0);vec4 d=mix(texture2D(tA,g),texture2D(tB,g),k);' +
    'if(fill<1.5)c=vec4(texture2D(rampT,vec2(d.r,0.5)).rgb,0.82);else{vec2 h=vec2(fract(vUv.x+0.5)*(360.0/361.0)+0.5/361.0,(vUv.y*180.0+0.5)/181.0);float r=mix(texture2D(rA,h).r,texture2D(rB,h).r,k);c=vec4(texture2D(rampR,vec2(r,0.5)).rgb,smoothstep(0.028,0.055,r)*0.9);}}' +
    'else if(fill<3.5&&fill>2.5){vec3 p=texture2D(photo,vUv).rgb;if(hiOn>0.5&&vUv.x>hiBox.x&&vUv.x<hiBox.z&&vUv.y>hiBox.y&&vUv.y<hiBox.w)p=texture2D(hi,(vUv-hiBox.xy)/(hiBox.zw-hiBox.xy)).rgb;c=vec4(p,smoothstep(0.004,0.03,max(p.r,max(p.g,p.b))));}' +
    'else if(fill>3.5&&fill<5.5){vec4 d=mix(mon(m0),mon(m1),mk);if(fill<4.5)c=vec4(texture2D(rampT,vec2((d.r*127.5-10.0)/120.0,0.5)).rgb,0.86);' +
    'else c=vec4(texture2D(rampP,vec2(log(1.0+d.g*d.g*160.0)/log(81.0),0.5)).rgb,0.86);}' +
    'else if(fill>5.5&&fill<6.5){vec4 d=texture2D(koppen,vUv);c=vec4(d.rgb,d.a*0.86);}' +
    /* radar: šířka → Mercator (0 nahoře); pod radarem tmavý závoj tam, kde žádné radary nejsou */
    'else if(fill>6.5){float my=0.5-log(tan(0.78539816+(vUv.y-0.5)*1.57079633))/6.28318531;if(my>0.0&&my<1.0){vec2 m=vec2(vUv.x,1.0-my);vec4 d=texture2D(rad,m);' +
    'if(rOn>0.5&&vUv.x>rBox.x&&vUv.x<rBox.z&&my>rBox.y&&my<rBox.w)d=texture2D(radHi,vec2((vUv.x-rBox.x)/(rBox.z-rBox.x),1.0-(my-rBox.y)/(rBox.w-rBox.y)));' +
    'float ra=min(1.0,d.a*1.7),veil=texture2D(cov,m).a*0.5,a=ra+veil*(1.0-ra);c=vec4(d.rgb*ra/max(a,0.001),a);}else c=vec4(0.0,0.0,0.0,0.5);}' +
    'if(dim>0.5){c.rgb*=0.6;c.a=c.a+(1.0-c.a)*0.5;}if(c.a<0.004)discard;gl_FragColor=c;}',
}));
wxBall.visible = false; wxBall.renderOrder = -.5; gM.add(wxBall);
const wxG = new THREE.Group(); wxG.visible = false; gM.add(wxG); // vítr a izobary

/* ---------- model GFS: jeden snímek = pět polí na síti 2°, stahuje se binárně (OPeNDAP) ---------- */
function wxParse(buf) { // odpověď .dods: textová hlavička, pak pole za sebou (dvakrát délka, hodnoty big-endian)
  const head = new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(buf.byteLength, 6000))), cut = head.indexOf('\nData:\n'); if (cut < 0) throw new Error('dods');
  const dv = new DataView(buf), out = {}; let pos = cut + 7;
  for (const [, typ, name, dims] of head.slice(0, cut).matchAll(/^\s*(Float32|Float64) (\w+)((?:\[[^\]]+\])+);/gm)) {
    const n = [...dims.matchAll(/= (\d+)\]/g)].reduce((a, m) => a * +m[1], 1), size = typ === 'Float64' ? 8 : 4;
    if (dv.getUint32(pos) !== n) throw new Error('dods ' + name);
    if (typ === 'Float64') out[name] = dv.getFloat64(pos + 8); // z os stačí první hodnota (čas snímku)
    else if (n === WX_GW * WX_GH || n === WX_RW * WX_RH) { const a = out[name] = new Float32Array(n); for (let i = 0; i < n; i++) { const x = dv.getFloat32(pos + 8 + i * 4); a[i] = isFinite(x) ? x : 0; } }
    pos += 8 + n * size;
  }
  // server posílá řádky od severu k jihu, i když se o ně žádá od jihu; zbytek kódu počítá s řádky od jihu, proto se tady otočí
  if (out.latitude > 0) for (const k in out) { const a = out[k]; if (!a.length) continue; const w = a.length === WX_GW * WX_GH ? WX_GW : WX_RW, h = a.length / w, row = new Float32Array(w); for (let j = 0; j < h >> 1; j++) { const p = j * w, q = (h - 1 - j) * w; row.set(a.subarray(p, p + w)); a.copyWithin(p, q, q + w); a.set(row, q); } }
  return out;
}
// záloha pro případ, že hlavní server neodpovídá: tentýž model GFS přes Open-Meteo, jedním dotazem pět dní po 3 hodinách, ale jen v síti 12° × 10° (víc bodů služba najednou nedovolí)
const WX_OM = { w: 30, h: 17, lon0: -180, dlon: 12, lat0: -80, dlat: 10 }; let wxOmWait = null;
const wxOmPack = () => wxOmWait || (wxOmWait = (() => {
  const la = [], lo = []; for (let j = 0; j < WX_OM.h; j++) for (let i = 0; i < WX_OM.w; i++) { la.push(WX_OM.lat0 + j * WX_OM.dlat); lo.push(WX_OM.lon0 + i * WX_OM.dlon); }
  return fetch('https://api.open-meteo.com/v1/gfs?latitude=' + la.join() + '&longitude=' + lo.join() + '&hourly=temperature_2m,pressure_msl,wind_speed_10m,wind_direction_10m,precipitation&forecast_days=5&temporal_resolution=hourly_3&wind_speed_unit=ms', { signal: AbortSignal.timeout(30000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(list => {
    if (list.length !== la.length) throw new Error('open-meteo'); setTimeout(() => { wxOmWait = null; }, 18e5); // za půl hodiny čerstvá
    return { t0: Date.parse(list[0].hourly.time[0] + 'Z'), n: list[0].hourly.time.length, list };
  }).catch(err => { wxOmWait = null; throw err; });
})());
function wxOmFrame(p, t3) { // snímek ve stejném tvaru jako z hlavního serveru; hrubou síť plynule roztáhne na síť po 2° a 1°
  const k = (t3 - p.t0) / WX_STEP; if (k < 0 || k >= p.n || k % 1) return null;
  const n = WX_OM.w * WX_OM.h, c = { t: new Float32Array(n), p: new Float32Array(n), u: new Float32Array(n), v: new Float32Array(n), r: new Float32Array(n) };
  p.list.forEach((d, i) => { const h = d.hourly, s = h.wind_speed_10m[k] || 0, a = rad(h.wind_direction_10m[k] || 0); c.t[i] = h.temperature_2m[k] || 0; c.p[i] = h.pressure_msl[k] || 1013; c.u[i] = -s * Math.sin(a); c.v[i] = -s * Math.cos(a); c.r[i] = (h.precipitation[k] || 0) / 3; }); // směr říká, odkud fouká; srážky jsou úhrn za 3 hodiny
  const up = (A, w, h, step) => { const o = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { wxCell(WX_OM, i * step, j * step - 90); o[j * w + i] = wxBil(A); } return o; };
  return { ugrd10m: up(c.u, WX_GW, WX_GH, 2), vgrd10m: up(c.v, WX_GW, WX_GH, 2), tmp2m: up(c.t, WX_GW, WX_GH, 2), prmslmsl: up(c.p, WX_GW, WX_GH, 2), pratesfc: up(c.r, WX_RW, WX_RH, 1), coarse: true };
}
function wxFrame(t3) { // snímek pro čas zaokrouhlený na 3 hodiny; když ještě není, požádá o něj a vrátí null
  const have = wx.frames.get(t3);
  if (have && (have.u || have.wait || Date.now() - have.err < 6e4)) return have.u ? have : null;
  if (wx.busy >= 2) return null;
  wx.busy++; wx.frames.set(t3, { wait: true });
  const iso = new Date(t3).toISOString().slice(0, 19) + 'Z', get = (vars, st) => fetch(WX_GFS + vars.map(v => v + encodeURIComponent(`[(${iso})][(-90):${st}:(90)][(0):${st}:(359.5)]`)).join(','), { signal: AbortSignal.timeout(8000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(wxParse); /* jeden dotaz musí mít pro všechna pole stejnou síť, srážky proto jdou zvlášť */
  // hlavní zdroj je server ERDDAP; když neodpovídá, vezme se tentýž model v hrubší síti z Open-Meteo a deset minut se hlavní server nezkouší, ať se nečeká na každý snímek
  const main = Date.now() - (wx.gfsDown || 0) < 6e5 ? Promise.reject(new Error('výpadek')) : Promise.all([get(WX_VARS.slice(0, 4), 4), get(['pratesfc'], 2)]).then(([d, dr]) => {
    d.pratesfc = dr.pratesfc; if (!d.tmp2m || Math.abs(d.time * 1000 - t3) > WX_STEP / 2) throw new Error('mimo rozsah modelu');
    console.assert(d.tmp2m[(123 >> 1) * WX_GW + 44] < d.tmp2m[(57 >> 1) * WX_GW + 44], 'GFS: Tibet (33° s. š., 88° v. d.) má být chladnější než oceán na 33° j. š.'); /* pojistka proti převrácení severu a jihu */
    for (let i = 0; i < d.tmp2m.length; i++) { d.tmp2m[i] -= 273.15; d.prmslmsl[i] /= 100; } for (let i = 0; i < d.pratesfc.length; i++) d.pratesfc[i] *= 3600; // K → °C, Pa → hPa, kg/m² za sekundu → mm za hodinu
    wx.gfsDown = 0; return d;
  });
  main.catch(() => { if (Date.now() - (wx.gfsDown || 0) >= 6e5) wx.gfsDown = Date.now(); return wxOmPack().then(p => { const d = wxOmFrame(p, t3); if (!d) throw new Error('mimo záložní data'); return d; }); }).then(d => {
    const f = { u: d.ugrd10m, v: d.vgrd10m, t: d.tmp2m, p: d.prmslmsl, r: d.pratesfc, at: t3, coarse: !!d.coarse };
    // textura má o sloupec navíc (nultý poledník podruhé), aby se obraz na švu plynule napojil i bez opakování textury
    const px = new Uint8Array((WX_GW + 1) * WX_GH * 4);
    for (let j = 0; j < WX_GH; j++) for (let i = 0; i <= WX_GW; i++) { const s = j * WX_GW + i % WX_GW, o = (j * (WX_GW + 1) + i) * 4; px[o] = Math.max(0, Math.min(255, Math.round(wxTempX(f.t[s]) * 255))); px[o + 3] = 255; }
    const pr = new Uint8Array((WX_RW + 1) * WX_RH * 4);
    for (let j = 0; j < WX_RH; j++) for (let i = 0; i <= WX_RW; i++) { const o = (j * (WX_RW + 1) + i) * 4; pr[o] = Math.round(wxRainX(f.r[j * WX_RW + i % WX_RW]) * 255); pr[o + 3] = 255; }
    f.rain = new THREE.DataTexture(pr, WX_RW + 1, WX_RH, THREE.RGBAFormat); f.rain.minFilter = f.rain.magFilter = THREE.LinearFilter; f.rain.needsUpdate = true;
    f.tex = new THREE.DataTexture(px, WX_GW + 1, WX_GH, THREE.RGBAFormat); f.tex.minFilter = f.tex.magFilter = THREE.LinearFilter; f.tex.needsUpdate = true;
    wx.frames.set(t3, f);
    if (wx.frames.size > 28) { const far = [...wx.frames.keys()].sort((x, y) => Math.abs(y - simMs) - Math.abs(x - simMs))[0], old = wx.frames.get(far); if (old.tex) { old.tex.dispose(); old.rain.dispose(); } wx.frames.delete(far); } // nejvzdálenější snímek pryč
  }).catch(() => wx.frames.set(t3, { err: Date.now() })).finally(() => wx.busy--);
  return null;
}
// bilineární vzorek z pole na pravidelné síti; délka se opakuje, šířka se na okraji zastaví
const WX_RGRID = { w: WX_RW, h: WX_RH, lon0: 0, dlon: 1, lat0: -90, dlat: 1 }, WX_GRID = { w: WX_GW, h: WX_GH, lon0: 0, dlon: 2, lat0: -90, dlat: 2 }, WX_KGRID = { w: 180, h: 90, lon0: -179, dlon: 2, lat0: 89, dlat: -2 };
const wxS = { x0: 0, x1: 0, a: 0, b: 0, fx: 0, fy: 0 };
function wxCell(g, lon, lat) {
  const x = (((lon - g.lon0) / g.dlon) % g.w + g.w) % g.w, y = Math.max(0, Math.min(g.h - 1.001, (lat - g.lat0) / g.dlat)), x0 = Math.floor(x), y0 = Math.floor(y);
  wxS.x0 = x0; wxS.x1 = (x0 + 1) % g.w; wxS.a = y0 * g.w; wxS.b = wxS.a + g.w; wxS.fx = x - x0; wxS.fy = y - y0;
}
const wxBil = A => (A[wxS.a + wxS.x0] * (1 - wxS.fx) + A[wxS.a + wxS.x1] * wxS.fx) * (1 - wxS.fy) + (A[wxS.b + wxS.x0] * (1 - wxS.fx) + A[wxS.b + wxS.x1] * wxS.fx) * wxS.fy;
const wxW = [0, 0];
function wxWindAt(lon, lat) { // vítr v m/s do wxW (k východu, k severu) z právě zobrazených dvou snímků nebo měsíců
  const f = wx.field; if (!f) return false; wxCell(f.g, lon, lat);
  wxW[0] = wxBil(f.u0) * (1 - f.k) + wxBil(f.u1) * f.k; wxW[1] = wxBil(f.v0) * (1 - f.k) + wxBil(f.v1) * f.k; return true;
}
const WX_DIRS = ['severní', 'severovýchodní', 'východní', 'jihovýchodní', 'jižní', 'jihozápadní', 'západní', 'severozápadní'], wxDir = deg => WX_DIRS[Math.round(((deg % 360) + 360) % 360 / 45) % 8]; // odkud fouká
console.assert(wxDir(270) === 'západní' && wxDir(350) === 'severní' && wxDir((Math.atan2(-5, 0) / Math.PI * 180 + 360) % 360) === 'západní', 'wxDir: vítr k východu je západní');

/* ---------- vítr: čárky unášené polem větru, jen v té části Země, která je vidět ---------- */
const WX_N = innerWidth <= 700 ? 1500 : 4000, WX_TAIL = 14;
let wxP = null; const wxE1 = V(), wxE2 = V(), wxC = V();
function wxBuildWind() {
  const n = WX_N * (WX_TAIL - 1), mesh = fat(new Float32Array(n * 6), 1.9); mesh.geometry.setColors(new Float32Array(n * 6));
  mesh.material.vertexColors = true; mesh.material.blending = THREE.AdditiveBlending; mesh.material.depthWrite = false; mesh.material.needsUpdate = true; mesh.frustumCulled = false; wxG.add(mesh);
  wxP = { mesh, pos: mesh.geometry.attributes.instanceStart.data, col: mesh.geometry.attributes.instanceColorStart.data, lon: new Float32Array(WX_N), lat: new Float32Array(WX_N), age: new Float32Array(WX_N), life: new Float32Array(WX_N), tail: new Float32Array(WX_N * WX_TAIL * 3), tick: 0, cos: -1 };
  for (let i = 0; i < WX_N; i++) wxSpawn(i);
}
function wxSpawn(i) { // nové místo rovnoměrně v kruhu Země, který je v záběru (wxP.cos = kosinus jeho úhlového poloměru kolem směru ke kameře)
  const p = wxP, z = 1 - Math.random() * (1 - p.cos), s = Math.sqrt(1 - z * z), f = Math.random() * TAU, x = wxC.x * z + (wxE1.x * Math.cos(f) + wxE2.x * Math.sin(f)) * s, y = wxC.y * z + (wxE1.y * Math.cos(f) + wxE2.y * Math.sin(f)) * s, zz = wxC.z * z + (wxE1.z * Math.cos(f) + wxE2.z * Math.sin(f)) * s;
  p.lat[i] = Math.asin(Math.max(-1, Math.min(1, y))) / Math.PI * 180; p.lon[i] = Math.atan2(-zz, x) / Math.PI * 180; p.age[i] = 0; p.life[i] = 3 + Math.random() * 5;
  for (let t = 0; t < WX_TAIL; t++) p.tail.set([x * 1.0016, y * 1.0016, zz * 1.0016], (i * WX_TAIL + t) * 3);
}
function wxStepWind(dt) {
  if (!wxP) wxBuildWind();
  const p = wxP, pos = p.pos.array, col = p.col.array, T = WX_TAIL, grow = (p.tick = (p.tick + 1) % 2) === 0, cd = camera.position.length();
  // kam až je na kouli vidět: k obzoru, nebo jen do kužele záběru, když jsme blízko
  const cone = Math.atan(Math.tan(rad(camera.fov / 2)) * Math.hypot(1, camera.aspect)), reach = cd * Math.sin(cone) >= 1 ? Math.acos(1 / cd) : Math.min(Math.acos(1 / cd), Math.asin(cd * Math.sin(cone)) - cone);
  wxC.copy(camera.position).divideScalar(cd); wxE1.set(-wxC.z, 0, wxC.x); if (wxE1.lengthSq() < 1e-6) wxE1.set(1, 0, 0); wxE1.normalize(); wxE2.crossVectors(wxC, wxE1);
  p.cos = Math.cos(Math.min(Math.PI / 2, reach * 1.08)); const out = Math.cos(Math.min(Math.PI / 2 + .1, reach * 1.2 + .03));
  const speed = (wx.mode === 'klima' ? 1 : .42) * /* měsíční průměr větru je slabší než vítr v jednom okamžiku */ THREE.MathUtils.clamp((cd - 1) / 2.1, .04, 1) * dt; // směr je skutečný, rychlost zvýrazněná: 10 m/s je ve skutečnosti necelých 8° za den; zblízka pomaleji, ať čárky neutečou ze záběru
  for (let i = 0; i < WX_N; i++) {
    p.age[i] += dt; const la = rad(p.lat[i]), lo = rad(p.lon[i]), cl = Math.cos(la);
    if (p.age[i] > p.life[i] || (cl * Math.cos(lo)) * wxC.x + Math.sin(la) * wxC.y - (cl * Math.sin(lo)) * wxC.z < out || !wxWindAt(p.lon[i], p.lat[i])) { wxSpawn(i); continue; }
    const s = Math.hypot(wxW[0], wxW[1]);
    p.lat[i] = Math.max(-89.5, Math.min(89.5, p.lat[i] + wxW[1] * speed)); p.lon[i] += wxW[0] * speed / Math.max(.15, cl); if (p.lon[i] > 180) p.lon[i] -= 360; else if (p.lon[i] < -180) p.lon[i] += 360;
    const b = i * T * 3, la2 = rad(p.lat[i]), lo2 = rad(p.lon[i]), c2 = Math.cos(la2) * 1.0016;
    if (grow) p.tail.copyWithin(b + 3, b, b + (T - 1) * 3); p.tail[b] = c2 * Math.cos(lo2); p.tail[b + 1] = Math.sin(la2) * 1.0016; p.tail[b + 2] = -c2 * Math.sin(lo2);
    const fade = Math.min(1, p.age[i] * 2.5, (p.life[i] - p.age[i]) * 2.5) * Math.min(1, .25 + s / 6), f = Math.min(1, Math.max(0, (s - 8) / 14)), cr = .8 + .2 * f, cg = .9 - .15 * f, cb = 1 - .75 * f; // slabý vítr bledý, silný do žluta
    for (let t = 0; t < T - 1; t++) {
      const o = (i * (T - 1) + t) * 6, q = b + t * 3, a = fade * (1 - t / (T - 1)), a2 = fade * (1 - (t + 1) / (T - 1));
      for (let c = 0; c < 6; c++) pos[o + c] = p.tail[q + c];
      col[o] = cr * a; col[o + 1] = cg * a; col[o + 2] = cb * a; col[o + 3] = cr * a2; col[o + 4] = cg * a2; col[o + 5] = cb * a2;
    }
  }
  p.pos.needsUpdate = p.col.needsUpdate = true;
}

/* ---------- tlak: izobary po 4 hPa (pochodující čtverce) a středy níží a výší ---------- */
const WX_ISO_MAX = 60000, wxIsoPos = new Float32Array(WX_ISO_MAX * 6), wxPNow = new Float32Array(WX_GW * WX_GH);
const wxIsoLine = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, depthWrite: false }));
wxIsoLine.geometry.setAttribute('position', new THREE.BufferAttribute(wxIsoPos, 3)); wxIsoLine.geometry.setDrawRange(0, 0); wxIsoLine.frustumCulled = false; wxG.add(wxIsoLine);
const WX_MS = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [0, 2], [0, 1, 2, 3], [1, 2], [1, 3], [0, 1], [3, 0], []]; // hrany buňky: 0 dolní, 1 pravá, 2 horní, 3 levá
const WX_PRES = {
  N: { name: 'Tlaková níže', txt: 'V tlakové níži je tlak vzduchu nižší než v okolí. Vzduch se do ní sbíhá a stoupá vzhůru. Při výstupu se ochlazuje, vodní pára se sráží do kapek a vznikají mraky a srážky. Níže proto obvykle přináší oblačné, větrné a deštivé počasí.' },
  V: { name: 'Tlaková výše', txt: 'V tlakové výši je tlak vzduchu vyšší než v okolí. Vzduch v ní pomalu klesá a přitom se ohřívá, takže se mraky rozpouštějí. Výše proto obvykle přináší jasné a klidné počasí.' },
};
const wxMarks = ['N', 'V'].flatMap(kind => Array.from({ length: 9 }, () => {
  const o = new THREE.Object3D(), m = { o, kind, on: false, p: 0 }; gM.add(o);
  label(kind, o, 0, () => m.on && wx.on && wx.mode === 'dnes' && !!wx.tlak && front0(o), () => showInfo({ ...WX_PRES[kind], note: 'Na severní polokouli vítr obtáčí níži proti směru hodinových ručiček a výši po směru. Na jižní polokouli je to obráceně. Tlak je přepočtený na hladinu moře.', facts: [['Tlak ve středu', num(Math.round(m.p)) + ' hPa'], ['Průměrný tlak u hladiny moře', '1 013 hPa']] }), 'wx' + kind);
  return m;
}));
function wxIso() { // přepočítá izobary a středy z právě zobrazeného tlaku (wxPNow)
  const A = wxPNow, w = WX_GW, h = WX_GH; let n = 0;
  const put = (i, j, e, lev, a, b, c, d) => { // průsečík izobary s hranou buňky → bod na kouli
    const x = e === 0 ? i + (lev - a) / (b - a) : e === 1 ? i + 1 : e === 2 ? i + (lev - d) / (c - d) : i, y = e === 0 ? j : e === 1 ? j + (lev - b) / (c - b) : e === 2 ? j + 1 : j + (lev - a) / (d - a);
    const la = rad(y * 2 - 90), lo = rad(x * 2), cl = Math.cos(la) * 1.0015; wxIsoPos[n++] = cl * Math.cos(lo); wxIsoPos[n++] = Math.sin(la) * 1.0015; wxIsoPos[n++] = -cl * Math.sin(lo);
  };
  for (let j = 0; j < h - 1 && n < WX_ISO_MAX * 6 - 24; j++) for (let i = 0; i < w; i++) {
    const i1 = (i + 1) % w, a = A[j * w + i], b = A[j * w + i1], c = A[(j + 1) * w + i1], d = A[(j + 1) * w + i], lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
    for (let lev = Math.ceil(lo / 4) * 4; lev < hi; lev += 4) { if (lev === lo) continue; const s = WX_MS[(a > lev) | (b > lev) << 1 | (c > lev) << 2 | (d > lev) << 3]; for (const e of s) put(i, j, e, lev, a, b, c, d); }
  }
  wxIsoLine.geometry.attributes.position.needsUpdate = true; wxIsoLine.geometry.setDrawRange(0, n / 3);
  // středy: nejnižší nebo nejvyšší tlak v okruhu asi 1 000 km, mimo okolí pólů
  const ext = { N: [], V: [] };
  for (let j = 6; j < h - 6; j++) for (let i = 0; i < w; i++) {
    const p = A[j * w + i], kind = p < 1004 ? 'N' : p > 1022 ? 'V' : null; if (!kind) continue; let top = true;
    for (let dj = -5; dj <= 5 && top; dj++) for (let di = -5; di <= 5; di++) { const q = A[(j + dj) * w + (i + di + w) % w]; if (kind === 'N' ? q < p : q > p) { top = false; break; } }
    if (top) ext[kind].push([kind === 'N' ? p : -p, i, j, p]);
  }
  for (const kind of ['N', 'V']) { const list = ext[kind].sort((x, y) => x[0] - y[0]), ms = wxMarks.filter(m => m.kind === kind); ms.forEach((m, k) => { const e = list[k]; m.on = !!e; if (e) { m.p = e[3]; m.o.position.copy(latLon(e[2] * 2 - 90, e[1] * 2)).multiplyScalar(1.002); } }); }
}

/* ---------- snímek Země z družice: jeden den = jeden obrázek celé Země (NASA GIBS) ---------- */
const wxLayer = day => day >= '2018-01-05' ? 'VIIRS_NOAA20_CorrectedReflectance_TrueColor' : day >= '2000-02-25' ? 'MODIS_Terra_CorrectedReflectance_TrueColor' : null;
function wxPhoto() {
  const t = Math.min(simMs, Date.now() - 30 * 36e5), day = new Date(t).toISOString().slice(0, 10); // dnešní den ještě není celý nasnímaný
  if (day === wx.photoDay) return wxPhotoNear(day);
  if (day !== wx.photoWant) { wx.photoWant = day; wx.photoAt = performance.now(); } // při běžícím čase počkat, až se datum ustálí
  if (performance.now() - wx.photoAt < 700 || wx.photoBusy) return;
  const layer = wxLayer(day);
  wx.photoDay = day; if (!layer) { wx.photoMsg = 'Z tohoto dne družicový snímek není, nejstarší je z února 2000.'; wxU.photo.value = null; return; }
  const big = W >= 900 && !lite() && renderer.capabilities.maxTextureSize >= 4096; wx.photoBusy = true; wx.photoMsg = 'Stahuji snímek z družice…';
  loader.load('https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=' + layer + '&CRS=EPSG:4326&BBOX=-90,-180,90,180&WIDTH=' + (big ? 4096 : 2048) + '&HEIGHT=' + (big ? 2048 : 1024) + '&FORMAT=image/jpeg&TIME=' + day,
    tx => { wx.photoBusy = false; if (wxU.photo.value) wxU.photo.value.dispose(); tx.anisotropy = renderer.capabilities.getMaxAnisotropy(); wxU.photo.value = tx; wx.photoMsg = ''; wx.photoShown = day; if (wx.on && !info) card(baseCard()); },
    undefined, () => { wx.photoBusy = false; wx.photoMsg = 'Snímek z družice se nepodařilo stáhnout.'; });
}

// zblízka se pro viditelný výřez dotáhne podrobnější snímek téhož dne; celá Země by v takové podrobnosti měla stovky megabajtů
const wxCamWas = V(); let wxCamAt = 0;
function wxPhotoNear(day) {
  const cd = camera.position.length(), now = performance.now(); if (camera.position.distanceToSquared(wxCamWas) > 1e-8) { wxCamWas.copy(camera.position); wxCamAt = now; }
  if (cd > 1.7 || !wxU.photo.value || wx.photoShown !== day) { wxU.hiOn.value = 0; return; }
  if (now - wxCamAt < 700 || wx.hiBusy) return; // až se pohled zastaví
  const lat = Math.asin(camera.position.y / cd) / Math.PI * 180, lon = Math.atan2(-camera.position.z, camera.position.x) / Math.PI * 180, cone = Math.atan(Math.tan(rad(camera.fov / 2)) * Math.hypot(1, camera.aspect)), reach = cd * Math.sin(cone) >= 1 ? Math.acos(1 / cd) : Math.min(Math.acos(1 / cd), Math.asin(cd * Math.sin(cone)) - cone), half = Math.max(4, Math.ceil(reach / Math.PI * 180 * 1.15 / 2) * 2), q = half / 2;
  const la0 = Math.max(-90, Math.round((lat - half) / q) * q), la1 = Math.min(90, Math.round((lat + half) / q) * q), hl = Math.min(90, half / Math.max(.3, Math.cos(rad(lat)))), lo0 = Math.max(-180, Math.round((lon - hl) / q) * q), lo1 = Math.min(180, Math.round((lon + hl) / q) * q), key = [day, la0, lo0, la1, lo1].join();
  if (key === wx.hiKey) { wxU.hiOn.value = wxU.hi.value ? 1 : 0; return; }
  if (la1 - la0 < 2 || lo1 - lo0 < 2) return;
  wx.hiBusy = true; const w = lite() || W <= 700 ? 1024 : 2048, h = Math.max(256, Math.min(2048, Math.round(w * (la1 - la0) / (lo1 - lo0))));
  loader.load('https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=' + wxLayer(day) + '&CRS=EPSG:4326&BBOX=' + [la0, lo0, la1, lo1].join() + '&WIDTH=' + w + '&HEIGHT=' + h + '&FORMAT=image/jpeg&TIME=' + day,
    tx => { wx.hiBusy = false; if (wxU.hi.value) wxU.hi.value.dispose(); tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; wxU.hi.value = tx; wxU.hiBox.value.set((lo0 + 180) / 360, (la0 + 90) / 180, (lo1 + 180) / 360, (la1 + 90) / 180); wx.hiKey = key; },
    undefined, () => { wx.hiBusy = false; wx.hiKey = key; wxU.hiOn.value = 0; });
}

/* ---------- radar: skutečné srážky z pozemních radarů (RainViewer); dlaždice jsou v Mercatorově zobrazení, na kouli je převádí až stínovač ---------- */
const WX_RV = 'https://tilecache.rainviewer.com', WX_RVT = innerWidth <= 700 ? 256 : 512;
function wxMosaic(urlOf, z, x0, y0, nx, ny, done) { // složí dlaždice do jednoho plátna; chybějící dlaždice zůstane prázdná
  const cv = document.createElement('canvas'), n = 1 << z; cv.width = nx * WX_RVT; cv.height = ny * WX_RVT; const g = cv.getContext('2d'); let left = nx * ny, ok = 0;
  const fin = () => { if (--left) return; if (!ok) return done(null); const t = new THREE.CanvasTexture(cv); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; done(t); };
  for (let y = y0; y < y0 + ny; y++) for (let x = x0; x < x0 + nx; x++) { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { g.drawImage(im, (x - x0) * WX_RVT, (y - y0) * WX_RVT); ok++; fin(); }; im.onerror = fin; im.src = urlOf(z, ((x % n) + n) % n, y); }
}
const wxMercY = lat => .5 - Math.log(Math.tan(Math.PI / 4 + rad(Math.max(-85, Math.min(85, lat))) / 2)) / TAU; // 0 nahoře (85° s. š.), 1 dole
console.assert(Math.abs(wxMercY(0) - .5) < 1e-9 && wxMercY(60) < .3 && wxMercY(-60) > .7, 'wxMercY');
function wxRadar(now) {
  if (!wx.rvBusy && (!wx.rvAt || now - wx.rvAt > 3e5)) { // nový snímek radaru vychází po deseti minutách
    wx.rvBusy = true; wx.rvAt = now;
    fetch('https://api.rainviewer.com/public/weather-maps.json', { signal: AbortSignal.timeout(20000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      const f = d.radar.past[d.radar.past.length - 1]; if (f.path === wx.rvPath) { wx.rvBusy = false; return; }
      const url = (z, x, y) => WX_RV + f.path + '/' + WX_RVT + '/' + z + '/' + x + '/' + y + '/2/1_1.png';
      wxMosaic(url, 2, 0, 0, 4, 4, t => { wx.rvBusy = false; if (!t) { wx.rvMsg = 'Radar se nepodařilo stáhnout.'; return; } if (wxU.rad.value) wxU.rad.value.dispose(); wxU.rad.value = t; wx.rvPath = f.path; wx.rvTime = f.time * 1000; wx.rvKey = ''; wx.rvMsg = ''; if (wx.on && !info) card(baseCard()); });
      if (!wxU.cov.value) wxMosaic((z, x, y) => WX_RV + '/v2/coverage/0/' + WX_RVT + '/' + z + '/' + x + '/' + y + '/0/0_0.png', 2, 0, 0, 4, 4, t => { wxU.cov.value = t; }); // kde radary vůbec jsou
    }).catch(() => { wx.rvBusy = false; wx.rvMsg = 'Radar se nepodařilo stáhnout.'; });
  }
  // zblízka podrobnější dlaždice pro viditelný výřez (nejvýš 3 × 3)
  const cd = camera.position.length(); if (camera.position.distanceToSquared(wxCamWas) > 1e-8) { wxCamWas.copy(camera.position); wxCamAt = now; }
  if (cd > 2.2 || !wx.rvPath) { wxU.rOn.value = 0; return; }
  if (now - wxCamAt < 600 || wx.rvHiBusy) return;
  const lat = Math.asin(camera.position.y / cd) / Math.PI * 180, lon = Math.atan2(-camera.position.z, camera.position.x) / Math.PI * 180, cone = Math.atan(Math.tan(rad(camera.fov / 2)) * Math.hypot(1, camera.aspect)), reach = cd * Math.sin(cone) >= 1 ? Math.acos(1 / cd) : Math.min(Math.acos(1 / cd), Math.asin(cd * Math.sin(cone)) - cone);
  const half = Math.max(1.5, reach / Math.PI * 180), hl = half / Math.max(.3, Math.cos(rad(lat))), z = Math.max(3, Math.min(7, Math.floor(Math.log2(540 / hl)))), n = 1 << z; // dlaždice úrovně 8 a výš služba neposkytuje
  const x0 = Math.max(0, Math.floor((lon - hl + 180) / 360 * n)), x1 = Math.min(n - 1, Math.min(x0 + 2, Math.floor((lon + hl + 180) / 360 * n))), y0 = Math.max(0, Math.floor(wxMercY(lat + half) * n)), y1 = Math.min(n - 1, Math.min(y0 + 2, Math.floor(wxMercY(lat - half) * n))), key = [wx.rvPath, z, x0, y0, x1, y1].join();
  if (key === wx.rvKey) { wxU.rOn.value = wxU.radHi.value ? 1 : 0; return; }
  wx.rvHiBusy = true; const path = wx.rvPath;
  wxMosaic((zz, x, y) => WX_RV + path + '/' + WX_RVT + '/' + zz + '/' + x + '/' + y + '/2/1_1.png', z, x0, y0, x1 - x0 + 1, y1 - y0 + 1, t => { wx.rvHiBusy = false; wx.rvKey = key; if (wxU.radHi.value) wxU.radHi.value.dispose(); wxU.radHi.value = t; if (t) wxU.rBox.value.set(x0 / n, y0 / n, (x1 + 1) / n, (y1 + 1) / n); wxU.rOn.value = t ? 1 : 0; });
}

/* ---------- podnebí: měsíční průměry v obrázku 4 × 3 měsíce, čte je stínovač i klimadiagram ---------- */
function wxImage(src) { return new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = SITE + src; }); }
function wxCanvas(im) { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g; }
let wxAtlasWait = null, wxKoppenWait = null;
const wxLoadAtlas = () => wxAtlasWait || (wxAtlasWait = Promise.all([wxImage('data/normaly.webp'), wxImage('data/normaly-vitr.webp')]).then(([a, w]) => {
  const tx = new THREE.Texture(a); tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.generateMipmaps = false; tx.needsUpdate = true; wxU.atlas.value = tx; wx.atlas = wxCanvas(a);
  const d = wxCanvas(w).getImageData(0, 0, 720, 270).data, n = 180 * 90; wx.wind = { u: [], v: [] };
  for (let m = 0; m < 12; m++) { const u = new Float32Array(n), v = new Float32Array(n), ox = m % 4 * 180, oy = Math.floor(m / 4) * 90; for (let y = 0; y < 90; y++) for (let x = 0; x < 180; x++) { const k = ((oy + y) * 720 + ox + x) * 4; u[y * 180 + x] = (d[k] - 128) / 127 * 20; v[y * 180 + x] = (d[k + 1] - 128) / 127 * 20; } wx.wind.u.push(u); wx.wind.v.push(v); }
}).catch(err => { wxAtlasWait = null; throw err; }));
const wxLoadKoppen = () => wxKoppenWait || (wxKoppenWait = wxImage('data/podnebi.png').then(im => {
  const tx = new THREE.Texture(im); tx.magFilter = tx.minFilter = THREE.NearestFilter; tx.generateMipmaps = false; tx.needsUpdate = true; wxU.koppen.value = tx; wx.koppen = wxCanvas(im); // nejbližší soused: barvy tříd se na hranicích nemíchají
}).catch(err => { wxKoppenWait = null; throw err; }));
function wxNormal(lat, lon) { // dvanáct průměrných teplot a srážek pro místo; null, dokud data nejsou
  if (!wx.atlas) return null; const x = Math.min(719, Math.max(0, Math.floor((lon + 180) * 2))), y = Math.min(359, Math.max(0, Math.floor((90 - lat) * 2))), t = [], p = []; let land = false;
  for (let m = 0; m < 12; m++) { const d = wx.atlas.getImageData(m % 4 * 720 + x, Math.floor(m / 4) * 360 + y, 1, 1).data; t.push(d[0] / 2 - 70); p.push((d[1] / 255) ** 2 * 1600); land = d[2] > 127; }
  return { t, p, land };
}
function wxKoppenAt(lat, lon) { // jméno podnebného pásu podle barvy v mapě (stejná legenda jako u vrstvy mapy)
  if (!wx.koppen) return ''; const d = wx.koppen.getImageData(Math.min(2047, Math.floor((lon + 180) / 360 * 2048)), Math.min(1023, Math.floor((90 - lat) / 180 * 1024)), 1, 1).data; if (d[3] < 128) return '';
  let best = '', bd = 1e9; for (const [hex, name] of MAP_LAY_CARDS.podnebi().legend) { const c = parseInt(hex.slice(1), 16), e = (d[0] - (c >> 16)) ** 2 + (d[1] - (c >> 8 & 255)) ** 2 + (d[2] - (c & 255)) ** 2; if (e < bd) { bd = e; best = name; } }
  return best;
}
const WX_MONTHS = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
function wxMonth() { // měsíční průměr patří doprostřed měsíce; mezi středy se plynule přechází
  const d = new Date(simMs), f = (d.getUTCMonth() + (d.getUTCDate() - 15.5) / 30.5 + 12) % 12; return [Math.floor(f), (Math.floor(f) + 1) % 12, f % 1];
}
function wxDiagram(n) { // klimadiagram: sloupce srážky, čára teplota
  const NS = 'http://www.w3.org/2000/svg', el = (tag, at, text) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; return e; };
  const Wd = 320, Hd = 170, L0 = 34, R0 = 286, T0 = 12, B0 = 140, pMax = Math.max(100, Math.ceil(Math.max(...n.p) / 50) * 50), tLo = Math.min(-10, Math.floor(Math.min(...n.t) / 10) * 10), tHi = Math.max(30, Math.ceil(Math.max(...n.t) / 10) * 10);
  const X = m => L0 + (m + .5) * (R0 - L0) / 12, YT = t => B0 - (t - tLo) / (tHi - tLo) * (B0 - T0), YP = p => B0 - p / pMax * (B0 - T0);
  const hot = n.t.indexOf(Math.max(...n.t)), cold = n.t.indexOf(Math.min(...n.t));
  const svg = el('svg', { viewBox: `0 0 ${Wd} ${Hd}`, role: 'img', class: 'wxDia', 'aria-label': 'Klimadiagram: nejteplejší je ' + WX_MONTHS[hot] + ' (' + wxT1(n.t[hot]) + '), nejchladnější ' + WX_MONTHS[cold] + ' (' + wxT1(n.t[cold]) + '), za rok spadne ' + num(Math.round(n.p.reduce((a, b) => a + b, 0))) + ' mm srážek.' });
  for (let t = tLo; t <= tHi; t += 10) { svg.append(el('line', { x1: L0, x2: R0, y1: YT(t), y2: YT(t), class: t ? 'grid' : 'zero' }), el('text', { x: L0 - 4, y: YT(t) + 3.5, 'text-anchor': 'end', class: 'tT' }, wxMinus(String(t)))); }
  for (const p of [0, pMax / 2, pMax]) svg.append(el('text', { x: R0 + 4, y: YP(p) + 3.5, class: 'tP' }, String(p)));
  n.p.forEach((p, m) => svg.append(el('rect', { x: X(m) - 7, y: YP(p), width: 14, height: Math.max(0, B0 - YP(p)), class: 'bar' })));
  svg.append(el('polyline', { points: n.t.map((t, m) => X(m).toFixed(1) + ',' + YT(t).toFixed(1)).join(' '), class: 'temp' }));
  n.t.forEach((t, m) => svg.append(el('circle', { cx: X(m), cy: YT(t), r: 2.2, class: 'dot' }), el('text', { x: X(m), y: B0 + 13, 'text-anchor': 'middle', class: 'tM' }, 'LÚBDKČČSZŘLP'[m])));
  svg.append(el('text', { x: L0 - 4, y: Hd - 3, 'text-anchor': 'end', class: 'tT' }, '°C'), el('text', { x: R0 + 4, y: Hd - 3, class: 'tP' }, 'mm'));
  return svg;
}

/* ---------- karta místa: počasí teď a na týden (Open-Meteo), nebo klimadiagram ---------- */
const WX_CODES = [[0, 'jasno', '☀️'], [1, 'skoro jasno', '🌤️'], [2, 'polojasno', '⛅'], [3, 'zataženo', '☁️'], [48, 'mlha', '🌫️'], [55, 'mrholení', '🌦️'], [57, 'mrznoucí mrholení', '🌧️'], [65, 'déšť', '🌧️'], [67, 'mrznoucí déšť', '🌧️'], [77, 'sněžení', '🌨️'], [82, 'přeháňky', '🌦️'], [86, 'sněhové přeháňky', '🌨️'], [95, 'bouřka', '⛈️'], [96, 'bouřka s kroupami', '⛈️'], [97, 'silná bouřka', '⛈️'], [99, 'bouřka s kroupami', '⛈️']]; // kódy počasí WMO, horní mez skupiny
const wxCode = c => WX_CODES.find(x => c <= x[0]) || WX_CODES[3];
const wxLL = (lat, lon) => Math.abs(lat).toFixed(1).replace('.', ',') + '° ' + (lat >= 0 ? 's. š.' : 'j. š.') + ', ' + Math.abs(lon).toFixed(1).replace('.', ',') + '° ' + (lon >= 0 ? 'v. d.' : 'z. d.');
function wxPlace(lat, lon) { // nejbližší větší město do 60 km, jinak stát, jinak jen souřadnice
  const dir = latLon(lat, lon); let best = null, bd = Math.cos(60 / 6371);
  for (const m of mapPool) if (m.kind === 'město' || m.kind === 'hlavní město') { const d = m.dir.dot(dir); if (d > bd) { bd = d; best = m; } }
  if (best) return best.text; const c = window.GEO ? countryAt(lon, lat) : -1; return c >= 0 ? GEO.c[c][0] + ', ' + wxLL(lat, lon) : wxLL(lat, lon);
}
function wxTap(lat, lon, name) { // jedna karta místa: počasí právě teď, předpověď na týden a dlouhodobý průměr s klimadiagramem
  if (wxTab()) return wxTab().tap(lat, lon); /* Oceány a Život mají vlastní kartu místa */
  const title = name || wxPlace(lat, lon), tok = ++wx.tap, base = { name: title, wxAt: [lat, lon], open: true }; mapSelect({ lat, lon, name: title }); wx.last = [lat, lon, title];
  showInfo({ ...base, txt: 'Stahuji počasí a dlouhodobé průměry pro tohle místo…', note: '', facts: [] });
  const meteo = fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(3) + '&longitude=' + lon.toFixed(3) + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=7', { signal: AbortSignal.timeout(20000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  Promise.allSettled([meteo, Promise.all([wxLoadAtlas(), wxLoadKoppen()])]).then(([m, k]) => {
    if (tok !== wx.tap || !info || !info.wxAt) return;
    const d = m.status === 'fulfilled' ? m.value : null, n = k.status === 'fulfilled' ? wxNormal(lat, lon) : null, mNow = new Date().getMonth(), box = document.createElement('div'), cap = t => Object.assign(document.createElement('small'), { textContent: t }), mm = p => num(Math.round(p)) + ' mm';
    if (!d && !n) { $('#txt').textContent = 'Údaje pro tohle místo se nepodařilo stáhnout. Zkus to za chvíli znovu.'; return; }
    let now = '', clim = '', factsNow = [], factsClim = [], notes = [], days = null;
    if (d) {
      const c = d.current, dy = d.daily, [, sky] = wxCode(c.weather_code); days = document.createElement('div'); days.className = 'wxDays';
      dy.time.forEach((t, i) => { const b = document.createElement('div'), [, what, ico] = wxCode(dy.weather_code[i]); b.title = what; b.append(document.createElement('b'), document.createElement('span'), document.createElement('em'), document.createElement('small'), document.createElement('small')); b.children[1].setAttribute('aria-hidden', 'true'); b.children[0].textContent = i ? ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'][new Date(t + 'T12:00').getDay()] : 'dnes'; b.children[1].textContent = ico; b.children[2].textContent = wxT(dy.temperature_2m_max[i]); b.children[3].textContent = wxT(dy.temperature_2m_min[i]); b.children[4].textContent = dy.precipitation_sum[i] >= .1 ? dec1(dy.precipitation_sum[i]) + ' mm' : ''; b.setAttribute('aria-label', b.children[0].textContent + ': ' + what + ', ' + wxT(dy.temperature_2m_min[i]) + ' až ' + wxT(dy.temperature_2m_max[i])); days.append(b); });
      const mean = (dy.temperature_2m_max[0] + dy.temperature_2m_min[0]) / 2, diff = n ? Math.round(mean - n.t[mNow]) : 0;
      now = 'Právě teď: ' + sky + ', ' + wxT(c.temperature_2m) + '. Fouká ' + wxDir(c.wind_direction_10m) + ' vítr ' + Math.round(c.wind_speed_10m) + ' km/h.' + (n ? ' Dnešní den je tu ' + (Math.abs(diff) < 2 ? 'teplotně blízko dlouhodobému průměru pro ' + WX_MONTHS[mNow] + '.' : 'asi o ' + Math.abs(diff) + ' °C ' + (diff > 0 ? 'teplejší' : 'chladnější') + ' než dlouhodobý průměr pro ' + WX_MONTHS[mNow] + '.') : '');
      factsNow = [['Teplota teď', wxT(c.temperature_2m) + ', pocitově ' + wxT(c.apparent_temperature)], ['Vítr teď', wxDir(c.wind_direction_10m) + ', ' + Math.round(c.wind_speed_10m) + ' km/h, v nárazech ' + Math.round(c.wind_gusts_10m) + ' km/h'], ['Tlak', num(Math.round(c.pressure_msl)) + ' hPa'], ['Vlhkost vzduchu', Math.round(c.relative_humidity_2m) + ' %'], ['Oblačnost', Math.round(c.cloud_cover) + ' % oblohy'], ['Srážky za posledních 15 minut', c.precipitation ? dec1(c.precipitation) + ' mm' : 'žádné']];
      notes.push('Počasí v místě: Open-Meteo (open-meteo.com), stav v ' + c.time.slice(11) + ' místního času. Jde o výpočet předpovědního modelu pro tohle místo, ne o měření stanice.');
    }
    if (n) {
      const hot = n.t.indexOf(Math.max(...n.t)), cold = n.t.indexOf(Math.min(...n.t)), wet = n.p.indexOf(Math.max(...n.p)), dry = n.p.indexOf(Math.min(...n.p)), sum = n.p.reduce((a, b) => a + b, 0), zone = wxKoppenAt(lat, lon);
      clim = 'Dlouhodobě je tu nejteplejším měsícem ' + WX_MONTHS[hot] + ' s průměrem ' + wxT1(n.t[hot]) + ', nejchladnějším ' + WX_MONTHS[cold] + ' s průměrem ' + wxT1(n.t[cold]) + '. Za rok tu spadne asi ' + mm(sum) + ' srážek.';
      factsClim = [['Průměr pro ' + WX_MONTHS[mNow], wxT1(n.t[mNow]) + ', ' + mm(n.p[mNow])], ['Průměrná roční teplota', wxT1(n.t.reduce((a, b) => a + b, 0) / 12)], ['Nejteplejší měsíc', WX_MONTHS[hot] + ', ' + wxT1(n.t[hot])], ['Nejchladnější měsíc', WX_MONTHS[cold] + ', ' + wxT1(n.t[cold])], ['Srážky za rok', mm(sum)], ['Nejdeštivější měsíc', WX_MONTHS[wet] + ', ' + mm(n.p[wet])], ['Nejsušší měsíc', WX_MONTHS[dry] + ', ' + mm(n.p[dry])], ...(zone ? [['Podnebný pás', zone]] : [])];
      notes.push(n.land ? 'Dlouhodobý průměr za roky 1981 až 2010 pro pole sítě po půl stupni ze staničních měření, v Česku asi 55 × 36 km (University of Delaware, přes NOAA PSL). Na horách a v údolích se skutečnost může lišit.' : 'Dlouhodobý průměr za roky 1981 až 2010. Nad mořem a tam, kde chybějí stanice, jsou data hrubší: teplota z NCEP/NCAR Reanalysis 1, srážky z GPCP (obojí NOAA PSL).');
    }
    // nahoře to, na co se návštěvník právě dívá: u průměrů klimadiagram, jinak předpověď
    const partNow = days ? [cap('Předpověď na týden: nejvyšší a nejnižší teplota, srážky'), days] : [], partClim = n ? [cap('Klimadiagram: sloupce jsou průměrné srážky za měsíc, čára průměrná teplota'), wxDiagram(n)] : [], klima = wx.mode === 'klima';
    box.className = 'wxBox'; box.append(...(klima ? [...partClim, ...partNow] : [...partNow, ...partClim]));
    if (!d) notes.unshift('Počasí právě teď se nepodařilo stáhnout.'); if (!n) notes.push('Dlouhodobé průměry se nepodařilo stáhnout.');
    showInfo({ ...base, graf: box, txt: (klima ? [clim, now] : [now, clim]).filter(Boolean).join(' '), note: notes.join(' '), facts: klima ? [...factsClim, ...factsNow] : [...factsNow, ...factsClim] });
  });
}
// ťuknutí na jmenovku mapy: v kapitole Počasí otevře město, horu nebo sopku jako místo s počasím, jinde svou běžnou kartu
function mapClick(m) { if (wx.on && !wxTab() && (POINT_KINDS.has(m.kind) || m.kind === 'světadíl')) wxTap(m.lat, m.lon, m.text); else m.click(); }

/* ---------- karta kapitoly, tlačítka a přepínání ---------- */
const WX_TXT = {
  dnes: {
    tep: 'Barvy ukazují teplotu vzduchu dva metry nad zemí. U rovníku je teplo po celý rok, směrem k pólům teplota klesá. Nad pevninou se teplota mezi dnem a nocí mění víc než nad mořem. Ťukni kamkoli na Zemi a uvidíš počasí v tom místě.',
    sraz: 'Barevné skvrny ukazují, kde zrovna prší nebo sněží a jak silně. Srážky se drží hlavně u tlakových níží a v pásu kolem rovníku, kde teplý vlhký vzduch stoupá. Ťukni kamkoli na Zemi a uvidíš počasí v tom místě.',
    radar: 'Skutečné srážky, jak je právě měří meteorologické radary na zemi. Modrá je déšť, růžová sníh, bledě hnědá velmi slabé srážky. Nový snímek přichází každých deset minut. Ztmavená místa žádný radar nepokrývá, tam vrstva nic neukazuje, i když tam třeba prší.',
    foto: 'Skutečný snímek Země z družice. Bílé jsou mraky, sníh a led. Družice obíhá přes póly a Zemi pod sebou snímá pruh po pruhu, pokaždé za denního světla, dopoledne nebo krátce po poledni místního času. Kde je právě polární noc, snímek chybí, protože tam družice nemá světlo. Místo něj je tam vidět jen podkladová mapa.',
    '': 'Takhle právě teď proudí vzduch kolem celé Země. Ťukni kamkoli a uvidíš počasí v tom místě.',
  },
  klima: {
    tep: 'Podnebí je dlouhodobý průměr počasí. Barvy ukazují průměrnou teplotu vzduchu v jednotlivých měsících za třicet let. Čas běží po měsících: sleduj, jak se teplo během roku přesouvá mezi severní a jižní polokoulí. Ťukni na místo a uvidíš jeho klimadiagram.',
    sraz: 'Průměrné srážky v jednotlivých měsících. Kolem rovníku leží pás dešťů, který se během roku posouvá za Sluncem na sever a zase na jih. Kolem 30. rovnoběžky na obou polokoulích jsou suché pásy s pouštěmi. Ťukni na místo a uvidíš jeho klimadiagram.',
    pasy: '', // text má vrstva mapy (MAP_LAY_CARDS.podnebi), ať je na webu jen jednou
    '': 'Čárky ukazují, odkud kam v tomhle měsíci obvykle fouká. Ťukni na místo a uvidíš jeho klimadiagram.',
  },
};
function wxCard() {
  if (wxTab()) return wxTab().card();
  const klima = wx.mode === 'klima', f = wxFill(), pasy = klima && f === 'pasy' ? MAP_LAY_CARDS.podnebi() : null;
  const wind = wx.vitr ? (klima ? ' Čárky ukazují převládající vítr: pasáty, které vanou k rovníku, a západní větry v mírných šířkách.' : ' Čárky ukazují, kam fouká vítr. Čím je stopa delší a žlutější, tím je vítr silnější.') : '';
  const pres = !klima && wx.tlak ? ' Bílé čáry jsou izobary, spojují místa se stejným tlakem vzduchu. N je střed tlakové níže, V střed tlakové výše.' : '';
  const src = klima ? 'Průměry za roky 1981 až 2010: pevnina University of Delaware, oceány NCEP/NCAR Reanalysis 1 a GPCP, vítr NCEP/NCAR Reanalysis 1 (vše NOAA PSL). ' + (pasy ? pasy.note : '') + (wx.vitr ? ' Rychlost čárek je zvýrazněná.' : '')
    : f === 'radar' ? (wx.rvMsg || 'Radarová data: RainViewer (rainviewer.com)' + (wx.rvTime ? ', snímek z ' + fmtDT2.format(wx.rvTime) : '') + '. Radar ukazuje jen přítomnost, předpověď najdeš ve vrstvě Srážky.') + (wx.vitr || wx.tlak ? ' Vítr a tlak: model GFS (NOAA).' : '')
    : f === 'foto' ? (wx.photoMsg || 'Snímek ze dne ' + (wx.photoShown ? fmtD.format(new Date(wx.photoShown + 'T12:00Z')) : '…') + ', družice ' + (wx.photoShown >= '2018-01-05' ? 'NOAA-20, přístroj VIIRS' : 'Terra, přístroj MODIS') + '. Poskytuje NASA GIBS. Dnešní den ještě není celý nasnímaný, proto je snímek nejméně den starý.') + (wx.vitr || wx.tlak ? ' Vítr a tlak: model GFS (NOAA).' : '')
    : 'Teplota, srážky, vítr a tlak jsou z amerického předpovědního modelu GFS (NOAA, přes server PacIOOS). Zeměkoule ukazuje jeho data zjednodušeně, v síti po 2° (srážky po 1°) a po 3 hodinách. Malé přeháňky a bouřky a místní rozdíly v něm vidět nejsou.' + (wx.a && wx.a.coarse ? ' Hlavní server teď neodpovídá, proto jsou vidět záložní data téhož modelu v hrubší síti (12° × 10°, přes Open-Meteo): tlakové útvary a srážky jsou jen přibližné.' : '') + (wx.vitr ? ' Rychlost čárek je zvýrazněná.' : '');
  return { name: 'Počasí a podnebí', txt: (pasy ? pasy.txt : WX_TXT[wx.mode][f]) + (f === 'pasy' ? '' : wind + pres), note: src, facts: [] };
}
function wxLegend() { if (wxTab()) return wxTab().legend(); const f = wxFill(), l = f === 'pasy' && wx.mode === 'klima' ? ['Podnebné pásy', MAP_LAY_CARDS.podnebi().legend] : WX_LEG[f === 'sraz' && wx.mode === 'klima' ? 'srazK' : f]; if (l) legendShow(l[0], l[1]); else $('#legend').hidden = true; }
function wxSet(key, val) { // přepnutí vrstvy; plošná vrstva je vždy nejvýš jedna
  if (key === 'fill') wx.fill[wx.mode] = wx.fill[wx.mode] === val ? '' : val; else wx[key] = wx[key] ? 0 : 1;
  if (info) goBack(); else { card(baseCard()); acts(); }
}
function wxActs(a) {
  if (wxTab()) return wxTab().acts(a);
  const f = wxFill(), fill = (text, key) => Object.assign(pill(text, () => wxSet('fill', key), f === key), { id: 'wx-' + key });
  const seg2 = document.createElement('div'); seg2.className = 'seg'; seg2.id = 'wx-rezim'; seg2.append(Object.assign(pill('Teď', () => wxMode('dnes'), wx.mode === 'dnes'), { id: 'wx-ted' }), Object.assign(pill('Dlouhodobý průměr', () => wxMode('klima'), wx.mode === 'klima'), { id: 'wx-prumer' })); a.append(seg2);
  if (wx.mode === 'dnes') {
    const away = Math.abs(simMs - Date.now()) > 9e5;
    a.append(grp('Mapa'), fill('Teplota', 'tep'), fill('Srážky', 'sraz'), fill('Radar', 'radar'), fill('Snímek z družice', 'foto'), grp('Přes ni'), Object.assign(pill('Vítr', () => wxSet('vitr'), !!wx.vitr), { id: 'wx-vitr' }), Object.assign(pill('Tlak', () => wxSet('tlak'), !!wx.tlak), { id: 'wx-tlak' }));
    a.append(grp('Kdy a kde'), Object.assign(pill(away ? '↺ Zpět na teď' : '▶ Předpověď na 5 dní', () => { if (away) { simMs = Date.now(); $('#speed').value = 0; } else { $('#speed').value = 3; playing = true; syncPlay(); } setTimeout(acts, 60); }), { id: 'wx-predpoved' }));
  } else {
    a.append(grp('Mapa'), fill('Teplota', 'tep'), fill('Srážky', 'sraz'), fill('Podnebné pásy', 'pasy'), grp('Přes ni'), Object.assign(pill('Vítr', () => wxSet('vitr'), !!wx.vitr), { id: 'wx-vitr' }));
    const step = d => () => { const t = new Date(simMs); simMs = Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + d, 15, 12); playing = false; syncPlay(); };
    a.append(grp('Kdy a kde'), pill('◀ Měsíc', step(-1)), pill('Měsíc ▶', step(1)));
  }
  a.append(Object.assign(pill('Tady: ' + (homeName || 'střed Česka'), () => { wxTap(HOME[0], HOME[1], homeName || 'Střed Česka'); mapFly(HOME[0], HOME[1], 1.9); }), { id: 'wx-doma' }));
  wxLegend();
}
function wxChip() { // řádek pod nadpisem karty: jaký čas scéna ukazuje
  if (wxTab()) return wxTab().chip();
  if (wx.mode === 'klima') return 'Dlouhodobý průměr: ' + WX_MONTHS[new Date(simMs).getUTCMonth()];
  const off = simMs - Date.now(), f = wxFill(), needs = f === 'tep' || f === 'sraz' || wx.vitr || wx.tlak;
  if (f === 'radar' && !wx.vitr && !wx.tlak) return wx.rvTime ? 'Radar: ' + fmtDT2.format(wx.rvTime) : 'Stahuji radar…';
  if (!needs) return '';
  if (!wx.a && !wx.b) return wx.msg || 'Stahuji data modelu…';
  if (wx.a && wx.a.coarse && !wx.msg) wx.msg = 'záložní data v hrubší síti';
  return (Math.abs(off) < 9e5 ? 'Stav právě teď' : (off > 0 ? 'Předpověď: ' : 'Zpětně: ') + fmtDT2.format(simMs)) + (wx.msg ? ' · ' + wx.msg : '');
}
function wxOpen(mode, push) { // otevře záložku Počasí nebo Podnebí odkudkoli
  if (wx.on) return wxMode(mode, push);
  const i = kap('domov'), v = lv('mapa'); wx.mode = mode; if (!WX_TABS[mode]) wx.wmode = mode;
  if (kapI !== i) goKap(i, false); else if (L.id !== 'mapa') go(v);
  wx.want = mode; if (kapI === i && L.id === 'mapa' && !tr) setLevel(v, true); /* jinak záložku zapne setLevel po příletu */
}
function wxOff() { wx.want = null; if (wx.on) setLevel(lv('mapa'), true); }
function wxShow(mode, fill, vitr, tlak) { // průvodce a úvodní přehled: nastaví celou scénu najednou
  if (!wx.on) wxOpen(mode); else if (wx.mode !== mode) wxMode(mode); else if (mode === 'dnes') simMs = Date.now();
  wx.fill[mode] = fill; wx.vitr = vitr ? 1 : 0; if (tlak != null) wx.tlak = tlak ? 1 : 0; if (info) closeAll(); card(baseCard()); acts();
}
function wxMode(mode, push) {
  if (wx.mode === mode) return; const f = wx.fill[wx.mode]; if (!WX_TABS[mode] && !wxTab()) wx.fill[mode] = f === 'tep' || f === 'sraz' || f === '' ? f : 'tep'; /* teplota a srážky se přenášejí, ostatní vrstvy má jen jeden z režimů; Oceány a Život mají vrstvy vlastní */
  wx.mode = wx.want = mode; if (!WX_TABS[mode]) wx.wmode = mode; wx.tap++; wxLays(); $('#sub-wx').setAttribute('aria-pressed', !WX_TABS[mode]); for (const k in WX_TABS) $('#sub-' + k).setAttribute('aria-pressed', mode === k);
  simMs = Date.now(); $('#speed').value = wxYear(mode) ? 7 : 0; if (wxYear(mode) && !reduced) { playing = true; syncPlay(); }
  if (wx.on) { if (info) closeAll(); if (push !== false && !document.body.dataset.tema) history.replaceState(null, '', kapHash()); card(baseCard()); acts(); }
}
const WX_KEEP = ['staty', 'mesta', 'regiony', 'reky', 'hory', 'more'], WX_OFF = ['noc', 'pasma', 'podnebi', 'lide', 'proudy', 'sopky', 'issNow'];
const wxLays = () => { ocLays(); ziLays(); };
function wxSync() { // volá setLevel: vstup do kapitoly nastaví mapu pro počasí, odchod ji vrátí
  if (KAP[kapI].slug !== 'domov' || L.id !== 'mapa') wx.want = null; /* odchod jinam záložku zavře */
  const on = wxOn(); if (on === wx.on) return; wx.on = on; wx.tap++;
  if (on) {
    wx.keep = { mode: mapMode, lay: WX_KEEP.map(k => lay[k]) };
    for (const k of WX_OFF) if (lay[k]) setLay(k, 0);
    if (quakesOn) toggleQuakes(); if (tiltOn) set3d(false);
    mapMode = 'priroda'; lay.staty = 1; lay.mesta = lay.regiony = lay.reky = lay.hory = lay.more = 0; /* tečky měst by se pletly s čárkami větru, jdou zapnout ve vrstvách */
    simMs = Date.now(); if (wxYear(wx.mode) && !reduced) { playing = true; syncPlay(); } /* začíná se vždy dneškem, i když jinde běžel čas jinam */
    wxLays();
  } else {
    wxLays(); mapMode = wx.keep.mode; WX_KEEP.forEach((k, i) => lay[k] = wx.keep.lay[i]);
    wxBall.visible = wxG.visible = false; wxMarks.forEach(m => m.on = false); $('#wxTip').hidden = true; $('#legend').hidden = true;
    if (Math.abs(simMs - Date.now()) > 6e4) simMs = Date.now(); // rok podnebí ani předpověď se do jiných kapitol nepřenáší
  }
  document.body.classList.toggle('wx', on);
}
// záložka Počasí a podnebí kapitoly Země
(() => {
  const i = kap('domov');
  { const b = pill('Počasí a podnebí', () => wxOpen(wx.wmode || 'dnes'), false); b.id = 'sub-wx'; b.dataset.kap = i; $('#sub-mapa').after(b); } /* jedna záložka, mezi dneškem a průměrem se přepíná na kartě; hned za Mapu světa, ať tlačítko Další vede z jedné záložky na druhou */
  $('#sub-mapa').addEventListener('click', wxOff); // záložka Mapa světa vrací obyčejnou mapu
  const tip = document.createElement('div'); tip.id = 'wxTip'; tip.hidden = true; tip.setAttribute('aria-hidden', 'true'); document.body.append(tip);
})();

/* ---------- krok scény (volá hlavní smyčka v pohledu na mapu) ---------- */
let wxLast = 0;
function wxStep(now) {
  if (!wx.on) return; if (wxTab()) return wxTab().step(now); ocBall.visible = false; const dt = Math.min(.1, (now - wxLast) / 1000); wxLast = now;
  const klima = wx.mode === 'klima', f = wxFill(); let fillN = 0; wx.field = null; wx.msg = '';
  if (klima) {
    if (f === 'tep' || f === 'sraz' || wx.vitr) wxLoadAtlas().catch(() => { wx.msg = 'Data se nepodařilo stáhnout.'; });
    if (f === 'pasy') wxLoadKoppen().catch(() => {});
    const [m0, m1, mk] = wxMonth(); wxU.m0.value = m0; wxU.m1.value = m1; wxU.mk.value = mk;
    fillN = f === 'tep' && wx.atlas ? 4 : f === 'sraz' && wx.atlas ? 5 : f === 'pasy' && wx.koppen ? 6 : 0;
    if (wx.wind) wx.field = { g: WX_KGRID, u0: wx.wind.u[m0], u1: wx.wind.u[m1], v0: wx.wind.v[m0], v1: wx.wind.v[m1], k: mk };
  } else {
    const needs = f === 'tep' || f === 'sraz' || wx.vitr || wx.tlak;
    if (needs) {
      const t0 = Math.floor(simMs / WX_STEP) * WX_STEP, A = wxFrame(t0), B = wxFrame(t0 + WX_STEP); if (playing && +$('#speed').value > 1 && A && B) wxFrame(t0 + 2 * WX_STEP); // při přehrávání předpovědi další snímek dopředu
      const a = A || B || wx.a, b = B || A || wx.b; wx.a = a; wx.b = b; wx.k = A && B ? (simMs - t0) / WX_STEP : 0;
      if (!A && !B) { const s0 = wx.frames.get(t0); if (s0 && s0.err) wx.msg = Math.abs(simMs - Date.now()) > 864e5 ? 'pro tento čas model data nemá' : 'model počasí teď neodpovídá'; }
      if (a) {
        wxU.tA.value = a.tex; wxU.tB.value = b.tex; wxU.rA.value = a.rain; wxU.rB.value = b.rain; wxU.k.value = wx.k; wx.field = { g: WX_GRID, u0: a.u, u1: b.u, v0: a.v, v1: b.v, k: wx.k };
        const key = a.at + ':' + b.at + ':' + Math.round(wx.k * 6);
        if (wx.tlak && key !== wx.isoKey) { wx.isoKey = key; for (let i = 0; i < wxPNow.length; i++) wxPNow[i] = a.p[i] * (1 - wx.k) + b.p[i] * wx.k; wxIso(); }
      }
    }
    if (f === 'foto') wxPhoto(); if (f === 'radar') wxRadar(now);
    fillN = f === 'tep' && wx.a ? 1 : f === 'sraz' && wx.a ? 2 : f === 'foto' && wxU.photo.value ? 3 : f === 'radar' && wxU.rad.value ? 7 : 0;
  }
  const away = !klima && Math.abs(simMs - Date.now()) > 9e5; if (away !== wx.away) { wx.away = away; if (!info) acts(); } /* tlačítko předpovědi se mění na návrat do teď */
  const windOn = !!wx.vitr && !!wx.field && !reduced; wxU.fill.value = fillN; wxU.dim.value = windOn ? 1 : 0;
  wxBall.visible = fillN > 0 || windOn; wxG.visible = true; wxIsoLine.visible = !klima && !!wx.tlak && !!wx.a; if (wxP) wxP.mesh.visible = windOn;
  if (windOn) wxStepWind(dt);
}
// údaj pod kurzorem: hodnoty z modelu nebo z průměrů bez dalšího stahování
let wxMoveAt = 0;
renderer.domElement.addEventListener('pointermove', e => {
  const tip = $('#wxTip'); if (!wx.on || wxTab() || e.pointerType !== 'mouse' || e.buttons || tr) { tip.hidden = true; return; }
  if (performance.now() - wxMoveAt < 60) return; wxMoveAt = performance.now();
  ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, camera); const hit = ray.intersectObject(globe)[0]; let text = '';
  if (hit) {
    const lon = hit.uv.x * 360 - 180, lat = hit.uv.y * 180 - 90;
    if (wx.mode === 'klima') { const n = wxNormal(lat, lon), m = new Date(simMs).getUTCMonth(); if (n) text = WX_MONTHS[m] + ': ' + wxT1(n.t[m]) + ', ' + Math.round(n.p[m]) + ' mm'; }
    else if (wx.a) { wxCell(WX_GRID, lon, lat); const k = wx.k, v = A => wxBil(wx.a[A]) * (1 - k) + wxBil(wx.b[A]) * k, u = v('u'), w = v('v'), t = v('t'), p = v('p'); wxCell(WX_RGRID, lon, lat); const r = v('r'); text = wxT(t) + ' · ' + wxDir(Math.atan2(-u, -w) / Math.PI * 180) + ' vítr ' + Math.round(Math.hypot(u, w) * 3.6) + ' km/h · ' + num(Math.round(p)) + ' hPa' + (r >= .1 ? ' · srážky ' + dec1(r) + ' mm/h' : ''); }
  }
  tip.hidden = !text; if (text) { tip.textContent = text; tip.style.transform = `translate(${Math.min(W - 250, e.clientX + 14)}px,${e.clientY + 16}px)`; }
});
renderer.domElement.addEventListener('pointerleave', () => { $('#wxTip').hidden = true; });
