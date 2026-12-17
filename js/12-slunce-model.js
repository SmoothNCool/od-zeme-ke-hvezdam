// Model Slunce: výchozí podoba záložky Slunce dnes. Koule s výřezem do nitra, živý povrch se skvrnami na dnešních skutečných místech (data z 12-slunce.js),
// protuberance, erupce na ťuknutí a sluneční vítr. Je to ilustrace, ne snímek: děje jsou zrychlené a zvýrazněné. Skutečné snímky zůstávají jako druhý pohled (sl.view === 'foto').
// Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
sl.view = 'model';
const slM = new THREE.Group(); gH.add(slM);
slM.quaternion.setFromUnitVectors(V(1, 1, 1).normalize(), V(.34, .26, 1).normalize()); // výřez (osmina koule, kde jsou x, y i z kladné) míří ke kameře, trochu vpravo nahoru
const SL_NOISE = 'float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}';
const slMU = { t: { value: 0 }, nS: { value: 0 }, sp: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 1, .05)) } };
// povrch: zrnění, které se převaluje, ztemnění k okraji a skvrny (sp = směr a velikost)
const slSurf = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 80), new THREE.ShaderMaterial({ uniforms: slMU,
  vertexShader: 'varying vec3 p,n,v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.0);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader: 'uniform float t,nS;uniform vec4 sp[8];varying vec3 p,n,v;' + SL_NOISE +
    'void main(){if(p.x>0.0&&p.y>0.0&&p.z>0.0)discard;float g=ns(p*42.0+vec3(0.0,0.0,t*0.35))*0.6+ns(p*95.0-vec3(t*0.5,0.0,0.0))*0.4,big=ns(p*4.0+t*0.04);' +
    'vec3 c=mix(vec3(0.93,0.38,0.04),vec3(1.0,0.86,0.36),g*0.75+big*0.4);vec3 u=normalize(p);' +
    'for(int i=0;i<8;i++){if(float(i)>=nS)break;float d=distance(u,sp[i].xyz),s=sp[i].w;c*=mix(0.10,1.0,smoothstep(s*0.4,s*0.55,d))*mix(0.5,1.0,smoothstep(s*0.55,s,d));c+=vec3(0.22,0.14,0.0)*(1.0-smoothstep(s,s*2.4,d))*step(s,d);}' +
    'float mu=max(dot(normalize(n),normalize(v)),0.0);c*=0.42+0.62*pow(mu,0.5);gl_FragColor=vec4(c,1.0);}' }));
slM.add(slSurf);
// tři stěny výřezu: jádro, zářivá zóna a konvektivní zóna s bublinami stoupajícími k povrchu
const slCutMat = new THREE.ShaderMaterial({ uniforms: slMU, side: THREE.DoubleSide,
  vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform float t;varying vec2 q;' + SL_NOISE + 'void main(){float r=length(q),a=atan(q.y,q.x);vec3 c;' +
    'if(r<0.25)c=mix(vec3(1.0,1.0,0.93),vec3(1.0,0.92,0.55),r/0.25)*(1.0+0.07*sin(t*3.0));' +
    'else if(r<0.7){float k=(r-0.25)/0.45;c=mix(vec3(1.0,0.84,0.38),vec3(0.98,0.52,0.10),k)*(0.93+0.07*sin(r*110.0-t*1.2));}' +
    'else{float k=(r-0.7)/0.3,w=sin(a*30.0+sin((r-0.7)*26.0-t*0.9)*1.3),up=smoothstep(-0.3,0.5,w),flow=0.5+0.5*sin(r*60.0-t*2.2*(w>0.0?1.0:-1.0));c=mix(vec3(0.72,0.17,0.02),vec3(1.0,0.58,0.10),up*(0.55+0.45*flow));c=mix(c,vec3(1.0,0.84,0.34),smoothstep(0.972,1.0,r));}' +
    'c*=1.0-0.45*(1.0-smoothstep(0.0,0.006,abs(r-0.25)))-0.45*(1.0-smoothstep(0.0,0.006,abs(r-0.7)));gl_FragColor=vec4(c,1.0);}' });
[[0, 0, 0], [Math.PI / 2, 0, 0], [0, -Math.PI / 2, 0]].forEach(r => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 64, 0, Math.PI / 2), slCutMat); m.rotation.set(...r); slM.add(m); }); // roviny z = 0, y = 0 a x = 0
// chromosféra: tenký načervenalý lem; koróna: záře kolem
const slChrom = new THREE.Mesh(new THREE.SphereGeometry(1.014, 96, 64), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec3 p,n,v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.0);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader: 'varying vec3 p,n,v;void main(){if(p.x>0.0&&p.y>0.0&&p.z>0.0)discard;float f=pow(1.0-max(dot(normalize(n),normalize(v)),0.0),3.0);gl_FragColor=vec4(vec3(1.0,0.22,0.12)*f,1.0);}' }));
slM.add(slChrom);
const slCorona = [glow(0xffd9a0, 3.3, .5), glow(0xff9a3a, 5.2, .22), glow(0xffe9c8, 8.5, .1)]; slCorona.forEach(g => { g.renderOrder = -1; gH.add(g); });

