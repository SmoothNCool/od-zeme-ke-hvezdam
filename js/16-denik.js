// Palubní deník: volitelná herní vrstva. V každé kapitole čeká několik objevů, které návštěvník získá tím, že ve scéně něco udělá; za objev dostane zajímavost a později otázku, jestli si ji pamatuje.
// Nic dalšího na deníku nezávisí, jde vypnout v Nastavení. Texty jsou v data/objevy.js, tady jsou jen podmínky splnění. Ukládá se jen v prohlížeči návštěvníka.
const DEN = window.OBJEVY.map(([id, kapS, name, ask, hint, fact, q]) => ({ id, kap: kapS, name, ask, hint, fact, q })), denOf = slug => DEN.filter(o => o.kap === slug);
const den = { o: [], z: [], off: false, era0: false, queue: [], shown: null };
try { const s = JSON.parse(localStorage.getItem('denik')) || {}, ok = a => Array.isArray(a) ? [...new Set(a)].filter(id => DEN.some(o => o.id === id)) : []; den.o = ok(s.o); den.z = ok(s.z).filter(id => den.o.includes(id)); den.off = !!s.off; } catch (e) { /* bez úložiště začíná deník pokaždé prázdný */ }
const denSave = () => { try { localStorage.setItem('denik', JSON.stringify({ o: den.o, z: den.z, off: den.off })); } catch (e) { /* nevadí */ } };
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
  uplnek: [() => L.id === 'mesic' && moonDragged && !moonDrag && Math.abs(moonPhi(simMs) - Math.PI) < .2, () => L.id === 'mesic'], dalka: [() => L.id === 'mesic' && moonFar, () => L.id === 'mesic'], zatmeni: [() => ecl === 'sun', () => L.id === 'mesic'],
  venuse: [() => !!focus && focus.name === 'Venuše', () => L.id === 'soustava'], titan: [() => !!focus && focus.name === 'Titan', () => L.id === 'soustava'], obri: [() => !!sizes, () => L.id === 'soustava'], erupce: [() => denInfo('Sluneční erupce'), () => L.id === 'slunce'], voyager: [() => denInfo('Voyager 1'), () => L.id === 'soustava' && edge],
  dira: [() => denInfo('Střed Mléčné dráhy')], dino: [() => gxOn('obeh')], vysilani: [() => gxOn('vysilani')], exo: [() => denInfo('Exoplanety')],
  svetlo: [() => vxOn('svetlo') && info.vx === 5], rozpinani: [() => vxOn('rozpinani')], pavucina: [() => info === WEB_CARD],
  zareni: [() => den.era0 && inEra() && era >= .259], hvezdy: [() => den.era0 && inEra() && era >= .519], dnesek: [() => den.era0 && inEra() && era >= .999],
};
console.assert(DEN.every(o => DEN_TEST[o.id]) && Object.keys(DEN_TEST).length === DEN.length && DEN.every(o => kap(o.kap) >= 0), 'každý objev má podmínku a kapitolu');
const denHas = o => den.o.includes(o.id), denGold = o => den.z.includes(o.id);
const denBusy = () => !!tr || !!tour || !!quiz || !!game || document.body.matches('.intro,.tema,.jopen'); // průvodce ukazuje věci sám, za to se objev nedává
const denTodo = slug => { const left = denOf(slug).filter(o => !denHas(o)); return left.find(o => (DEN_TEST[o.id][1] || (() => true))()) || left[0]; };

/* ---------- řádek s úkolem na kartě kapitoly ---------- */
const miseEl = Object.assign(document.createElement('button'), { id: 'mise', hidden: true }); miseEl.append(document.createElement('i'), document.createElement('span')); $('#acts').before(miseEl); miseEl.onclick = () => denOpen(KAP[kapI].slug);
let miseKey = '';
function miseDraw() {
  const list = denOf(KAP[kapI].slug), show = !den.off && list.length > 0 && !info && !focus && !ecl && !sizes && !denBusy(), todo = show ? denTodo(KAP[kapI].slug) : null, n = list.filter(denHas).length, key = show ? KAP[kapI].slug + n + (todo ? todo.id : '') : ''; if (key === miseKey) return;
  miseKey = key; miseEl.hidden = !show; if (!show) return;
  miseEl.children[0].textContent = n + '/' + list.length; miseEl.children[1].textContent = todo ? 'Úkol: ' + todo.ask : 'Všechny objevy téhle kapitoly máš.'; miseEl.setAttribute('aria-label', 'Palubní deník: ' + n + ' z ' + list.length + ' objevů v kapitole. ' + miseEl.children[1].textContent);
}

