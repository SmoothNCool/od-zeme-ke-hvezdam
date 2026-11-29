// Úvodní obrazovka. Ukáže se jen při příchodu bez odkazu na konkrétní pohled a jednou za návštěvu.
(() => {
  let seen; try { seen = sessionStorage.getItem('uvod'); } catch (e) { /* bez úložiště se úvod ukáže pokaždé */ }
  if (location.hash || seen || location.pathname.includes('/temata/')) return $('#intro') && $('#intro').remove();
  document.body.classList.add('intro'); controls.autoRotate = true; controls.autoRotateSpeed = .5;
  const end = () => {
    document.body.classList.remove('intro'); controls.autoRotate = false; $('#intro').remove(); removeEventListener('keydown', end);
    try { sessionStorage.setItem('uvod', 1); } catch (e) { /* nevadí */ }
  };
  $('#intro').onclick = end; addEventListener('keydown', end);
  $('#introTour').onclick = e => { e.stopPropagation(); end(); openTopic('od-zeme-ke-hvezdam', true); };
  $('#introTopics').onclick = e => { e.preventDefault(); e.stopPropagation(); end(); openCatalog(); };
})();
// adresa drží aktuální pohled, takže jde poslat odkaz třeba rovnou na oblohu
addEventListener('hashchange', () => { const i = LV.findIndex(l => '#' + l.id === location.hash); if (i >= 0 && LV[i] !== L) go(i); });

/* ---------- průvodce: prochází kroky tématu s titulky; krok = { view: pohled, text: titulek, run: co udělat po příletu, keep: nezavírat předchozí } ---------- */
const TOUR_S = 11; // sekund na jednu zastávku
let tour = null;
const tourTap = text => { const e = [...document.querySelectorAll('.lbl')].find(e => e.textContent === text); if (e) e.click(); };
// co smí kroky témat v aplikaci dělat
const TEMA_API = { tap: tourTap, night: () => goNight(), fx: key => startFx(key), speed: n => { $('#speed').value = n; playing = true; syncPlay(); },
  // přiblíží nebo oddálí kameru k tomu, na co se dívá (k < 1 blíž)
  near: k => { flyTo = null; camera.position.sub(controls.target).multiplyScalar(k).add(controls.target); } };
function tourStep(n) {
  if (!tour) return; clearTimeout(tour.timer); clearInterval(tour.wait);
  if (n >= tour.steps.length) return endTour();
  tour.n = n; tour.here = false; tourRun(); const st = tour.steps[n], i = LV.findIndex(l => l.id === st.view);
  $('#tourT').textContent = st.text; $('#tourN').textContent = (n + 1) + ' / ' + tour.steps.length; $('#tourPrev').disabled = !n;
  if (!st.keep) closeAll();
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
  clearTimeout(tour.timer); controls.autoRotate = !tour.paused && tour.steps[tour.n].view !== 'obloha'; controls.autoRotateSpeed = .5;
  if (!tour.paused && tour.here) tour.timer = setTimeout(() => tourStep(tour.n + 1), TOUR_S * 1000);
  $('#tourPlay').textContent = tour.paused ? '▶' : '⏸'; $('#tourPlay').setAttribute('aria-label', tour.paused ? 'Pokračovat v průvodci' : 'Pozastavit průvodce');
}
function startTour(steps, onEnd) { if (tour) return; tour = { steps, onEnd }; document.body.classList.add('tour'); $('#sets').hidden = true; $('#tour').hidden = false; resize(); tourStep(0); }
function endTour() {
  if (!tour) return; clearTimeout(tour.timer); clearInterval(tour.wait); const done = tour.onEnd; tour = null;
  controls.autoRotate = false; document.body.classList.remove('tour'); $('#tour').hidden = true; resize(); closeAll();
  if (done) done();
}
$('#tourNext').onclick = () => tourStep(tour.n + 1); $('#tourPrev').onclick = () => tourStep(tour.n - 1);
$('#tourPlay').onclick = () => { tour.paused = !tour.paused; tourRun(); }; $('#tourEnd').onclick = endTour;
$('#tourB').onclick = () => openTopic('od-zeme-ke-hvezdam', true);
addEventListener('keydown', e => { if (tour && e.key === 'Escape') endTour(); });
$('#boot').remove(); // všechny skripty doběhly a scéna se kreslí
