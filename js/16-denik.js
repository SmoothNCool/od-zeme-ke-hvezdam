// Palubní deník: volitelná herní vrstva. V každé kapitole čeká několik objevů, které návštěvník získá tím, že ve scéně něco udělá; za objev dostane zajímavost a později otázku, jestli si ji pamatuje.
// Nic dalšího na deníku nezávisí, jde vypnout v Nastavení. Texty jsou v data/objevy.js, tady jsou jen podmínky splnění. Ukládá se jen v prohlížeči návštěvníka.
const DEN = window.OBJEVY.map(([id, kapS, name, ask, hint, fact, q]) => ({ id, kap: kapS, name, ask, hint, fact, q })), denOf = slug => DEN.filter(o => o.kap === slug);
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
const denTodo = slug => { const left = denOf(slug).filter(o => !denHas(o)); return left.find(o => o.id === den.want) /* úkol vybraný v deníku nebo výzva dne */ || left.find(o => (DEN_TEST[o.id][1] || (() => true))()) || left[0]; };

/* ---------- řádek s úkolem na kartě kapitoly ---------- */
const miseEl = Object.assign(document.createElement('div'), { id: 'mise', hidden: true }), miseB = document.createElement('button'), miseP = Object.assign(document.createElement('p'), { hidden: true }), miseT = document.createElement('span'), miseD = Object.assign(document.createElement('button'), { textContent: 'Celý deník' });
miseB.append(document.createElement('i'), document.createElement('span')); miseP.append(miseT, ' ', miseD); miseEl.append(miseB, miseP); $('#acts').before(miseEl); miseD.onclick = () => denOpen(KAP[kapI].slug);
miseB.onclick = () => { if (miseEl.classList.contains('hotovo')) return denBridge(true); den.hint = miseP.hidden ? miseKey : ''; miseP.hidden = !miseP.hidden; miseB.setAttribute('aria-expanded', !miseP.hidden); }; // ťuknutí rozbalí nápovědu přímo na kartě
// cesta časem se po příletu rozjede sama; objevy se počítají, až když ji návštěvník vezme do ruky
for (const t of ['click', 'input']) document.addEventListener(t, e => { if (inEra() && e.target.closest('#eraDal,#eraPlay,#era,#chipsB')) den.hand = true; }, true);
let miseKey = '';
function miseDraw() {
  const list = denOf(KAP[kapI].slug), show = !den.off && list.length > 0 && !info && !focus && !ecl && !sizes && !denBusy(), todo = show ? denTodo(KAP[kapI].slug) : null, n = list.filter(denHas).length, key = show ? KAP[kapI].slug + n + (todo ? todo.id : '') : ''; if (key === miseKey) return;
  miseKey = key; miseEl.hidden = !show; if (!show) return;
  const nx = KAP[kapI + 1]; miseEl.classList.toggle('hotovo', !todo); miseB.children[0].textContent = n + '/' + list.length; miseB.children[1].textContent = todo ? 'Úkol: ' + todo.ask : nx ? 'Kapitola hotová. Dál: ' + nx.name + ' →' : 'Poslední kapitola hotová. Zpátky domů →';
  miseT.textContent = todo ? todo.hint : ''; miseP.hidden = !todo || den.hint !== key; miseB.setAttribute('aria-expanded', !miseP.hidden); miseB.setAttribute('aria-label', 'Palubní deník: ' + n + ' z ' + list.length + ' objevů v kapitole. ' + miseB.children[1].textContent); if (W <= 700) acts();
}

