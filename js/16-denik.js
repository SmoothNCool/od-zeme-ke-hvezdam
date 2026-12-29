// Palubní deník: volitelná herní vrstva. V každé kapitole čeká několik objevů, které návštěvník získá tím, že ve scéně něco udělá; za objev dostane zajímavost a později otázku, jestli si ji pamatuje.
// Nic dalšího na deníku nezávisí, jde vypnout v Nastavení. Texty jsou v data/objevy.js, tady jsou jen podmínky splnění. Ukládá se jen v prohlížeči návštěvníka.
const DEN = window.OBJEVY.map(([id, kapS, name, ask, hint, fact, q]) => ({ id, kap: kapS, name, ask, hint, fact, q })), denOf = slug => DEN.filter(o => o.kap === slug), denHere = () => DEN.filter(o => plNow().objevy.includes(o.id)); // objevy kapitoly a objevy místa, kde návštěvník právě je
const den = { o: [], z: [], off: false, era0: false, hand: false, queue: [], shown: null, want: '', v: null, hint: '', kap: '' };
try { const s = JSON.parse(localStorage.getItem('denik')) || {}, ok = a => Array.isArray(a) ? [...new Set(a)].filter(id => DEN.some(o => o.id === id)) : []; den.o = ok(s.o); den.z = ok(s.z).filter(id => den.o.includes(id)); den.off = !!s.off; if (s.v && DEN.some(o => o.id === s.v.id)) den.v = { d: +s.v.d, id: s.v.id }; } catch (e) { /* bez úložiště začíná deník pokaždé prázdný */ }
const denSave = () => { try { localStorage.setItem('denik', JSON.stringify({ o: den.o, z: den.z, off: den.off, v: den.v })); } catch (e) { /* nevadí */ } };
const DEN_RANKS = [[0, 'Zvědavec'], [4, 'Průzkumník'], [10, 'Navigátor'], [18, 'Pilot'], [27, 'Kapitán výpravy'], [DEN.length, 'Legenda výpravy']];
const denRank = n => DEN_RANKS.filter(r => r[0] <= n).pop()[1], denNext = n => DEN_RANKS.find(r => r[0] > n);
console.assert(denRank(0) === 'Zvědavec' && denRank(10) === 'Navigátor' && denRank(DEN.length) === 'Legenda výpravy' && !denNext(DEN.length), 'denRank');

