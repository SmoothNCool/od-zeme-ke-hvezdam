// Titulní atlas výpravy: devět kapitol. Ukáže se při příchodu bez odkazu na konkrétní pohled a kdykoli z menu (ikona, aktuální krok).
let introTo = -1; // kam vede hlavní tlačítko atlasu; -1 = jen zavřít a vrátit se do rozdělané kapitoly
function openIntro(back = true) {
  closeAll(); const last = KAP.findIndex(k => k.slug === kapLast), now = back ? kapI : last;
  introTo = back ? -1 : Math.max(0, last);
  $('#introGo').textContent = back ? 'Zpět: ' + KAP[kapI].name : last > 0 ? 'Pokračovat: ' + KAP[last].name : 'Vyrazit na výpravu';
  document.querySelectorAll('#intro nav a').forEach((a, j) => a.classList.toggle('seen', seen.k.includes(KAP[j].slug)));
  $('#introSeen').textContent = seen.k.length || seen.t.length ? 'Navštíveno: ' + seen.k.filter(s => KAP.some(k => k.slug === s)).length + ' z ' + KAP.length + ' kapitol' + (seen.t.length ? ', míst a průvodců ' + seen.t.length : '') + '.' : '';
  document.querySelectorAll('#intro nav a').forEach((a, j) => { a.classList.toggle('now', j === now); a.dataset.now = back ? 'Jsi tady' : 'Naposledy'; });
  const sky = tonight(); $('#introSky').hidden = !sky; if (sky) $('#introSky').textContent = 'Dnes večer na obloze: ' + tonightLine(sky) + ' →';
  document.body.classList.add('intro'); $('#intro').hidden = false; $('#intro').scrollTop = 0; controls.autoRotate = true; controls.autoRotateSpeed = .5; resize();
}
function closeIntro() {
  if (!document.body.classList.contains('intro')) return;
  document.body.classList.remove('intro'); $('#intro').hidden = true; controls.autoRotate = false; resize();
}
$('#introGo').onclick = () => introTo < 0 ? closeIntro() : goKap(introTo);
document.querySelectorAll('#intro nav a').forEach((a, i) => a.onclick = e => { e.preventDefault(); if (i === kapI && introTo < 0) closeIntro(); else goKap(i); });
$('#introTour').onclick = () => { closeIntro(); openTopic('od-zeme-ke-hvezdam', true); };
$('#introTopics').onclick = e => { e.preventDefault(); closeIntro(); openCatalog(); };
$('#introSky').onclick = () => { goKap(KAP.findIndex(k => k.slug === 'obloha')); const w = setInterval(() => { if (L.id === 'obloha' && !tr) { clearInterval(w); showTonight(); } }, 200); };
$('#introGames').onclick = () => { closeIntro(); $('#gamesB').click(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && introTo < 0) closeIntro(); });
if (location.hash || location.pathname.includes('/temata/')) $('#intro').hidden = true; else openIntro(false);
document.documentElement.classList.remove('deep');
kapReady = true; if ($('#intro').hidden) syncKap();
// odkaz rovnou na kapitolu s krokem po příletu (stanice, Kuiperův pás)
if (KAP[kapI].enter && location.hash === '#' + KAP[kapI].slug) setTimeout(KAP[kapI].enter, 800);
// adresa drží kapitolu nebo pohled, takže jde poslat odkaz třeba rovnou na oblohu
addEventListener('hashchange', () => {
  if (location.hash === '#okraj-soustavy') { history.replaceState(null, '', '#slunce-a-planety'); goKap(KAP.findIndex(k => k.slug === 'slunce-a-planety'), false); const w = setInterval(() => { if (!tr) { clearInterval(w); setEdge(true); } }, 200); return; } // stará adresa zrušené kapitoly
  const h = location.hash.slice(1), k = KAP.findIndex(k => k.slug === h), i = LV.findIndex(l => l.id === h);
  if (k >= 0) { if (k !== kapI || L.id !== KAP[k].views[0]) goKap(k, false); } else if (i >= 0 && LV[i] !== L) go(i); else if (!h && !document.body.dataset.tema) openIntro(false);
});