/* ---------- protuberance: oblouky plynu nad povrchem ---------- */
const slLoops = [];
function slLoop(dir, turn, w, h) { // oblouk nad místem dir, natočený o úhel turn, široký w (radiány) a vysoký h (poloměry Slunce)
  const up = Math.abs(dir.y) < .9 ? V(0, 1, 0) : V(1, 0, 0), t1 = V().crossVectors(dir, up).normalize().applyAxisAngle(dir, turn), pts = [];
  for (let i = 0; i <= 24; i++) { const s = i / 24, th = (s - .5) * 2 * w; pts.push(dir.clone().multiplyScalar(Math.cos(th)).addScaledVector(t1, Math.sin(th)).multiplyScalar(1 + h * Math.sin(s * Math.PI))); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .016, 8), new THREE.MeshBasicMaterial({ color: 0xff5a26, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }));
  slM.add(m); slLoops.push(m); return m;
}
const SL_PROM = [V(-.75, .5, .45).normalize(), V(.5, -.75, .45).normalize(), V(-.3, -.5, .8).normalize()];
SL_PROM.forEach((d, i) => { slLoop(d, i * 1.1, .1, .16); slLoop(d, i * 1.1 + .25, .075, .1); slLoop(d, i * 1.1 - .2, .13, .22); });