/* ---------- podmínky: [splněno, kde úkol dává smysl nabídnout jako první] ---------- */
const denStop = id => inLift() && liftStops()[vy.i].id === id, denInfo = name => !!info && info.name === name, denMap = () => L.id === 'mapa' && !wx.on;
const DEN_TEST = {
  noc: [() => denMap() && !!lay.noc, denMap], vatikan: [() => denInfo('Vatikán'), denMap],
  mraz: [() => wx.on && !wxTab() && !!info && !!info.wxAt && info.wxAt[0] < -72, () => wx.on && !wxTab()],
  prikop: [() => denInfo('Mariánský příkop'), () => wx.on && wx.mode === 'more'], rybak: [() => wx.on && wx.mode === 'zivot' && zi.sp === 'rybak', () => wx.on && wx.mode === 'zivot'],
  polarka: [() => denInfo('Polárka')], orion: [() => denInfo('Orion')], meteory: [() => caught >= 3], vecer: [() => denInfo('Dnes večer na obloze')],
  jeskyne: [() => denStop('d4')], vrt: [() => denStop('d8')], stred: [() => denStop('d13')], bourka: [() => denStop('uc4')], skok: [() => denStop('u7')], karman: [() => denStop('u9')],
  rameno: [() => denInfo(STANICE.karty.canadarm.name), () => L.id === 'stanice'], stavba: [() => L.id === 'stanice' && stB === STANICE.montaz.length - 1, () => L.id === 'stanice'], kupole: [() => L.id === 'uvnitr' && INT.at === 'kupole' && !intFly, () => L.id === 'uvnitr'],
  uplnek: [() => L.id === 'mesic' && moonDragged && !moonDrag && Math.abs(moonPhi(simMs) - Math.PI) < .35, () => L.id === 'mesic'], dalka: [() => L.id === 'mesic' && moonFar, () => L.id === 'mesic'], zatmeni: [() => ecl === 'sun', () => L.id === 'mesic'],
  venuse: [() => !!focus && focus.name === 'Venuše', () => L.id === 'soustava'], titan: [() => !!focus && focus.name === 'Titan', () => L.id === 'soustava'], obri: [() => !!sizes, () => L.id === 'soustava'], erupce: [() => denInfo('Sluneční erupce'), () => L.id === 'slunce'], voyager: [() => denInfo('Voyager 1'), () => L.id === 'soustava' && edge],
  dira: [() => denInfo('Střed Mléčné dráhy')], dino: [() => gxOn('obeh')], vysilani: [() => gxOn('vysilani')], exo: [() => denInfo('Exoplanety')],
  svetlo: [() => vxOn('svetlo') && info.vx === 5], rozpinani: [() => vxOn('rozpinani')], pavucina: [() => info === WEB_CARD],
  zareni: [() => den.era0 && den.hand && inEra() && era >= .259], hvezdy: [() => den.era0 && den.hand && inEra() && era >= .519], dnesek: [() => den.era0 && den.hand && inEra() && era >= .999],
};
console.assert(DEN.every(o => DEN_TEST[o.id]) && Object.keys(DEN_TEST).length === DEN.length && DEN.every(o => kap(o.kap) >= 0), 'každý objev má podmínku a kapitolu');
const denHas = o => den.o.includes(o.id), denGold = o => den.z.includes(o.id);
const denBusy = () => !!tr || !!tour || !!quiz || !!game || document.body.matches('.intro,.tema,.jopen'); // průvodce ukazuje věci sám, za to se objev nedává
const denTodo = () => { const left = denHere().filter(o => !denHas(o)); return left.find(o => o.id === den.want) /* úkol vybraný v deníku nebo výzva dne */ || left.find(o => (DEN_TEST[o.id][1] || (() => true))()) || left[0]; };

/* ---------- řádek s úkolem na kartě kapitoly ---------- */
const miseEl = Object.assign(document.createElement('div'), { id: 'mise', hidden: true }), miseB = document.createElement('button'), miseP = Object.assign(document.createElement('p'), { hidden: true }), miseT = document.createElement('span'), miseD = Object.assign(document.createElement('button'), { textContent: 'Celý deník' });
miseB.append(document.createElement('i'), document.createElement('span')); miseP.append(miseT, ' ', miseD); miseEl.append(miseB, miseP); $('#acts').before(miseEl); miseD.onclick = () => denOpen(plNow().objevy[0]);
miseB.onclick = () => { if (miseEl.classList.contains('hotovo')) return openIntro(true); den.hint = miseP.hidden ? miseKey : ''; miseP.hidden = !miseP.hidden; miseB.setAttribute('aria-expanded', !miseP.hidden); }; // ťuknutí rozbalí nápovědu přímo na kartě
// cesta časem se po příletu rozjede sama; objevy se počítají, až když ji návštěvník vezme do ruky
for (const t of ['click', 'input']) document.addEventListener(t, e => { if (inEra() && e.target.closest('#eraDal,#eraPlay,#era,#chipsB')) den.hand = true; }, true);
let miseKey = '';
function miseDraw() {
  const list = denHere(), show = !den.off && list.length > 0 && !info && !focus && !ecl && !sizes && !denBusy(), todo = show ? denTodo() : null, n = list.filter(denHas).length, key = show ? plNow().id + n + (todo ? todo.id : '') : ''; if (key === miseKey) return;
  miseKey = key; miseEl.hidden = !show; if (!show) return;
  miseEl.classList.toggle('hotovo', !todo); miseB.children[0].textContent = n + '/' + list.length; miseB.children[1].textContent = todo ? todo.ask : 'Tady máš všechno. Kam dál?';
  miseT.textContent = todo ? todo.hint : ''; miseP.hidden = !todo || den.hint !== key; miseB.setAttribute('aria-expanded', !miseP.hidden); miseB.setAttribute('aria-label', 'Palubní deník: ' + n + ' z ' + list.length + ' objevů na tomhle místě. ' + miseB.children[1].textContent); 
}