/* ---------- oznámení objevu ---------- */
const objEl = document.createElement('div'); objEl.id = 'objev'; objEl.hidden = true; objEl.setAttribute('role', 'status'); document.body.append(objEl);
let objOff = 0; const objHide = () => { clearTimeout(objOff); const last = den.shown; objEl.hidden = true; den.shown = null; if (last && last !== true && !den.queue.length && last.kap === KAP[kapI].slug && denOf(last.kap).every(denHas) && !denBusy()) denBridge(); };
objEl.onpointerenter = () => clearTimeout(objOff); objEl.onpointerleave = () => { if (den.shown) objOff = setTimeout(objHide, 4000); };
const denEl = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const denStamp = (o, has) => { const s = denEl('span', 'zn' + (has ? denGold(o) ? ' zl' : '' : ' ne')); s.setAttribute('aria-hidden', 'true'); s.style.backgroundImage = 'url(' + SITE + 'tex/kap-' + o.kap + '.jpg)'; if (!has) s.textContent = '?'; return s; };
function denFound(o) {
  if (den.want === o.id) den.want = '';
  const before = denRank(den.o.length); den.o.push(o.id); denSave(); denBadge(); miseKey = '-'; const rank = denRank(den.o.length); den.queue.push([o, rank !== before ? rank : '']);
}
function objNext() { // nový objev vystřídá předchozí oznámení, to ale aspoň tři vteřiny vydrží
  if (!den.queue.length || den.shown && (den.shown === true || performance.now() - den.at < 3000)) return; den.at = performance.now(); clearTimeout(objOff); const [o, rank] = den.queue.shift(); den.shown = o;
  const t = denEl('div'), x = denEl('button', 'ox', '✕'), b = pill('Otevřít deník', () => { objHide(); denOpen(o.kap); }); x.setAttribute('aria-label', 'Zavřít'); x.onclick = objHide;
  t.append(denEl('small', '', 'Nový objev, máš ' + den.o.length + ' z ' + DEN.length), denEl('b', '', o.name), denEl('p', '', nb(o.fact))); if (rank) t.append(denEl('p', 'rk', 'Nová hodnost: ' + rank)); t.append(b);
  const small = W <= 700; objEl.replaceChildren(denStamp(o, true), t, x); objEl.className = small ? 'maly' : ''; objEl.hidden = false; objOff = setTimeout(objHide, small ? 9000 : tourMs(o.fact) + 3000);
  if (small) { const m = denEl('button', 'vic', 'Zajímavost'); t.children[1].after(m); m.onclick = () => { objEl.className = ''; m.remove(); clearTimeout(objOff); objOff = setTimeout(objHide, tourMs(o.fact) + 6000); }; } // na telefonu nejdřív nízký proužek, ať nezakryje, co návštěvník právě objevil
}

/* ---------- most: hotová kapitola pozve otázkou do další ---------- */
const DEN_BRIDGE = { domov: 'Tady jsme doma. Co je vidět, když se v noci podíváš nahoru?', obloha: 'Hvězdy už znáš. Ale co máš přímo pod nohama, až úplně dole?', 'pod-povrchem': 'Dolů už to nejde. Co je uvnitř bouřkového mraku?', 'nad-hlavou': 'Jsi na hranici vesmíru. Kousek nad ní teď letí lidé. Jak tam žijí?', 'vesmirna-stanice': 'Stanice je jen 400 km vysoko. Jak daleko je doopravdy Měsíc?',
  'obezna-draha': 'Měsíc je náš nejbližší soused. Která planeta je nejžhavější? Ta nejblíž ke Slunci to není.', 'slunce-a-planety': 'Slunce je jen jedna hvězda. Co je uprostřed mezi všemi ostatními?', galaxie: 'Naše galaxie není sama. Jak staré světlo k nám může doletět?', vesmir: 'Dál už vidět není. Jak to celé začalo?', pocatek: 'Prošel jsi celou cestu až na začátek času. Teď zpátky domů.' };
console.assert(KAP.every(k => DEN_BRIDGE[k.slug]), 'každá kapitola má most');
function denBridge(now) { // now = návštěvník si o to řekl sám ťuknutím na hotový úkol
  const k = KAP[kapI], nx = KAP[kapI + 1], all = den.o.length === DEN.length, t = denEl('div'), x = denEl('button', 'ox', '✕'), r = denEl('div', 'pr'), go = Object.assign(pill(nx ? 'Letíme tam →' : 'Zpátky domů →', () => { den.shown = true; objHide(); if (nx) goKap(kapI + 1); else finale(); }), { className: 'pill go' });
  if (now && nx && !all) return goKap(kapI + 1); if (now && !nx && !all) return finale();
  den.shown = true; x.setAttribute('aria-label', 'Zavřít'); x.onclick = objHide; r.append(go, all ? pill('Uložit listinu', denDownload) : pill('Ještě zůstanu', objHide));
  t.append(denEl('small', '', all ? 'Celý deník je plný, všech ' + DEN.length + ' objevů' : 'Kapitola ' + k.name + ' je hotová'), denEl('b', '', DEN_BRIDGE[k.slug]), r); objEl.className = 'most'; objEl.replaceChildren(denStamp({ kap: (nx || KAP[0]).slug, id: '' }, true), t, x); objEl.hidden = false; clearTimeout(objOff);
}