/* ---------- erupce: záblesk a oblak plynu vyvržený do prostoru; sluneční vítr: částice letící od Slunce ---------- */
const SL_CME = 900, slCme = points(new Float32Array(SL_CME * 3), new THREE.PointsMaterial({ color: 0xffb060, size: .05, map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
slCme.frustumCulled = false; slM.add(slCme); const slCmeV = new Float32Array(SL_CME * 3), slFlash = glow(0xffffff, .1, 0); slM.add(slFlash); let slFxT = -1, slFxDir = V(0, 0, 1);
function slFlareFx(dir) { // dir = místo na povrchu v souřadnicích modelu
  slFxT = 0; slFxDir = dir.clone(); slFlash.position.copy(dir).multiplyScalar(1.03); const pos = slCme.geometry.attributes.position.array;
  for (let i = 0; i < SL_CME; i++) { const v = dir.clone().add(V(gauss(), gauss(), gauss()).multiplyScalar(.38)).normalize().multiplyScalar(.06 + Math.random() * .3); pos.set(dir.clone().multiplyScalar(1.02).toArray(), i * 3); slCmeV.set(v.toArray(), i * 3); }
}
const SL_WIND = 1400, slWindP = points(new Float32Array(SL_WIND * 3), new THREE.PointsMaterial({ color: 0xfff0c8, size: .045, map: glowTex, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false }));
slWindP.frustumCulled = false; slWindP.visible = false; gH.add(slWindP);
const slWindD = Array.from({ length: SL_WIND }, () => [V(gauss(), gauss(), gauss()).normalize(), Math.random()]);

/* ---------- vrstvy a útvary, na které jde ťuknout ---------- */
const SL_PARTS = {
  jadro: { name: 'Jádro Slunce', txt: 'V jádru je asi 15 milionů °C a obrovský tlak. Jádra vodíku se tu slučují na helium a při tom se uvolňuje energie. Tomu ději se říká jaderná fúze. Je to zdroj všeho slunečního světla a tepla.', note: 'Jádro nikdo neviděl. O nitru Slunce víme z toho, jak se jeho povrch chvěje, podobně jako o nitru Země z vln zemětřesení.', facts: [['Teplota', 'asi 15 milionů °C'], ['Sahá', 'asi do čtvrtiny poloměru Slunce'], ['Co se tu děje', 'vodík se mění na helium']] },
  zarive: { name: 'Zářivá zóna', txt: 'Energie z jádra tudy putuje ven jako záření. Hmota je tu tak hustá, že světlo pořád naráží do částic a mění směr. Z jádra k horní hranici konvektivní zóny, tedy skoro až k povrchu, se tak energie dostává asi 170 000 let.', note: '', facts: [['Sahá', 'asi do 70 % poloměru Slunce'], ['Jak se tu šíří energie', 'zářením']] },
  konvekce: { name: 'Konvektivní zóna', txt: 'Tady se horký plyn převaluje jako voda v hrnci. Horké bubliny stoupají k povrchu, tam se ochladí a klesají zpátky dolů. Tak se energie dostane až na povrch.', note: 'V modelu jsou bubliny mnohem větší a rychlejší než doopravdy.', facts: [['Kde je', 'vnějších asi 30 % poloměru Slunce'], ['Jak se tu šíří energie', 'prouděním']] },
  povrch: { name: 'Povrch Slunce (fotosféra)', txt: 'Vrstva, kterou vidíme jako povrch Slunce. Není pevná, Slunce je celé z horkého, elektricky nabitého plynu, plazmatu. Odtud k nám letí sluneční světlo. Zrnění na povrchu jsou vrcholky bublin z konvektivní zóny.', note: 'Skvrny jsou v modelu tam, kde dnes doopravdy jsou. Jejich velikost je zvětšená, aby byly vidět.', facts: [['Teplota', 'asi 5 500 °C'], ['Světlo k Zemi letí', 'asi 8 minut']] },
  korona: { name: 'Koróna', txt: 'Vnější atmosféra Slunce. Je velmi řídká a sahá daleko do prostoru. Má až 2 miliony °C, je tedy mnohem žhavější než povrch pod ní. Proč je tak horká, patří k největším záhadám Slunce. Pouhým okem je koróna ze Země vidět jen při úplném zatmění Slunce.', note: 'Mezi povrchem a korónou je tenká načervenalá vrstva, chromosféra.', facts: [['Teplota', 'až 2 miliony °C'], ['Co z ní uniká', 'sluneční vítr']] },
  protuberance: { name: 'Protuberance', txt: 'Oblak plynu, který se vznáší nad povrchem Slunce. Drží ho tam magnetické pole. Velké protuberance tvoří oblouky a smyčky, do kterých by se Země vešla mnohokrát. Když se magnetické pole naruší, může protuberance vyletět do prostoru.', note: 'V modelu jsou oblouky zvětšené a stojí na stálých místech.', facts: [] },
};
const slAnchor = (x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); slM.add(o); return o; };
const slModelOn = () => L.id === 'slunce' && sl.view === 'model', slLocal = V(), slW = V();
const slCam = () => slLocal.copy(camera.position).sub(controls.target).normalize().applyQuaternion(slM.quaternion.clone().invert()); // směr ke kameře v souřadnicích modelu
const slFaceSeen = () => { const c = slCam(); return c.x > .08 && c.y > .08 && c.z > .08; }; // do výřezu je vidět
const slOnFront = o => slW.copy(o.position).normalize().dot(slCam()) > .15;
const slPartCard = k => () => showInfo({ ...SL_PARTS[k], open: true });
[['Jádro', 'jadro', slAnchor(.09, .09, 0)], ['Zářivá zóna', 'zarive', slAnchor(.36, .32, 0)], ['Konvektivní zóna', 'konvekce', slAnchor(.62, .58, 0)]].forEach(([t, k, o]) => label(t, o, 0, () => slModelOn() && slFaceSeen(), slPartCard(k)));
{ const o = slAnchor(-.55, .62, .56); label('Povrch', o, .02, () => slModelOn() && slOnFront(o), slPartCard('povrch')); }
{ const o = new THREE.Object3D(); o.position.set(-1.25, 1.05, 0); gH.add(o); label('Koróna', o, 0, slModelOn, slPartCard('korona')); }
SL_PROM.slice(0, 2).forEach(d => { const o = slAnchor(d.x * 1.2, d.y * 1.2, d.z * 1.2); label('Protuberance', o, .02, () => slModelOn() && slOnFront(o), slPartCard('protuberance')); });
// skvrny: dnešní aktivní oblasti přenesené na model; střed kotouče, jak ho vidíme ze Země, leží na modelu těsně pod výřezem
const SL_Q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(-.5, -.5, .7).normalize().applyQuaternion(slM.quaternion.clone().invert())); // v základním pohledu vlevo dole od výřezu
const slSpots = Array.from({ length: 8 }, () => { const o = new THREE.Object3D(), m = { o, reg: null }; slM.add(o); m.l = label('', o, .03, () => slModelOn() && !!m.reg && slOnFront(o), () => { slFlareFx(o.position.clone().normalize()); slRegion(m.reg); }); return m; });
function slModelSpots() { // volá se po načtení denní zprávy; bez dat zůstane povrch bez skvrn
  const now = Date.now(), b0 = slB0(now), turn = sl.day ? (now - Date.parse(sl.day) - 864e5) / 864e5 * 13.2 : 0, inCut = r => { const [x, y] = slPos(r.lat, r.lon + turn, b0), d = V(x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))).applyQuaternion(SL_Q); return d.x > -.03 && d.y > -.03 && d.z > -.03; }, list = sl.regs.filter(r => Math.abs(r.lon + turn) < 85 && r.spots > 0 && !inCut(r)).slice(0, 8); /* skvrna, která by padla do výřezu, se vynechá */
  slSpots.forEach((m, i) => {
    const r = list[i] || null; m.reg = r; if (!r) return; const [x, y] = slPos(r.lat, r.lon + turn, b0), d = V(x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))).applyQuaternion(SL_Q);
    m.o.position.copy(d).multiplyScalar(1.01); slMU.sp.value[i].set(d.x, d.y, d.z, THREE.MathUtils.clamp(.03 + Math.sqrt(r.area) * .0035, .035, .09));
    if (m.l.el.textContent !== 'Skvrny ' + r.n) { m.l.el.textContent = 'Skvrny ' + r.n; m.l.w = 0; }
  });
  slMU.nS.value = list.length;
}
console.assert((d => !(d.x > 0 && d.y > 0 && d.z > 0))(V(0, 0, 1).applyQuaternion(SL_Q)) && (c => c.x > .08 && c.y > .08 && c.z > .08)(V(0, 0, 1).applyQuaternion(slM.quaternion.clone().invert())), 'střed slunečního kotouče leží na modelu mimo výřez a do výřezu je ze základního pohledu vidět');