/* ---------- oznámení objevu ---------- */
const objEl = document.createElement('div'); objEl.id = 'objev'; objEl.hidden = true; objEl.setAttribute('role', 'status'); document.body.append(objEl);
let objOff = 0; const objHide = () => { clearTimeout(objOff); objEl.hidden = true; den.shown = null; };
objEl.onpointerenter = () => clearTimeout(objOff); objEl.onpointerleave = () => { if (den.shown) objOff = setTimeout(objHide, 4000); };
const denEl = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const denStamp = (o, has) => { const s = denEl('span', 'zn' + (has ? denGold(o) ? ' zl' : '' : ' ne')); s.setAttribute('aria-hidden', 'true'); s.style.backgroundImage = 'url(' + SITE + 'tex/plakat/' + PLAKATY.find(p => p.objevy.includes(o.id)).id + '.jpg)'; if (!has) s.textContent = '?'; return s; };
function denFound(o) {
  if (den.want === o.id) den.want = '';
  const before = denRank(den.o.length); den.o.push(o.id); denSave(); denBadge(); miseKey = '-'; const rank = denRank(den.o.length); den.queue.push([o, rank !== before ? rank : '']);
}
function objNext() { // nový objev vystřídá předchozí oznámení, to ale aspoň tři vteřiny vydrží
  if (!den.queue.length || den.shown && (performance.now() - den.at < 3000)) return; den.at = performance.now(); clearTimeout(objOff); const [o, rank] = den.queue.shift(); den.shown = o;
  const t = denEl('div'), x = denEl('button', 'ox', '✕'), b = pill('Otevřít deník', () => { objHide(); denOpen(o.id); }); x.setAttribute('aria-label', 'Zavřít'); x.onclick = objHide;
  t.append(denEl('small', '', 'Nový objev, máš ' + den.o.length + ' z ' + DEN.length), denEl('b', '', o.name), denEl('p', '', nb(o.fact))); if (rank) t.append(denEl('p', 'rk', 'Nová hodnost: ' + rank)); t.append(b);
  const small = true; objEl.replaceChildren(denStamp(o, true), t, x); objEl.className = small ? 'maly' : ''; objEl.hidden = false; objOff = setTimeout(objHide, small ? 9000 : tourMs(o.fact) + 3000);
  if (small) { const m = denEl('button', 'vic', 'Zajímavost'); t.children[1].after(m); m.onclick = () => { objEl.className = ''; m.remove(); clearTimeout(objOff); objOff = setTimeout(objHide, tourMs(o.fact) + 6000); }; } // na telefonu nejdřív nízký proužek, ať nezakryje, co návštěvník právě objevil
}

/* ---------- krok: kontroluje jen nesplněné objevy právě otevřené kapitoly ---------- */
const denCatch = () => !$('#catch').hidden && performance.now() < catchEnd; // při chytání meteorů oznámení počká, jinak by zakrylo místo, kam se ťuká
function denStep() {
  if (den.shown && denCatch()) { objHide(); }
  if (inEra() && era < .1) den.era0 = true; else if (!inEra()) den.era0 = den.hand = false;
  if (!den.off && !denBusy()) { for (const o of denOf(KAP[kapI].slug)) if (!denHas(o) && DEN_TEST[o.id][0]()) denFound(o); if (denikEl.hidden && !denCatch()) objNext(); }
  if (den.kap !== KAP[kapI].slug) { den.kap = KAP[kapI].slug; if (den.shown) { objHide(); } if (den.want && DEN.find(o => o.id === den.want).kap !== den.kap) den.want = ''; } // oznámení nepřechází do další kapitoly
  if (tour && den.shown) { objHide(); } miseDraw();
}
addEventListener('load', () => setInterval(denStep, 400)); // až po načtení plakátů (19-plakaty.js)

