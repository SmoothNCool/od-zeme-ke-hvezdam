// Úkazy na obloze: den a noc jedním ťuknutím, meteorické roje, kometa, polární záře, družice. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
// Obzor je ve skupině gO ve světových souřadnicích: nahoru +Y, sever −Z, východ +X. Hvězdy jsou ve skupině sky, směr z rovníkových souřadnic se do světa převede jejím natočením.
const skyWorld = (raH, dec) => eqToScene(raH, dec).applyQuaternion(sky.quaternion);
const sunAltAt = ms => Math.asin(eclDir(sunLamAt(ms)).dot(zenithAt(ms)));
function findTime(test, from = simMs) { // první okamžik v příštích 30 hodinách, kdy platí test (krok 10 minut)
  for (let t = from; t < from + 30 * 36e5; t += 6e5) if (test(t)) return t;
  return null;
}
function goNight() {
  const t = findTime(t => sunAltAt(t) < rad(-12)) || findTime(t => sunAltAt(t) < sunAltAt(t - 6e5) && sunAltAt(t) < sunAltAt(t + 6e5)); // v létě u nás nebývá úplná tma, pak nejtmavší chvíle
  simMs = t; skySlow();
}
function goDay() { // nejbližší poledne: Slunce nejvýš
  simMs = findTime(t => sunAltAt(t) > rad(5) && sunAltAt(t) > sunAltAt(t - 6e5) && sunAltAt(t) >= sunAltAt(t + 6e5)); skySlow();
}
function skySlow() { playing = true; syncPlay(); $('#speed').value = 1; acts(); } // 1 s = 1 minuta, ať úkazy neutečou
function lookSky(dir) { const d = dir.clone(); d.y = Math.max(d.y, .35); d.normalize(); camera.position.copy(d.multiplyScalar(-.1)); controls.target.set(0, 0, 0); }
const azAlt = (az, alt) => V(Math.cos(rad(alt)) * Math.sin(rad(az)), Math.sin(rad(alt)), -Math.cos(rad(alt)) * Math.cos(rad(az)));

