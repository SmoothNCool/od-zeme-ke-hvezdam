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
})();
// adresa drží aktuální pohled, takže jde poslat odkaz třeba rovnou na oblohu
addEventListener('hashchange', () => { const i = LV.findIndex(l => '#' + l.id === location.hash); if (i >= 0 && LV[i] !== L) go(i); });