/* ---------- krok: kontroluje jen nesplněné objevy právě otevřené kapitoly ---------- */
const denCatch = () => !$('#catch').hidden && performance.now() < catchEnd; // při chytání meteorů oznámení počká, jinak by zakrylo místo, kam se ťuká
function denStep() {
  if (den.shown && denCatch()) { den.shown = true; objHide(); }
  if (inEra() && era < .1) den.era0 = true; else if (!inEra()) den.era0 = den.hand = false;
  if (!den.off && !denBusy()) { for (const o of denOf(KAP[kapI].slug)) if (!denHas(o) && DEN_TEST[o.id][0]()) denFound(o); if (denikEl.hidden && !denCatch()) objNext(); }
  if (den.kap !== KAP[kapI].slug) { den.kap = KAP[kapI].slug; if (den.shown) { den.shown = true; objHide(); } if (den.want && DEN.find(o => o.id === den.want).kap !== den.kap) den.want = ''; } // oznámení nepřechází do další kapitoly
  if (tour && den.shown) { den.shown = true; objHide(); } miseDraw();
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
function denHead(title, sub, kick = 'Palubní deník') { const h = denEl('header'), x = denEl('button', 'ox', '✕'), t = denEl('div'); x.setAttribute('aria-label', 'Zavřít'); x.onclick = denClose; t.append(denEl('small', '', kick), denEl('h2', '', title), denEl('p', '', sub)); h.append(t, x); return h; }
function denDraw() {
  const n = den.o.length, nx = denNext(n), wrap = denEl('div', 'dw'), bar = denEl('div', 'db'), fill = denEl('i'), row = denEl('div', 'pr'), ready = den.o.length - den.z.length;
  fill.style.width = n / DEN.length * 100 + '%'; bar.append(fill); bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', n + ' z ' + DEN.length + ' objevů');
  if (n) row.append(Object.assign(pill(ready ? 'Co si pamatuješ? (' + ready + ')' : 'Zopakovat si objevy', denQuiz), { id: 'denKviz', className: 'pill go' }), Object.assign(pill('Uložit listinu', denDownload), { id: 'denList' }));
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
function denGo(o) { den.want = o.id; miseKey = '-'; denClose(); menuOff(); if (kapI !== kap(o.kap) || document.body.dataset.tema) goKap(kap(o.kap)); }

/* ---------- co si pamatuješ: otázky jen z toho, co už návštěvník objevil ---------- */
const denMix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
function denQuiz() {
  const open = DEN.filter(o => denHas(o) && !denGold(o)), set = denMix(open.length ? open : DEN.filter(denHas)).slice(0, 5); let i = 0, good = 0;
  const step = () => {
    const wrap = denEl('div', 'dw dq'); denikEl.replaceChildren(wrap); denikEl.scrollTop = 0;
    if (i === set.length) {
      const left = DEN.filter(o => denHas(o) && !denGold(o) && !set.includes(o)).length, miss = set.some(o => !denGold(o)), todo = DEN.find(o => !denHas(o)); wrap.append(denHead(good + ' z ' + set.length + ' správně', good === set.length ? 'Všechno správně.' : 'Co nevyšlo, zeptám se tě příště znovu.')); const r = denEl('div', 'pr'); if (left) r.append(Object.assign(pill('Další otázky', denQuiz), { className: 'pill go' })); else if (todo) r.append(Object.assign(pill('Najít další objev →', () => denGo(denTodo(KAP[kapI].slug) || todo)), { className: 'pill go' })); if (!left && miss) r.append(pill('Zkusit znovu', denQuiz)); r.append(pill('Zpět do deníku', denDraw)); // otázku, na kterou právě viděl odpověď, nemá dostat hned znovu wrap.append(r); (r.firstChild).focus(); return;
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
  if (den.off) return; const o = denDaily(); if (o) ted.prepend(Object.assign(pill(denHas(o) ? 'Výzva dne splněná: ' + o.name : 'Výzva dne: ' + o.ask, menuGo(() => denHas(o) ? denOpen(o.kap) : denGo(o))), { id: 'vyzva' }));
  hry.prepend(Object.assign(pill('Palubní deník: ' + (den.o.length ? den.o.length + ' z ' + DEN.length + ' objevů' : DEN.length + ' objevů čeká'), () => denOpen()), { id: 'denikP' }));
}
const denCount = slug => { const l = denOf(slug); return den.off || !l.length ? '' : l.filter(denHas).length + '/' + l.length; };
if (!$('#find').hidden) drawPrehled(); // úvod se kreslí dřív, než se tenhle soubor načte

/* ---------- listina: obrázek s dosavadní výpravou ke stažení, kreslí se jen v prohlížeči ---------- */
async function denSheet() {
  const Wc = 1600, Hc = 1131, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = Wc; cv.height = Hc; await document.fonts.ready;
  const st = getComputedStyle(document.documentElement), disp = st.getPropertyValue('--display') || 'serif', body = st.getPropertyValue('--body') || 'sans-serif', sun = '#e8b04a', txt = (t, x, y, f, c, al = 'center') => { g.font = f; g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y); };
  g.fillStyle = '#0b0e14'; g.fillRect(0, 0, Wc, Hc); for (let i = 0; i < 420; i++) { g.fillStyle = 'rgba(255,255,255,' + (.15 + Math.random() * .6) + ')'; g.beginPath(); g.arc(Math.random() * Wc, Math.random() * Hc, Math.random() * 1.6, 0, TAU); g.fill(); }
  g.strokeStyle = sun; g.lineWidth = 3; g.strokeRect(36, 36, Wc - 72, Hc - 72);
  txt('Živý vesmír', Wc / 2, 118, '600 34px ' + body, sun); txt(denRank(den.o.length), Wc / 2, 208, '700 82px ' + disp, '#f4efe2'); txt(den.o.length + ' z ' + DEN.length + ' objevů na výpravě od domova na okraj vesmíru', Wc / 2, 268, '500 32px ' + body, '#cfc6b3');
  const pics = await Promise.all(KAP.map(k => wxImage('tex/kap-' + k.slug + '.jpg').catch(() => null)));
  KAP.forEach((k, i) => { // deset razítek ve dvou řadách: barevné, když je v kapitole aspoň jeden objev, prstenec ukazuje kolik
    const x = 200 + i % 5 * 300, y = 450 + Math.floor(i / 5) * 290, l = denOf(k.slug), n = l.filter(denHas).length, R = 84, im = pics[i];
    g.save(); g.globalAlpha = n ? 1 : .22; g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); if (im) { const s = Math.max(2 * R / im.naturalWidth, 2 * R / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; g.drawImage(im, x - w / 2, y - h / 2, w, h); } g.restore();
    g.lineWidth = 7; g.strokeStyle = '#2a3140'; g.beginPath(); g.arc(x, y, R + 9, 0, TAU); g.stroke(); if (n) { g.strokeStyle = sun; g.beginPath(); g.arc(x, y, R + 9, -TAU / 4, -TAU / 4 + TAU * n / l.length); g.stroke(); }
    txt(k.name, x, y + R + 52, '600 27px ' + disp, n ? '#f4efe2' : '#8b8778'); txt(n + ' z ' + l.length, x, y + R + 84, '500 23px ' + body, n ? sun : '#8b8778');
  });
  txt(fmtD.format(new Date()) + ' · zivyvesmir.cz', Wc / 2, Hc - 70, '500 26px ' + body, '#cfc6b3'); return cv;
}
function denDownload() { denSheet().then(cv => cv.toBlob(b => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: 'moje-vyprava.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); })); }

// 2) na telefonu je řada tlačítek posuvná: to, které patří k právě nabízenému úkolu, jde dopředu (volá acts)
const DEN_BTN = { noc: 'Den a noc', prikop: 'Hloubky', rybak: 'Rybák dlouhoocasý', zatmeni: 'Zatmění Slunce', dalka: 'Skutečná vzdálenost', stavba: 'Jak stanice rostla', dino: 'Slunce za dinosaurů', vysilani: 'Kam došlo naše vysílání', svetlo: 'Jak staré světlo vidíš', rozpinani: 'Vesmír se rozpíná' };
function denActs(a) {
  if (W > 700 || den.off || info || denBusy()) return; const o = denTodo(KAP[kapI].slug), b = o && DEN_BTN[o.id] && [...a.querySelectorAll('button')].find(b => b.textContent === DEN_BTN[o.id]), f = a.firstElementChild; if (!b || b === f) return;
  if (f.matches('.go,.grp')) f.after(b); else f.before(b);
}