/* ---------- úkazy ---------- */
// čas: nejbližší maximum roje v našem čase; radiant: rektascenze v hodinách a deklinace
const nextUTC = (m, d, h) => { const y = new Date(simMs).getUTCFullYear(); let t = Date.UTC(y, m, d, h); if (t < simMs - 2 * 864e5) t = Date.UTC(y + 1, m, d, h); return t; };
const SHOWER_NOTE = 'V modelu padají meteory mnohem častěji než doopravdy. Meteory se zdánlivě rozbíhají z jednoho místa na obloze, z radiantu, podle jehož souhvězdí se roj jmenuje.';
const SKY_FX = {
  perseidy: { name: 'Perseidy', when: () => nextUTC(7, 12, 21), radiant: [3.07, 58], look: true,
    txt: 'Nejznámější letní meteorický roj. Země každý rok v srpnu prolétá prachem, který za sebou nechala kometa Swift–Tuttle. Zrnka velká jako písek vletí do atmosféry rychlostí 59 km/s a shoří jako padající hvězdy.', note: SHOWER_NOTE,
    facts: [['Maximum', '12. až 13. srpna'], ['Za hodinu', 'až kolem 100 meteorů'], ['Mateřská kometa', '109P/Swift–Tuttle'], ['Radiant', 'souhvězdí Persea']], wiki: { t: 'Perseidy' } },
  geminidy: { name: 'Geminidy', when: () => nextUTC(11, 14, 21), radiant: [7.47, 32.5], look: true,
    txt: 'Nejsilnější roj roku, padá v prosinci. Zvláštní je tím, že ho nezpůsobuje kometa, ale planetka Phaethon. Meteory jsou pomalejší a často jasné.', note: SHOWER_NOTE,
    facts: [['Maximum', '13. až 14. prosince'], ['Za hodinu', 'až kolem 150 meteorů'], ['Mateřské těleso', 'planetka 3200 Phaethon'], ['Radiant', 'souhvězdí Blíženců']], wiki: { t: 'Geminidy' } },
  leonidy: { name: 'Leonidy', when: () => nextUTC(10, 18, 3), radiant: [10.13, 21.6], look: true,
    txt: 'Listopadový roj z komety Tempel–Tuttle. Většinou je slabý, ale jednou za zhruba 33 let může nastat meteorický déšť s tisíci meteorů za hodinu, jako v letech 1833 a 1966. Meteory patří k nejrychlejším ze všech rojů.', note: SHOWER_NOTE,
    facts: [['Maximum', '17. až 18. listopadu, nad ránem'], ['Rychlost', '71 km/s'], ['Mateřská kometa', '55P/Tempel–Tuttle'], ['Radiant', 'souhvězdí Lva']], wiki: { t: 'Leonidy' } },
  kometa: { name: 'Jasná kometa', when: () => findTime(t => sunAltAt(t) < rad(-10)), look: true,
    txt: 'Párkrát za desetiletí přiletí kometa, kterou je vidět pouhým okem. Večer po setmění stojí nízko nad západem a její ohon míří od Slunce, které je pod obzorem. Tak to vypadalo třeba v říjnu 2024 s kometou Tsuchinshan–ATLAS.', note: 'Kometa v modelu je ukázka, ne skutečná kometa na nastavené datum. Jasné komety nejde dlouho dopředu předpovědět.',
    facts: [['Ohon míří', 'od Slunce'], ['Slavné komety', 'Hale–Bopp 1997, NEOWISE 2020, Tsuchinshan–ATLAS 2024']], wiki: { t: 'Kometa' } },
  polarni: { name: 'Polární záře', when: () => findTime(t => sunAltAt(t) < rad(-15)) || findTime(t => sunAltAt(t) < rad(-8)), look: true,
    txt: 'Když Slunce vyvrhne obří oblak nabitých částic a ten narazí do Země, rozzáří se vysoko v atmosféře kyslík a dusík. U pólů je polární záře častá, u nás jen při nejsilnějších magnetických bouřích, nízko nad severním obzorem.', note: 'Zelenou barvu dává kyslík ve výšce asi 100 až 200 km, červenou kyslík ještě výš, nad 200 km. Z Česka byla výrazná polární záře vidět třeba v květnu a říjnu 2024.',
    facts: [['Výška', '80 až 500 km'], ['U nás je vidět', 'na severu, vzácně'], ['Zelená', 'kyslík'], ['Červená', 'kyslík ve větší výšce']], wiki: { t: 'Polární záře' } },
  zatmeni: { name: 'Zatmění Měsíce', ico: '🌘', when: () => { const next = f => ECLIPSES.moon.find(e => e[0] > simMs - 864e5 && f(e)), e = next(e => e[1].startsWith('úplné')) || next(() => true); return e ? e[0] - 75 * 6e4 : null; }, look: true,
    txt: 'Při úplňku se Měsíc dostane do stínu Země. Nezmizí, ale potemní a zčervená, protože na něj dopadá jen světlo lomené zemskou atmosférou, stejně červené jako při západu Slunce. Model přepne na nejbližší úplné zatmění viditelné z Evropy.', note: 'Data zatmění: NASA. Zatmění Měsíce je vidět ze všech míst, kde je Měsíc zrovna nad obzorem, a dívat se na něj je úplně bezpečné.',
    facts: [['Kdy', 'jen při úplňku'], ['Barva', 'tmavě červená až měděná'], ['Trvá', 'až kolem 4 hodin, úplná fáze nejvýš asi 1 hodinu 47 minut']], wiki: { t: 'Zatmění Měsíce' } },
  druzice: { name: 'Družice', when: () => findTime(t => sunAltAt(t) < rad(-8)), look: false,
    txt: 'Po setmění je vidět, jak po obloze pomalu a bez blikání plují světelné tečky. Jsou to družice, které jsou vysoko ještě na slunci a odrážejí jeho světlo. Za pár minut přeletí celou oblohu. Řada teček za sebou je vlak družic Starlink krátce po startu.', note: 'Družice v modelu letí po náhodných drahách, skutečné přelety se počítají z jejich drah. Nejjasnější je Mezinárodní vesmírná stanice.',
    facts: [['Kdy jsou vidět', 'hlavně 1 až 2 hodiny po západu a před východem Slunce'], ['Na oběžné dráze', 'asi 16 tisíc funkčních družic, většina z nich patří do sítě Starlink'], ['Nejjasnější', 'Mezinárodní vesmírná stanice']], wiki: { t: 'Umělá družice' } },
};
let skyFx = null;
const fxOn = key => !!(info && info.fx === key && L.id === 'obloha');
function startFx(key) {
  const f = SKY_FX[key], t = f.when(); if (t) simMs = t; skySlow(); caught = 0; catchEnd = performance.now() + CATCH_MS;
  const ev = key === 'zatmeni' && ECLIPSES.moon.find(e => e[0] > simMs);
  showInfo(Object.assign({ fx: key, tiles: fxTiles(key), chipsTitle: 'Další úkazy' }, f, ev ? { note: 'Tohle zatmění doopravdy nastane ' + fmtD.format(ev[0]) + ': ' + ev[1] + '. ' + f.note } : {}));
  setTimeout(() => { // po přepnutí času se natočí obloha, teprve pak jde zamířit pohled
    if (f.radiant) lookSky(skyWorld(...f.radiant)); else if (key === 'zatmeni') lookSky(moonSky.getWorldPosition(V()).normalize()); else if (key === 'kometa') lookSky(azAlt(285, 15)); else if (key === 'polarni') lookSky(azAlt(0, 15)); else lookSky(azAlt(180, 45));
  }, 60);
}
const FX_ICO = { perseidy: '☄️', geminidy: '🌠', leonidy: '🦁', kometa: '☄️', polarni: '🌌', zatmeni: '🌘', druzice: '🛰️' };
const fxWhen = k => { const f = SKY_FX[k]; if (!f.radiant && k !== 'zatmeni') return { kometa: 'ukázka jasné komety', polarni: 'ukázka, u nás vzácně', druzice: 'každý večer po setmění' }[k]; const t = f.when(); return t ? 'nejbližší: ' + fmtD.format(t) : ''; };
const fxTiles = skip => Object.keys(SKY_FX).filter(k => k !== skip).map(k => [FX_ICO[k], SKY_FX[k].name, fxWhen(k), () => startFx(k)]);
const fxChips = () => [];
const showSkyFx = () => showInfo({ open: true, name: 'Úkazy na obloze', txt: 'Vyber úkaz. Model přepne čas na noc, kdy je vidět, a natočí pohled tam, kam se dívat. Padající hvězdy jde chytat ťuknutím.', note: 'Čas běží pomalu, 1 s = 1 minuta. Tlačítkem Teď dole se vrátíš do skutečného okamžiku.', facts: [], tiles: fxTiles(), chipsTitle: 'Úkazy' });
function skyActs(a) {
  const night = sunAlt < rad(-6);
  if (!info) document.querySelectorAll('#sub .dyn').forEach((b, k) => b.setAttribute('aria-pressed', k === 0)); // po zavření karty úkazu je zase vybraná obyčejná obloha
  a.append(pill('Noc', () => { goNight(); setTimeout(acts, 250); }, night), pill('Den', () => { goDay(); setTimeout(acts, 250); }, sunAlt > 0));
  if (!info) a.append(pill('Místo: ' + (homeName || 'střed Česka'), () => $('#setB').click()));
}

