// Ovládání, jmenovky, ťuknutí do scény. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
/* ---------- ovládání ---------- */
// hlavní menu = kapitoly výpravy od domova na okraj vesmíru a k jeho počátku; kapitola má jeden nebo víc pohledů (LV) a někdy krok po příletu
const NS = lv('soustava'); // vše před soustavou jsou pohledy na Zemi
const KAP = [
  { slug: 'domov', kw: 'mapa světa, počasí, oceány, tahy zvířat, den a noc', name: 'Země', far: 'Tady výprava začíná', views: ['mapa', 'rok', 'zeme'], tabs: ['Mapa světa'] }, // další záložky (Počasí, Podnebí) přidává 12-pocasi.js; roční období a zeměkoule se dnem a nocí jsou pohledy pro průvodce a článek, záložku nemají: den a noc je vrstva mapy
  { slug: 'obloha', kw: 'souhvězdí, planety dnes večer, zatmění, polární záře', name: 'Noční obloha', far: 'Pohled z domova nahoru', views: ['obloha'], enter: () => { if (sunAltAt(simMs) > rad(-6)) { goNight(); skyAuto = true; setTimeout(acts, 250); } } },
  { slug: 'pod-povrchem', kw: 'doly, jeskyně, sopky, jádro Země', name: 'Pod zemí', far: '6 371 km do středu Země', views: ['rez'], card: () => inLift() ? liftCard() : L },
  { slug: 'nad-hlavou', kw: 'mraky, letadla, meteory, hranice vesmíru', name: 'Atmosféra', far: '100 km nahoru, na hranici vesmíru', views: ['rez'], card: () => inLift() ? liftCard() : L },
  { slug: 'vesmirna-stanice', guide: 'obezna-draha', kw: 'moduly stanice, život posádky, pohled z kupole', name: 'Vesmírná stanice', short: 'Stanice', far: '400 km nad zemí', views: ['stanice', 'uvnitr'], tabs: ['Zvenku', 'Uvnitř'], card: () => stCard() },
  { slug: 'obezna-draha', guide: 'k-cemu-jsou-druzice', kw: 'dráhy družic, GPS, Měsíc, zatmění', about: 'Kolem Země obíhají tisíce družic, vesmírná stanice a Měsíc. Uvidíš jejich dráhy, fáze Měsíce i zatmění Slunce a Měsíce.', name: 'Kolem Země', far: '2 000 km k nízkým družicím, 384 400 km k Měsíci', views: ['zeme', 'mesic'], tabs: ['Družice', 'Měsíc'], card: () => ORBIT_CARD, enter: () => { flyTo = { pos: presetK(3.6), target: V() }; } }, // všechno, co Zemi obíhá: družice a Měsíc
  { slug: 'slunce-a-planety', kw: 'planety, Slunce dnes, skutečné velikosti, Voyager', name: 'Slunce a planety', far: '150 milionů km ke Slunci, přes 25 miliard km k sondě Voyager 1', short: 'Planety', views: ['soustava', 'slunce'] }, // Slunce dnes je položka nabídky kapitoly (12-slunce.js)
  { slug: 'galaxie', kw: 'hvězdy, mlhoviny, černé díry, exoplanety', name: 'Galaxie', far: '26 000 světelných let do středu galaxie', views: ['galaxie'] },
  { slug: 'vesmir', kw: 'cizí galaxie, staré světlo, rozpínání, temná hmota', name: 'Vesmír', far: '2,5 milionu světelných let k nejbližší velké galaxii', views: ['vesmir'] },
  { slug: 'pocatek', kw: 'velký třesk, první hvězdy, cesta časem', name: 'Počátek', far: '13,8 miliardy let zpátky v čase', views: ['vesmir'], subs: false, card: () => eraCard(Math.floor(eraI), eraI % 1), enter: () => { flyTo = { pos: presetK(1.9), target: V() }; if (!reduced) eraStart(); } },
];
// až bude splněná podmínka (typicky konec přeletu), udělá fn; po minutě to vzdá
function when(ok, fn) { let n = 0; const w = setInterval(() => { if (ok()) { clearInterval(w); fn(); } else if (++n > 300) clearInterval(w); }, 200); return w; }
let skyAuto = false; // kapitola Noční obloha si přes den sama posunula čas na dnešní večer; odchod čas vrátí
let kapI = 0, kapWait = 0, kapReady = false, kapLast = null;
try { kapLast = localStorage.getItem('kap'); } catch (e) { /* bez úložiště se jen nepamatuje, kde návštěvník skončil */ }
// co už návštěvník viděl (kapitoly k, místa t); jen v jeho prohlížeči, nikam se neposílá
const seen = { k: [], t: [] };
try { const o = JSON.parse(localStorage.getItem('videl')); if (o && Array.isArray(o.k) && Array.isArray(o.t)) { seen.k = o.k.filter(x => typeof x === 'string').slice(0, 20); seen.t = o.t.filter(x => typeof x === 'string').slice(0, 200); } } catch (e) { /* bez úložiště se nic nepamatuje */ }
function markSeen(kind, slug) { if (seen[kind].includes(slug)) return; seen[kind].push(slug); try { localStorage.setItem('videl', JSON.stringify(seen)); } catch (e) { /* nevadí */ } }
// titulek při příletu do kapitoly: číslo, název a jak daleko od domova jsme
const arriveEl = Object.assign(document.createElement('div'), { id: 'arrive', hidden: true }); arriveEl.setAttribute('aria-hidden', 'true'); arriveEl.append(document.createElement('small'), document.createElement('b'), document.createElement('span')); document.body.append(arriveEl);
let arriveAt = -1, arriveWait = 0, arriveOff = 0;
function arrive() {
  if (arriveAt === kapI) return; arriveAt = kapI; clearInterval(arriveWait); clearTimeout(arriveOff); arriveEl.hidden = true; document.body.classList.remove('arriving');
  arriveWait = setInterval(() => {
    if (tr) return; clearInterval(arriveWait);
    if (tour || document.body.classList.contains('intro') || document.body.dataset.tema) return;
    const k = typeof plNow === 'function' ? { name: plNow().name, far: plNow().kde.join(' ') } : KAP[kapI]; arriveEl.children[0].textContent = 'Kapitola ' + (kapI + 1); arriveEl.children[1].textContent = k.name; arriveEl.children[2].textContent = k.far;
    arriveEl.hidden = false; document.body.classList.add('arriving'); arriveOff = setTimeout(() => { arriveEl.hidden = true; document.body.classList.remove('arriving'); }, 4200);
  }, 150);
}
// adresa: první pohled kapitoly má jméno kapitoly, ostatní pohledy své vlastní
const kapHash = () => wxOn() ? Object.keys(WX_HASH).find(h => WX_HASH[h] === wx.mode) : '#' + (KAP[kapI].views[0] === L.id ? KAP[kapI].slug : L.id);
let kapAt = 0; const kapStep = d => { if (performance.now() - kapAt < 600) return; kapAt = performance.now(); goKap(kapI + d); }; // dvojí ťuknutí nesmí přeskočit kapitolu
$('#kdePrev').onclick = () => kapStep(-1); $('#kdeNext').onclick = () => kapStep(1); $('#kdeNow').onclick = () => $('#find').hidden ? openFind() : closeFind();
KAP.forEach((k, i) => (k.tabs || []).forEach((t, j) => { const v = k.views[j], b = pill(t, () => { if (L.id === v && info) return closeAll(); /* ťuknutí na otevřenou záložku zavře kartu */ j || !k.enter ? go(LV.findIndex(l => l.id === v)) : goKap(i); }); b.id = 'sub-' + v; b.dataset.kap = i; $('#sub').append(b); })); // záložky pohledů kapitoly; první záložka s vlastním příletem se otevírá jako kapitola
function goKap(i, push = true) {
  if (tr) return;
  leaveTopicPage(); closeIntro(); closeAll(); if (W <= 700) setMin(true); liftOff = false; if (skyAuto) { skyAuto = false; simMs = Date.now(); } const from = kapI; kapI = i; const k = KAP[i], v = LV.findIndex(l => l.id === k.views[0]);
  if (push && (i !== from || !location.hash) && !document.body.dataset.tema) history.pushState(null, '', '#' + k.slug); // tlačítko zpět v prohlížeči se vrací po kapitolách
  if (k.slug === 'pocatek' && !reduced) era = 0; // přílet rovnou do žáru počátku, ne do dnešního vesmíru
  if (LV[v] === L) { setLevel(v, true); flyTo = home0(); } else go(v);
  clearInterval(kapWait);
  if (k.enter) kapWait = when(() => !tr, () => { if (kapI === i && L.id === k.views[0]) k.enter(); });
}
// volá setLevel: kapitola podle pohledu, zvýraznění kroků a zapamatování pro „Pokračovat“
function syncKap() {
  if (!KAP[kapI].views.includes(L.id)) kapI = KAP.findIndex(k => k.views.includes(L.id));
  if (L.id !== 'soustava') edge = false;
  $('#kdeNow').textContent = (kapI + 1) + ' · ' + (KAP[kapI].short || KAP[kapI].name); $('#kdePrev').disabled = !kapI; $('#kdeNext').disabled = kapI === KAP.length - 1;
  if (typeof applyEra === 'function') { if (!inEra()) { era = 1; eraRun = false; eraTo = null; } eraI = -1; applyEra(); }
  if (typeof orbSync === 'function') orbSync();
  if (!kapReady) return;
  kapLast = KAP[kapI].slug; try { localStorage.setItem('kap', kapLast); } catch (e) { /* nevadí */ }
  if (!document.body.classList.contains('intro') && !document.body.classList.contains('tour')) { markSeen('k', kapLast); arrive(); } // průvodce prolétá i cizí kapitoly, ty se jako navštívené nepočítají
}
function syncPlay() { $('#play').textContent = playing ? '⏸' : '▶'; $('#play').setAttribute('aria-label', playing ? 'Zastavit čas' : 'Pustit čas'); }
$('#play').onclick = () => { playing = !playing; syncPlay(); };
syncPlay();
function setBare(b) { document.body.classList.toggle('bare', b); $('#showUi').hidden = !b; resize(); }
$('#hideUi').onclick = () => { $('#sets').hidden = true; setBare(true); }; $('#showUi').onclick = () => setBare(false);
const zoomStep = dy => renderer.domElement.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, clientX: W / 2, clientY: H / 2, bubbles: true, cancelable: true }));
[['#zin', -100], ['#zout', 100]].forEach(([id, dy]) => { // držením tlačítka se zoomuje plynule
  let timer; const stop = () => clearInterval(timer);
  $(id).addEventListener('pointerdown', () => { zoomStep(dy); timer = setInterval(() => zoomStep(dy), 60); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $(id).addEventListener(ev, stop));
});
addEventListener('keydown', e => {
  if (e.target.matches && e.target.matches('input,select,textarea')) return; // psaní do pole nejsou klávesové zkratky
  if (e.key.toLowerCase() === 'h') setBare(!document.body.classList.contains('bare'));
  const zoom = { '+': -100, '=': -100, '-': 100 }[e.key]; // záložní zoom z klávesnice
  if (zoom) zoomStep(zoom);
  if (L.id === 'mapa' && tiltOn && (e.key === 'q' || e.key === 'e')) turn3d(e.key === 'q' ? -1 : 1);
  const mv = { a: [-1, 0], d: [1, 0], w: [0, 1], s: [0, -1] }[e.key.toLowerCase()]; // WASD posouvá stejně jako šipky
  if (mv && !focus && !tr && !look() && L.id !== 'mapa') { // mapa se točí kolem středu Země, posun by ji rozhodil
    const stp = camera.position.distanceTo(controls.target) * .06;
    const dv = V().setFromMatrixColumn(camera.matrix, 0).multiplyScalar(mv[0] * stp).add(V().setFromMatrixColumn(camera.matrix, 1).multiplyScalar(mv[1] * stp));
    camera.position.add(dv); controls.target.add(dv);
  }
});
// sbalená karta je bublina s názvem a krátkým textem, rozbalená je čtecí panel; scéna se kvůli ní neposouvá
function setMin(m) { $('#card').classList.toggle('min', m); document.body.classList.toggle('reading', !m); $('#more').setAttribute('aria-expanded', !m); $('#more').textContent = m ? 'Víc' : 'Sbalit'; $('#card').scrollTop = 0; }
setMin(true);
$('#more').onclick = () => setMin(!$('#card').classList.contains('min'));
$('#now').onclick = () => { simMs = Date.now(); $('#speed').value = L.id === 'mapa' ? 0 : L.def; $('#when').value = ''; $('#when2').classList.remove('flash'); void $('#when2').offsetWidth; $('#when2').classList.add('flash'); }; // datum a čas v liště bliknou, ať je vidět, kam se model vrátil
const localIso = ms => new Date(ms - new Date(ms).getTimezoneOffset() * 6e4).toISOString().slice(0, 16); // tvar, který čeká pole datetime-local
$('#when').onfocus = () => { if (!$('#when').value) $('#when').value = localIso(simMs); };
$('#setB').addEventListener('click', () => { $('#when').value = localIso(simMs); }); // pole ukazuje čas modelu hned po otevření nastavení
$('#when').onchange = () => { const t = new Date($('#when').value).getTime(); if (!isNaN(t)) { simMs = t; playing = false; syncPlay(); } }; // čas se zastaví, ať zvolený okamžik neuteče
$('#factsMore').onclick = () => { $('#facts').classList.add('all'); $('#factsMore').hidden = true; };
$('#sunHint').onclick = () => { const d = camera.position.distanceTo(controls.target); unfocus(); flyTo = { pos: V(-4, .6, 2).setLength(Math.max(d, 4.5)), target: V() }; }; // pohled přes noční stranu Země ke Slunci
$('#center').onclick = () => { mapFlyTo = null; focus ? goBack() : (flyTo = overview()); };
if (document.fullscreenEnabled) { $('#full').hidden = false; $('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }

/* ---------- přílet k věci, o které karta mluví, a kroužek kolem ní ---------- */
let spotObj = null;
const spotEl = Object.assign(document.createElement('div'), { id: 'spot', hidden: true }); spotEl.setAttribute('aria-hidden', 'true'); document.body.append(spotEl);
// dist = odkud se na věc díváme; musí být nad nejmenší vzdáleností pohledu, jinak by přiblížení přeletělo do menšího světa
function spot(obj, dist) {
  spotObj = obj; if (focus) return;
  const p = obj.getWorldPosition(V()), dir = camera.position.clone().sub(controls.target).normalize();
  flyTo = { pos: p.clone().addScaledVector(dir, Math.max(dist, L.min * 1.15)), target: p };
}
function unspot(back) { if (!spotObj) return; spotObj = null; spotEl.hidden = true; if (back && !focus) flyTo = home0(); }
const cardAt = (c, dist) => { showInfo(c); if (c.obj) spot(c.obj, dist); };

/* ---------- popisky přichycené k tělesům ---------- */
const labels = [], wp = V(), v = V(), t1 = V();
function label(text, obj, r, show, onClick, cls) { // vrací záznam jmenovky, jde mu doplnit edge nebo solo
  const el = document.createElement(onClick ? 'button' : 'span'); el.className = 'lbl' + (cls ? ' ' + cls : ''); el.textContent = text; el.hidden = true;
  if (onClick) el.onclick = onClick;
  $('#labels').append(el); const l = { el, obj, r, show }; labels.push(l); return l;
}
// kolečko a gesto touchpadu mají zoomovat, ať je kurzor nad čímkoli kromě menu a karty (ty se samy posouvají)
addEventListener('wheel', e => {
  // nad panely kolečko posouvá jejich obsah, scénu nepřibližuje
  if (e.target.closest && e.target.closest('#dock,#top,#clanek,#topics,#lays,#sets,#games,#find,#journey,#tour,#intro,#denik,#objev,#stena,#lista,#kdeList,#plHryO')) return;
  if (inLift()) { e.preventDefault(); return; } // ve výtahu je scéna schovaná; zoom by ji potichu přepnul do jiného pohledu
  if (look()) { // stojíme na místě, takže zoom = užší zorné pole
    e.preventDefault(); e.stopPropagation();
    if (!tr) { camera.fov = THREE.MathUtils.clamp(camera.fov * (e.deltaY < 0 ? .93 : 1 / .93), 12, 85); resize(); }
    return;
  }
  if (e.target !== renderer.domElement) { e.preventDefault(); renderer.domElement.dispatchEvent(new WheelEvent('wheel', e)); return; }
  // zoom míří tam, kde je kurzor: bod pod ním zůstane na místě (stejnolehlost se středem v tom bodě)
  if (L.id === 'mapa' && !tr && e.deltaY) { // na mapě kolečko mění výšku nad zemí poměrně, takže jde zoomovat stejně dobře z vesmíru i z hor
    e.preventDefault(); e.stopPropagation();
    const base = tilted ? camOrbit : camera.position, h = base.length() - 1, nh = THREE.MathUtils.clamp(h * (e.deltaY < 0 ? .86 : 1 / .86), controls.minDistance - 1, controls.maxDistance - 1);
    base.setLength(1 + nh); mapFlyTo = null; return;
  }
  // ve skutečných velikostech se přiblížení chytí planety, která je kurzoru nejblíž, jinak by se vše točilo jen kolem středu řady
  if (sizes && !tr && e.deltaY < 0) {
    let best = null, bd = 170;
    for (const p of planets) { const v = p.holder.getWorldPosition(V()).project(camera), d = Math.hypot((v.x + 1) / 2 * W - e.clientX, (1 - v.y) / 2 * H - e.clientY); if (v.z < 1 && d < bd) { bd = d; best = p; } }
    if (best) {
      const was = focus, d = camera.position.distanceTo(best.holder.getWorldPosition(V())); setFocus(best);
      // dokud je kamera daleko, doletí se k planetě samo; zblízka už kolečko přibližuje ručně
      if (was !== best || d > zoomTo * 1.6) { e.preventDefault(); e.stopPropagation(); return; }
      zoomTo = 0;
    }
  }
  if (focus || tr || !e.deltaY || L.id === 'mapa') return;
  const k = e.deltaY < 0 ? .95 : 1 / .95, dist = camera.position.distanceTo(controls.target);
  if (dist * k < controls.minDistance || dist * k > controls.maxDistance) return;
  ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, camera);
  const n = camera.getWorldDirection(V()), t = controls.target.clone().sub(ray.ray.origin).dot(n) / ray.ray.direction.dot(n);
  const d = ray.ray.at(t, V()).sub(controls.target).multiplyScalar(1 - k);
  camera.position.add(d); controls.target.add(d);
}, { passive: false, capture: true });
// je bod na přivrácené straně koule?
const front = (obj, ball) => { obj.getWorldPosition(wp); ball.getWorldPosition(v); return t1.copy(wp).sub(v).dot(v.copy(camera.position).sub(wp)) > 0; };
const inS = () => L.id === 'soustava' && !game;
const tip = key => () => showInfo(INFO[key]);
label('Vesmírná stanice', iss, .05, () => L.group === gE && iss.visible && front(iss, earth), () => showInfo(Object.assign(issCard(false), { note: INFO.ISS.note })));
const MOON_F = Object.assign({ holder: moon, r: .27, moons: [] }, INFO.Mesic); // přílet k Měsíci jako k planetě
label('Měsíc', moon, .27, () => L.group === gE && moonPivot.visible && focus !== MOON_F, () => setFocus(MOON_F));
// roční doba je i tlačítko: skočí na den, kdy začíná, a zastaví čas, aby šel prohlédnout náklon osy
const SEASON_INFO = [['Letní slunovrat', 'kolem 21. června', [5, 21], 'Severní polokoule je nejvíc přikloněná ke Slunci. Světlo na ni dopadá strmě, den je nejdelší v roce a začíná léto.', 'zima'],
  ['Podzimní rovnodennost', 'kolem 23. září', [8, 23], 'Slunce svítí přímo nad rovník. Den a noc jsou skoro stejně dlouhé a začíná podzim.', 'jaro'],
  ['Zimní slunovrat', 'kolem 21. prosince', [11, 21], 'Severní polokoule je od Slunce odkloněná. Světlo na ni dopadá šikmo, den je nejkratší v roce a začíná zima.', 'léto'],
  ['Jarní rovnodennost', 'kolem 20. března', [2, 20], 'Slunce svítí přímo nad rovník. Den a noc jsou skoro stejně dlouhé a začíná jaro.', 'podzim']];
function goSeason(i) {
  const [name, when, [m, d], txt, south] = SEASON_INFO[i]; simMs = Date.UTC(new Date(simMs).getUTCFullYear(), m, d, 11); playing = false; syncPlay();
  showInfo({ name, txt, note: 'Čas stojí. Pusť ho tlačítkem dole a sleduj, jak Země obíhá a den se prodlužuje nebo krátí.', facts: [['Kdy', when], ['Den u nás trvá', 'asi ' + dayLen()], ['Na jižní polokouli začíná', south]], onClose: () => { playing = !reduced; syncPlay(); } });
}
SEASONS.forEach((s, i) => label(s[0].toUpperCase() + s.slice(1), seasonMarks[i], 0, () => L.id === 'rok', () => goSeason(i)));
label('Slunce', sunMesh, 3, () => inS() && !sizes, () => setFocus(SUN));
planets.forEach(p => {
  label(p.dwarf ? p.name + ', trpasličí planeta' : p.name, p.holder, p.r, () => inS() && focus !== p && !(distFar() ? p.name !== 'Neptun' : distK > .5 && p.R < 15 && p.name !== 'Země'), () => setFocus(p), p.dwarf && 'dwarf');
  p.moons.forEach(m => label(m.name, m.mesh, m.r, () => inS() && focus !== m && (focus === p || (focus && focus.parent === p)), () => setFocus(m)));
});
label('Kometa', comet.holder, .5, () => inS() && !sizes && focus !== comet && comet.holder.visible && !distFar(), () => setFocus(comet));
label('Pás asteroidů', beltMark, .3, () => inS() && !sizes && lay.pas && distK < .5, tip('Pas'));
label('Tady je naše Slunce', ourSun, 1, () => L.id === 'galaxie', () => { showInfo(INFO.NaseSlunce); spot(ourSun, 26); }, 'home');
label('Naše galaxie', ourGalaxy, .4, () => L.id === 'vesmir' && eraOk(), () => { showInfo(INFO.NaseGalaxie); spot(ourGalaxy, 70); }, 'home');
layerMarks.forEach(([name, o, key, side]) => { label(name, o, 0, () => L.id === 'rez' && o.parent.visible && !(cutK > .5 && CUT_THIN.has(key)), () => { showInfo(INFO[key]); spotObj = o.userData.mid || null; }, 'cut'); labels[labels.length - 1].align = () => cutAlign(side); });
compass.forEach(([name, o]) => label(name, o, 0, () => L.id === 'obloha', null, 'home'));
// souhvězdí a hvězdy mají jmenovky jen na obloze, a to ty nad obzorem
const FAMOUS = { UMa: 'Velký vůz', Ori: 'Orion', Cas: 'Kasiopeja' }, up = o => o.getWorldPosition(v).y > 60;
const MONTH_IN = ['v lednu', 'v únoru', 'v březnu', 'v dubnu', 'v květnu', 'v červnu', 'v červenci', 'v srpnu', 'v září', 'v říjnu', 'v listopadu', 'v prosinci'];
function constInfo(c) {
  const raH = ((c.ra / 15) % 24 + 24) % 24, month = MONTH_IN[((Math.round(raH / 2 - 2.08) % 12) + 12) % 12]; // měsíc, kdy je souhvězdí večer nejvýš
  const when = c.dec < -45 ? 'z Česka není vidět nikdy' : c.dec > 50 ? 'u nás celý rok' : c.dec < -25 ? 'jen nízko nad obzorem, večer ' + month : 'večer nejlíp ' + month;
  const known = INFO[FAMOUS[c.id]], x = (window.SOUHVEZDI || {})[c.id];
  return { con: c.id, chips: [['Další souhvězdí', showCons]], name: c.cz, txt: x ? x.txt : known ? known.txt : 'Jedno z 88 souhvězdí, na která je rozdělená celá obloha. Lidé si z hvězd odjakživa skládali obrázky, aby se na obloze vyznali.', note: '', facts: [...(x ? [['Nejjasnější hvězda', x.star]] : []), ['Kdy je vidět', when], ...(x && x.fact ? [x.fact] : []), ['Latinsky', c.la]], wiki: { s: 'souhvězdí ' + c.cz, name: c.cz, word: 'souhvězdí', km: Infinity, avoid: /znamení|astrolog|zvěrokruh/i } };
}
constMarks.forEach(c => { label(c.cz, c.mark, 0, () => L.id === 'obloha' && lay.jmenaS && up(c.mark), () => showInfo(constInfo(c)), 'sky'); c.el = labels[labels.length - 1].el; });
let conOn = null;
function syncCon() { // karta souhvězdí = jeho čáry jasně, jména ostatních slabě
  const id = L.id === 'obloha' && info && info.con || null; if (id === conOn) return; conOn = id;
  conHi.visible = !!id; if (id) conHi.geometry.setFromPoints(CON_SEG[id]);
  document.body.classList.toggle('conSel', !!id); constMarks.forEach(c => c.el.classList.toggle('on', c.id === id));
}
starMarks.forEach(st => label(st.name, st.mark, 0, () => L.id === 'obloha' && lay.hvezdy && up(st.mark), st.name === 'Polárka' ? tip('Polárka') : null, 'star'));
label('Slunce', sunSky, 0, () => L.id === 'obloha' && up(sunSky));
label('Měsíc', moonSky, 0, () => L.id === 'obloha' && up(moonSky), tip('Mesic'));
skyPlanets.forEach(([i, sp]) => label(planets[i].name, sp, 0, () => L.id === 'obloha' && sp.visible && up(sp)));

let W = 1, H = 1;
function project(obj) { // -> wp = pozice na obrazovce v px a vzdálenost, vrací false, když je za kamerou
  obj.getWorldPosition(wp); const dist = camera.position.distanceTo(wp);
  wp.project(camera); const ok = wp.z < 1;
  wp.set((wp.x + 1) / 2 * W, (1 - wp.y) / 2 * H, dist); return ok;
}
// tělesa, která umí zakrýt jmenovku něčeho za sebou: [objekt ve středu, poloměr]
const OCCLUDERS = new Map([[gS, [[sunMesh, 3], ...planets.map(p => [p.holder, p.r])]], [gE, [[earth, 1], [moon, .27]]], [gY, [[yEarth, 2.5], [gY, 3]]]]);
function hidden(obj) {
  const list = OCCLUDERS.get(L.group); if (!list) return false;
  obj.getWorldPosition(t1); const d = t1.clone().sub(camera.position), len2 = d.lengthSq();
  for (const [o, r] of list) {
    o.getWorldPosition(v); const R = r * o.scale.x;
    if (v.distanceTo(t1) < R * 1.06) continue; // jmenovka patří tomuhle tělesu nebo leží na jeho povrchu
    const t = v.clone().sub(camera.position).dot(d) / len2; // kde na přímce kamera–jmenovka je těleso nejblíž
    if (t > 0 && t < 1 && camera.position.clone().addScaledVector(d, t).distanceTo(v) < R * .97) return true;
  }
  return false;
}
// obdélníky ovládání; jmenovka, která by pod nimi ležela, se schová, aby se netrefila jiná věc a nebylo vidět useknuté jméno
let uiRects = [], uiRectsAt = 0;
const underUi = (x0, y0, x1, y1) => uiRects.some(r => x1 > r.left && x0 < r.right && y1 > r.top && y0 < r.bottom);
const dockObs = new ResizeObserver(() => { document.documentElement.style.setProperty('--dockH', $('#dock').offsetHeight + 'px'); resize(); }); dockObs.observe($('#dock')); // na telefonu stojí tlačítka nad kartou
function drawLabels() {
  // měření polohy ovládání nutí prohlížeč přepočítat rozvržení stránky, proto jen párkrát za sekundu
  if (performance.now() - uiRectsAt > 300) { uiRectsAt = performance.now(); uiRects = [...document.querySelectorAll('#bar,#sub button,#zoom button,#dock>*,#lays,#sets,#games,#find,#tileCredit,#odlet')].map(e => e.getBoundingClientRect()).filter(r => r.width); }
  const on = $('#names').checked && !tr, pxPerUnit = H / 2 / Math.tan(rad(camera.fov / 2));
  const placed = [];
  for (const l of labels) {
    // šipka přeletu (edge) je vidět vždy: když je cíl mimo záběr nebo za zády, drží se u okraje na té straně, kam se má návštěvník otočit
    const vis = on && l.show() && !hidden(l.obj) && (project(l.obj) || !!l.edge && (wp.x = wp.x < W / 2 ? W : 0, wp.y = H / 2, true)) && (l.edge ? (wp.x = Math.max(70, Math.min(W - 120, wp.x)), wp.y = Math.max(120, Math.min(H - 230, wp.y)), true) : wp.x > -50 && wp.x < W + 50 && wp.y > 0 && wp.y < H + 50);
    l.el.hidden = !vis;
    if (!vis) continue;
    if (l.align) { const [ax, ay] = l.align(); if (!l.w) l.w = l.el.offsetWidth; const lx = l.w < W - 8 ? Math.max(4, Math.min(W - l.w - 4, wp.x + ax / 100 * l.w)) : wp.x + ax / 100 * l.w; l.el.style.transform = `translate(${lx}px,${wp.y}px) translate(0,${ay}%)`; continue; } // jmenovka s pevným umístěním, rozmístění hlídá sám pohled
    if (!l.w) l.w = l.el.offsetWidth; // text se nemění, stačí změřit jednou
    // dlouhá jmenovka u kraje se neusekne, posune se dovnitř obrazovky
    const x = l.w < W - 8 ? Math.max(l.w / 2 + 4, Math.min(W - l.w / 2 - 4, wp.x)) : wp.x, rp = l.r * l.obj.scale.x * pxPerUnit / wp.z, y0 = wp.y - rp - 8; let y = y0;
    // jmenovky se nesmí překrývat: ta, která koliduje s už umístěnou, uhne o řádek výš
    const taken = yy => placed.some(q => Math.abs(q[0] - x) < (q[2] + l.w) / 2 + 4 && Math.abs(q[1] - yy) < 34);
    if (l.solo && taken(y) && taken(y -= 30)) { l.el.hidden = true; continue; } // jmenovka dílu stanice musí sedět u svého dílu: uhne nejvýš o řádek, jinak se schová (dřívější v pořadí má přednost)
    const rows = W <= 700 ? 1 : 2; for (let n = 0; n < rows && taken(y); n++) y -= 34; // dál od svého tělesa by jmenovka mátla
    // když sloupec jmenovek vyjede až pod horní lištu, zkusí se místo pod tělesem
    if (l.edge) for (let n = 0; n < 8 && underUi(x - l.w / 2, y - 30, x + l.w / 2, y); n++) y -= 44; // šipka u okraje nesmí zmizet pod kartou, vyjede nad ni
    if (underUi(x - l.w / 2, y - 30, x + l.w / 2, y)) y = wp.y + rp + 38;
    if (taken(y) && !l.edge) { y = wp.y + rp + 38; if (rp > 40 || taken(y) && taken(y += 34)) { l.el.hidden = true; continue; } }
    if (underUi(x - l.w / 2, y - 30, x + l.w / 2, y)) { l.el.hidden = true; continue; }
    placed.push([x, y, l.w]);
    l.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  }
  if (spotObj) { const ok = !tr && project(spotObj) && wp.x > 0 && wp.x < W && wp.y > 0 && wp.y < H; spotEl.hidden = !ok; if (ok) spotEl.style.transform = `translate(${wp.x}px,${wp.y}px)`; }
  drawMapLabels(placed, on);
  // když Slunce není v záběru, ukaž na kraji obrazovky, odkud svítí
  const hint = $('#sunHint'); let show = L.group === gE && !tr;
  if (show) {
    farSun.getWorldPosition(v).project(camera);
    const behind = v.z > 1; if (behind) { v.x = -v.x; v.y = -v.y; }
    show = behind || Math.abs(v.x) > .95 || Math.abs(v.y) > .95;
    // bublina nesmí sednout na sloupec tlačítek vpravo
    if (show) { const s = .86 / Math.max(Math.abs(v.x), Math.abs(v.y), 1e-6); hint.style.transform = `translate(${Math.min((v.x * s + 1) / 2 * W - 27, W - 150)}px,${(1 - v.y * s) / 2 * H - 27}px)`; }
  }
  hint.hidden = !show;
}
let chipText = '';
function chip(text, cls) { if (text === chipText) return; chipText = text; const el = $('#dn'); el.hidden = !text; el.textContent = text; el.className = cls || ''; }

/* ---------- ťuknutí do scény ---------- */
const ray = new THREE.Raycaster(); let down = null;
renderer.domElement.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
renderer.domElement.addEventListener('pointerup', e => {
  if (!down || tr || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
  // na dotykovém displeji jmenovky dotyk propouštějí, aby šla scéna otáčet i tažením přes ně; ťuknutí na jmenovku se proto pozná tady
  if (e.pointerType === 'touch') for (const el of document.querySelectorAll('#labels button.lbl:not([hidden])')) { const r = el.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return el.click(); }
  ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, camera);
  if (L.id === 'mapa') { // ťuknutí na stát
    const hit = ray.intersectObject(globe)[0]; if (wxOn()) { if (hit) wxTap(hit.uv.y * 180 - 90, hit.uv.x * 360 - 180); return; } /* v kapitole Počasí je ťuknutí dotaz na počasí v místě */
    const i = hit ? countryAt(hit.uv.x * 360 - 180, hit.uv.y * 180 - 90) : -1;
    const q = hit && quakesOn && quakes && !quiz && quakeAt(latLon(hit.uv.y * 180 - 90, hit.uv.x * 360 - 180));
    if (quiz) { if (quiz.mode === 'najdi' && i >= 0) quizAnswer(i); } // v kvízu je ťuknutí odpověď
    else if (q) showQuake(q);
    else if (hit && lay.pasma && zoneAt(hit.uv.x * 360 - 180, hit.uv.y * 180 - 90) !== null) showZone(zoneAt(hit.uv.x * 360 - 180, hit.uv.y * 180 - 90));
    else if (i >= 0) showCountry(i);
  } else if (L.id === 'rez') { // ťuknutí na vrstvu ve výseči
    const hit = ray.intersectObjects(cutPicks).find(h => h.object.parent.visible); if (hit) showInfo(INFO[hit.object.userData.key]);
  } else if (L.id === 'soustava') {
    const hit = ray.intersectObjects(picks)[0]; if (hit) game ? answer(hit.object.userData.p) : setFocus(hit.object.userData.p);
    else if (focus) goBack(); // ťuknutí do prázdna pustí planetu
  }
});

/* ---------- tažení Měsícem po dráze ---------- */
// V kapitole Měsíc jde Měsíc chytit a táhnout kolem Země: čas se posouvá tak, aby Měsíc stál pod prstem, a fáze v kartě se mění hned.
let moonDrag = false, moonDragged = false;
const moonPlane = new THREE.Plane(), moonHit = V();
function moonPull(e) { // úhel na dráze pod ukazatelem; nov je směrem ke Slunci (+X)
  ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, camera);
  moonPlane.setFromNormalAndCoplanarPoint(V(0, 1, 0).transformDirection(gE.matrixWorld), gE.getWorldPosition(V()));
  if (!ray.ray.intersectPlane(moonPlane, moonHit)) return; // pohled přesně z boku: dráha je čára
  gE.worldToLocal(moonHit); const d = ((Math.atan2(-moonHit.z, moonHit.x) - moonPhi(simMs)) % TAU + TAU + Math.PI) % TAU - Math.PI; // kratší cestou
  simMs += d / TAU * SYN; $('#when').value = '';
}
renderer.domElement.addEventListener('pointerdown', e => {
  if (L.id !== 'mesic' || tr || ecl || focus || !moonPivot.visible) return;
  const p = moon.getWorldPosition(V()).project(camera); if (p.z > 1 || Math.hypot((p.x + 1) / 2 * W - e.clientX, (1 - p.y) / 2 * H - e.clientY) > 34) return;
  moonDrag = moonDragged = true; controls.enabled = false; playing = false; syncPlay(); renderer.domElement.setPointerCapture(e.pointerId);
}, true); // dřív než ovládání kamery, aby se scéna při tažení neotáčela
renderer.domElement.addEventListener('pointermove', e => { if (moonDrag) moonPull(e); });
for (const ev of ['pointerup', 'pointercancel']) renderer.domElement.addEventListener(ev, () => { if (moonDrag) { moonDrag = false; controls.enabled = true; } });
label('chyť mě a táhni', moon, .27, () => L.id === 'mesic' && moonPivot.visible && !focus && !ecl && (tour && tour.steps /* dokud se nenačte 14-uvod.js, je tour jen prvek stránky */ ? !!tour.steps[tour.n].task && !tour.solved : !moonDragged), null, 'reg'); // v úkolu průvodce se nápověda ukáže znovu

renderer.domElement.addEventListener('dblclick', e => {
  if (tr || focus || look() || L.id === 'mapa') return;
  ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, camera);
  const hit = ray.intersectObjects(L.group.children, true).find(h => h.object.isMesh && h.object.material.visible !== false);
  if (hit) flyTo = { pos: camera.position.clone().add(hit.point.clone().sub(controls.target)), target: hit.point.clone() };
});

function resize() { W = innerWidth; H = innerHeight; uiRectsAt = 0;
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite() ? 1 : L.id === 'mapa' ? 1.5 : 2)); // mapa má přes milion trojúhelníků, plné rozlišení by zbytečně dusilo grafiku
  renderer.setSize(W, H, false); camera.aspect = W / H;
  // scéna výš, ať ji dole nezakrývá karta; na širokém displeji i doprava od rozbalené karty
  // střed scény se nehýbe podle toho, co je zrovna otevřené; posouvá ho jen článek tématu
  const intro = document.body.matches('.intro'), side = 0;
  // na obloze se scéna neposouvá, posun nahoru by jen přidával zem pod obzorem
  // při prohlídce je dole titulek, scéna jde na střed; v úvodu je scéna nahoře za nadpisem, karty kapitol jsou pod ní
  camera.setViewOffset(W, H, -side, intro ? H * .3 : document.body.matches('.tour') ? H * .1 : look() ? 0 : H * .1, W, H); fatMats.forEach(mt => mt.resolution.set(W, H)); }
addEventListener('resize', resize); resize();
