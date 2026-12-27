// Přehled pod polem nahoře: co je právě ted, kapitoly výpravy (u každé hesla, co v ní je; ťuknutí ukáže detail: co je v modelu a články) a otázky. Je to zároveň úvodní stránka.
// Kreslí se při každém otevření, ať sedí „jsi tady“ a navštívené. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
const OTAZKY = [['Proč Měsíc při zatmění zčervená?', 'zatmeni-mesice'], ['Jak najdu Polárku?', 'polarka'], ['Proč je v létě teplo a v zimě zima?', 'rocni-obdobi'], ['Odkud se berou padající hvězdy?', 'meteoricke-roje'],
  ['Jak vznikl vesmír?', 'pocatek'], ['Jak velké jsou planety doopravdy?', 'skutecne-velikosti'], ['Jak se žije na vesmírné stanici?', 'obezna-draha']];
let prehledOpen = -1;
const topicHref = slug => SITE + 'temata/' + slug + '/';
const menuGo = fn => () => { menuOff(); fn(); };
// přeletí do kapitoly a po příletu udělá fn (zmáčkne podsekci, otevře kartu)
function kapThen(i, fn) { goKap(i); when(() => !tr && kapI === i, fn); }
// podsekce kapitoly: další pohledy, položky podmenu, zastávky výtahu, zastávky cesty časem, jinak objekty ze scény
function kapSubs(i) {
  const k = KAP[i], v = k.views[0], sub = t => () => { const b = [...document.querySelectorAll('#sub button')].find(b => !b.hidden && b.textContent === t); if (b) b.click(); } /* jen záložky a položky téhle kapitoly, stejné jméno může mít i jiná */, dir = { 'pod-povrchem': 'dolu', 'nad-hlavou': 'nahoru' }[k.slug];
  const moon = fn => () => { go(lv('mesic')); fn(); }; // Měsíc je druhý pohled kapitoly Kolem Země
  if (k.slug === 'obezna-draha') return [...ORBIT_CARD.chips.slice(0, 4), ['Měsíc', moon(() => {})], ['Zatmění Slunce', moon(() => eclipse('sun'))], ['Zatmění Měsíce', moon(() => eclipse('moon'))], ['Skutečná vzdálenost Měsíce', moon(toggleMoonFar)]];
  if (k.slug === 'domov') return [['Mapa světa', () => {}], ['Počasí právě teď', () => wxShow('dnes', 'tep', 1, 1)], ['Kde právě prší', () => wxShow('dnes', 'sraz', 0, 1)], ['Snímek z družice', () => wxShow('dnes', 'foto', 0, 0)], ['Podnebí během roku', () => wxShow('klima', 'tep', 0)], ['Podnebné pásy', () => wxShow('klima', 'pasy', 0)], ['Teplota moří', () => wxShow('more', 'voda', 0)], ['Mořský led', () => wxShow('more', 'led', 0)], ['Hloubky oceánů', () => wxShow('more', 'hloubka', 0)], ['Jak se Země zelená', () => { wxShow('zivot', 'zelen', 0); ziShow(''); }], ['Kam táhnou ptáci', () => { wxShow('zivot', 'zelen', 0); ziShow('rybak'); }]];
  if (k.tabs) return k.tabs.map(t => [t, sub(t)]);
  if (dir) return (window.VYTAH ? VYTAH[dir] : []).slice(1).map((s, j) => [s.stop, () => { liftPrep(); liftGo(j + 1); }]);
  if (k.slug === 'vesmir') return [...SUBS.vesmir.map(([t]) => [t, sub(t)]), ['Jak staré světlo vidíš', vxLightCard], ['Vesmír se rozpíná', vxExpand]];
  if (k.slug === 'galaxie') return [...Object.keys(GX).map(g => [GX[g].btn, () => gxShow(g)]), ...LV[v].chips.slice(0, 6)];
  if (k.slug === 'pocatek') return ERA.map(e => [e[2], () => { eraRun = false; eraTo = e[0]; }]);
  if (k.subs !== false && SUBS[v]) return SUBS[v].slice(1).map(([t]) => [t, sub(t)]);
  return (LV.find(l => l.id === v).chips || []).slice(0, 10);
}
function kapOpen(grid, i, quiet) {
  const tiles = [...grid.querySelectorAll('.pt')], same = prehledOpen === i, wide = W > 700;
  if (same && wide) return; // na širší obrazovce je detail vedle seznamu a vždy něco ukazuje
  grid.querySelectorAll('.pd').forEach(e => e.remove());
  tiles.forEach((t, j) => t.setAttribute('aria-expanded', j === i && !same)); prehledOpen = same ? -1 : i; if (same) return;
  const k = KAP[i], list = typeof topicIdx !== 'undefined' && topicIdx || [], // úvod se kreslí dřív, než se seznam článků načte
     guide = list.find(t => t.kap === i + 1), arts = list.filter(t => t.group === k.name && !t.kap), subs = kapSubs(i);
  const mk = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text || '' });
  const d = mk('div', 'pd'), top = mk('div', 'ph'), a = mk('div', 'pi');
  top.style.backgroundImage = 'linear-gradient(transparent 35%,rgba(0,0,0,.88)),url(' + SITE + 'tex/kap-' + k.slug + '.jpg)'; top.append(mk('h2', '', k.name));
  a.append(mk('p', '', k.about || (guide ? guide.perex : '')), mk('p', 'pf', 'Kapitola ' + (i + 1) + ' · ' + k.far), Object.assign(pill('Vstoupit do kapitoly', menuGo(() => goKap(i))), { className: 'pill go' }), pill('▶ Průvodce kapitolou', menuGo(() => openTopic(k.guide || k.slug, true))));
  if (subs.length) { const r = mk('div', 'pr'); r.append(...subs.map(([t, fn]) => pill(t, menuGo(() => kapThen(i, fn))))); a.append(mk('small', '', 'V modelu uvidíš'), r); }
  if (arts.length) {
    const g = mk('div', 'pa');
    for (const t of arts) { const c = mk('a'); c.href = topicUrl(t.slug); c.onclick = e => { e.preventDefault(); menuOff(); openTopic(t.slug); }; if (t.img) c.append(Object.assign(mk('img'), { src: ROOT + t.img, alt: '', loading: 'lazy' })); c.append(mk('b', '', t.title.split(':')[0])); g.append(c); }
    a.append(mk('small', '', 'Články'), g);
  }
  d.append(top, a); tiles[i].after(d); // na telefonu se detail rozbalí pod svou kapitolou, na širší obrazovce ho styl postaví vedle seznamu
  if (!quiet && !wide) tiles[i].scrollIntoView({ block: 'start', behavior: 'smooth' });
}
function drawPrehled() {
  const intro = document.body.classList.contains('intro'), first = intro && introTo >= 0, now = first ? introTo : kapI, mark = first ? (kapLast ? 'Naposledy' : '') : 'Jsi tady';
  const sec = t => Object.assign(document.createElement('small'), { textContent: t }), row = () => Object.assign(document.createElement('div'), { className: 'pr' });
  const ted = row(), grid = Object.assign(document.createElement('div'), { className: 'pk' }), ot = row(), sky = tonight(), obl = kap('obloha');
  if (sky) ted.append(pill('Dnes večer na obloze: ' + tonightLine(sky), menuGo(() => kapThen(obl, showTonight))));
  ted.append(Object.assign(pill(slLine(), menuGo(() => goThen(lv('slunce'), () => {}))), { id: 'tedSlunce' })); if (!sl.at) slLoad();
  const hry = row(); hry.append(pill('Hry', menuGo(() => setTimeout(() => $('#gamesB').click()))), pill('▶ Průvodce za 3 minuty', menuGo(() => openTopic('od-zeme-ke-hvezdam', true)))); // až po doběhnutí ťuknutí, jinak by panel her hned zavřelo
  if (typeof denIntro === 'function') denIntro(ted, hry);
  KAP.forEach((k, i) => {
    const b = document.createElement('a'); b.href = topicHref(k.guide || k.slug); b.className = 'pt' + (i === now ? ' now' : '') + (seen.k.includes(k.slug) ? ' seen' : ''); b.dataset.now = mark; b.dataset.slug = k.slug; b.setAttribute('aria-expanded', 'false');
    b.append(Object.assign(document.createElement('img'), { src: SITE + 'tex/kap-' + k.slug + '.jpg', alt: '' }), Object.assign(document.createElement('i'), { textContent: i + 1 }), Object.assign(document.createElement('b'), { textContent: k.name }), Object.assign(document.createElement('span'), { textContent: k.kw })); if (i === now && mark) b.querySelector('b').append(Object.assign(document.createElement('em'), { textContent: mark })); // hesla říkají, co v kapitole je
    const dc = typeof denCount === 'function' ? denCount(k.slug) : ''; if (dc) { const e = Object.assign(document.createElement('u'), { textContent: dc, title: 'Objevy v palubním deníku' }); if (dc.split('/')[0] === dc.split('/')[1]) e.className = 'vse'; b.append(e); }
    b.onclick = e => { e.preventDefault(); kapOpen(grid, i); }; grid.append(b); // odkaz kvůli vyhledávačům a otevření v novém panelu, ťuknutí kapitolu rozbalí
  });
  ot.append(...OTAZKY.map(([t, slug]) => pill(t, menuGo(() => openTopic(slug)))));
  $('#prehled').replaceChildren(sec('Právě teď'), ted, sec('Zahraj si a zkoumej'), hry, sec('Výprava v deseti kapitolách'), grid, sec('Otázky, na které tu najdeš odpověď'), ot);
  prehledOpen = -1; if (!intro || W > 700) kapOpen(grid, Math.max(0, now), true); // uvnitř kapitoly je rovnou rozbalená ta, ve které jsem; na širší obrazovce je detail vidět vždy
}
