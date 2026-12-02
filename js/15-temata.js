// Témata: katalog, článek tématu a adresy /temata/<slug>/. Témata jsou moduly v temata/*.mjs a stahují se, až když je někdo otevře.
// kořen webu: stránky témat mají <base href="/">
const ROOT = new URL('.', document.baseURI).href;
let topic = null, topicList = null;
const topicsEl = Object.assign(document.createElement('div'), { id: 'topics', hidden: true });
document.body.append(topicsEl);
const clanekEl = () => $('#clanek') || document.body.appendChild(Object.assign(document.createElement('article'), { id: 'clanek', hidden: true }));
const topicUrl = slug => ROOT + 'temata/' + (slug ? slug + '/' : '');
function setTopicUrl(url, push) { if (location.href !== url) history[push ? 'pushState' : 'replaceState'](null, '', url); }
// dokud je téma otevřené, drží adresu tématu; setLevel ji podle toho nepřepisuje
const holdUrl = on => { if (on) document.body.dataset.tema = '1'; else delete document.body.dataset.tema; };

async function openCatalog(push = true) {
  closeTopic(false); closeAll();
  if ($('#topicsStatic')) $('#topicsStatic').remove();
  if (!topicList) try { topicList = await (await fetch(ROOT + 'temata/seznam.json')).json(); } catch (e) { topicList = []; }
  const h = document.createElement('h2'), x = document.createElement('button'), g = document.createElement('div');
  h.textContent = 'Místa k objevení'; x.className = 'jx'; x.textContent = '✕'; x.setAttribute('aria-label', 'Zavřít místa'); x.onclick = () => closeCatalog();
  g.className = 'tg';
  if (!topicList.length) g.textContent = 'Seznam témat se nepodařilo načíst. Zkus to prosím znovu.';
  let group;
  for (const t of topicList) {
    if (t.group !== group) { group = t.group; const gh = document.createElement('h3'); gh.textContent = group || 'Další'; g.append(gh); }
    const a = document.createElement('a'), b = document.createElement('b'), p = document.createElement('small');
    a.href = topicUrl(t.slug); a.className = 'tc';
    if (t.img) { const im = document.createElement('img'); im.src = ROOT + t.img; im.alt = ''; im.loading = 'lazy'; a.append(im); }
    else { const i = document.createElement('span'); i.textContent = t.ico || '✦'; a.append(i); }
    if (t.kap) { const k = document.createElement('em'); k.textContent = 'Průvodce kapitolou ' + t.kap; a.append(k); }
    if (seen.t.includes(t.slug)) a.classList.add('seen');
    b.textContent = t.title; p.textContent = t.perex; a.append(b, p);
    a.onclick = e => { e.preventDefault(); openTopic(t.slug); }; g.append(a);
  }
  topicsEl.replaceChildren(h, x, g); topicsEl.hidden = false; topicsEl.scrollTop = 0;
  // místa jsou seřazená po kapitolách, začne se u té rozdělané
  const mine = [...g.querySelectorAll('h3')].find(e => e.textContent === KAP[kapI].name); if (mine && kapI) mine.scrollIntoView();
  holdUrl(true); setTopicUrl(topicUrl(''), push); document.title = 'Místa k objevení · Od Země ke hvězdám';
}
function closeCatalog(restore = true) { if (topicsEl.hidden) return; topicsEl.hidden = true; if (restore) leaveTopics(); }
// odchod ze stránky místa nebo katalogu do aplikace (volá i přepnutí kapitoly)
function leaveTopicPage() { if (!document.body.dataset.tema) return; closeCatalog(false); closeTopic(false); holdUrl(false); setTopicUrl(ROOT, true); document.title = 'Od Země ke hvězdám'; }
function leaveTopics() { holdUrl(false); setTopicUrl(ROOT + kapHash(), true); document.title = 'Od Země ke hvězdám'; }