/* ---------- deník ---------- */
const denikEl = document.createElement('div'); denikEl.id = 'denik'; denikEl.hidden = true; denikEl.setAttribute('role', 'dialog'); denikEl.setAttribute('aria-modal', 'true'); denikEl.setAttribute('aria-label', 'Palubní deník'); document.body.append(denikEl);
let denBack = null;
function denOpen(slug) {
  objHide(); if (denikEl.hidden) denBack = document.activeElement; denikEl.hidden = false; document.body.classList.add('dopen'); denDraw(); denikEl.scrollTop = 0; const s = slug && denikEl.querySelector('[data-id="' + slug + '"]'); if (s) s.scrollIntoView({ block: 'center' }); denikEl.querySelector('.ox').focus({ preventScroll: true });
}
function denClose() { denikEl.hidden = true; document.body.classList.remove('dopen'); if (denBack && denBack.isConnected) denBack.focus({ preventScroll: true }); }
addEventListener('keydown', e => { if (e.key === 'Escape' && !denikEl.hidden) { e.stopImmediatePropagation(); denClose(); } }, true);
function denHead(title, sub) { const h = denEl('header'), x = denEl('button', 'ox', '✕'), t = denEl('div'); x.setAttribute('aria-label', 'Zavřít'); x.onclick = denClose; t.append(denEl('h2', '', title), denEl('p', '', sub)); h.append(t, x); return h; }
function denDraw() { // stěna všech objevů: co návštěvník objevil, je barevné; ťuknutí na šedý obrázek ukáže úkol
  const n = den.o.length, nx = denNext(n), wrap = denEl('div', 'dw'), row = denEl('div', 'pr'), ready = n - den.z.length, grid = denEl('div', 'dg');
  wrap.append(denHead(n ? n + ' z ' + DEN.length : 'Co ještě nevíš', n ? 'Jsi ' + denRank(n) + '.' + (nx ? ' Ještě ' + (nx[0] - n) + ' a budeš ' + nx[1] + '.' : ' Víc už objevit nejde.') : 'Každý obrázek schovává jednu zajímavost. Získáš ji tím, že ve scéně něco najdeš nebo spustíš.'));
  if (n) row.append(Object.assign(pill(ready ? 'Co si pamatuješ?' : 'Zopakovat si objevy', denQuiz), { id: 'denKviz', className: 'pill go' }), Object.assign(pill('Uložit listinu', denDownload), { id: 'denList' })); wrap.append(row, grid);
  for (const p of PLAKATY) p.objevy.forEach((id, i) => { // stejný plakát v různém výřezu, ať se obrázky neopakují
    const o = DEN.find(o => o.id === id), has = denHas(o), a = denEl('article', has ? 'ma' : ''), b = denEl('button'), im = Object.assign(denEl('img'), { src: SITE + 'tex/plakat/' + p.id + '.jpg', alt: '', loading: 'lazy' }); im.style.objectPosition = [50, 15, 85, 30, 70][i] + '% 50%'; im.style.transform = 'scale(' + (1 + i * .35) + ')';
    a.dataset.id = id; b.append(im, denEl('b', '', has ? o.name : o.ask)); if (denGold(o)) b.append(denEl('i', '', '★')); b.onclick = () => denDetail(a, o); a.append(b); grid.append(a);
  });
  const foot = denEl('p', 'df', 'Ukládá se jen v tomhle prohlížeči. Úkoly a objevy vypneš v Nastavení. '), del = denEl('button', '', 'Začít znovu'); let sure = false;
  del.onclick = () => { if (!sure) { sure = true; del.textContent = 'Opravdu smazat všechny objevy?'; return; } den.o = []; den.z = []; denSave(); denBadge(); denDraw(); denikEl.scrollTop = 0; }; if (n) foot.append(del); wrap.append(foot); denikEl.replaceChildren(wrap);
}
function denDetail(a, o) { // rozbalí se v místě obrázku přes celou šířku stěny
  const old = denikEl.querySelector('.dd'), same = old && old.dataset.id === o.id; if (old) old.remove(); if (same) return; const d = denEl('div', 'dd'), has = denHas(o); d.dataset.id = o.id; d.append(denEl('h3', '', has ? o.name : o.ask), denEl('p', '', has ? nb(o.fact) : o.hint)); if (!has) d.append(Object.assign(pill('Jít tam', () => denGo(o)), { className: 'pill go' })); a.after(d); d.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
}
function denGo(o) { den.want = o.id; miseKey = '-'; denClose(); menuOff(); const p = PLAKATY.find(p => p.objevy.includes(o.id)); if (plNow() !== p || document.body.dataset.tema) plOpen(p); }

