// Témata: katalog, článek tématu a adresy /temata/<slug>/. Témata jsou moduly v temata/*.mjs a stahují se, až když je někdo otevře.
// kořen webu: stránky témat mají <base href="/">
const ROOT = new URL('.', document.baseURI).href;
let topic = null, topicList = null;
const clanekEl = () => $('#clanek') || document.body.appendChild(Object.assign(document.createElement('article'), { id: 'clanek', hidden: true }));
const topicUrl = slug => ROOT + 'temata/' + (slug ? slug + '/' : '');
function setTopicUrl(url, push) { if (location.href !== url) history[push ? 'pushState' : 'replaceState'](null, '', url); }
// dokud je téma otevřené, drží adresu tématu; setLevel ji podle toho nepřepisuje
const holdUrl = on => { if (on) document.body.dataset.tema = '1'; else delete document.body.dataset.tema; };

// adresa /temata/ a odkaz „Místa“ v článku otevřou přehled: místa jsou v něm u svých kapitol
function openCatalog() { closeTopic(); if ($('#topicsStatic')) $('#topicsStatic').remove(); openFind(); }
// odchod ze stránky místa nebo katalogu do aplikace (volá i přepnutí kapitoly)
function leaveTopicPage() { if (!document.body.dataset.tema) return; closeTopic(false); holdUrl(false); setTopicUrl(ROOT, true); document.title = 'Živý vesmír'; }
function leaveTopics() { holdUrl(false); setTopicUrl(ROOT + kapHash(), true); document.title = 'Živý vesmír'; }

