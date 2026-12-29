// Rozhraní: úvodní stěna plakátů a ve scéně jediná lišta se čtyřmi nástroji (Zpět, Kde to je, Zkusit, Číst). Obsah dodává karta #card z 08-aplikace.js,
// tady se jen rozhoduje, která její část je vidět: titulek nad lištou, co jde zkusit, nebo čtení. Stav je v body[data-list].
// Plakát: id obrázku, jméno, adresa pohledu, vzdálenost od domova [číslo, jednotka], pořadí na stupnici, barva, objevy z deníku, článek.
const PLAKATY = [
  ['mapa', 'Mapa světa', '#domov', ['0', 'km'], 2, '#8fdc7a', ['noc', 'vatikan'], 'domov'], ['pocasi', 'Počasí', '#pocasi', ['0 až 12', 'km'], 3, '#ffc46b', ['mraz'], 'pocasi'],
  ['zvirata', 'Zvířata', '#zivot', ['0', 'km'], 2, '#a5e07a', ['rybak'], 'zivot-na-zemi'], ['more', 'Moře', '#oceany', ['11', 'km dolů'], 1, '#ff9a62', ['prikop'], 'oceany'],
  ['podzemi', 'Pod zemí', '#pod-povrchem', ['6 371', 'km dolů'], 0, '#ff8a4a', ['jeskyne', 'vrt', 'stred'], 'pod-povrchem'], ['mraky', 'Nad mraky', '#nad-hlavou', ['100', 'km'], 4, '#a9d2f5', ['bourka', 'skok', 'karman'], 'nad-hlavou'],
  ['stanice', 'Vesmírná stanice', '#vesmirna-stanice', ['400', 'km'], 5, '#7fc0ff', ['rameno', 'stavba', 'kupole'], 'obezna-draha'], ['druzice', 'Družice', '#obezna-draha', ['35 786', 'km'], 6, '#9fe6c4', [], 'k-cemu-jsou-druzice'],
  ['mesic', 'Měsíc', '#mesic', ['384 400', 'km'], 7, '#dfe3ea', ['uplnek', 'dalka', 'zatmeni'], 'mesic'], ['obloha', 'Noční obloha', '#obloha', ['4,2', 'světelného roku k nejbližší hvězdě'], 10, '#a9b8ff', ['polarka', 'orion', 'meteory', 'vecer'], 'obloha'],
  ['slunce', 'Slunce', '#slunce', ['150', 'milionů km'], 8, '#ffb03a', ['erupce'], 'slunce'], ['planety', 'Planety', '#slunce-a-planety', ['4,5', 'miliardy km'], 9, '#e9d3a4', ['venuse', 'titan', 'obri', 'voyager'], 'slunce-a-planety'],
  ['galaxie', 'Naše galaxie', '#galaxie', ['26 000', 'světelných let'], 11, '#8fb0ff', ['dira', 'dino', 'vysilani', 'exo'], 'galaxie'], ['vesmir', 'Vesmír', '#vesmir', ['2,5', 'milionu světelných let'], 12, '#b9a8ff', ['svetlo', 'rozpinani', 'pavucina'], 'vesmir'],
  ['pocatek', 'Počátek', '#pocatek', ['13,8', 'miliardy let zpátky'], 13, '#ffa95c', ['zareni', 'hvezdy', 'dnesek'], 'pocatek'],
].map(([id, name, hash, kde, rad, barva, objevy, clanek]) => ({ id, name, hash, kde, rad, barva, objevy, clanek }));
console.assert(DEN.every(o => PLAKATY.filter(p => p.objevy.includes(o.id)).length === 1), 'každý objev patří k jednomu plakátu');
const plNow = () => { const h = kapHash(); return PLAKATY.find(p => p.hash === h) || PLAKATY.find(p => p.hash === (h === '#podnebi' ? '#pocasi' : L.id === 'uvnitr' ? '#vesmirna-stanice' : '#' + KAP[kapI].slug)) || PLAKATY[0]; };
function plOpen(p) { // vstup do scény; pohledy kapitoly a záložky nad mapou mají vlastní cesty
  menuOff(); plList(''); const wm = WX_HASH[p.hash], k = KAP.findIndex(k => '#' + k.slug === p.hash);
  if (wm) wxOpen(wm); else if (p.hash === '#domov' && L.id === 'mapa' && wx.on) wxOff(); else if (k >= 0) goKap(k); else go(lv(p.hash.slice(1)));
}

