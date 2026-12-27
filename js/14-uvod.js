// Úvod: přehled kapitol (13-nabidka.js) otevřený nad živou scénou. Ukáže se při příchodu bez odkazu na konkrétní pohled a po ťuknutí na jméno webu.
let introTo = -1; // kam vede hlavní tlačítko atlasu; -1 = jen zavřít a vrátit se do rozdělané kapitoly
function openIntro(back = true) {
  closeAll(); const last = KAP.findIndex(k => k.slug === kapLast), now = back ? kapI : last;
  introTo = back ? -1 : Math.max(0, last);
  $('#introGo').textContent = back ? 'Zpět: ' + KAP[kapI].name : last > 0 ? 'Pokračovat: ' + KAP[last].name : 'Vyrazit na výpravu';
  $('#introSeen').textContent = seen.k.length || seen.t.length ? 'Navštíveno: ' + seen.k.filter(s => KAP.some(k => k.slug === s)).length + ' z ' + KAP.length + ' kapitol' + (seen.t.length ? ', článků a průvodců ' + seen.t.length : '') + '.' : '';
  document.body.classList.add('intro'); $('#intro').hidden = false; controls.autoRotate = true; controls.autoRotateSpeed = .5; resize();
  $('#find').hidden = true; $('#find').classList.toggle('first', introTo >= 0); $('#find').classList.toggle('prvni', introTo >= 0 && last < 0); $('#q').value = ''; openFind(); // úvodní stránka je přehled otevřený nad živou scénou
}
function closeIntro() {
  if (!document.body.classList.contains('intro')) return;
  document.body.classList.remove('intro'); $('#intro').hidden = true; controls.autoRotate = false; resize(); closeFind();
}
$('#introGo').onclick = () => introTo < 0 ? closeIntro() : goKap(introTo);
addEventListener('keydown', e => { if (e.key === 'Escape' && introTo < 0) closeIntro(); });
if (location.hash || location.pathname.includes('/temata/')) $('#intro').hidden = true; else openIntro(false);
document.documentElement.classList.remove('deep');
kapReady = true; if ($('#intro').hidden) syncKap();
// odkaz rovnou na kapitolu s krokem po příletu (stanice, Kuiperův pás)
if (KAP[kapI].enter && location.hash === '#' + KAP[kapI].slug) setTimeout(KAP[kapI].enter, 800);
// adresa drží kapitolu nebo pohled, takže jde poslat odkaz třeba rovnou na oblohu
addEventListener('hashchange', () => {
  if (location.hash === '#okraj-soustavy') { history.replaceState(null, '', '#slunce-a-planety'); goKap(kap('slunce-a-planety'), false); when(() => !tr, () => setEdge(true)); return; } // stará adresa zrušené kapitoly
  if (WX_HASH[location.hash]) { wxOpen(WX_HASH[location.hash], false); return; }
  const h = location.hash.slice(1), k = KAP.findIndex(k => k.slug === h), i = LV.findIndex(l => l.id === h);
  if (k >= 0) { if (k !== kapI || L.id !== KAP[k].views[0]) goKap(k, false); } else if (i >= 0 && LV[i] !== L) go(i); else if (!h && !document.body.dataset.tema) openIntro(false);
});

