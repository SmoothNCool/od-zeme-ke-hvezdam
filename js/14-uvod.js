// Úvodní obrazovka. Ukáže se jen při příchodu bez odkazu na konkrétní pohled a jednou za návštěvu.
(() => {
  let seen; try { seen = sessionStorage.getItem('uvod'); } catch (e) { /* bez úložiště se úvod ukáže pokaždé */ }
  if (location.hash || seen) return $('#intro').remove();
  document.body.classList.add('intro'); controls.autoRotate = true; controls.autoRotateSpeed = .5;
  const end = () => {
    document.body.classList.remove('intro'); controls.autoRotate = false; $('#intro').remove(); removeEventListener('keydown', end);
    try { sessionStorage.setItem('uvod', 1); } catch (e) { /* nevadí */ }
  };
  $('#intro').onclick = end; addEventListener('keydown', end);
  $('#introTour').onclick = e => { e.stopPropagation(); end(); startTour(); };
})();
// adresa drží aktuální pohled, takže jde poslat odkaz třeba rovnou na oblohu
addEventListener('hashchange', () => { const i = LV.findIndex(l => '#' + l.id === location.hash); if (i >= 0 && LV[i] !== L) go(i); });

/* ---------- prohlídka: samočinný průlet od Země až do vesmíru s titulky ---------- */
const TOUR = [ // [pohled, co udělat po příletu, titulek]
  ['zeme', null, 'Tohle je Země, jak vypadá právě teď. Na jedné straně je den, na druhé svítí města do noci.'],
  ['soustava', null, 'Kolem Slunce obíhá osm planet. Všechny jsou tam, kde se dnes opravdu nacházejí.'],
  ['soustava', () => tourTap('Saturn'), 'Saturn je tak řídký, že by plaval na vodě. Jeho prstence tvoří hlavně kusy ledu.'],
  ['galaxie', null, 'Slunce je jen jedna z nejméně sta miliard hvězd Mléčné dráhy.'],
  ['vesmir', null, 'A Mléčná dráha je jedna ze stovek miliard galaxií. Světlo z těch nejvzdálenějších k nám letělo přes 13 miliard let.'],
  ['obloha', () => goNight(), 'Všechno to máš nad hlavou. Stačí se v noci podívat nahoru.'],
];
const TOUR_S = 11; // sekund na jednu zastávku
let tour = null;
const tourTap = text => { const e = [...document.querySelectorAll('.lbl')].find(e => e.textContent === text); if (e) e.click(); };
function tourStep(n) {
  if (!tour) return; clearTimeout(tour.timer); clearInterval(tour.wait);
  if (n >= TOUR.length) return endTour();
  tour.n = n; const [id, act, text] = TOUR[n], i = LV.findIndex(l => l.id === id);
  $('#tourT').textContent = text; $('#tourN').textContent = (n + 1) + ' / ' + TOUR.length; $('#tourNext').textContent = n === TOUR.length - 1 ? 'Hotovo' : 'Dál';
  closeAll(); if (LV[i] !== L) go(i);
  tour.wait = setInterval(() => { // až po příletu: akce zastávky, pomalé otáčení a odpočet do další
    if (tr || L.id !== id) return; clearInterval(tour.wait);
    if (act) act(); controls.autoRotate = id !== 'obloha'; controls.autoRotateSpeed = .5;
    tour.timer = setTimeout(() => tourStep(n + 1), TOUR_S * 1000);
  }, 200);
}
function startTour() { if (tour) return; tour = {}; document.body.classList.add('tour'); $('#sets').hidden = true; $('#tour').hidden = false; resize(); tourStep(0); }
function endTour() {
  if (!tour) return; clearTimeout(tour.timer); clearInterval(tour.wait); tour = null;
  controls.autoRotate = false; document.body.classList.remove('tour'); $('#tour').hidden = true; resize(); closeAll();
}
$('#tourNext').onclick = () => tourStep(tour.n + 1); $('#tourEnd').onclick = endTour; $('#tourB').onclick = startTour;
addEventListener('keydown', e => { if (tour && e.key === 'Escape') endTour(); });
$('#boot').remove(); // všechny skripty doběhly a scéna se kreslí