/* ---------- co si pamatuješ: otázky jen z toho, co už návštěvník objevil ---------- */
const denMix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
function denQuiz() {
  const open = DEN.filter(o => denHas(o) && !denGold(o)), set = denMix(open.length ? open : DEN.filter(denHas)).slice(0, 5); let i = 0, good = 0;
  const step = () => {
    const wrap = denEl('div', 'dw dq'); denikEl.replaceChildren(wrap); denikEl.scrollTop = 0;
    if (i === set.length) {
      const left = DEN.filter(o => denHas(o) && !denGold(o) && !set.includes(o)).length, miss = set.some(o => !denGold(o)), todo = DEN.find(o => !denHas(o)); wrap.append(denHead(good + ' z ' + set.length + ' správně', good === set.length ? 'Všechno správně.' : 'Co nevyšlo, zeptám se tě příště znovu.')); const r = denEl('div', 'pr'); if (left) r.append(Object.assign(pill('Další otázky', denQuiz), { className: 'pill go' })); else if (todo) r.append(Object.assign(pill('Najít další objev →', () => denGo(denTodo() || todo)), { className: 'pill go' })); if (!left && miss) r.append(pill('Zkusit znovu', denQuiz)); r.append(pill('Zpět do deníku', denDraw)); // otázku, na kterou právě viděl odpověď, nemá dostat hned znovu wrap.append(r); (r.firstChild).focus(); return;
    }
    const o = set[i], [text, right, ...bad] = o.q, box = denEl('div', 'jo'), out = denEl('p', 'da'); out.setAttribute('aria-live', 'polite');
    wrap.append(denHead(text, 'Otázka ' + (i + 1) + ' z ' + set.length), denStamp(o, true), box, out);
    box.append(...denMix([right, ...bad]).map(a => { const b = pill(a, () => {
      const ok = a === right; box.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.textContent === right) x.classList.add('right'); }); if (!ok) b.classList.add('wrong');
      if (ok) { good++; if (!denGold(o)) { den.z.push(o.id); denSave(); } } wrap.querySelector('.zn').classList.toggle('zl', denGold(o));
      out.append(denEl('b', '', ok ? 'Správně. ' : 'Vedle. '), nb(o.fact)); const nx = Object.assign(pill(i + 1 < set.length ? 'Další otázka →' : 'Výsledek →', () => { i++; step(); }), { className: 'pill go' }); out.after(nx); nx.focus({ preventScroll: true }); nx.scrollIntoView({ block: 'nearest' });
    }); return b; }));
  }; step();
}