/* ---------- kreslení úkazů ---------- */
// meteory z radiantu: start kus od radiantu, letí směrem od něj
const radMark = new THREE.Object3D(); gO.add(radMark);
label('Radiant', radMark, 0, () => !!(info && SKY_FX[info.fx] && SKY_FX[info.fx].radiant && L.id === 'obloha' && radMark.position.y > 60), null, 'star');
let showerWait = 0;
// meteor: svítící hlava letí z a do b a táhne za sebou slábnoucí stopu; pak zhasne
// pomalejší než doopravdy, aby šel meteor stihnout chytit; chytat jde, dokud je vidět stopa
const MET_FLY = 1.1, MET_FADE = 1.3;
const pos0 = (g, a) => { for (let i = 0; i < 3; i++) g.attributes.position.setXYZ(i, a.x, a.y, a.z); };
function spawnMeteor(a, b, color) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Array(9).fill(0), 3)); // trojúhelník: špička vzadu, základna v hlavě
  g.setAttribute('color', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 1, 1, 1], 3));
  const trail = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })), head = glow(color, 46, 1); trail.frustumCulled = false;
  head.position.copy(a); pos0(g, a); // hned na místo: v počátku souřadnic stojí kamera a záře by na jeden snímek zakryla celou oblohu
  const m = new THREE.Group(); m.add(trail, head); m.userData = { a, b, t: 0, trail, head }; meteors.add(m); return m;
}
function stepMeteorAnim(dt) {
  for (const m of [...meteors.children]) {
    const u = m.userData; u.t += dt; const k = Math.min(1, u.t / MET_FLY), fade = Math.max(0, 1 - Math.max(0, u.t - MET_FLY) / MET_FADE);
    const hp = u.a.clone().lerp(u.b, k), tp = u.a.clone().lerp(u.b, Math.max(0, k - .6));
    const pos = u.trail.geometry.attributes.position; const w = hp.clone().cross(u.b.clone().sub(u.a)).normalize().multiplyScalar(4.5); // šířka stopy kolmo na směr letu i na směr pohledu
    pos.setXYZ(0, tp.x, tp.y, tp.z); pos.setXYZ(1, hp.x + w.x, hp.y + w.y, hp.z + w.z); pos.setXYZ(2, hp.x - w.x, hp.y - w.y, hp.z - w.z); pos.needsUpdate = true;
    u.trail.material.opacity = fade; u.head.position.copy(hp); u.head.material.opacity = k < 1 ? 1 : fade * .6;
    if (u.t > MET_FLY + MET_FADE || u.caught) { meteors.remove(m); u.trail.geometry.dispose(); u.trail.material.dispose(); u.head.material.dispose(); }
  }
}
function meteorLine(a, b, color) { spawnMeteor(a, b, color); }
function stepShower(dt, f) {
  const R = skyWorld(...f.radiant); radMark.position.copy(R).multiplyScalar(1880);
  if (R.y < -.15 || sunAlt > rad(-6)) return;
  showerWait -= dt; if (showerWait > 0) return; showerWait = .25 + Math.random() * .5;
  const d = V(Math.random() - .5, Math.random() - .5, Math.random() - .5).addScaledVector(R, -1).normalize(), d2 = d.addScaledVector(R, -d.dot(R)).normalize();
  const a0 = rad(6 + Math.random() * 45), len = rad(4 + Math.random() * 9), at = th => R.clone().multiplyScalar(Math.cos(th)).addScaledVector(d2, Math.sin(th)).multiplyScalar(1900);
  const s = at(a0); if (s.y < 120) return;
  meteorLine(s, at(a0 + len), Math.random() < .2 ? 0xbfffd8 : 0xffffff);
}
// kometa: hlava a ohon od Slunce
const cometSky = new THREE.Group(); cometSky.visible = false; gO.add(cometSky);
const cometHead = glow(0xe8fbff, 90); cometSky.add(cometHead, glow(0xffffff, 26));
// ohon je průsvitná plocha s kresleným přechodem: jas slábne s délkou, šířka roste, prachový ohon se stáčí do strany
const tailTex = (bend, w0, w1) => canvasTex((g, s) => {
  for (let x = 0; x < s; x++) {
    const t = x / s, y0 = s / 2 + bend * t * t * s, w = w0 + (w1 - w0) * t, a = Math.pow(1 - t, 1.6), gr = g.createLinearGradient(0, y0 - w, 0, y0 + w);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,' + a + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(x, y0 - w, 1, w * 2);
  }
}, 256);
const tailMesh = (tex, color, len, wid, opacity) => { // plocha začíná v hlavě (levý okraj) a míří podél osy X
  const g = new THREE.PlaneGeometry(len, wid); g.translate(len / 2, 0, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cometSky.add(m); return m;
};
const ionTail = tailMesh(tailTex(0, 3, 16), 0x7fc8ff, 620, 300, .85), dustTail = tailMesh(tailTex(.34, 5, 60), 0xffe9bd, 470, 470, .8);
label('Kometa', cometHead, 0, () => fxOn('kometa'), null, 'star');
function stepCometSky() {
  const head = azAlt(285, 15), sun = eclDir(sunLamAt(simMs)).applyQuaternion(sky.quaternion);
  const away = head.clone().sub(sun).addScaledVector(head, -head.clone().sub(sun).dot(head)).normalize(); // tečný směr od Slunce
  const side = away.clone().cross(head).normalize(), M = new THREE.Matrix4().makeBasis(away, side, head.clone().negate());
  cometSky.children.forEach(o => { o.position.copy(head).multiplyScalar(1850); if (o.isMesh) o.quaternion.setFromRotationMatrix(M); });
}
// polární záře: záclona nad severním obzorem, paprsky se pomalu vlní
const auroraU = { time: { value: 0 } };
const aurora = new THREE.Mesh(new THREE.CylinderGeometry(1840, 1840, 1100, 96, 1, true, Math.PI - 1.15, 2.3), new THREE.ShaderMaterial({
  uniforms: auroraU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  // závěs má ostrý zvlněný spodní okraj, nahoru slábne, jemné paprsky se přelévají; dole zelená, výš červená
  fragmentShader: 'uniform float time; varying vec2 vUv; void main(){ float x = vUv.x * 40.; float y = vUv.y - .05 - .05 * sin(vUv.x * 13. + time * .1) - .022 * sin(vUv.x * 41. - time * .17);' +
    'float fine = .5 + .5 * sin(x * 8. + time * .8 + sin(x * 1.3 + time * .2) * 4.), rays = (.45 + .55 * sin(x * 1.7 + time * .5 + sin(x * .37 + time * .2) * 3.)) * (.6 + .4 * fine);' +
    'float curtain = smoothstep(0., .025, y) * exp(-max(y, 0.) * 4.2) * (.55 + .45 * sin(vUv.x * 9. + time * .13)), edge = smoothstep(0., .15, vUv.x) * (1. - smoothstep(.85, 1., vUv.x));' +
    'vec3 col = mix(vec3(.25, 1., .5), vec3(.9, .2, .45), smoothstep(.16, .55, y)) + vec3(.5, .1, .5) * (1. - smoothstep(0., .04, y)); gl_FragColor = vec4(col * rays * curtain * edge * 1.5, 1.); }',
}));
aurora.position.y = 690; aurora.visible = false; gO.add(aurora);
// družice: tečky po velkých kružnicích od obzoru k obzoru, občas vlak Starlinku
// souhvězdí, která jsou právě dost vysoko nad obzorem a mají vlastní popis: výběr jedno zvýrazní a natočí k němu pohled
function showCons() {
  if (sunAlt > rad(-6)) goNight();
  setTimeout(() => {
    const list = constMarks.filter(c => (window.SOUHVEZDI || {})[c.id] && c.mark.getWorldPosition(V()).y > 340); // aspoň 8° nad obzorem
    showInfo({ open: true, name: 'Souhvězdí', txt: 'Souhvězdí je obrazec, který si lidé poskládali z jasných hvězd, aby se na obloze vyznali. Vyber si jedno z těch, která jsou teď nad obzorem. Model ho zvýrazní a natočí se k němu.', note: 'Čáry mezi hvězdami na skutečné obloze nejsou, jsou jen pomůcka. Tvar si zapamatuj podle nejjasnějších hvězd.', facts: [],
      chips: list.map(c => [c.cz, () => { showInfo(constInfo(c)); lookSky(c.mark.getWorldPosition(V()).normalize()); }]), chipsTitle: 'Teď nad obzorem' });
  }, 80);
}
// obloha během roku: večer po setmění v polovině dubna, července, října a ledna
const SKY_SEASONS = [['🌸', 'Jarní obloha', 'Lev, Panna a Pastýř', 3], ['☀️', 'Letní obloha', 'Labuť, Lyra a Orel', 6], ['🍂', 'Podzimní obloha', 'Pegas, Andromeda a Kasiopeja', 9], ['❄️', 'Zimní obloha', 'Orion, Býk a Blíženci', 0]];
function skySeason(m) {
  const from = new Date(new Date(simMs).getFullYear(), m, 15, 20).getTime(); simMs = findTime(t => sunAltAt(t) < rad(-12), from) || from + 3 * 36e5; skySlow();
  setTimeout(() => lookSky(azAlt(180, 40)), 60);
}
const showSkyYear = () => showInfo({ open: true, name: 'Obloha během roku', txt: 'Hvězdy vycházejí každý den asi o čtyři minuty dřív. Za měsíc to dělá dvě hodiny a za rok se obloha otočí jednou dokola. Proto je večer v každém ročním období vidět jiná část oblohy.', note: 'Model přepne na večer po setmění uprostřed dubna, července, října nebo ledna a otočí pohled k jihu. Souhvězdí kolem Polárky u nás nezapadají a jsou vidět celý rok.',
  facts: [['Hvězdný den', '23 hodin 56 minut'], ['Celý rok vidíme', 'souhvězdí kolem Polárky, třeba Velkou medvědici a Kasiopeju']], tiles: SKY_SEASONS.map(([ico, t, sub, m]) => [ico, t, sub, () => { skySeason(m); if (W <= 700) setMin(true); }]), chipsTitle: 'Vyber roční období' });
const sats = []; let satWait = 2;
const satMat = new THREE.PointsMaterial({ size: 4, sizeAttenuation: false, color: 0xf4f7ff, transparent: true });
const issSkyMark = new THREE.Object3D(); gO.add(issSkyMark); let issSky = null;
label('Vesmírná stanice', issSkyMark, 0, () => fxOn('druzice') && !!issSky && issSkyMark.position.y > 60, () => showInfo(INFO.ISS), 'star');
const issMat = new THREE.PointsMaterial({ size: 8, sizeAttenuation: false, color: 0xfffbea, transparent: true });
function newSat(train) {
  const A = azAlt(Math.random() * 360, 0), B = azAlt(Math.random() * 360, 25 + Math.random() * 60), w = B.addScaledVector(A, -B.dot(A)).normalize();
  const n = train ? 14 : 1, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3));
  const bright = !train && !issSky && Math.random() < .3, p = new THREE.Points(g, bright ? issMat : satMat); gO.add(p);
  const s = { p, A, w, n, t: 0, dur: 22 + Math.random() * 18, bright }; sats.push(s); if (bright) issSky = s;
}
function stepSats(dt) {
  const night = L.id === 'obloha' && sunAlt < rad(-6);
  if (night && fxOn('druzice')) { satWait -= dt * 4; if (satWait <= 0) { satWait = 6 + Math.random() * 10; newSat(Math.random() < .35); } } // náhodné přelety patří jen k úkazu Družice, jinde by tečka se jmenovkou vypadala jako skutečný přelet
  for (const s of [...sats]) {
    s.t += dt / s.dur; const pos = s.p.geometry.attributes.position;
    for (let k = 0; k < s.n; k++) { const th = Math.max(0, s.t - k * .012) * Math.PI, v = s.A.clone().multiplyScalar(Math.cos(th)).addScaledVector(s.w, Math.sin(th)).multiplyScalar(1880); pos.setXYZ(k, v.x, v.y, v.z); }
    pos.needsUpdate = true; s.p.visible = night; if (s === issSky) issSkyMark.position.set(pos.getX(0), pos.getY(0), pos.getZ(0));
    if (s.t > 1.2 || !night && L.id !== 'obloha') { gO.remove(s.p); s.p.geometry.dispose(); sats.splice(sats.indexOf(s), 1); if (s === issSky) issSky = null; }
  }
}
const MOON_COL = new THREE.Color(0xe9edf5), MOON_RED = new THREE.Color(0x9a3a22);
function stepSkyFx(dt) {
  const ev = fxOn('zatmeni') && ECLIPSES.moon.find(e => Math.abs(e[0] - simMs) < 3 * 36e5), k = ev ? 1 - THREE.MathUtils.smoothstep(Math.abs(ev[0] - simMs) / 6e4, 30, 80) : 0;
  moonSky.material.color.copy(MOON_COL).lerp(MOON_RED, k); moonSky.material.opacity = .22 - k * .08; // jen slabá záře kolem, kotouč s fází je moonDisc
  $('#catch').hidden = !(info && SKY_FX[info.fx] && SKY_FX[info.fx].radiant && L.id === 'obloha');
  if (!$('#catch').hidden) { const left = Math.ceil((catchEnd - performance.now()) / 1000), tx = left > 0 ? 'Chyceno meteorů: ' + caught + ' · zbývá ' + left + ' s · ťukni na padající hvězdu' : 'Konec kola: chyceno ' + caught + (bestCatch ? ', rekord ' + bestCatch : '') + ' · ťukni sem a hraj znovu'; if ($('#catch').textContent !== tx) $('#catch').textContent = tx; $('#catch').classList.toggle('over', left <= 0); }
  const f = info && SKY_FX[info.fx];
  if (f && f.radiant && L.id === 'obloha') stepShower(dt, f);
  cometSky.visible = fxOn('kometa') && sunAlt < rad(-4); if (cometSky.visible) stepCometSky();
  aurora.visible = fxOn('polarni') && sunAlt < rad(-8); auroraU.time.value += dt;
  stepSats(dt);
}
const stepMeteors0 = stepMeteors;
stepMeteors = (dt, now) => { stepMeteors0(dt, now); stepSkyFx(dt); };
// úkazy jdou najít lupou
const findList2 = findList;
findList = () => { if (findFixed) return findFixed; findList2(); for (const k in SKY_FX) findFixed.push({ text: SKY_FX[k].name, kind: 'úkaz na obloze', n: norm(SKY_FX[k].name), run: () => goThen(lv('obloha'), () => startFx(k)) }); return findFixed; };