// načtení modulu tématu; kliknutí na „Spustit průvodce“ na něj počká (na stránce pro vyhledávače je tlačítko v HTML dřív, než modul dorazí)
let topicP = Promise.resolve();
async function loadTopic(slug, el) {
  if (topic && topic.slug === slug) return;
  let mod, tpl;
  try { [mod, tpl] = await Promise.all([import(ROOT + 'temata/' + slug + '.mjs'), import(ROOT + 'temata/sablona.mjs')]); }
  catch (e) { const p = document.createElement('p'); p.textContent = 'Tohle téma se nepodařilo načíst. Zkus to prosím znovu.'; el.replaceChildren(p, pill('Zavřít', () => closeTopic())); delete el.dataset.slug; return; }
  topic = mod.default;
  // na stránce vygenerované pro vyhledávače už článek je, jinak se vykreslí ze stejné šablony
  if (el.dataset.slug !== slug) { el.innerHTML = tpl.clanek(topic); el.dataset.slug = slug; }
  document.title = topic.title + ' · Od Země ke hvězdám';
}
async function openTopic(slug, autostart, push = true) {
  closeCatalog(false); if (tour) endTour();
  const el = clanekEl();
  closeAll(); el.hidden = false; holdUrl(true); setTopicUrl(topicUrl(slug), push); document.body.classList.add('tema'); resize();
  topicP = loadTopic(slug, el); await topicP; el.scrollTop = 0; if (topic) markSeen('t', slug);
  if (autostart && topic) startGuide();
}
function startGuide(n0 = 0) { const el = $('#clanek'); el.hidden = true; startTour(topic.steps, () => { if (topic) el.hidden = false; }, true, n0); }
document.addEventListener('click', async e => {
  const t = e.target.closest('#clanekGo,#clanekX,#clanek .kicker a,#clanek .jdi');
  if (!t) { // ťuknutí do ztmaveného okolí článek zavře
    if (e.target.id === 'clanek') { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeTopic(); }
    return;
  }
  e.preventDefault();
  if (t.id === 'clanekX') return closeTopic();
  if (t.dataset.krok) { await topicP; if (topic && !tour) startGuide(+t.dataset.krok); return; } // krok průvodce z článku: model přeletí rovnou na to místo
  if (t.id !== 'clanekGo') return openCatalog();
  await topicP; if (topic && !tour) startGuide();
});
function closeTopic(restore = true) {
  if (!topic && !document.body.classList.contains('tema')) return;
  if (tour) { tour.onEnd = null; endTour(); }
  topic = null; const el = $('#clanek'); if (el) el.hidden = true; document.body.classList.remove('tema'); resize();
  if (restore) leaveTopics();
}
// adresa -> stav (načtení stránky, tlačítka zpět a vpřed)
function routeTopics(push) {
  const m = location.pathname.match(/\/temata\/(?:([a-z0-9-]+)\/)?$/);
  if (!m) { closeCatalog(false); closeTopic(false); holdUrl(false); return; }
  if (m[1]) openTopic(m[1], false, push); else openCatalog(push);
}
// místa k objevení přímo ve scéně: bod otevře stránku místa; kotva je těleso, nebo pevný směr na obloze
// na telefonu je u planet jmenovek moc, místa kapitoly tam nabízí tlačítko v kartě
const misto = (text, slug, obj, r, show) => label(text, obj, r, () => show() && !(W <= 700 && L.id === 'soustava') && !(inEra() && era < .95), () => openTopic(slug), 'misto'); // v raném vesmíru cesty časem dnešní místa ještě nejsou
// místa kolem Měsíce sedí na jeho dráze tam, kde se úkaz děje: zatmění Slunce mezi Zemí a Sluncem, zatmění Měsíce ve stínu za Zemí, čtvrť z boku
const mistoAt = (x, z) => { const o = new THREE.Object3D(); o.position.set(x, 0, z); gE.add(o); moonMarks.push([o, o.position.clone()]); return o; };
misto('Fáze Měsíce', 'faze-mesice', mistoAt(0, MOON_D), 0, () => L.id === 'mesic');
misto('Zatmění Měsíce', 'zatmeni-mesice', mistoAt(-MOON_D, 0), 0, () => L.id === 'mesic' && !ecl);
misto('Roční období', 'rocni-obdobi', yEarth, 2.5, () => L.id === 'rok');
misto('Prohlídka soustavy', 'od-zeme-ke-hvezdam', sunMesh, 3, () => inS() && !sizes && kapI === 5);
misto('Zatmění Slunce', 'zatmeni-slunce', mistoAt(MOON_D, 0), 0, () => L.id === 'mesic' && !ecl);
misto('Skutečné velikosti planet', 'skutecne-velikosti', planets[4].holder, planets[4].r, () => inS() && !sizes && !focus && kapI === 5);
misto('Komety', 'komety', comet.holder, .5, () => inS() && !sizes && kapI === 6 && comet.holder.visible && !distFar());
misto('Exoplanety', 'exoplanety', ourSun, 1, () => L.id === 'galaxie');
const mistoCut = new THREE.Object3D(); mistoCut.position.copy(cutAt(4.5, -.45)); cutG.add(mistoCut);
misto('Zemětřesení a desky', 'zemetreseni', mistoCut, 0, () => L.id === 'rez' && cutK < .5);
const mistoCut2 = new THREE.Object3D(); mistoCut2.position.copy(cutAt(3.6, .4)); cutG.add(mistoCut2);
misto('Sopky', 'sopky', mistoCut2, 0, () => L.id === 'rez' && cutK < .5);
const mistoCut3 = new THREE.Object3D(); mistoCut3.position.copy(cutAt(9.4, 0)); airG.add(mistoCut3);
misto('Start rakety', 'start-rakety', mistoCut3, 0, () => L.id === 'rez' && airG.visible && cutK < .5);
misto('Den a noc', 'den-a-noc', earth, 1, () => L.id === 'zeme' && kapI === 0);
misto('Družice na obloze', 'druzice', orbMarks.leo, 0, () => orbG.visible);
misto('Galaxie v Andromedě', 'andromeda', LOCAL[2][3].obj, .36, () => L.id === 'vesmir' && kapI === 8);
misto('Reliktní záření', 'reliktni-zareni', ourGalaxy, .4, () => L.id === 'vesmir' && kapI === 9 && era > .2 && era < .5);
misto('Slunce, naše hvězda', 'slunce', sunMesh, 3, () => inS() && !sizes && kapI === 5);
misto('Sondy Voyager', 'sondy-voyager', PROBES.objs[0], .35, () => inS() && !sizes && kapI === 6 && !!lay.sondy);
misto('Přistání na Měsíci', 'pristani-na-mesici', moon, .27, () => L.id === 'mesic');
misto('Dějiny letů do vesmíru', 'dejiny-letu', iss, .05, () => L.id === 'zeme' && kapI === 3);
misto('Polárka', 'polarka', starMarks.find(st => st.name === 'Polárka').mark, 0, () => L.id === 'obloha');
const mistoOrion = new THREE.Object3D(); { const g = GAL_OBJ.find(g => g[0] === 'Mlhovina v Orionu'); mistoOrion.position.copy(galAt(g[1], g[2], g[3])); gG.add(mistoOrion); }
misto('Život hvězd', 'zivot-hvezd', mistoOrion, .6, () => L.id === 'galaxie');
const mistoIn = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
misto('K čemu jsou družice', 'k-cemu-jsou-druzice', mistoIn(orbG, ORB_R(35786) * .72, 0, -ORB_R(35786) * .72), 0, () => orbG.visible);
misto('Heliosféra', 'heliosfera', mistoIn(helio, HELIO_R * .7, 0, -HELIO_R * .7), 0, () => inS() && helio.visible);
misto('Skutečné vzdálenosti', 'skutecne-vzdalenosti', planets[7].holder, planets[7].r, () => inS() && !sizes && !focus && kapI === 5);
misto('Černé díry', 'cerne-diry', mistoIn(gG, 0, 0, 0), 2, () => L.id === 'galaxie');
misto('Temná hmota a temná energie', 'temna-hmota-a-energie', mistoIn(gU, -170, 30, 60), 0, () => L.id === 'vesmir' && kapI === 8);
misto('První hvězdy', 'prvni-hvezdy', ourGalaxy, .4, () => L.id === 'vesmir' && kapI === 9 && era > .5 && era < .75);
// hledání zná i místa, průvodce a kapitoly; k názvu přidává slova, pod kterými je lidé hledají
const TOPIC_WORDS = { 'cerne-diry': 'černá díra', pocatek: 'velký třesk vznik vesmíru big bang', 'temna-hmota-a-energie': 'temná energie', 'reliktni-zareni': 'kosmické mikrovlnné pozadí', 'k-cemu-jsou-druzice': 'gps satelit', 'start-rakety': 'raketa', 'obezna-draha': 'iss vesmírná stanice družice', heliosfera: 'sluneční vítr heliopauza', 'zivot-hvezd': 'supernova mlhovina hvězda', 'pristani-na-mesici': 'apollo armstrong', 'dejiny-letu': 'gagarin sputnik kosmonaut', 'sondy-voyager': 'voyager sonda', andromeda: 'andromeda galaxie', galaxie: 'mléčná dráha', 'zatmeni-slunce': 'zatmění slunce', 'faze-mesice': 'úplněk nov fáze', zemetreseni: 'tektonické desky', 'den-a-noc': 'den noc', 'rocni-obdobi': 'léto zima jaro podzim', 'skutecne-vzdalenosti': 'astronomická jednotka au vzdálenost' };
const findListT = findList; let topicIdx = null;
fetch(ROOT + 'temata/seznam.json').then(r => r.json()).then(l => { topicIdx = l; if (findFixed) findTopics(); }).catch(() => {});
function findTopics() {
  if (!topicIdx || findFixed.topics) return; findFixed.topics = true;
  KAP.forEach((k, i) => findFixed.unshift({ text: k.name, kind: 'kapitola ' + (i + 1), n: norm(k.name), run: () => goKap(i) }));
  for (const t of topicIdx) findFixed.push({ text: t.title.split(':')[0], kind: t.kap ? 'průvodce kapitolou' : 'místo s průvodcem', n: norm((TOPIC_WORDS[t.slug] || '') + ' ' + t.title), run: () => openTopic(t.slug) });
}
findList = () => { const l = findListT(); findTopics(); return l; };
addEventListener('popstate', () => routeTopics(false));
$('#topicsB').onclick = () => topicsEl.hidden ? openCatalog() : closeCatalog();
$('#navTopics').onclick = $('#topicsB').onclick; $('#navGames').onclick = e => { e.stopPropagation(); $('#gamesB').click(); };
[['topicsB', 'Místa'], ['findB', 'Hledat'], ['layB', 'Vrstvy'], ['setB', 'Nastavení'], ['gamesB', 'Hry'], ['zin', 'Blíž'], ['center', 'Výchozí'], ['zout', 'Dál']].forEach(([id, t]) => { if ($('#' + id)) $('#' + id).dataset.cap = t; });
$('#brand').onclick = e => { e.preventDefault(); closeCatalog(false); closeTopic(); openIntro(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !tour) { if (!topicsEl.hidden) closeCatalog(); else if (topic) closeTopic(); } });
routeTopics(false);