/* ---------- tlačítko, nastavení, úvodní přehled ---------- */
const denB = Object.assign(document.createElement('button'), { id: 'denikB', title: 'Palubní deník: úkoly a objevy', innerHTML: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 3v18"/><path d="M13.5 8l1.1 2.3 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z" stroke-width="1.5"/></svg><em></em>' });
denB.dataset.cap = 'Deník'; $('#gamesB').after(denB); denB.onclick = () => denOpen();
function denBadge() { denB.hidden = den.off; denB.lastChild.textContent = den.o.length || ''; denB.setAttribute('aria-label', 'Palubní deník, ' + den.o.length + ' z ' + DEN.length + ' objevů'); }
denBadge();
{ const l = document.createElement('label'), c = Object.assign(document.createElement('input'), { type: 'checkbox', id: 'denOn', checked: !den.off }); l.append(c, ' Palubní deník s úkoly'); $('#sets').append(l); c.onchange = () => { den.off = !c.checked; denSave(); denBadge(); objHide(); den.queue = []; miseKey = '-'; miseDraw(); }; }
// výzva dne: jeden ještě nesplněný úkol, celý den stejný
function denDaily() {
  const d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); if (den.v && den.v.d === d) return DEN.find(o => o.id === den.v.id);
  const all = DEN.map((_, i) => DEN[(d * 7 + i) % DEN.length]), o = all.find(o => !denHas(o)); if (!o) return null; den.v = { d, id: o.id }; denSave(); return o;
}
function denIntro(ted, hry) { // volá drawPrehled: výzva dne a stav deníku
  if (den.off) return; const o = denDaily(); if (o) ted.prepend(Object.assign(pill(denHas(o) ? 'Výzva dne splněná: ' + o.name : 'Výzva dne: ' + o.ask, menuGo(() => denHas(o) ? denOpen(o.id) : denGo(o))), { id: 'vyzva' }));
  hry.prepend(Object.assign(pill('Palubní deník: ' + (den.o.length ? den.o.length + ' z ' + DEN.length + ' objevů' : DEN.length + ' objevů čeká'), () => denOpen()), { id: 'denikP' }));
}
const denCount = slug => { const l = denOf(slug); return den.off || !l.length ? '' : l.filter(denHas).length + '/' + l.length; };
if (!$('#find').hidden) drawPrehled(); // úvod se kreslí dřív, než se tenhle soubor načte

/* ---------- listina: obrázek s dosavadní výpravou ke stažení, kreslí se jen v prohlížeči ---------- */
async function denSheet() {
  const Wc = 1600, Hc = 1131, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = Wc; cv.height = Hc; await document.fonts.ready;
  const st = getComputedStyle(document.documentElement), disp = st.getPropertyValue('--display') || 'serif', body = st.getPropertyValue('--body') || 'sans-serif', sun = '#ffd23f', txt = (t, x, y, f, c, al = 'center') => { g.font = f; g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y); };
  g.fillStyle = '#0b0e14'; g.fillRect(0, 0, Wc, Hc); for (let i = 0; i < 420; i++) { g.fillStyle = 'rgba(255,255,255,' + (.15 + Math.random() * .6) + ')'; g.beginPath(); g.arc(Math.random() * Wc, Math.random() * Hc, Math.random() * 1.6, 0, TAU); g.fill(); }
    txt('Živý vesmír', Wc / 2, 118, '600 34px ' + body, sun); txt(denRank(den.o.length), Wc / 2, 208, '700 82px ' + disp, '#f4efe2'); txt(den.o.length + ' z ' + DEN.length + ' objevů na výpravě od domova na okraj vesmíru', Wc / 2, 268, '500 32px ' + body, '#cfc6b3');
  const pl = PLAKATY.filter(p => p.objevy.length), pics = await Promise.all(pl.map(p => wxImage('tex/plakat/' + p.id + '.jpg').catch(() => null)));
  pl.forEach((p, i) => { // obrázky míst ve dvou řadách: barevné tam, kde už něco objevil
    const x = 100 + i % 7 * 202, y = 350 + Math.floor(i / 7) * 330, n = p.objevy.filter(id => den.o.includes(id)).length, im = pics[i], w = 188, h = 230;
    g.save(); g.globalAlpha = n ? 1 : .2; g.beginPath(); g.rect(x, y, w, h); g.clip(); if (im) { const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), a = im.naturalWidth * k, b = im.naturalHeight * k; g.drawImage(im, x + (w - a) / 2, y + (h - b) / 2, a, b); } g.restore();
    txt(p.name, x, y + h + 34, '600 22px ' + disp, n ? '#fff' : '#777', 'left'); for (let k = 0; k < p.objevy.length; k++) { g.beginPath(); g.arc(x + 8 + k * 24, y + h + 58, 7, 0, TAU); g.lineWidth = 2; g.strokeStyle = g.fillStyle = n ? sun : '#777'; k < n ? g.fill() : g.stroke(); }
  });
  txt(fmtD.format(new Date()) + ' · zivyvesmir.cz', Wc / 2, Hc - 70, '500 26px ' + body, '#cfc6b3'); return cv;
}
function denDownload() { denSheet().then(cv => cv.toBlob(b => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: 'moje-vyprava.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); })); }

