// Model Slunce: výchozí podoba záložky Slunce dnes. Koule s výřezem do nitra, živý povrch se skvrnami na dnešních skutečných místech (data z 12-slunce.js),
// protuberance, erupce na ťuknutí a sluneční vítr. Je to ilustrace, ne snímek: děje jsou zrychlené a zvýrazněné. Skutečné snímky zůstávají jako druhý pohled (sl.view === 'foto').
// Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
sl.view = 'model';
const slM = new THREE.Group(); gH.add(slM);
const SL_BASE = new THREE.Quaternion().setFromUnitVectors(V(1, 1, 1).normalize(), V(.34, .26, 1).normalize()); slM.quaternion.copy(SL_BASE); // výřez (osmina koule, kde jsou x, y i z kladné) míří ke kameře, trochu vpravo nahoru
const SL_NOISE = 'float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}';
sl.cut = false;
const slMU = { t: { value: 0 }, cut: { value: 0 }, map: { value: sunT }, nS: { value: 0 }, sp: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 1, .05)) } };
// povrch: stejná převalující se textura jako Slunce ve sluneční soustavě (dvě posouvané vrstvy), navíc pomalé vření, ztemnění k okraji a skvrny (sp = směr a velikost)
const slSurf = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 80), new THREE.ShaderMaterial({ uniforms: slMU,
  vertexShader: 'varying vec3 p,n,v;varying vec2 u;void main(){p=position;u=uv;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.0);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader: 'uniform sampler2D map;uniform float t,nS,cut;uniform vec4 sp[8];varying vec3 p,n,v;varying vec2 u;' + SL_NOISE +
    'void main(){if(cut>0.5&&p.x>0.0&&p.y>0.0&&p.z>0.0)discard;vec2 w=0.014*vec2(sin(u.y*38.0+t*0.9),cos(u.x*46.0-t*0.7));' +
    'vec3 a=texture2D(map,u+w+vec2(t*0.006,0.0)).rgb,b=texture2D(map,u*vec2(2.0,1.0)-w+vec2(-t*0.009,0.31)).rgb;float boil=ns(p*9.0+vec3(0.0,t*0.25,0.0))*0.6+ns(p*24.0-vec3(t*0.5,0.0,0.0))*0.4;' +
    'vec3 c=(a*0.75+b*0.55)*(0.52+0.58*boil);vec3 q=normalize(p);' +
    'for(int i=0;i<8;i++){if(float(i)>=nS)break;float d=distance(q,sp[i].xyz),s=sp[i].w;c*=mix(0.08,1.0,smoothstep(s*0.4,s*0.55,d))*mix(0.5,1.0,smoothstep(s*0.55,s,d));c+=vec3(0.30,0.20,0.05)*(1.0-smoothstep(s,s*2.4,d))*step(s,d);}' +
    'float mu=max(dot(normalize(n),normalize(v)),0.0);c*=0.5+0.7*pow(mu,0.6);gl_FragColor=vec4(c*0.98+vec3(0.28,0.10,0.0)*pow(1.0-mu,3.0),1.0);}' }));