// načtení modulu tématu; kliknutí na „Spustit průvodce“ na něj počká (na stránce pro vyhledávače je tlačítko v HTML dřív, než modul dorazí)
let topicP = Promise.resolve();
async function loadTopic(slug, el) {
  if (topic && topic.slug === slug) return;
  let mod, tpl;
  try { [mod, tpl] = await Promise.all([import(ROOT + 'temata/' + slug + '.mjs'), import(ROOT + 'temata/sablona.mjs')]); }
  catch (e) { const p = document.createElement('p'); p.textContent = 'Tenhle článek se nepodařilo načíst. Zkus to prosím znovu.'; el.replaceChildren(p, pill('Zavřít', () => closeTopic())); delete el.dataset.slug; return; }
  topic = mod.default;
  // na stránce vygenerované pro vyhledávače už článek je, jinak se vykreslí ze stejné šablony
  if (el.dataset.slug !== slug) { el.innerHTML = tpl.clanek(topic, (topicIdx || []).filter(x => x.group === topic.group && x.slug !== slug)); el.dataset.slug = slug; }
  document.title = topic.title + ' · Živý vesmír';
}
async function openTopic(slug, autostart, push = true) {
  if (tour) endTour();
  const el = clanekEl();
  closeAll(); el.hidden = false; holdUrl(true); setTopicUrl(topicUrl(slug), push); document.body.classList.add('tema'); resize();
  topicP = loadTopic(slug, el); await topicP; el.scrollTop = 0; if (topic) markSeen('t', slug);
  if (autostart && topic) startGuide();
}
function startGuide(n0 = 0) { const el = $('#clanek'); el.hidden = true; startTour(topic.steps, () => { if (topic) el.hidden = false; }, true, n0); }
document.addEventListener('click', async e => {
  const rel = e.target.closest('#clanek .dalsi a'); if (rel) { e.preventDefault(); return openTopic(rel.getAttribute('href').split('/')[1]); } // sousední článek se otevře bez nového načtení stránky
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
  if (!m) { closeTopic(false); holdUrl(false); return; }
  if (m[1]) openTopic(m[1], false, push); else openCatalog();
}
// místa k objevení přímo ve scéně: bod otevře stránku místa; kotva je těleso, nebo pevný směr na obloze
// na telefonu je u planet jmenovek moc, místa kapitoly tam nabízí tlačítko v kartě
const misto = (text, slug, obj, r, show) => label(text, obj, r, () => show() && !(W <= 700 && L.id === 'soustava') && !(inEra() && era < .95), () => openTopic(slug), 'misto'); // v raném vesmíru cesty časem dnešní místa ještě nejsou
// místa kolem Měsíce sedí na jeho dráze tam, kde se úkaz děje: zatmění Slunce mezi Zemí a Sluncem, zatmění Měsíce ve stínu za Zemí, čtvrť z boku
const mistoAt = (x, z) => { const o = new THREE.Object3D(); o.position.set(x, 0, z); gE.add(o); moonMarks.push([o, o.position.clone()]); return o; };
misto('Fáze Měsíce', 'faze-mesice', mistoAt(0, MOON_D), 0, () => L.id === 'mesic');
misto('Prohlídka soustavy', 'od-zeme-ke-hvezdam', (() => { const o = new THREE.Object3D(); o.position.set(0, 0, 34); gS.add(o); return o; })(), 0, () => inS() && !sizes && !edge && !focus); // vlastní místo pod Sluncem, u Slunce by ji sloupec jmenovek planet vynesl až k liště
misto('Komety', 'komety', comet.holder, .5, () => inS() && !sizes && edge && comet.holder.visible && !distFar());
misto('Exoplanety', 'exoplanety', ourSun, 1, () => L.id === 'galaxie');
const mistoCut = new THREE.Object3D(); mistoCut.position.copy(cutAt(4.5, -.45)); cutG.add(mistoCut);
misto('Zemětřesení a desky', 'zemetreseni', mistoCut, 0, () => L.id === 'rez' && cutK < .5);
const mistoCut2 = new THREE.Object3D(); mistoCut2.position.copy(cutAt(3.6, .4)); cutG.add(mistoCut2);
misto('Sopky', 'sopky', mistoCut2, 0, () => L.id === 'rez' && cutK < .5);
const mistoCut3 = new THREE.Object3D(); mistoCut3.position.copy(cutAt(9.4, 0)); airG.add(mistoCut3);
misto('Start rakety', 'start-rakety', mistoCut3, 0, () => L.id === 'rez' && airG.visible && cutK < .5);
misto('Den a noc', 'den-a-noc', earth, 1, () => L.id === 'zeme' && KAP[kapI].slug === 'domov');
misto('Družice na obloze', 'druzice', orbMarks.leo, 0, () => orbG.visible);
misto('Galaxie v Andromedě', 'andromeda', LOCAL[2][3].obj, .36, () => L.id === 'vesmir' && KAP[kapI].slug === 'vesmir');
misto('Reliktní záření', 'reliktni-zareni', ourGalaxy, .4, () => L.id === 'vesmir' && inEra() && era > .2 && era < .5);
SUN.chips = [['Slunce, naše hvězda', () => openTopic('slunce')]]; SUN.chipsTitle = 'Přečíst víc'; // u Slunce už bod místa je (Prohlídka soustavy), stránka o Slunci se nabízí v jeho kartě
misto('Sondy Voyager', 'sondy-voyager', PROBES.objs[0], .35, () => inS() && !sizes && edge && !!lay.sondy);
misto('Přistání na Měsíci', 'pristani-na-mesici', moon, .27, () => L.id === 'mesic');
misto('Dějiny letů do vesmíru', 'dejiny-letu', iss, .05, () => inOrb());
misto('Polárka', 'polarka', starMarks.find(st => st.name === 'Polárka').mark, 0, () => L.id === 'obloha');
const mistoOrion = new THREE.Object3D(); { const g = GAL_OBJ.find(g => g[0] === 'Mlhovina v Orionu'); mistoOrion.position.copy(galAt(g[1], g[2], g[3])); gG.add(mistoOrion); }
misto('Život hvězd', 'zivot-hvezd', mistoOrion, .6, () => L.id === 'galaxie' && galNear());
const mistoIn = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
misto('K čemu jsou družice', 'k-cemu-jsou-druzice', mistoIn(orbG, ORB_R(35786) * .72, 0, -ORB_R(35786) * .72), 0, () => orbG.visible);
misto('Heliosféra', 'heliosfera', mistoIn(helio, HELIO_R * .7, 0, -HELIO_R * .7), 0, () => inS() && helio.visible);
misto('Černé díry', 'cerne-diry', mistoIn(gG, 0, 0, 0), 6, () => L.id === 'galaxie');
misto('Temná hmota a temná energie', 'temna-hmota-a-energie', mistoIn(gU, -170, 30, 60), 0, () => L.id === 'vesmir' && KAP[kapI].slug === 'vesmir');
misto('První hvězdy', 'prvni-hvezdy', ourGalaxy, .4, () => L.id === 'vesmir' && inEra() && era > .5 && era < .75);
// hledání zná i místa, průvodce a kapitoly; k názvu přidává slova, pod kterými je lidé hledají
const TOPIC_WORDS = { 'zivot-na-zemi': 'biosféra biomy příroda zvířata rostliny les poušť tundra savana tah ptáků stěhování čáp vlaštovka rybák plankton kyslík ndvi zeleň', oceany: 'moře oceán mořský led hloubka mariánský příkop el niño golfský proud', 'priliv-a-odliv': 'příliv odliv slapy skočný hluchý', pocasi: 'meteorologie předpověď počasí tlak vítr déšť fronta izobary', podnebi: 'klima klimadiagram podnebné pásy köppen poušť prales monzun', hurikany: 'hurikán tajfun cyklón tropická bouře', 'bourky-a-blesky': 'bouřka blesk hrom kroupy tornádo', 'zmena-klimatu': 'globální oteplování skleníkový jev klima co2', 'cerne-diry': 'černá díra', pocatek: 'velký třesk vznik vesmíru big bang', 'temna-hmota-a-energie': 'temná energie', 'reliktni-zareni': 'kosmické mikrovlnné pozadí', 'k-cemu-jsou-druzice': 'gps satelit', 'start-rakety': 'raketa', 'obezna-draha': 'iss vesmírná stanice družice', heliosfera: 'sluneční vítr heliopauza', 'zivot-hvezd': 'supernova mlhovina hvězda', 'pristani-na-mesici': 'apollo armstrong', 'dejiny-letu': 'gagarin sputnik kosmonaut', 'sondy-voyager': 'voyager sonda', andromeda: 'andromeda galaxie', galaxie: 'mléčná dráha', 'zatmeni-slunce': 'zatmění slunce', 'faze-mesice': 'úplněk nov fáze', zemetreseni: 'tektonické desky', 'den-a-noc': 'den noc', 'rocni-obdobi': 'léto zima jaro podzim', 'skutecne-vzdalenosti': 'astronomická jednotka au vzdálenost' };
const findListT = findList; let topicIdx = null;
fetch(ROOT + 'temata/seznam.json').then(r => r.json()).then(l => { topicIdx = l; if (findFixed) findTopics(); if (!$('#find').hidden && prehledOpen >= 0) { const i = prehledOpen; prehledOpen = -1; kapOpen($('#prehled .pk'), i, true); } }) // rozbalená kapitola čekala na seznam článků
 .catch(() => {});
function findTopics() {
  if (!topicIdx || findFixed.topics) return; findFixed.topics = true;
  findFixed.unshift({ text: 'Počasí právě teď', kind: 'záložka kapitoly Země', sub: 'teplota, vítr, tlak, srážky a snímek z družice', img: ROOT + 'temata/nahledy/pocasi.jpg', n: norm('počasí právě teď dnes předpověď vítr tlak srážky déšť teplota'), run: () => wxOpen('dnes') }, { text: 'Podnebí', kind: 'záložka kapitoly Země', sub: 'průměrné teploty a srážky, klimadiagram místa', img: ROOT + 'temata/nahledy/podnebi.jpg', n: norm('podnebí klima klimadiagram průměrná teplota srážky podnebné pásy'), run: () => wxOpen('klima') }, { text: 'Oceány', kind: 'záložka kapitoly Země', sub: 'teplota moří, mořský led, hloubky, proudy, příliv a odliv', n: norm('oceány moře teplota vody mořský led hloubka příkop proudy příliv odliv vlny el niño'), run: () => wxOpen('more') }, { text: 'Život na Zemi', kind: 'záložka kapitoly Země', sub: 'zeleň během roku, tahy ptáků a velryb, zvířata v místě', n: norm('život na zemi zvířata ptáci tah stěhování čáp vlaštovka rybák kolibřík velryba keporkak zeleň les savana poušť krajina biomy příroda'), run: () => wxOpen('zivot') });
  findFixed.unshift({ text: 'Slunce dnes', kind: 'záložka kapitoly Slunce a planety', sub: 'skutečný snímek, skvrny, erupce, sluneční vítr, polární záře', n: norm('slunce dnes skvrny erupce sluneční vítr polární záře kosmické počasí koróna sluneční cyklus'), run: () => goThen(lv('slunce'), () => {}) });
  KAP.forEach((k, i) => findFixed.unshift({ text: k.name, kind: 'kapitola ' + (i + 1), sub: k.far, img: ROOT + 'tex/kap-' + k.slug + '.jpg', n: norm(k.name), run: () => goKap(i) }));
  const st = KAP.findIndex(k => k.slug === 'vesmirna-stanice'), when = (ok, fn) => { let n = 0; const w = setInterval(() => { if (++n > 300) return clearInterval(w); if (ok()) { clearInterval(w); fn(); } }, 200); };
  findFixed.push({ text: 'Vesmírná stanice ISS', kind: 'kapitola ' + (st + 1), n: norm('ISS mezinárodní vesmírná stanice'), run: () => goKap(st) });
  if (window.STANICE) {
    for (const [id] of ST_PARTS) if (STANICE.karty[id]) findFixed.push({ text: STANICE.karty[id].name, kind: 'část vesmírné stanice', n: norm(STANICE.karty[id].name + ' stanice ISS'), run: () => { goKap(st); when(() => !tr && L.id === 'stanice' && STN.state === 2, () => cardAt(STN.cards[id], 5)); } });
    for (const [id, wp, , short] of INT_ITEMS) if ((STANICE.uvnitr || {})[id]) findFixed.push({ text: STANICE.uvnitr[id].name, kind: 'uvnitř vesmírné stanice', n: norm(STANICE.uvnitr[id].name + ' ' + short + ' stanice ISS'), run: () => { if (kapI !== st) goKap(st); when(() => !tr && kapI === st, () => { go(LV.findIndex(l => l.id === 'uvnitr')); when(() => !tr && L.id === 'uvnitr' && INT.state === 2, () => { intGo(wp); INT.items[id](); }); }); } });
  }
  for (const t of topicIdx) findFixed.push({ text: t.title.split(':')[0], kind: t.kap ? 'průvodce kapitolou' : 'článek s průvodcem', img: t.img ? ROOT + t.img : '', n: norm((TOPIC_WORDS[t.slug] || '') + ' ' + t.title), run: () => openTopic(t.slug) });
}
findList = () => { const l = findListT(); findTopics(); return l; };
addEventListener('popstate', () => routeTopics(false));
[['layB', 'Vrstvy'], ['setB', 'Nastavení'], ['gamesB', 'Hry'], ['zin', 'Blíž'], ['center', 'Výchozí'], ['zout', 'Dál']].forEach(([id, t]) => { if ($('#' + id)) $('#' + id).dataset.cap = t; });
$('#brand').onclick = e => { e.preventDefault(); closeTopic(); openIntro(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !tour && topic) closeTopic(); });
routeTopics(false);
