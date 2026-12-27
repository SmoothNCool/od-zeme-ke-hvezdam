// Vesmír za minutu: jeden odlet od domova až na okraj toho, co jde vidět, a zpátky. Jede na stroji průvodce (14-uvod.js), navíc má velké počítadlo vzdálenosti.
// Krok: pohled, vzdálenost od domova v km, titulek, případně co ve scéně nastavit.
const LY = 9.4607e12, ODLET = [
  { view: 'mapa', km: 500, run: a => { a.wxOff(); a.look(49.8, 15, 1.12); }, text: 'Tady to známe. Z téhle výšky se na Zemi dívá posádka vesmírné stanice.' },
  { view: 'zeme', km: 4e4, run: a => a.homeside(), text: 'Celá Země. Všechna města, moře i hory, o kterých jsi kdy slyšel, jsou na téhle kouli.' },
  { view: 'mesic', km: 384400, text: 'Měsíc. Až sem lidé doletěli. Dál zatím nikdo.' },
  { view: 'soustava', km: 4.5e9, run: a => a.kap('slunce-a-planety'), text: 'Sluneční soustava. K Neptunu, poslední planetě, letí i světlo přes čtyři hodiny.' },
  { view: 'galaxie', km: 26e3 * LY, text: 'Mléčná dráha. Celá Sluneční soustava by tu nebyla vidět ani jako tečka. Slunce je jedna ze stovek miliard hvězd.' },
  { view: 'vesmir', km: 2.5e6 * LY, run: a => { a.kap('vesmir'); a.dist(230); }, text: 'Naše galaxie má sousedy. Světlo z Andromedy k nám letí 2,5 milionu let.' },
  { view: 'vesmir', km: 46e9 * LY, keep: true, run: a => a.fly(660), text: 'Tady končí všechno, co jde ze Země vidět. Galaxie tvoří kosmickou pavučinu.' },
  { view: 'mapa', km: 0, run: a => { a.wxOff(); a.look(49.8, 15, 2.6); }, text: 'A někde uprostřed toho všeho jsi ty. Výprava může začít.' },
];
for (const s of ODLET) s.ms = 6000; // celý let má trvat zhruba minutu
function odletKm(km) { // vzdálenost v jednotkách, které se dají přečíst
  // 4,5 miliardy km, 46 miliard km, 3 miliony km
  const r = (x, [one, few, many], unit) => { const v = x >= 100 ? +x.toPrecision(3) : x >= 10 ? Math.round(x) : Math.round(x * 10) / 10; return num(v) + ' ' + (!Number.isInteger(v) ? one : v > 1 && v < 5 ? few : many) + ' ' + unit; }, MIL = ['milionu', 'miliony', 'milionů'], MLD = ['miliardy', 'miliardy', 'miliard'], ly = km / LY, sv = 'světelných let';
  return km < 1e6 ? num(+km.toPrecision(3)) + ' km' : km < 1e9 ? r(km / 1e6, MIL, 'km') : ly < 1 ? km < 1e12 ? r(km / 1e9, MLD, 'km') : num(Math.round(km / 1e9)) + ' miliard km' : ly < 1e6 ? num(ly < 10 ? Math.round(ly * 10) / 10 : +ly.toPrecision(2)) + ' ' + sv : ly < 1e9 ? r(ly / 1e6, MIL, sv) : r(ly / 1e9, MLD, sv);
}
console.assert(odletKm(500) === '500 km' && odletKm(4.5e9) === '4,5 miliardy km' && odletKm(2.5e6 * LY) === '2,5 milionu světelných let' && odletKm(26e3 * LY) === num(26000) + ' světelných let' && odletKm(46e9 * LY) === '46 miliard světelných let', 'odletKm');
const odletEl = document.createElement('div'); odletEl.id = 'odlet'; odletEl.hidden = true; odletEl.setAttribute('aria-hidden', 'true'); odletEl.append(document.createElement('small'), document.createElement('b')); odletEl.firstChild.textContent = 'Vzdálenost od domova'; document.body.append(odletEl);
let odletAt = 500, odletNow = 0; // vzdálenost, kterou počítadlo právě ukazuje
function odlet() {
  if (tour) return; closeIntro(); let from = 500, t0 = 0, n = -1; odletAt = 500; odletEl.hidden = false;
  startTour(ODLET, fin => { cancelAnimationFrame(odletNow); document.body.classList.remove('bezjmen'); odletEl.hidden = true; if (fin || kapI !== kap('domov')) goKap(kap('domov')); });
  const tick = () => {
    if (!tour || tour.steps !== ODLET) return; if (tour.n !== n) { n = tour.n; from = odletAt; t0 = performance.now(); }
    document.body.classList.toggle('bezjmen', n === 6); const to = ODLET[n].km, u = reduced ? 1 : Math.min(1, (performance.now() - t0) / 3200), e = u * u * (3 - 2 * u); odletAt = Math.exp(Math.log(Math.max(1, from)) * (1 - e) + Math.log(Math.max(1, to)) * e); // po řádech, ať je vidět každý
    odletEl.lastChild.textContent = !to && u === 1 ? 'Jsme doma' : odletKm(odletAt); odletNow = requestAnimationFrame(tick);
  }; tick();
}
$('#introOdlet').onclick = () => odlet();