slM.add(slSurf);
// tři stěny výřezu: žhavé jádro, zářivá zóna a konvektivní zóna, ve které stoupají a klesají proudy plynu; přechody jsou plynulé, vrstvy dělí jen tenká světlá linka
const slCutMat = new THREE.ShaderMaterial({ uniforms: slMU, side: THREE.DoubleSide,
  vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform float t;varying vec2 q;' + SL_NOISE + 'void main(){float r=length(q),a=atan(q.y,q.x);' +
    'float core=1.0-smoothstep(0.0,0.27,r),mid=smoothstep(0.2,0.72,r);vec3 c=mix(vec3(1.0,0.80,0.36),vec3(0.96,0.42,0.07),mid);' +
    'c*=0.9+0.2*ns(vec3(q*9.0,t*0.35));c=mix(c,vec3(1.0,0.98,0.90),core*(0.86+0.14*sin(t*2.4+ns(vec3(q*30.0,t))*4.0)));' +
    'float k=smoothstep(0.69,0.73,r),plume=ns(vec3(a*13.0,r*15.0-t*0.75,t*0.12))*0.65+ns(vec3(a*30.0,r*34.0-t*1.3,3.0))*0.35;' +
    'c=mix(c,mix(vec3(0.82,0.27,0.04),vec3(1.0,0.70,0.18),smoothstep(0.3,0.72,plume)),k);c=mix(c,vec3(1.0,0.86,0.42),smoothstep(0.965,1.0,r));' +
    'c+=vec3(0.22,0.16,0.06)*((1.0-smoothstep(0.0,0.007,abs(r-0.25)))+(1.0-smoothstep(0.0,0.007,abs(r-0.7))));gl_FragColor=vec4(c,1.0);}' });
const slFaces = [[0, 0, 0], [Math.PI / 2, 0, 0], [0, -Math.PI / 2, 0]].map(r => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 64, 0, Math.PI / 2), slCutMat); m.rotation.set(...r); m.visible = false; slM.add(m); return m; }); // roviny z = 0, y = 0 a x = 0
// chromosféra: tenký načervenalý lem; koróna: záře kolem
const slChrom = new THREE.Mesh(new THREE.SphereGeometry(1.014, 96, 64), new THREE.ShaderMaterial({ uniforms: slMU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec3 p,n,v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.0);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader: 'uniform float cut;varying vec3 p,n,v;void main(){if(cut>0.5&&p.x>0.0&&p.y>0.0&&p.z>0.0)discard;float f=pow(1.0-max(dot(normalize(n),normalize(v)),0.0),3.0);gl_FragColor=vec4(vec3(1.0,0.22,0.12)*f,1.0);}' }));
slM.add(slChrom);
const slCorona = [glow(0xffa530, 3.6, .9), glow(0xffd27a, 2.7, .7), glow(0xff7a20, 7.5, .3)]; slCorona.forEach(g => { g.renderOrder = -2; gH.add(g); });
// paprsky koróny: průsvitná deska za Sluncem natočená ke kameře, paprsky se pomalu mění
const slRays = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShaderMaterial({ uniforms: slMU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform float t;varying vec2 q;' + SL_NOISE + 'void main(){float r=length(q),a=atan(q.y,q.x);if(r<0.98)discard;float ray=ns(vec3(cos(a)*3.2,sin(a)*3.2,t*0.07))*0.6+ns(vec3(cos(a)*9.0,sin(a)*9.0,t*0.16+r*0.5))*0.4;' +
    'float f=pow(clamp(1.0-(r-1.0)/3.3,0.0,1.0),2.6)*smoothstep(0.32,0.78,ray);gl_FragColor=vec4(vec3(1.0,0.74,0.40)*f*0.5,1.0);}' }));
slRays.renderOrder = -1; gH.add(slRays);