/* ---------- oznámení objevu ---------- */
const objEl = document.createElement('div'); objEl.id = 'objev'; objEl.hidden = true; objEl.setAttribute('role', 'status'); document.body.append(objEl);
let objOff = 0; const objHide = () => { clearTimeout(objOff); objEl.hidden = true; den.shown = null; };
objEl.onpointerenter = () => clearTimeout(objOff); objEl.onpointerleave = () => { if (den.shown) objOff = setTimeout(objHide, 4000); };
const denEl = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const denStamp = (o, has) => { const s = denEl('span', 'zn' + (has ? denGold(o) ? ' zl' : '' : ' ne')); s.setAttribute('aria-hidden', 'true'); s.style.backgroundImage = 'url(' + SITE + 'tex/kap-' + o.kap + '.jpg)'; if (!has) s.textContent = '?'; return s; };
function denFound(o) {
  const before = denRank(den.o.length); den.o.push(o.id); denSave(); denBadge(); miseKey = '-'; const rank = denRank(den.o.length); den.queue.push([o, rank !== before ? rank : '']);
}
function objNext() { // objevy se ukazují po jednom
  if (den.shown || !den.queue.length) return; const [o, rank] = den.queue.shift(); den.shown = o;
  const t = denEl('div'), x = denEl('button', 'ox', '✕'), b = pill('Otevřít deník', () => { objHide(); denOpen(o.kap); }); x.setAttribute('aria-label', 'Zavřít'); x.onclick = objHide;
  t.append(denEl('small', '', 'Nový objev, máš ' + den.o.length + ' z ' + DEN.length), denEl('b', '', o.name), denEl('p', '', nb(o.fact))); if (rank) t.append(denEl('p', 'rk', 'Nová hodnost: ' + rank)); t.append(b);
  objEl.replaceChildren(denStamp(o, true), t, x); objEl.hidden = false; objOff = setTimeout(objHide, tourMs(o.fact) + 3000);
}

/* ---------- krok: kontroluje jen nesplněné objevy právě otevřené kapitoly ---------- */
function denStep() {
  if (inEra() && era < .1) den.era0 = true; else if (!inEra()) den.era0 = false;
  if (!den.off && !denBusy()) { for (const o of denOf(KAP[kapI].slug)) if (!denHas(o) && DEN_TEST[o.id][0]()) denFound(o); if (denikEl.hidden) objNext(); }
  if (tour && den.shown) objHide(); miseDraw();
}
setInterval(denStep, 400);

