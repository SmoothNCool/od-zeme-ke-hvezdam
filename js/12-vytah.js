// Výtah: kapitoly Pod povrchem (dolů do středu Země) a Nad hlavou (nahoru na hranici vesmíru). Jede se po zastávkách, každá má obrázek přes celou obrazovku a kartu.
// Zastávky a texty jsou v data/vytah.js (window.VYTAH, ověřené údaje se zdroji), obrázky v tex/vytah/<id>.jpg. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
const liftEl = document.createElement('div'); liftEl.id = 'vytah'; liftEl.hidden = true;
liftEl.innerHTML = '<img id="vyA" alt=""><img id="vyB" alt=""><div id="vyShade"></div><div id="vyHud"><b></b><span></span></div><nav id="vyAlt" aria-label="Zastávky výtahu"></nav>';
document.body.insertBefore(liftEl, $('#labels'));
const vy = { dir: null, i: 0, top: 'vyA' };
let liftOff = false, liftTour = false; // liftOff = návštěvník si otevřel celý řez Zemí; liftTour = krok průvodce si výtah vyžádal
const liftDir = () => KAP[kapI].slug === 'pod-povrchem' ? 'dolu' : KAP[kapI].slug === 'nad-hlavou' ? 'nahoru' : null;
const inLift = () => !!liftDir() && L.id === 'rez' && !liftOff && (!tour || liftTour) && !!window.VYTAH;
const liftStops = () => VYTAH[vy.dir] || [];
const liftImg = s => SITE + 'tex/vytah/' + s.id + '.jpg';
// směr se změnil (jiná kapitola): výškoměr se postaví znovu a výtah začne na povrchu
function liftPrep() { if (vy.dir === liftDir()) return; vy.dir = liftDir(); vy.i = 0; liftBuild(); liftGo(0, true); }
function liftCard() {
  liftPrep(); const s = liftStops()[vy.i];
  return { name: s.name, txt: s.txt, facts: s.facts || [], note: (s.tezi ? 'Těžba: ' + s.tezi + ' ' : '') + (s.illustrative ? 'Obrázek je ilustrace: takhle si to místo podle měření představujeme, vidět ho nikdo nemohl.' : 'Obrázek je ilustrace podle skutečnosti, ne fotografie.') };
}
function liftGo(i, instant) {
  const list = liftStops(); i = Math.max(0, Math.min(list.length - 1, i)); const from = vy.i, s = list[i]; vy.i = i;
  // dva obrázky nad sebou: nový přijede ze směru jízdy a starý odjede opačně
  const a = $('#' + vy.top), b = $('#' + (vy.top === 'vyA' ? 'vyB' : 'vyA')), down = vy.dir === 'dolu' ? i > from : i < from;
  if (instant || !a.getAttribute('src')) { a.src = liftImg(s); a.className = 'on'; b.className = ''; }
  else if (i !== from) {
    b.className = down ? 'below' : 'above'; b.src = liftImg(s);
    const show = () => { b.onload = null; void b.offsetWidth; b.className = 'on'; a.className = down ? 'above' : 'below'; vy.top = b.id; };
    if (b.complete && b.naturalWidth) show(); else b.onload = show;
  }
  for (const k of [i - 1, i + 1]) if (list[k]) new Image().src = liftImg(list[k]); // sousední zastávky dopředu, ať jízda neškube
  $('#vyHud b').textContent = s.at; $('#vyHud span').textContent = (s.km ? (vy.dir === 'dolu' ? 'pod povrchem' : 'nad zemí') : 'tady výtah začíná') + (s.hud ? ' · ' + nb(s.hud) : '') + ' · ilustrace';
  document.querySelectorAll('#vyAlt button').forEach((e, k) => e.classList.toggle('now', +e.dataset.i === i));
  if (!info) { card(baseCard()); acts(); }
}
function liftBuild() { // výškoměr: zastávky pod sebou ve stlačeném měřítku; nahoře je vždy to výš
  const list = liftStops(), order = vy.dir === 'dolu' ? list.map((s, i) => i) : list.map((s, i) => i).reverse();
  $('#vyAlt').replaceChildren(...order.map(i => { const b = document.createElement('button'); b.dataset.i = i; b.innerHTML = '<em></em><span></span>'; b.firstChild.textContent = list[i].at; b.lastChild.textContent = list[i].stop; b.onclick = () => { if (info) goBack(); liftGo(i); }; return b; }));
}
let liftShown = false;
function syncLift() { // volá hlavní smyčka: ukáže nebo schová výtah podle kapitoly a režimu
  const live = inLift(), on = live || (liftShown && !!tr && !tr.phase && L.id === 'rez'); // při odletu výtah drží do zatmění, jinak by probleskl řez Zemí
  if (live) liftPrep();
  if (on === liftShown) return; liftShown = on; liftEl.hidden = !on; document.body.classList.toggle('lift', on);
  if (!info) { card(baseCard()); acts(); }
}
function liftActs(a) { // tlačítka karty ve výtahu
  const d = vy.dir === 'dolu', last = liftStops().length - 1;
  if (vy.i < last) a.append(Object.assign(pill(d ? '▼ Hlouběji' : '▲ Výš', () => liftGo(vy.i + 1)), { id: 'vyNext' }));
  if (vy.i > 0) a.append(pill(d ? '▲ Výš' : '▼ Níž', () => liftGo(vy.i - 1)));
  if (d && VYTAH.tezba) a.append(pill('Co se kde těží', () => showPrehled(VYTAH.tezba, s => s.tezi, 'Zastávky s těžbou')));
  if (!d && VYTAH.mraky) a.append(pill('Druhy mraků', () => showPrehled(VYTAH.mraky, s => s.id === 'u2' || s.id.startsWith('uc'), 'Zastávky u mraků')));
  a.append(pill('Celý řez Zemí', () => { liftOff = true; syncLift(); }));
}
// přehledová karta kapitoly: seznam položek a skok na zastávky, kterých se týká
function showPrehled(t, pick, chipsTitle) {
  const stops = liftStops();
  showInfo({ name: t.name, txt: t.txt, note: '', facts: t.items, open: true, chips: stops.map((s, i) => [s, i]).filter(([s]) => pick(s)).map(([s, i]) => [s.stop, () => { goBack(); liftGo(i); }]), chipsTitle });
}
// kolečko, šipky a tah prstem jedou o zastávku
// touchpad posílá jedno gesto jako dlouhou řadu událostí i s dojezdem: jedno gesto = jedna zastávka, další až po pauze
let liftWheel = 0, liftWheelLast = 0;
liftEl.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); const now = performance.now(), gap = now - liftWheelLast; liftWheelLast = now; if (Math.abs(e.deltaY) < 8 || (gap < 200 && now - liftWheel < 1400)) return; liftWheel = now; const down = e.deltaY > 0; liftGo(vy.i + ((vy.dir === 'dolu') === down ? 1 : -1)); }, { passive: false });
addEventListener('keydown', e => { if (!inLift() || info || e.target.matches('input,select,textarea') || !['ArrowUp', 'ArrowDown'].includes(e.key)) return; e.preventDefault(); liftGo(vy.i + ((vy.dir === 'dolu') === (e.key === 'ArrowDown') ? 1 : -1)); });
let liftTouch = null;
liftEl.addEventListener('touchstart', e => { liftTouch = e.touches[0].clientY; }, { passive: true });
liftEl.addEventListener('touchend', e => { if (liftTouch === null) return; const dy = e.changedTouches[0].clientY - liftTouch; liftTouch = null; if (Math.abs(dy) > 60) liftGo(vy.i + ((vy.dir === 'dolu') === (dy < 0) ? 1 : -1)); }); // tah nahoru = obraz jede nahoru = klesám