/* ---------- protuberance: oblouky plynu nad povrchem ---------- */
const slLoops = [];
function slLoop(dir, turn, w, h) { // oblouk nad místem dir, natočený o úhel turn, široký w (radiány) a vysoký h (poloměry Slunce)
  const up = Math.abs(dir.y) < .9 ? V(0, 1, 0) : V(1, 0, 0), t1 = V().crossVectors(dir, up).normalize().applyAxisAngle(dir, turn), pts = [];
  for (let i = 0; i <= 24; i++) { const s = i / 24, th = (s - .5) * 2 * w; pts.push(dir.clone().multiplyScalar(Math.cos(th)).addScaledVector(t1, Math.sin(th)).multiplyScalar(1 + h * Math.sin(s * Math.PI))); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .016, 8), new THREE.MeshBasicMaterial({ color: 0xff5a26, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }));
  for (let i = 2; i < 24; i += 3) { const g = glow(0xff7a3a, .11, .55); g.position.copy(pts[i]); m.add(g); }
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
[['Jádro', 'jadro', slAnchor(.09, .09, 0)], ['Zářivá zóna', 'zarive', slAnchor(.36, .32, 0)], ['Konvektivní zóna', 'konvekce', slAnchor(.62, .58, 0)]].forEach(([t, k, o]) => label(t, o, 0, () => slModelOn() && sl.cut && slFaceSeen(), slPartCard(k)));
{ const o = slAnchor(-.55, .62, .56); label('Povrch', o, .02, () => slModelOn() && slOnFront(o), slPartCard('povrch')); }
const slCorO = new THREE.Object3D(); { const o = slCorO; gH.add(o); label('Koróna', o, 0, slModelOn, slPartCard('korona')); }
SL_PROM.slice(0, 2).forEach((d, i) => { const o = slAnchor(d.x * 1.2, d.y * 1.2, d.z * 1.2); label('Protuberance', o, .02, () => slModelOn() && (!i || camera.aspect >= 1) && slOnFront(o), slPartCard('protuberance')); });
// skvrny: dnešní aktivní oblasti přenesené na model; střed kotouče, jak ho vidíme ze Země, leží na modelu těsně pod výřezem
const SL_Q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(-.5, -.5, .7).normalize().applyQuaternion(slM.quaternion.clone().invert())); // v základním pohledu vlevo dole od výřezu
const slSpots = Array.from({ length: 8 }, () => { const o = new THREE.Object3D(), m = { o, reg: null }; slM.add(o); m.l = label('', o, .03, () => slModelOn() && !!m.reg && (!sl.cut || camera.aspect >= 1) && slOnFront(o), () => { slFlareFx(o.position.clone().normalize()); slRegion(m.reg); }); return m; });
function slModelSpots() { // volá se po načtení denní zprávy; bez dat zůstane povrch bez skvrn
  const now = Date.now(), b0 = slB0(now), turn = sl.day ? (now - Date.parse(sl.day) - 864e5) / 864e5 * 13.2 : 0, inCut = r => { const [x, y] = slPos(r.lat, r.lon + turn, b0), d = V(x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))).applyQuaternion(SL_Q); return sl.cut && d.x > -.03 && d.y > -.03 && d.z > -.03; }, list = sl.regs.filter(r => Math.abs(r.lon + turn) < 85 && r.spots > 0 && !inCut(r)).slice(0, 8); /* skvrna, která by padla do výřezu, se vynechá */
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
  return { name: 'Slunce dnes', txt: today + (sl.cut ? 'Výřez ukazuje nitro Slunce až do jádra. Ťukni na vrstvu a dozvíš se, co se v ní děje.' : 'Živý model Slunce. Otáčej jím a ťukni na skvrnu, protuberanci nebo korónu. Skvrny jsou tam, kde na Slunci dnes doopravdy jsou. Ťuknutím na skvrnu nad ní spustíš ukázku erupce. Tlačítko Nitro Slunce otevře výřez až do jádra.'), note: 'Model je ilustrace. Vrstvy uvnitř jsou ve správném poměru, ale barvy, zrnění a oblouky jsou zvýrazněné a děje zrychlené. Polohy skvrn, erupce, sluneční vítr a index Kp pocházejí z aktuálních dat NOAA Space Weather Prediction Center.', facts: c.facts };
}
function slView(v) { sl.view = v; if (info) closeAll(); flyTo = home0(); if (v === 'foto') { slApply(); slImage(); } card(baseCard()); acts(); }
function slCut(on) { sl.cut = on; slMU.cut.value = on ? 1 : 0; slFaces.forEach(f => f.visible = on); slM.rotation.set(0, 0, 0); slM.quaternion.copy(SL_BASE); slModelSpots(); if (on) flyTo = home0(); } /* výřez míří ke kameře, proto se model vrátí do základní polohy */
function slModelActs(a) {
  a.append(Object.assign(pill('Nitro Slunce', () => { if (info) closeAll(); slCut(!sl.cut); card(baseCard()); acts(); }, sl.cut), { id: 'sl-nitro' }), Object.assign(pill('▶ Spustit erupci', () => { const m = slSpots.find(m => m.reg && slOnFront(m.o)); slFlareFx((m ? m.o.position.clone() : slCam().clone().add(V(-.5, -.2, 0))).normalize()); slFlares(); }), { id: 'sl-erupce', className: 'pill go' }),
    Object.assign(pill('Sluneční vítr', slWind), { id: 'sl-vitr' }), Object.assign(pill('Polární záře', slAurora), { id: 'sl-zare' }), Object.assign(pill('Sluneční cyklus', slCycle), { id: 'sl-cyklus' }), Object.assign(pill('Skutečné snímky dnes', () => slView('foto')), { id: 'sl-foto' }));
}
let slMLast = 0, slAuto = 6; const SL_AXIS = V(0, 1, 0);
function slModelStep() { // volá slStep; model je vidět jen v pohledu model, jinak skutečný snímek
  const on = sl.view === 'model', now = performance.now(), dt = Math.min(.1, (now - slMLast) / 1000); slMLast = now;
  slM.visible = slRays.visible = on; slCorona.forEach(g => g.visible = on); controls.enableRotate = on; controls.enablePan = !on; controls.mouseButtons.LEFT = on ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN; controls.touches.ONE = on ? THREE.TOUCH.ROTATE : THREE.TOUCH.PAN;
  const wind = on && !!info && info.name === 'Sluneční vítr' && !reduced; slWindP.visible = wind;
  const tall = camera.aspect < 1; slEarth.position.set(tall ? .8 : 1.3, tall ? -1.3 : -1.1, .01); slCorO.position.set(tall ? -.7 : -1.25, tall ? 1.25 : 1.05, 0); /* na výšku by byly mimo obraz */
  if (!on) return; slDisc.visible = false; slMarks.forEach(m => m.o.visible = false); slEarth.visible = true;
  if (!reduced) slMU.t.value += dt; const t = slMU.t.value; slRays.quaternion.copy(camera.quaternion);
  if (!sl.cut && !info && !reduced) slM.rotateOnWorldAxis(SL_AXIS, dt * .035); /* Slunce se pomalu otáčí; s otevřeným výřezem nebo kartou stojí */
  if (!reduced && slFxT < 0 && t > slAuto) { slAuto = t + 14 + Math.random() * 14; const m = slSpots.filter(m => m.reg), d = m.length && Math.random() < .6 ? m[Math.floor(Math.random() * m.length)].o.position : SL_PROM[Math.floor(Math.random() * SL_PROM.length)]; slFlareFx(d.clone().normalize()); } /* občas erupce sama, nejčastěji nad skvrnami */
  slLoops.forEach((m, i) => { const k = Math.sin(t * .5 + i * 1.7); m.material.opacity = .55 + .35 * k; m.scale.setScalar(1 + .035 * k); }); /* oblouky dýchají */
  if (slFxT >= 0) { // erupce: záblesk trvá přes dvě vteřiny, oblak plynu letí osm vteřin
    slFxT += dt; const f = slFxT / 2.4; slFlash.material.opacity = f < 1 ? 1 - f * f : 0; slFlash.scale.setScalar(.25 + 1.5 * Math.min(1, f));
    const pos = slCme.geometry.attributes.position.array; for (let i = 0; i < SL_CME * 3; i++) pos[i] += slCmeV[i] * dt; slCme.geometry.attributes.position.needsUpdate = true;
    slCme.material.opacity = Math.max(0, Math.min(1, slFxT * 2) * (1 - slFxT / 8)); if (slFxT > 8) { slFxT = -1; slCme.material.opacity = 0; }
  }
  if (wind) { const pos = slWindP.geometry.attributes.position.array; slWindD.forEach(([d, ph], i) => { const r = 1.05 + ((t * .16 + ph) % 1) * 3.6; pos[i * 3] = d.x * r; pos[i * 3 + 1] = d.y * r; pos[i * 3 + 2] = d.z * r; }); slWindP.geometry.attributes.position.needsUpdate = true; }
}