/* ---------- karta, tlačítka a krok modelu ---------- */
function slModelCard() {
  const c = slCard(), today = c.txt.startsWith('Dnes: ') ? c.txt.slice(0, c.txt.indexOf('. ') + 2) : '';
  return { name: 'Slunce dnes', txt: today + 'Model Slunce s výřezem až do jádra. Otáčej jím a ťukni na vrstvu, skvrnu nebo protuberanci. Skvrny jsou tam, kde na Slunci dnes doopravdy jsou. Ťuknutím na skvrnu nad ní spustíš ukázku erupce.', note: 'Model je ilustrace. Vrstvy uvnitř jsou ve správném poměru, ale barvy, zrnění a oblouky jsou zvýrazněné a děje zrychlené. Polohy skvrn, erupce, sluneční vítr a index Kp pocházejí z aktuálních dat NOAA Space Weather Prediction Center.', facts: c.facts };
}
function slView(v) { sl.view = v; if (info) closeAll(); flyTo = home0(); if (v === 'foto') { slApply(); slImage(); } card(baseCard()); acts(); }
function slModelActs(a) {
  a.append(Object.assign(pill('▶ Spustit erupci', () => { const m = slSpots.find(m => m.reg && slOnFront(m.o)); slFlareFx((m ? m.o.position.clone() : slCam().clone().add(V(-.5, -.2, 0))).normalize()); slFlares(); }), { id: 'sl-erupce', className: 'pill go' }),
    Object.assign(pill('Sluneční vítr', slWind), { id: 'sl-vitr' }), Object.assign(pill('Polární záře', slAurora), { id: 'sl-zare' }), Object.assign(pill('Sluneční cyklus', slCycle), { id: 'sl-cyklus' }), Object.assign(pill('Skutečné snímky dnes', () => slView('foto')), { id: 'sl-foto' }));
}
let slMLast = 0;
function slModelStep() { // volá slStep; model je vidět jen v pohledu model, jinak skutečný snímek
  const on = sl.view === 'model', now = performance.now(), dt = Math.min(.1, (now - slMLast) / 1000); slMLast = now;
  slM.visible = on; slCorona.forEach(g => g.visible = on); controls.enableRotate = on; controls.enablePan = !on; controls.mouseButtons.LEFT = on ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN; controls.touches.ONE = on ? THREE.TOUCH.ROTATE : THREE.TOUCH.PAN;
  const wind = on && !!info && info.name === 'Sluneční vítr' && !reduced; slWindP.visible = wind;
  if (!on) return; slDisc.visible = false; slMarks.forEach(m => m.o.visible = false); slEarth.visible = true;
  if (!reduced) slMU.t.value += dt; const t = slMU.t.value;
  slLoops.forEach((m, i) => { m.material.opacity = .6 + .3 * Math.sin(t * 1.3 + i * 1.7); });
  if (slFxT >= 0) { // erupce: záblesk trvá přes dvě vteřiny, oblak plynu letí osm vteřin
    slFxT += dt; const f = slFxT / 2.4; slFlash.material.opacity = f < 1 ? 1 - f * f : 0; slFlash.scale.setScalar(.25 + 1.5 * Math.min(1, f));
    const pos = slCme.geometry.attributes.position.array; for (let i = 0; i < SL_CME * 3; i++) pos[i] += slCmeV[i] * dt; slCme.geometry.attributes.position.needsUpdate = true;
    slCme.material.opacity = Math.max(0, Math.min(1, slFxT * 2) * (1 - slFxT / 8)); if (slFxT > 8) { slFxT = -1; slCme.material.opacity = 0; }
  }
  if (wind) { const pos = slWindP.geometry.attributes.position.array; slWindD.forEach(([d, ph], i) => { const r = 1.05 + ((t * .16 + ph) % 1) * 3.6; pos[i * 3] = d.x * r; pos[i * 3 + 1] = d.y * r; pos[i * 3 + 2] = d.z * r; }); slWindP.geometry.attributes.position.needsUpdate = true; }
}