/* ---------- průvodce: prochází kroky tématu s titulky; krok = { view: pohled, text: titulek, run: co udělat po příletu, keep: nezavírat předchozí } ---------- */
const tourMs = text => Math.min(17, Math.max(7, 4 + text.length / 13)) * 1000; // delší titulek zůstane déle
let tour = null;
const tourTap = text => { const e = [...document.querySelectorAll('.lbl')].find(e => e.textContent === text); if (e) e.click(); };
// co smí kroky témat v aplikaci dělat
// režimy, které krok průvodce zapnul, se s dalším krokem a na konci zase vypnou
const tourLays = []; let tourFx = false, tourSpeed = false, tourStop = false;
function tourClean() { rocketOff(); liftTour = false; if (tourStop) { tourStop = false; playing = !reduced; syncPlay(); } if (cutReal) toggleCutReal(); if (tourSpeed) { tourSpeed = false; $('#speed').value = L.id === 'mapa' ? 0 : L.def || 3; } if (tourFx) { tourFx = false; simMs = Date.now(); } if (ecl) endEclipse(); if (sizes) toggleSizes(); if (quakesOn) toggleQuakes(); while (tourLays.length) setLay(tourLays.pop(), 0); }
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
  // přiletí k Měsíci ze strany, kterou osvětluje Slunce (Slunce svítí ze směru +X)
  moon: () => { tourTap('Měsíc'); const t = tour; setTimeout(() => { if (tour !== t || focus !== MOON_F) return; const m = moon.getWorldPosition(V()); flyTo = null; camera.position.copy(m).add(V(1, .3, .45).setLength(camera.position.distanceTo(m))); }, 1600); },
  kap: s => { edge = s === 'okraj-soustavy'; kapI = KAP.findIndex(k => k.slug === (edge ? 'slunce-a-planety' : s)); syncKap(); }, // okraj soustavy je režim kapitoly Slunce a planety
  era: p => { TEMA_API.kap('pocatek'); eraRun = false; eraTo = p; }, speed: n => { tourSpeed = true; $('#speed').value = n; playing = true; syncPlay(); },
  // natočí pohled na Zemi tak, aby byla vidět hranice dne a noci
  // na obloze se otočí k severu a zvedne pohled k Polárce
  north: () => { camera.position.set(0, -.077, .064); },
  // výseč Země ve skutečném poměru vrstev
  cut: () => { if (!cutReal) toggleCutReal(); },
  dayside: () => { flyTo = { pos: V(2.2, 1.1, 4).setLength(preset().length()), target: V() }; },
  // přiblíží nebo oddálí kameru k tomu, na co se dívá (k < 1 blíž)
  near: k => { flyTo = null; const t = controls.target, d = THREE.MathUtils.clamp((focus ? camera.position.distanceTo(t) : preset().length()) * k, controls.minDistance * 1.1, L.max * .9); camera.position.sub(t).setLength(d).add(t); } };
function tourStep(n) {
  if (!tour) return; clearTimeout(tour.timer); clearInterval(tour.wait);
  if (n >= tour.steps.length) return tour.ask ? tourAsk() : endTour();
  $('#tour').classList.remove('done');
  tour.n = n; tour.here = false; tourRun(); const st = tour.steps[n], i = LV.findIndex(l => l.id === st.view);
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
  }, 200);
}
// po příletu: pomalé otáčení a odpočet do další zastávky; při pauze obojí stojí a jde se volně rozhlížet
function tourRun() {
  clearTimeout(tour.timer); controls.autoRotate = !tour.paused && ['zeme', 'mesic', 'soustava', 'galaxie', 'vesmir'].includes(tour.steps[tour.n].view) && !tour.steps[tour.n].still; controls.autoRotateSpeed = .5; // otáčí se jen kolem těles a soustav; mapa, obloha, výseč Země a nákres ročních období stojí
  if (!tour.paused && tour.here) tour.timer = setTimeout(() => tourStep(tour.n + 1), tourMs(tour.steps[tour.n].text));
  $('#tourPlay').textContent = tour.paused ? '▶' : '⏸'; $('#tourPlay').setAttribute('aria-label', tour.paused ? 'Pokračovat v průvodci' : 'Pozastavit průvodce');
}
// ask = po posledním kroku nabídnout, co dál (znovu, článek, zpět do výpravy)
function tourAsk() { clearTimeout(tour.timer); clearInterval(tour.wait); controls.autoRotate = false; $('#tourT').textContent = 'To je konec průvodce.'; $('#tour').classList.add('done'); $('#tourOn').focus(); }
function startTour(steps, onEnd, ask, n0 = 0) { if (tour) return; edge = false; liftTour = false; tour = { steps, onEnd, ask, from: kapI, off: simMs - Date.now(), speed: $('#speed').value }; document.body.classList.add('tour'); $('#sets').hidden = true; $('#tour').hidden = false; resize(); tourStep(n0); }
function endTour() { edge = false; liftTour = false;
  if (!tour) return; clearTimeout(tour.timer); clearInterval(tour.wait); const done = tour.onEnd, t0 = tour; tour = null;
  controls.autoRotate = false; document.body.classList.remove('tour'); $('#tour').hidden = true; $('#tour').classList.remove('done'); resize(); tourClean(); closeAll();
  simMs = Date.now() + t0.off; $('#speed').value = t0.speed; // čas a jeho rychlost se vrátí tam, kde byly před průvodcem
  if (done) done();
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
  ], () => { try { localStorage.setItem('kap', kapLast = 'domov'); } catch (e) { /* nevadí */ } openIntro(false); $('#introSeen').textContent = 'Výprava je u konce a jsi zpátky doma. ' + $('#introSeen').textContent; });
}
addEventListener('keydown', e => { if (tour && e.key === 'Escape') { e.stopImmediatePropagation(); endTour(); } }, true); // průvodce si Esc vezme první, jinak by stejný stisk zavřel i článek pod ním
$('#boot').remove(); // všechny skripty doběhly a scéna se kreslí