/* ---------- průvodce: prochází kroky tématu s titulky; krok = { view: pohled, text: titulek, run: co udělat po příletu, keep: nezavírat předchozí } ---------- */
const tourMs = text => Math.min(17, Math.max(7, 4 + text.length / 13)) * 1000; // delší titulek zůstane déle
let tour = null;
const tourTap = text => { const e = [...document.querySelectorAll('.lbl')].find(e => e.textContent === text); if (e) e.click(); };
// co smí kroky témat v aplikaci dělat
// režimy, které krok průvodce zapnul, se s dalším krokem a na konci zase vypnou
const tourLays = []; let tourFx = false, tourSpeed = false, tourStop = false, tourTween = 0;
function tourClean() { clearInterval(tourTween); tourTween = 0; rocketOff(); liftTour = false; if (tourStop) { tourStop = false; playing = !reduced; syncPlay(); } if (cutReal) toggleCutReal(); if (tourSpeed) { tourSpeed = false; $('#speed').value = L.id === 'mapa' ? 0 : L.def || 3; } if (tourFx) { tourFx = false; simMs = Date.now(); } if (ecl) endEclipse(); if (sizes) toggleSizes(); if (quakesOn) toggleQuakes(); while (tourLays.length) setLay(tourLays.pop(), 0); }
const TEMA_API = { tap: tourTap, ecl: k => { if (ecl !== k) eclipse(k); }, sizes: () => { if (!sizes) toggleSizes(); }, exo: () => showExo(), quakes: () => { if (!quakesOn) toggleQuakes(); }, lay: k => { if (!lay[k]) { tourLays.push(k); setLay(k, 1); } }, iss: () => issNow && tourTap('Vesmírná stanice'), night: () => goNight(), fx: key => { tourFx = true; startFx(key); },
  // cesta časem v kapitole Počátek: doletí na zastávku (0 = velký třesk, 1 = dnes)
  // přepne kapitolu, když jich jeden pohled sdílí víc (dráhy družic, skutečné vzdálenosti, cesta časem)
  // start rakety ve výseči atmosféry: výška v km, orbit = na dráze letí do strany
  rocket: (km, orbit) => rocketFly(km, orbit),
  // výtah zastaví na zastávce (d… = Pod povrchem, u… = Nad hlavou)
  lift: id => { liftTour = true; TEMA_API.kap(id[0] === 'd' ? 'pod-povrchem' : 'nad-hlavou'); syncLift(); liftGo(liftStops().findIndex(s => s.id === id)); },
  // zastaví čas na daném dni letošního roku (měsíc od nuly), třeba na slunovratu
  date: (m, d) => { tourStop = true; simMs = Date.UTC(new Date(simMs).getUTCFullYear(), m, d, 11); playing = false; syncPlay(); },
  // natočí mapu na místo (zeměpisná šířka, délka, odstup)
  look: (lat, lon, d) => mapFly(lat, lon, d),
  /* záložky Počasí a Podnebí kapitoly Země: režim (dnes, klima), plošná vrstva, vítr a tlak; úkoly: otevřená karta místa nebo tlakového útvaru */
  wx: (mode, fill, vitr, tlak) => wxShow(mode, fill, vitr, tlak),
  /* záložka Slunce dnes: přepne snímek (hmi, k195, k304, c3); úkol: návštěvník si snímek přepnul sám */
  sun: k => slShow(k), sunModel: cut => { slView('model'); slCut(!!cut); card(baseCard()); acts(); }, sunIs: k => L.id === 'slunce' && sl.img === k,
  wxOff: () => wxOff(), cur: () => ocCur(true), /* mořské proudy v záložce Oceány */
  gx: k => gxShow(k), light: i => i == null ? vxLightCard() : vxPick(i), expand: () => vxExpand(), lightPicked: () => vxOn('svetlo') && info.vx != null, /* ukázky v Galaxii a Vesmíru; úkol: návštěvník pustil světlo z nějaké galaxie */
  life: sp => ziShow(sp), lifeIs: sp => zi.sp === sp, /* záložka Život: které zvíře táhne; úkol: návštěvník si ho vybral sám */
  wxPlace: () => !!(info && info.wxAt && info.facts.length), wxCard: name => !!info && info.name === name,
  // přiletí k Měsíci ze strany, kterou osvětluje Slunce (Slunce svítí ze směru +X)
  moon: () => { tourTap('Měsíc'); const t = tour; setTimeout(() => { if (tour !== t || focus !== MOON_F) return; const m = moon.getWorldPosition(V()); flyTo = null; camera.position.copy(m).add(V(1, .3, .45).setLength(camera.position.distanceTo(m))); }, 1600); },
  // zastaví čas a plynule doveze Měsíc po dráze do dané fáze (0 = nov, π = úplněk)
  phase: phi => { tourStop = true; playing = false; syncPlay(); clearInterval(tourTween); const d = ((phi - moonPhi(simMs)) % TAU + TAU) % TAU, from = simMs, t0 = performance.now(), ms = reduced ? 1 : 2500;
    tourTween = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); simMs = from + d / TAU * SYN * k * k * (3 - 2 * k); if (k === 1) { clearInterval(tourTween); tourTween = 0; } }, 16); },
  // úkol je splněný, když návštěvník Měsíc pustil ve fázi daného jména
  moonIs: name => !tourTween && !moonDrag && PHASES.find(p => moonPhi(simMs) <= p[0])[1] === name,
  // úkol je splněný, když je otevřená karta daného jména (návštěvník na věc ve scéně ťukl)
  card: name => (!!info || !!focus) && $('#ttl').textContent === name,
  // Měsíc je (po puštění) do daného úhlu od fáze phi: pro nápovědu „skoro“
  moonAt: (phi, tol) => !tourTween && !moonDrag && Math.abs(((moonPhi(simMs) - phi) % TAU + TAU + Math.PI) % TAU - Math.PI) < tol,
  // úkol uvnitř stanice: návštěvník doletěl do daného modulu
  // úkol ve výtahu: návštěvník dojel na danou zastávku
  liftAt: id => inLift() && liftStops()[vy.i].id === id,
  inside: id => L.id === 'uvnitr' && INT.at === id && !intFly,
  kap: s => { edge = s === 'okraj-soustavy'; kapI = KAP.findIndex(k => k.slug === (edge ? 'slunce-a-planety' : s)); syncKap(); subMenu(); }, // okraj soustavy je režim kapitoly Slunce a planety
  era: p => { TEMA_API.kap('pocatek'); eraRun = false; eraTo = p; }, speed: n => { tourSpeed = true; $('#speed').value = n; playing = true; syncPlay(); },
  // natočí pohled na Zemi tak, aby byla vidět hranice dne a noci
  // na obloze se otočí k severu a zvedne pohled k Polárce
  north: () => { camera.position.set(0, -.077, .064); },
  // výseč Země ve skutečném poměru vrstev
  cut: () => { if (!cutReal) toggleCutReal(); },
  homeside: () => { flyTo = { pos: home.getWorldPosition(V()).setLength(preset().length()), target: V() }; }, fly: d => { const t = controls.target; flyTo = { pos: camera.position.clone().sub(t).setLength(d).add(t), target: t.clone() }; },
  dayside: () => { flyTo = { pos: V(2.2, 1.1, 4).setLength(preset().length()), target: V() }; },
  // přiblíží nebo oddálí kameru k tomu, na co se dívá (k < 1 blíž)
  // kamera na danou vzdálenost od toho, na co se dívá (na telefonu je výchozí pohled dál, poměr by nestačil)
  dist: d => { flyTo = null; const t = controls.target; camera.position.sub(t).setLength(d).add(t); },
  // uvnitř stanice otočí pohled k sousednímu modulu
  face: id => intLook(intP(INT_WP[id])),
  near: k => { flyTo = null; const t = controls.target, d = THREE.MathUtils.clamp((focus ? camera.position.distanceTo(t) : preset().length()) * k, controls.minDistance * 1.1, L.max * .9); camera.position.sub(t).setLength(d).add(t); } };