/* ---------- deník ---------- */
const denikEl = document.createElement('div'); denikEl.id = 'denik'; denikEl.hidden = true; denikEl.setAttribute('role', 'dialog'); denikEl.setAttribute('aria-modal', 'true'); denikEl.setAttribute('aria-label', 'Palubní deník'); document.body.append(denikEl);
let denBack = null;
function denOpen(slug) {
  objHide(); if (denikEl.hidden) denBack = document.activeElement; denikEl.hidden = false; document.body.classList.add('dopen'); denDraw(); denikEl.scrollTop = 0; const s = slug && denikEl.querySelector('[data-kap="' + slug + '"]'); if (s) s.scrollIntoView({ block: 'start' }); denikEl.querySelector('.ox').focus({ preventScroll: true });
}
function denClose() { denikEl.hidden = true; document.body.classList.remove('dopen'); if (denBack && denBack.isConnected) denBack.focus({ preventScroll: true }); }
addEventListener('keydown', e => { if (e.key === 'Escape' && !denikEl.hidden) { e.stopImmediatePropagation(); denClose(); } }, true);
function denHead(title, sub) { const h = denEl('header'), x = denEl('button', 'ox', '✕'), t = denEl('div'); x.setAttribute('aria-label', 'Zavřít deník'); x.onclick = denClose; t.append(denEl('small', '', 'Palubní deník'), denEl('h2', '', title), denEl('p', '', sub)); h.append(t, x); return h; }
function denDraw() {
  const n = den.o.length, nx = denNext(n), wrap = denEl('div', 'dw'), bar = denEl('div', 'db'), fill = denEl('i'), row = denEl('div', 'pr'), ready = den.o.length - den.z.length;
  fill.style.width = n / DEN.length * 100 + '%'; bar.append(fill); bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', n + ' z ' + DEN.length + ' objevů');
  if (n) row.append(Object.assign(pill(ready ? 'Co si pamatuješ? (' + ready + ')' : 'Zopakovat si objevy', denQuiz), { id: 'denKviz', className: 'pill go' }));
  wrap.append(denHead(denRank(n), n ? 'Máš ' + n + ' z ' + DEN.length + ' objevů, zapamatovaných ' + den.z.length + '.' + (nx ? ' Do hodnosti ' + nx[1] + ' chybí ' + (nx[0] - n) + '.' : '') : 'V každé kapitole čeká několik objevů. Získáš je tím, že ve scéně něco najdeš, spustíš nebo někam doletíš. Za každý dostaneš jednu zajímavost.'), bar, row);
  KAP.forEach((k, i) => { const list = denOf(k.slug); if (!list.length) return; const s = denEl('section'), g = denEl('div', 'dg'), h = denEl('h3', '', (i + 1) + '. ' + k.name); s.dataset.kap = k.slug; h.append(denEl('small', '', list.filter(denHas).length + ' z ' + list.length)); s.append(h, g); g.append(...list.map(denCard)); wrap.append(s); });
  const foot = denEl('p', 'df', 'Deník se ukládá jen v tomhle prohlížeči. Vypnout ho můžeš v Nastavení. '), del = denEl('button', '', 'Začít znovu'); let sure = false;
  del.onclick = () => { if (!sure) { sure = true; del.textContent = 'Opravdu smazat všechny objevy?'; return; } den.o = []; den.z = []; denSave(); denBadge(); denDraw(); denikEl.scrollTop = 0; }; if (n) foot.append(del); wrap.append(foot); denikEl.replaceChildren(wrap);
}
function denCard(o) {
  const has = denHas(o), c = denEl('article', has ? 'ma' : ''), t = denEl('div'); c.append(denStamp(o, has), t);
  if (has) { t.append(denEl('b', '', o.name), denEl('p', '', nb(o.fact))); if (denGold(o)) t.append(denEl('small', 'zt', 'Zapamatováno')); return c; }
  const hint = denEl('p', 'dh', o.hint), r = denEl('div', 'pr'), hb = pill('Nápověda', () => { hint.hidden = !hint.hidden; hb.setAttribute('aria-expanded', !hint.hidden); }); hint.hidden = true; hb.setAttribute('aria-expanded', 'false');
  r.append(hb, pill('Jít do kapitoly', () => denGo(o))); t.append(denEl('b', '', o.ask), hint, r); return c;
}
function denGo(o) { denClose(); menuOff(); if (kapI !== kap(o.kap) || document.body.dataset.tema) goKap(kap(o.kap)); }

/* ---------- co si pamatuješ: otázky jen z toho, co už návštěvník objevil ---------- */
const denMix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
function denQuiz() {
  const open = DEN.filter(o => denHas(o) && !denGold(o)), set = denMix(open.length ? open : DEN.filter(denHas)).slice(0, 5); let i = 0, good = 0;
  const step = () => {
    const wrap = denEl('div', 'dw dq'); denikEl.replaceChildren(wrap); denikEl.scrollTop = 0;
    if (i === set.length) {
      const left = den.o.length - den.z.length; wrap.append(denHead(good + ' z ' + set.length + ' správně', good === set.length ? 'Všechno správně.' : 'Co nevyšlo, zeptám se tě příště znovu.')); const r = denEl('div', 'pr'); if (left) r.append(Object.assign(pill('Další otázky', denQuiz), { className: 'pill go' })); r.append(pill('Zpět do deníku', denDraw)); wrap.append(r); (r.firstChild).focus(); return;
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
const denDaily = () => { const left = DEN.filter(o => !denHas(o)), d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); return left.length ? left[d * 7 % left.length] : null; };
function denIntro(ted) { // volá drawPrehled: výzva dne a stav deníku
  if (den.off) return; const o = denDaily(); if (o) ted.prepend(Object.assign(pill('Výzva dne: ' + o.ask, menuGo(() => denGo(o))), { id: 'vyzva' }));
  ted.append(Object.assign(pill('Palubní deník: ' + (den.o.length ? den.o.length + ' z ' + DEN.length + ' objevů' : DEN.length + ' objevů čeká'), () => denOpen()), { id: 'denikP' }));
}
const denCount = slug => { const l = denOf(slug); return den.off || !l.length ? '' : l.filter(denHas).length + '/' + l.length; };
if (!$('#find').hidden) drawPrehled(); // úvod se kreslí dřív, než se tenhle soubor načte
