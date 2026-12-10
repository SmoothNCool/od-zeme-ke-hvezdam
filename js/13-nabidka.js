// Přehled pod polem nahoře: co je právě ted, deset kapitol (ťuknutí kapitolu rozbalí: podsekce a články) a otázky. Je to zároveň úvodní stránka.
// Kreslí se při každém otevření, ať sedí „jsi tady“ a navštívené. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
const OTAZKY = [['Proč Měsíc při zatmění zčervená?', 'zatmeni-mesice'], ['Jak najdu Polárku?', 'polarka'], ['Proč je v létě teplo a v zimě zima?', 'rocni-obdobi'], ['Odkud se berou padající hvězdy?', 'meteoricke-roje'],
  ['Jak vznikl vesmír?', 'pocatek'], ['Jak velké jsou planety doopravdy?', 'skutecne-velikosti'], ['Jak se žije na vesmírné stanici?', 'obezna-draha']];
let prehledOpen = -1;
const topicHref = slug => SITE + 'temata/' + slug + '/';
const menuGo = fn => () => { menuOff(); fn(); };
// přeletí do kapitoly a po příletu udělá fn (zmáčkne podsekci, otevře kartu)
function kapThen(i, fn) { goKap(i); let n = 0; const w = setInterval(() => { if (++n > 60) return clearInterval(w); if (tr || kapI !== i) return; clearInterval(w); fn(); }, 200); }
// podsekce kapitoly: další pohledy, položky podmenu, zastávky výtahu, zastávky cesty časem, jinak objekty ze scény
function kapSubs(i) {
  const k = KAP[i], v = k.views[0], sub = t => () => { const b = [...document.querySelectorAll('#sub button')].find(b => b.textContent === t); if (b) b.click(); }, dir = { 'pod-povrchem': 'dolu', 'nad-hlavou': 'nahoru' }[k.slug];
  if (k.tabs) return k.tabs.slice(1).map(t => [t, sub(t)]);
  if (dir) return (window.VYTAH ? VYTAH[dir] : []).slice(1).map((s, j) => [s.stop, () => { liftPrep(); liftGo(j + 1); }]);
  if (k.slug === 'pocatek') return ERA.map(e => [e[2], () => { eraRun = false; eraTo = e[0]; }]);
  if (k.slug === 'obezna-draha') return ORBIT_CARD.chips.slice(0, 10);
  if (k.slug === 'mesic') return [['Zatmění Slunce', () => eclipse('sun')], ['Zatmění Měsíce', () => eclipse('moon')], ['Skutečná vzdálenost', toggleMoonFar]];
  if (k.subs !== false && SUBS[v]) return SUBS[v].slice(1).map(([t]) => [t, sub(t)]);
  return (LV.find(l => l.id === v).chips || []).slice(0, 10);
}
function kapOpen(grid, i, quiet) {
  grid.querySelectorAll('.pd').forEach(e => e.remove()); const tiles = [...grid.querySelectorAll('.pt')], same = prehledOpen === i;
  tiles.forEach((t, j) => t.setAttribute('aria-expanded', j === i && !same)); prehledOpen = same ? -1 : i; if (same) return;
  const k = KAP[i], list = topicIdx || [], guide = list.find(t => t.kap === i + 1), arts = list.filter(t => t.group === k.name && !t.kap), subs = kapSubs(i);
  const mk = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text || '' });
  const d = mk('div', 'pd'), a = mk('div'), b = mk('div');
  a.append(mk('small', '', 'Kapitola ' + (i + 1) + ' · ' + k.far), mk('h2', '', k.name), mk('p', '', guide ? guide.perex : ''), Object.assign(pill('Vstoupit do kapitoly', menuGo(() => goKap(i))), { className: 'pill go' }), pill('▶ Průvodce kapitolou', menuGo(() => openTopic(k.slug, true))));
  if (subs.length) { const r = mk('div', 'pr'); r.append(...subs.map(([t, fn]) => pill(t, menuGo(() => kapThen(i, fn))))); b.append(mk('small', '', 'V kapitole'), r); }
  if (arts.length) {
    const g = mk('div', 'pa');
    for (const t of arts) { const c = mk('a'); c.href = topicUrl(t.slug); c.onclick = e => { e.preventDefault(); menuOff(); openTopic(t.slug); }; if (t.img) c.append(Object.assign(mk('img'), { src: ROOT + t.img, alt: '', loading: 'lazy' })); c.append(mk('b', '', t.title.split(':')[0])); g.append(c); }
    b.append(mk('small', '', 'Články'), g);
  }
  d.append(a, b);
  // rozbalená kapitola patří hned pod řadu, ve které je její dlaždice
  const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length; tiles[Math.min(tiles.length - 1, Math.ceil((i + 1) / cols) * cols - 1)].after(d);
  if (!quiet) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function drawPrehled() {
  const intro = document.body.classList.contains('intro'), first = intro && introTo >= 0, now = first ? introTo : kapI, mark = first ? (kapLast ? 'Naposledy' : '') : 'Jsi tady';
  const sec = t => Object.assign(document.createElement('small'), { textContent: t }), row = () => Object.assign(document.createElement('div'), { className: 'pr' });
  const ted = row(), grid = Object.assign(document.createElement('div'), { className: 'pk' }), ot = row(), sky = tonight(), obl = KAP.findIndex(k => k.slug === 'obloha');
  if (sky) ted.append(pill('Dnes večer na obloze: ' + tonightLine(sky), menuGo(() => kapThen(obl, showTonight))));
  ted.append(pill('▶ Průvodce za 2 minuty', menuGo(() => openTopic('od-zeme-ke-hvezdam', true))), pill('Hry', menuGo(() => setTimeout(() => $('#gamesB').click())))); // až po doběhnutí ťuknutí, jinak by panel her hned zavřelo
  KAP.forEach((k, i) => {
    const b = document.createElement('a'); b.href = topicHref(k.slug); b.className = 'pt' + (i === now ? ' now' : '') + (seen.k.includes(k.slug) ? ' seen' : ''); b.dataset.now = mark; b.dataset.slug = k.slug; b.setAttribute('aria-expanded', 'false');
    b.style.backgroundImage = 'linear-gradient(transparent 30%,rgba(0,0,0,.88)),url(' + SITE + 'tex/kap-' + (i + 1) + '.jpg)';
    b.append(Object.assign(document.createElement('i'), { textContent: i + 1 }), Object.assign(document.createElement('b'), { textContent: k.name }), Object.assign(document.createElement('span'), { textContent: k.far }));
    b.onclick = e => { e.preventDefault(); kapOpen(grid, i); }; grid.append(b); // odkaz kvůli vyhledávačům a otevření v novém panelu, ťuknutí kapitolu rozbalí
  });
  ot.append(...OTAZKY.map(([t, slug]) => pill(t, menuGo(() => openTopic(slug)))));
  $('#prehled').replaceChildren(sec('Právě teď'), ted, sec('Výprava po kapitolách'), grid, sec('Otázky, na které tu najdeš odpověď'), ot);
  prehledOpen = -1; if (!intro) kapOpen(grid, kapI, true); // uvnitř kapitoly je rovnou rozbalená ta, ve které jsem
}