function tourStep(n) {
  if (!tour) return; clearTimeout(tour.timer); clearInterval(tour.wait);
  if (n >= tour.steps.length) { tour.finished = true; return tour.ask ? tourAsk() : endTour(); }
  $('#tour').classList.remove('done', 'task', 'solved'); document.body.classList.remove('ukol'); tourSee();
  tour.n = n; tour.solved = false; tour.here = false; tourRun(); const st = tour.steps[n], i = LV.findIndex(l => l.id === st.view);
  $('#tourT').textContent = st.text; $('#tourN').textContent = (n + 1) + ' / ' + tour.steps.length; $('#tourPrev').disabled = !n;
  if (!st.keep) { tourClean(); closeAll(); }
  if (LV[i] !== L) go(i);
  // až po příletu: akce zastávky, pomalé otáčení a odpočet do další
  tour.wait = setInterval(() => {
    if (tr) return;
    // přeskočení kroku uprostřed přeletu: přelet se nedá přerušit, takže se k cíli vyrazí až po něm
    if (L.id !== st.view) return go(i);
    clearInterval(tour.wait);
    if (st.run) st.run(TEMA_API);
    tour.here = true; tourRun();
    if (!st.task) return;
    // krok s úkolem: průvodce čeká, až ho návštěvník ve scéně splní; přeskočit jde tlačítkem dál
    $('#tour').classList.add('task'); document.body.classList.add('ukol'); tourSee(st.see);
    tour.wait = setInterval(() => { if (!st.task(TEMA_API)) { if (st.almost) $('#tourT').textContent = st.almost(TEMA_API) ? st.almostText : st.text; return; } clearInterval(tour.wait); $('#tour').classList.replace('task', 'solved'); $('#tourT').textContent = st.done; tour.solved = true; tourRun(); }, 250);
  }, 200);
}
// kousek karty (třeba fáze Měsíce, jak ji vidíme ze Země) se na dobu úkolu půjčí do okna průvodce
let tourSeen = null;
function tourSee(sel) {
  if (tourSeen) { tourSeen.home.insertBefore(tourSeen.el, tourSeen.next); tourSeen = null; }
  if (sel) { const el = $(sel); tourSeen = { el, home: el.parentNode, next: el.nextSibling }; $('#tourT').after(el); }
}
// po příletu: pomalé otáčení a odpočet do další zastávky; při pauze obojí stojí a jde se volně rozhlížet
function tourRun() {
  clearTimeout(tour.timer); controls.autoRotate = !tour.paused && ['zeme', 'mesic', 'stanice', 'soustava', 'galaxie', 'vesmir'].includes(tour.steps[tour.n].view) && !tour.steps[tour.n].still; controls.autoRotateSpeed = .5; // otáčí se jen kolem těles a soustav; mapa, obloha, výseč Země a nákres ročních období stojí
  const st = tour.steps[tour.n]; if (!tour.paused && tour.here && (!st.task || tour.solved)) tour.timer = setTimeout(() => tourStep(tour.n + 1), st.ms || tourMs(tour.solved ? st.done : st.text));
  $('#tourPlay').textContent = tour.paused ? '▶' : '⏸'; $('#tourPlay').setAttribute('aria-label', tour.paused ? 'Pokračovat v průvodci' : 'Pozastavit průvodce');
}
// ask = po posledním kroku nabídnout, co dál (znovu, článek, zpět do výpravy)
function tourAsk() { $('#tour').classList.remove('task', 'solved'); document.body.classList.remove('ukol'); tourSee(); clearTimeout(tour.timer); clearInterval(tour.wait); controls.autoRotate = false; $('#tourT').textContent = 'To je konec průvodce.'; $('#tour').classList.add('done'); $('#tourOn').focus(); }
function startTour(steps, onEnd, ask, n0 = 0) { if (tour) return; edge = false; liftTour = false; tour = { steps, onEnd, ask, from: kapI, off: simMs - Date.now(), speed: $('#speed').value }; document.body.classList.add('tour'); $('#sets').hidden = true; $('#tour').hidden = false; resize(); tourStep(n0); }
function endTour() { edge = false; liftTour = false;
  if (!tour) return; clearTimeout(tour.timer); clearInterval(tour.wait); const done = tour.onEnd, t0 = tour; tour = null;
  controls.autoRotate = false; document.body.classList.remove('tour'); $('#tour').hidden = true; $('#tour').classList.remove('done', 'task', 'solved'); document.body.classList.remove('ukol'); tourSee(); resize(); tourClean(); closeAll(); subMenu(); card(baseCard()); acts(); // kroky mohly přepnout kapitolu, karta a záložky musí odpovídat
  simMs = Date.now() + t0.off; $('#speed').value = t0.speed; // čas a jeho rychlost se vrátí tam, kde byly před průvodcem
  if (done) done(t0.finished);
}
$('#tourNext').onclick = () => tourStep(tour.n + 1); $('#tourPrev').onclick = () => tourStep(tour.n - 1);
$('#tourPlay').onclick = () => { tour.paused = !tour.paused; tourRun(); }; $('#tourEnd').onclick = endTour;
$('#tourAgain').onclick = () => tourStep(0); $('#tourRead').onclick = endTour;
// zpět do výpravy: zavře místo a vrátí do kapitoly, ze které návštěvník vyšel
$('#tourOn').onclick = () => { const from = tour.from; tour.onEnd = null; endTour(); closeTopic(); if (from !== kapI) goKap(from, false); };
$('#tourB').onclick = () => openTopic('od-zeme-ke-hvezdam', true);
// konec výpravy: z počátku vesmíru zpátky domů, pak atlas
function finale() {
  startTour([
    { view: 'vesmir', run: a => a.kap('vesmir'), text: 'Došli jsme až na začátek času. Od velkého třesku uplynulo asi 13,8 miliardy let. Teď se vrátíme domů.' },
    { view: 'galaxie', run: a => a.tap('Tady je naše Slunce'), text: 'Mléčná dráha, naše galaxie. Slunce je jedna z jejích stovek miliard hvězd.' },
    { view: 'soustava', run: a => { a.kap('slunce-a-planety'); a.tap('Země'); }, text: 'Sluneční soustava. Třetí planeta od Slunce je ta naše.' },
    { view: 'zeme', run: a => { a.kap('domov'); a.dayside(); }, text: 'Jsme doma. Všechno, co jsme na výpravě viděli, je pořád tam nahoře nad námi.' },
  ], fin => { if (!fin) return; /* finále ukončené dřív není dokončená výprava */ try { localStorage.setItem('kap', kapLast = 'domov'); } catch (e) { /* nevadí */ } openIntro(false); $('#introSeen').textContent = 'Výprava je u konce a jsi zpátky doma. ' + $('#introSeen').textContent; });
}
addEventListener('keydown', e => { if (tour && e.key === 'Escape') { e.stopImmediatePropagation(); endTour(); } }, true); // průvodce si Esc vezme první, jinak by stejný stisk zavřel i článek pod ním
$('#boot').remove(); // všechny skripty doběhly a scéna se kreslí