/* ---------- hra: chytej meteory ---------- */
const CATCH_MS = 60000; let catchEnd = 0;
let caught = 0, bestCatch = 0; try { bestCatch = +localStorage.getItem('meteory') || 0; } catch (e) { /* bez úložiště bez rekordu */ }
const catchEl = document.createElement('button'); catchEl.id = 'catch'; catchEl.hidden = true; document.body.append(catchEl);
catchEl.onclick = () => { if (performance.now() > catchEnd) { caught = 0; catchEnd = performance.now() + CATCH_MS; } };
renderer.domElement.addEventListener('pointerup', e => {
  if (L.id !== 'obloha' || !meteors.children.length || performance.now() > catchEnd) return;
  for (const m of meteors.children) {
    const u = m.userData; if (u.t > MET_FLY + MET_FADE) continue;
    // stačí ťuknout kamkoli na jeho stopu, meteor je rychlý
    const scr = v3 => { const p = v3.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z]; }, h = scr(u.head.position), a0 = scr(u.a);
    const dx = h[0] - a0[0], dy = h[1] - a0[1], l2 = dx * dx + dy * dy || 1, k = THREE.MathUtils.clamp(((e.clientX - a0[0]) * dx + (e.clientY - a0[1]) * dy) / l2, 0, 1);
    if (h[2] < 1 && Math.hypot(a0[0] + dx * k - e.clientX, a0[1] + dy * k - e.clientY) < 55) {
      u.caught = true; caught++;
      if (caught > bestCatch) { bestCatch = caught; try { localStorage.setItem('meteory', caught); } catch (er) { /* bez úložiště */ } }
      return;
    }
  }
});