/* ---------- stěna ---------- */
const stena = Object.assign(document.createElement('div'), { id: 'stena' }), plHero = document.createElement('header'), plGrid = Object.assign(document.createElement('div'), { id: 'plakaty' }); stena.append(plHero, plGrid, Object.assign(document.createElement('footer'), { innerHTML: '<a href="' + SITE + 'temata/">Všechny články</a><a href="' + SITE + 'o-webu/">O webu, zdrojích a soukromí</a>' })); $('#labels').after(stena); plHero.append($('#top'), $('#intro'));
const PL_WIDE = new Set(['zvirata', 'stanice', 'slunce', 'galaxie']);
function plWall() { // kreslí se při každém otevření, ať sedí splněné objevy
  const tile = (cls, name, fn, img, dots, sub) => { const b = document.createElement(img ? 'a' : 'button'); b.className = cls; if (img) { b.href = SITE + img.hash; b.append(Object.assign(document.createElement('img'), { src: SITE + 'tex/plakat/' + img.id + '.jpg', alt: '', loading: 'lazy' })); } b.append(Object.assign(document.createElement('b'), { textContent: name })); if (sub) b.append(Object.assign(document.createElement('span'), { textContent: sub })); if (dots) b.append(dots); b.onclick = e => { e.preventDefault(); fn(); }; return b; };
  const list = PLAKATY.map(p => { let u = null; if (!den.off && p.objevy.length) { const n = p.objevy.filter(id => den.o.includes(id)).length; u = document.createElement('u'); u.setAttribute('aria-label', n + ' z ' + p.objevy.length + ' objevů'); u.append(...p.objevy.map((_, i) => Object.assign(document.createElement('i'), { className: i < n ? 'f' : '' }))); } const t = tile(PL_WIDE.has(p.id) ? 'w' : '', p.name, () => plOpen(p), p, u); t.dataset.id = p.id; return t; });
  if (!den.off) list.splice(5, 0, Object.assign(tile('t vim', den.o.length ? 'Co už víš' : 'Co ještě nevíš', () => denOpen(), null, null, den.o.length + ' z ' + DEN.length + ' objevů'), { id: 'plVim' }));
  list.splice(11, 0, Object.assign(tile('t hra', 'Hry', () => plGames(), null, null, 'Odhaduj, hledej a chytej'), { id: 'plHry' }));
  plGrid.replaceChildren(...list); const last = introTo >= 0 && kapLast && PLAKATY.find(p => p.hash === '#' + kapLast); $('#introGo').textContent = introTo < 0 ? 'Zpět: ' + plNow().name : last ? 'Pokračovat: ' + last.name : 'Vyrazit na výpravu';
}
function plGames() { const d = document.createElement('div'), x = Object.assign(document.createElement('button'), { className: 'ox', textContent: '✕' }); d.id = 'plHryO'; x.setAttribute('aria-label', 'Zavřít'); x.onclick = () => d.remove(); d.append(Object.assign(document.createElement('h2'), { textContent: 'Hry' }), x, ...GAMES.map(([ico, name, sub, fn]) => { const b = document.createElement('button'); b.append(Object.assign(document.createElement('b'), { textContent: name }), Object.assign(document.createElement('span'), { textContent: sub })); b.onclick = () => { d.remove(); menuOff(); fn(); }; return b; })); document.body.append(d); x.focus(); }
addEventListener('keydown', e => { const d = $('#plHryO'); if (e.key === 'Escape' && d) { e.stopImmediatePropagation(); d.remove(); } }, true);