/* ---------- Dnes večer na obloze ---------- */
// Co je z výchozího místa vidět nejbližší noc. Polohy jsou z modelu s přesností na pár stupňů, proto jen část noci a světová strana, žádné časy východů a západů.
const SIDES = ['na severu', 'na severovýchodě', 'na východě', 'na jihovýchodě', 'na jihu', 'na jihozápadě', 'na západě', 'na severozápadě'];
// směr od Země k planetě: polohy na skutečných eliptických drahách, převedené z měřítka modelu na astronomické jednotky
const skyDirAt = (i, ms) => { const j = (ms - J2000) / 864e5, au = k => planQ(planets[k], j).multiplyScalar(AU[k] / planets[k].R); return au(i).sub(au(2)).normalize(); };
const moonDirAt = ms => eclDir(sunLamAt(ms) + moonPhi(ms));
function tonight(from = Date.now()) {
  const dark = t => sunAltAt(t) < rad(-6); let t0 = dark(from) ? from : findTime(dark, from); if (!t0) return null; // v létě za polárním kruhem se nesetmí
  let t1 = (findTime(t => !dark(t), t0) || t0 + 30 * 36e5) - 6e5;
  while (t0 > from && dark(t0 - 6e4)) t0 -= 6e4; while (dark(t1 + 6e4) && t1 < t0 + 30 * 36e5) t1 += 6e4; // hledání jde po deseti minutách, konce noci se dotáhnou na minutu
  const scan = (name, dirAt) => {
    let a = 0, b = 0, top = 0, tTop = 0;
    for (let t = t0; t <= t1; t += 6e5) { const alt = Math.asin(dirAt(t).dot(zenithAt(t))); if (alt < rad(8)) continue; if (!a) a = t; b = t; if (alt > top) { top = alt; tTop = t; } }
    if (!a) return { name };
    const start = a - t0 < 24e5, end = t1 - b < 24e5, long = b - a > 3 * 36e5;
    const when = start && end ? 'celou noc' : start ? (long ? 'večer a v první půlce noci' : 'večer po setmění') : end ? (long ? 've druhé půlce noci a ráno' : 'ráno před svítáním') : 'uprostřed noci';
    const t = start && end || !start && !end ? tTop : start ? Math.min(b, a + 45 * 6e4) : Math.max(a, b - 45 * 6e4); // kdy se dívat
    const d = dirAt(t), zen = zenithAt(t), n = eqToScene(0, 90).addScaledVector(zen, -eqToScene(0, 90).dot(zen)).normalize(), alt = Math.asin(d.dot(zen));
    const az = (Math.atan2(d.dot(n.clone().cross(zen)), d.dot(n)) / TAU * 8 + 8.5) % 8 | 0;
    return { name, when, t, dirAt, where: SIDES[az] + (alt < rad(18) ? ', nízko nad obzorem' : alt > rad(50) ? ', vysoko' : '') };
  };
  const phi = moonPhi(t0), lit = Math.round((1 - Math.cos(phi)) * 50);
  return { t0, t1, planets: skyPlanets.map(([i]) => scan(planets[i].name, t => skyDirAt(i, t))), moon: Object.assign(scan('Měsíc', moonDirAt), { lit, phase: PHASES.find(p => phi <= p[0])[1] }) };
}
const listCz = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' a ' + a[a.length - 1];
const tonightLine = n => { const p = n.planets.filter(x => x.when).map(x => x.name), m = n.moon.when && n.moon.lit > 3 ? ['Měsíc'] : []; return p.length + m.length ? listCz(p.concat(m)) : 'jen hvězdy, planety jsou u Slunce nebo pod obzorem'; };
function showTonight() {
  simMs = Date.now(); const n = tonight(simMs), kd = k => Math.round((SKY_FX[k].when() - simMs) / 864e5);
  const roj = ['perseidy', 'geminidy', 'leonidy'].sort((a, b) => kd(a) - kd(b))[0], hm = t => { const d = new Date(Math.round(t / 3e5) * 3e5); return fmtDT.format(d).split(' ').pop(); };
  if (!n) return showInfo({ name: 'Dnes večer na obloze', txt: 'V tomhle místě se teď přes noc nesetmí, Slunce zůstává nad obzorem nebo těsně pod ním. Planety ani hvězdy vidět nejsou.', facts: [] });
  const look = x => () => { simMs = x.t; skySlow(); if (W <= 700) setMin(true); setTimeout(acts, 250); setTimeout(() => lookSky(x.dirAt(x.t).applyQuaternion(sky.quaternion)), 60); };
  const seen = n.planets.filter(x => x.when), hid = n.planets.filter(x => !x.when).map(x => x.name), moonOk = n.moon.when && n.moon.lit > 3;
  showInfo({ name: 'Dnes večer na obloze', txt: (seen.length ? 'Pouhým okem ' + (seen.length > 1 ? 'jsou vidět planety ' : 'je vidět planeta ') + listCz(seen.map(x => x.name)) + '.' : 'Žádná planeta dnes v noci pouhým okem vidět není.') + ' Planeta na rozdíl od hvězd svítí klidně a nebliká. Ťukni na ni a model ti ukáže, kdy a kam se dívat.',
    note: 'Počítá se pro místo ' + (homeName || 'střed Česka') + ', změníš ho v Nastavení. Polohy jsou z modelu s přesností na pár stupňů a nepočítají s počasím. Uran a Neptun bez dalekohledu vidět nejsou.',
    facts: [['Setmí se', 'kolem ' + hm(n.t0)].filter(() => n.t0 > simMs + 6e5), ['Rozední se', 'kolem ' + hm(n.t1)], ['Měsíc', n.moon.phase.toLowerCase() + ', osvětleno ' + n.moon.lit + ' %' + (moonOk ? '' : ', v noci není vidět')], hid.length ? ['Dnes není vidět', listCz(hid)] : [], ['Nejbližší roj', SKY_FX[roj].name + ', maximum ' + (kd(roj) > 1 ? 'za ' + kd(roj) + ' dní' : 'právě teď')]].filter(f => f.length),
    tiles: seen.concat(moonOk ? [n.moon] : []).sort((a, b) => a.t - b.t).map(x => [x === n.moon ? '🌙' : '🪐', x.name, x.when + ', ' + x.where, look(x)]).concat([[FX_ICO[roj], SKY_FX[roj].name, fxWhen(roj), () => startFx(roj)]]), chipsTitle: 'Kam se dívat', open: true }); // dlaždice jsou obsah karty, sbalené by nebyly vidět
}