/* ---------- lišta a list nad ní ---------- */
const PL_ICO = { zpet: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', kde: '<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', zkusit: '<path d="M9 11.500V5a2 2 0 0 1 4 0v6l5 1.500a2 2 0 0 1 1.400 2.300L18.500 21H10l-4-6a1.800 1.800 0 0 1 3-2z"/>', cist: '<path d="M12 6.500C10 5 7 4.500 4 5v13.500c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V20"/>' };
const lista = Object.assign(document.createElement('nav'), { id: 'lista' }); lista.setAttribute('aria-label', 'Nástroje scény');
for (const [k, t] of [['zpet', 'Zpět'], ['kde', 'Kde to je'], ['zkusit', 'Zkusit'], ['cist', 'Číst']]) { const b = document.createElement('button'); b.id = 'l-' + k; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + PL_ICO[k] + '</svg>'; b.append(t); b.onclick = () => k === 'zpet' ? plBack() : plList(document.body.dataset.list === k ? '' : k); lista.append(b); }
document.body.append(lista);
const kdeEl = Object.assign(document.createElement('section'), { id: 'kdeList', hidden: true }); document.body.append(kdeEl);
function plBack() { if (document.body.dataset.list) return plList(''); plList(''); openIntro(true); } // první ťuknutí zavře otevřený list, další vrátí na stěnu
function plList(k) {
  if (k === 'zkusit' && info && !info.gx && !info.fx) closeAll(); // co jde zkusit, patří k místu, ne k jedné otevřené kartě
  document.body.dataset.list = k; for (const b of lista.children) if (b.id !== 'l-zpet') b.setAttribute('aria-expanded', b.id === 'l-' + k); setMin(k !== 'cist'); kdeEl.hidden = k !== 'kde'; if (k === 'kde') plWhere(); $('#card').scrollTop = 0;
}
function plWhere() { // stupnice od středu Země po počátek; ťuknutím se dá přeskočit jinam
  const p = plNow(), ol = document.createElement('ol'); ol.append(...[...PLAKATY].sort((a, b) => b.rad - a.rad).map(q => { const li = document.createElement('li'), b = document.createElement('button'); b.style.setProperty('--c', q.barva); if (q === p) b.setAttribute('aria-current', 'true'); b.append(Object.assign(document.createElement('b'), { textContent: q.kde[0] }), Object.assign(document.createElement('small'), { textContent: q.kde[1] }), Object.assign(document.createElement('span'), { textContent: q.name })); b.onclick = () => q === p ? plList('') : plOpen(q); li.append(b); return li; }));
  kdeEl.replaceChildren(Object.assign(document.createElement('h2'), { textContent: 'Jak daleko jsi od domova' }), ol); const c = ol.querySelector('[aria-current]'); if (c) c.scrollIntoView({ block: 'center' });
}
// ovládání scény se přestěhuje do karty: podmenu a nástroje jsou součást listu Zkusit, čas pod ním
$('#acts').before($('#sub')); $('#card').append($('#zoom')); $('#zoom').setAttribute('aria-label', 'Pohled a nastavení');
const plArt = pill('Celý článek', () => openTopic(plNow().clanek)); plArt.id = 'plClanek'; $('#acts').before(plArt);
// po volbě se list zavře, ať je vidět, co se ve scéně stalo; čtení a příběh si otevírají vlastní okna
document.addEventListener('click', e => { const b = e.target.closest('#acts button,#sub button,#chipsB button'); if (b && document.body.dataset.list && !e.target.closest('#acts.quiz')) setTimeout(() => plList(''), 0); }, true); // už při sestupu, tlačítka se po ťuknutí překreslí
$('#card').addEventListener('click', e => { if (!document.body.dataset.list && !e.target.closest('button,a,input,#legend')) plList('cist'); }); // titulek je zkrácený, ťuknutí ho otevře ke čtení
renderer.domElement.addEventListener('pointerdown', () => { if (document.body.dataset.list) plList(''); });
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.dataset.list && denikEl.hidden) { e.stopImmediatePropagation(); plList(''); } }, true);
// titulek: ukáže se, jen když má co říct (vybraná věc, výtah, cesta časem, hra); u map stačí barevná stupnice
let plWas = '';
function plStep() {
  const b = document.body, p = plNow(), cap = !!info || !!focus || !!quiz || !!game || !!ecl || !!sizes || inLift() || inEra(), leg = !$('#legend').hidden; b.classList.toggle('titulek', cap); b.classList.toggle('jenleg', !cap && leg);
  if (plWas !== p.id) { plWas = p.id; b.style.setProperty('--akcent', p.barva); b.dataset.misto = p.id; }
}
setInterval(plStep, 150);
const openIntro0 = openIntro; openIntro = back => { openIntro0(back); plWall(); stena.scrollTop = 0; };
document.body.dataset.list = ''; plWall(); plList(''); plStep();
