// Vrstvy: co je v kterém pohledu zapnuté, panel na přepínání, roční období na Zemi, atmosféra v průřezu. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
/* ---------- panel vrstev ---------- */
// stav vrstev (lay) je v 01-zaklad.js; tady je jen, které vrstvy patří ke kterému pohledu
const EARTH_LAYS = [['mraky', 'Oblačnost'], ['iss', 'Vesmírná stanice'], ['rok', 'Roční období']];
const LAY_VIEWS = {
  zeme: EARTH_LAYS, mesic: EARTH_LAYS, rez: [['atmo', 'Atmosféra'], ['mraky', 'Oblačnost']],
  mapa: [['staty', 'Jména států'], ['mesta', 'Města'], ['regiony', 'Kraje a regiony'], ['reky', 'Řeky a jezera'], ['hory', 'Hory a pohoří'], ['more', 'Moře a ostrovy']],
  obloha: [['souhvezdi', 'Čáry souhvězdí'], ['jmenaS', 'Jména souhvězdí'], ['hvezdy', 'Jména hvězd']],
  soustava: [['drahy', 'Dráhy'], ['pas', 'Pás asteroidů']],
  pocasi: [['staty', 'Jména států'], ['mesta', 'Města'], ['more', 'Moře a ostrovy'], ['hory', 'Hory a pohoří']], // kapitola Počasí a podnebí nad mapou: jen jmenovky, datové vrstvy má na kartě
};
function setLay(key, on) {
  lay[key] = on ? 1 : 0;
  if (key === 'rok') seasonsToggled();
  applyLay(); layPanel();
}
function applyLay() { // promítne stav vrstev do scény; mapa a jmenovky si lay čtou samy každý snímek
  cloudOn.value = lay.mraky; issTilt.visible = false; seasonG.visible = subSun.visible = !!lay.rok;
  airG.visible = !!lay.atmo; airClouds.visible = !!(lay.atmo && lay.mraky);
  gPath.visible = !!lay.drahy; belt.visible = !!lay.pas;
}
function layPanel() { // zaškrtávátka pro právě otevřený pohled; Popisky jsou ve všech
  const top = [];
  if (L.id === 'mapa' && !quiz && !wx.on) { // podklad mapy jako přepínač nahoře, pod ním barvy států nebo 3D terén
    const seg2 = document.createElement('div'); seg2.className = 'seg';
    seg2.append(pill('Státy', () => pickMode('staty'), mapMode === 'staty'), pill('Příroda', () => pickMode('priroda'), mapMode === 'priroda'));
    top.push(seg2);
    if (mapMode === 'staty') top.push(themeSelect());
    else { const l = document.createElement('label'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = tiltOn; c.id = 'tilt3d'; c.onchange = () => set3d(c.checked); l.append(c, ' 3D terén'); top.push(l); if (tiltOn) { const r = document.createElement('div'); r.className = 'seg'; r.append(pill('↺ Otočit', () => turn3d(-1)), pill('Otočit ↻', () => turn3d(1))); top.push(r); } }
  }
  $('#laysB').replaceChildren(...top, ...(LAY_VIEWS[wx.on ? 'pocasi' : L.id] || []).filter(([key]) => !(key === 'rok' && (L.id === 'mesic' || inOrb())) && !(key === 'iss' && L.id === 'mesic')).map(([key, name]) => { // roční období mají vlastní pohled, u drah družic a Měsíce jen matou
    const l = document.createElement('label'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!lay[key]; c.dataset.lay = key;
    c.onchange = () => setLay(key, c.checked); l.append(c, ' ' + name); return l;
  }));
}
function pickMode(mode) { // přepnutí podkladu mapy nastaví vrstvy, které k němu patří; pak si je každý doladí sám
  lay.staty = lay.mesta = lay.regiony = mode === 'staty' ? 1 : 0; lay.hory = mode === 'priroda' ? 1 : 0;
  setMapMode(mode); layPanel();
}

/* ---------- roční období jako vrstva na Zemi: rovnoběžky, které je vysvětlují, a místo, kde je Slunce v nadhlavníku ---------- */
const seasonG = new THREE.Group(), seasonTurn = new THREE.Group(); tilt.add(seasonG); seasonG.add(seasonTurn);
const PARALLELS = [['Severní polární kruh', 66.56, 0x8fd0ff], ['Obratník Raka', 23.44, 0xffb347], ['Rovník', 0, 0xffffff], ['Obratník Kozoroha', -23.44, 0xffb347], ['Jižní polární kruh', -66.56, 0x8fd0ff]];
const parallelMarks = PARALLELS.map(([name, la, color]) => {
  const r = Math.cos(rad(la)) * 1.004, y = Math.sin(rad(la)) * 1.004, pts = [];
  for (let i = 0; i < 128; i++) pts.push(V(Math.cos(i / 128 * TAU) * r, y, Math.sin(i / 128 * TAU) * r));
  seasonG.add(loop(pts, color));
  const o = new THREE.Object3D(); o.position.set(0, y * 1.02, r * 1.02); seasonTurn.add(o); return [name, o]; // jmenovka sedí na kružnici, seasonTurn ji drží na straně ke kameře
});
const subSun = new THREE.Mesh(new THREE.SphereGeometry(.022, 12, 8), basic(0xffe14d)); subSun.position.copy(SUN_DIR).multiplyScalar(1.012); gE.add(subSun);
parallelMarks.forEach(([name, o]) => label(name, o, 0, () => L.group === gE && lay.rok && front(o, earth), null, 'sky'));
label('Slunce v nadhlavníku', subSun, .03, () => L.group === gE && lay.rok && front(subSun, earth), null, 'star');
const seasonNow = () => SEASONS[Math.floor((((days - 171.35) / 365.2422) % 1 + 1) % 1 * 4)];
function seasonsToggled() {
  $('#speed').value = lay.rok ? 6 : L.def; // po týdnech je vidět, jak Slunce putuje mezi obratníky
  if (!lay.rok) { if (info && info.season) goBack(); return; }
  showInfo({ name: 'Roční období', season: true, txt: LV[lv('rok')].txt, facts: FACTS.rok, wiki: { t: 'Roční období' },
    note: 'Čáry na Zemi jsou rovník, obratníky a polární kruhy. Žlutá tečka ukazuje místo, kde je Slunce v poledne přesně nad hlavou, během roku putuje mezi obratníky. Za polárním kruhem je v létě Slunce vidět celý den a v zimě vůbec. Čas běží po týdnech a Země se ukazuje vždy v poledne našeho času.',
    chips: [['Oběh Země kolem Slunce', () => go(lv('rok'))]], chipsTitle: 'Jiný pohled' });
}
function stepSeasons() { // jmenovky rovnoběžek se drží na boku přivráceném ke kameře
  if (!lay.rok || L.group !== gE) return;
  const c = seasonG.worldToLocal(t1.copy(camera.position)); seasonTurn.rotation.y = Math.atan2(c.x, c.z) + rad(50);
}

/* ---------- karty vrstev atmosféry (výseč je v 07-rez-obloha.js) ---------- */
const AIR_NOTE = 'Výseč není v měřítku. Ve skutečném poměru by celá atmosféra po hranici vesmíru byla tenčí než čára, kterou je Země na obrázku obtažená.';
Object.assign(INFO, {
  Troposfera: { name: 'Troposféra', txt: 'Nejnižší vrstva atmosféry, ve které žijeme. Je v ní většina vzduchu a skoro všechna vodní pára, proto se tu odehrává počasí: mraky, déšť, vítr i bouřky. S výškou v ní teplota klesá.', note: AIR_NOTE, facts: [['Sahá do výšky', '8 km u pólů, až 18 km nad rovníkem'], ['Teplota nahoře', 'kolem −55 °C'], ['Létají tu', 'dopravní letadla, v 10 až 12 km']], wiki: { t: 'Troposféra' } },
  Stratosfera: { name: 'Stratosféra', txt: 'Klidná vrstva bez počasí. Leží v ní ozonová vrstva, která pohlcuje většinu ultrafialového záření ze Slunce. Proto tu teplota s výškou stoupá.', note: AIR_NOTE, facts: [['Sahá do výšky', 'asi 50 km'], ['Ozonová vrstva', 'hlavně 15 až 35 km'], ['Létají tu', 'meteorologické balony']], wiki: { t: 'Stratosféra' } },
  Mezosfera: { name: 'Mezosféra', txt: 'Nejchladnější místo na Zemi je vysoko nad námi. V téhle vrstvě shoří většina meteorů, které pak vidíme jako padající hvězdy.', note: AIR_NOTE, facts: [['Sahá do výšky', 'asi 85 km'], ['Teplota nahoře', 'až −90 °C']], wiki: { t: 'Mezosféra' } },
  Termosfera: { name: 'Termosféra', txt: 'Vzduch je tu tak řídký, že by se tu už nedalo dýchat ani létat letadlem. Vzniká tu polární záře a obíhá tudy Mezinárodní vesmírná stanice. Ve výšce 100 km leží dohodnutá hranice vesmíru.', note: AIR_NOTE, facts: [['Sahá do výšky', 'asi 600 km'], ['Hranice vesmíru', '100 km (Kármánova hranice)'], ['Vesmírná stanice', 'asi 400 km']], wiki: { t: 'Termosféra' } },
  Exosfera: { name: 'Exosféra', txt: 'Vnější okraj atmosféry. Jednotlivé atomy a molekuly tu létají tak daleko od sebe, že se skoro nesrážejí, a některé unikají do vesmíru. Ostrou horní hranici nemá.', note: AIR_NOTE, facts: [['Začíná ve výšce', 'asi 600 km'], ['Přechází do vesmíru', 'kolem 10 000 km']], wiki: { t: 'Exosféra' } },
});

/* ---------- nastavení: datum a čas, výchozí místo ---------- */
// Výchozí místo je bod, pro který se počítá den a noc a obloha. Bez nastavení je to střed Česka. Volba zůstává jen v prohlížeči (localStorage), nikam se neposílá.
const HOME0 = HOME.slice(); let homeName = '';
function setHome(lat, lon, name, keep) {
  HOME[0] = lat; HOME[1] = lon; homeName = name || '';
  homes.forEach(m => m.position.copy(latLon(lat, lon)).multiplyScalar(m.userData.r));
  homeLabels.forEach(l => { l.el.textContent = homeName; l.w = 0; });
  $('#homeNow').textContent = homeName ? 'Teď: ' + homeName : 'Teď: střed Česka';
  $('#homeOff').hidden = !homeName; $('#homeQ').value = ''; $('#homeHits').replaceChildren();
  if (keep !== false) try { homeName ? localStorage.setItem('domov', JSON.stringify([lat, lon, homeName])) : localStorage.removeItem('domov'); } catch (e) { /* bez úložiště platí volba jen do zavření stránky */ }
}
// jmenovka u červené tečky je vidět jen s vlastním místem a nese jeho jméno
const homeLabels = [[home, .03, () => L.group === gE && !!homeName && front(home, earth)], [yHome, .08, () => L.id === 'rok' && !!homeName && front(yHome, yEarth)]].map(([o, r, show]) => { label(' ', o, r, show, tip('Doma'), 'home'); return labels[labels.length - 1]; });
$('#homeQ').oninput = () => {
  const n = norm($('#homeQ').value.trim()); if (n.length < 2) return $('#homeHits').replaceChildren();
  loadGeo().then(() => { // města se hledají ve jménech mapy
    if (norm($('#homeQ').value.trim()) !== n) return;
    const hits = mapPool.filter(m => (m.kind === 'město' || m.kind === 'hlavní město') && (m.n || (m.n = norm(m.text))).startsWith(n)).slice(0, 6);
    $('#homeHits').replaceChildren(...hits.map(m => { const b = document.createElement('button'), s = document.createElement('small'); b.textContent = m.text; s.textContent = m.sub; b.append(s); b.onclick = () => setHome(m.lat, m.lon, m.text); return b; }));
  }).catch(() => {});
};
$('#homeQ').onkeydown = e => e.stopPropagation(); // psaní nesmí spouštět klávesové zkratky
$('#homeOff').onclick = () => setHome(HOME0[0], HOME0[1], '');
const panels = { layB: '#lays', setB: '#sets' }; // vpravo je vždy otevřený nejvýš jeden panel
// panel se zavře ťuknutím mimo něj, klávesou Esc i přechodem do jiné kapitoly, scéna má zůstat volná
const panelsOff = () => { for (const k in panels) if (!$(panels[k]).hidden) { $(panels[k]).hidden = true; $('#' + k).setAttribute('aria-expanded', false); } };
addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest(Object.values(panels).join(',') + ',' + Object.keys(panels).map(k => '#' + k).join(','))) panelsOff(); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape') panelsOff(); });
for (const id in panels) $('#' + id).onclick = () => { for (const k in panels) { const open = k === id && $(panels[k]).hidden; $(panels[k]).hidden = !open; $('#' + k).setAttribute('aria-expanded', open); } };
try { const h = JSON.parse(localStorage.getItem('domov')); if (Array.isArray(h) && Number.isFinite(h[0]) && Number.isFinite(h[1])) setHome(h[0], h[1], String(h[2] || '').slice(0, 60), false); else setHome(HOME0[0], HOME0[1], '', false); } catch (e) { setHome(HOME0[0], HOME0[1], '', false); }
// co se ve které vrstvě atmosféry děje, rovnou ve výseči; ťuknutí otevře kartu vrstvy (údaje jsou na kartách)
[['letadla', 5.4, .25, 'Troposfera'], ['balony', 6.15, .5, 'Stratosfera'], ['ozonová vrstva', 6.45, -.4, 'Stratosfera'], ['tady shoří meteory', 7.3, .1, 'Mezosfera'],
  ['hranice vesmíru, 100 km', 7.8, -.5, 'Termosfera'], ['polární záře', 8.2, .5, 'Termosfera'], ['vesmírná stanice', 8.4, -.2, 'Termosfera']].forEach(([t, r, k, key]) => {
  const o = new THREE.Object3D(); o.position.copy(cutAt(r, k)); airG.add(o);
  label(t, o, 0, () => L.id === 'rez' && airG.visible && cutK < .5 && camera.position.distanceTo(controls.target) < 22, tip(key), 'sky pic'); labels[labels.length - 1].align = () => [-50, -50];
});
INFO.Kura.facts.push(['Nejhlubší vrt', '12 km, Kolský poloostrov']);
INFO.Troposfera.facts.push(['Nejvyšší hora', 'Mount Everest, 8,8 km']);
INFO.Mezosfera.facts.push(['Meteory shoří', 'většinou v 50 až 85 km']);
INFO.Termosfera.facts.push(['Polární záře', '100 až 300 km']);
applyLay();

/* ---------- kapitola Oběžná dráha: dráhy družic ve správném měřítku k Zemi (poloměr Země 6 371 km = 1); družice jsou zvětšené a jejich počty i rozmístění ilustrační ---------- */
const orbG = new THREE.Group(), geoG = new THREE.Group(); tilt.add(orbG); earth.add(geoG); orbG.visible = geoG.visible = false;
const ORB_R = km => 1 + km / 6371, orbTurn = [], orbMarks = {};
const orbDot = (pos, color, size) => points(pos, new THREE.PointsMaterial({ size, map: glowTex, color, transparent: true, depthWrite: false }));
const orbMark = (key, parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); orbMarks[key] = o; };
{
  // geostacionární družice: nad rovníkem, jsou přichycené k Zemi, takže se točí s ní
  const g = [], R = ORB_R(35786); for (let i = 0; i < 36; i++) g.push(Math.cos(i / 36 * TAU) * R, 0, Math.sin(i / 36 * TAU) * R);
  geoG.add(orbDot(g, 0xffd27a, .38)); orbG.add(ring(R, 0x8a6a2a));
  // tři družice mají čáru k místu na rovníku, nad kterým visí; čára se točí se Zemí, takže je vidět, že družice nad tím místem zůstává
  for (const i of [3, 15, 27]) { const a = i / 36 * TAU, c = Math.cos(a), sn = Math.sin(a); geoG.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(c, 0, sn), V(c * R, 0, sn * R)]), new THREE.LineBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .7 })), orbDot([c * R, 0, sn * R], 0xfff2c4, .7)); } orbMark('geo', orbG, R * .5, 0, -R * .87);
  // navigační družice GPS: šest drah skloněných o 55°, v modelu na každé čtyři družice, oběh za půl dne
  for (let k = 0; k < 6; k++) {
    const node = new THREE.Group(), inc = new THREE.Group(), piv = new THREE.Group(), R2 = ORB_R(20200), p = [];
    node.rotation.y = k / 6 * TAU; inc.rotation.x = rad(55); node.add(inc); inc.add(ring(R2, 0x2f6f5a), piv); orbG.add(node);
    for (let i = 0; i < 4; i++) { const a = (i / 4 + k * .13) * TAU; p.push(Math.cos(a) * R2, 0, Math.sin(a) * R2); }
    piv.add(orbDot(p, 0x8ff0c8, .32)); orbTurn.push([piv, .4986]);
    if (!k) orbMark('nav', inc, R2 * .77, 0, R2 * .64);
  }
  // nízké dráhy: roj družic do 2 000 km nad zemí, oblet kolem hodiny a půl
  for (let k = 0; k < 10; k++) {
    const piv = new THREE.Group(), sp = new THREE.Group(), p = []; piv.rotation.set(Math.random() * TAU, Math.random() * TAU, 0); piv.add(sp); orbG.add(piv);
    for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, R3 = ORB_R(300 + Math.random() * 1200); p.push(Math.cos(a) * R3, gauss() * .03, Math.sin(a) * R3); }
    sp.add(orbDot(p, 0xbfe4ff, .07)); orbTurn.push([sp, .066 + k * .003]);
  }
  orbMark('leo', orbG, 0, 1.3, 0);
}
const ORB_INFO = {
  leo: { name: 'Nízké oběžné dráhy', txt: 'Nejblíž Zemi, do výšky 2 000 km, létá většina družic. Patří sem i Mezinárodní vesmírná stanice. Zemi tu družice obletí zhruba za hodinu a půl až dvě.', note: 'Družice v modelu jsou zvětšené a je jich mnohem míň než doopravdy.', facts: [['Výška', 'do 2 000 km nad zemí'], ['Vesmírná stanice', 'asi 400 km'], ['Jeden oblet stanice', 'asi 90 minut']] },
  nav: { name: 'Navigační družice', txt: 'Podle signálů z těchhle družic pozná telefon nebo navigace v autě, kde právě je. Americký systém se jmenuje GPS, evropský Galileo.', note: 'Model ukazuje dráhy systému GPS: šest drah skloněných k rovníku o 55 stupňů.', facts: [['Výška družic GPS', 'asi 20 200 km'], ['Jeden oběh družice GPS', 'necelých 12 hodin'], ['Výška družic Galileo', '23 222 km']] },
  geo: { name: 'Geostacionární dráha', txt: 'V téhle výšce nad rovníkem oběhne družice Zemi přesně za dobu, za kterou se Země jednou otočí. Ze Země proto vypadá, že visí pořád nad stejným místem. Hodí se to pro televizní vysílání a pro družice, které sledují počasí.', note: 'Tři družice mají čáru k místu na rovníku, nad kterým visí. Pusť čas a sleduj je: točí se spolu se Zemí a čára pořád míří na stejné místo.', facts: [['Výška', '35 786 km nad rovníkem'], ['Jeden oběh', '23 hodin 56 minut']] },
};
const orbIss = () => { flyTo = home0(); showInfo(Object.assign(issCard(false), { note: INFO.ISS.note })); };
const ORBIT_CARD = { name: 'Družice kolem Země', txt: 'Kolem Země obíhá přes 17 000 fungujících družic. Většina létá nízko, do 2 000 km nad zemí, stejně jako vesmírná stanice. Navigační družice obíhají ve výšce kolem 20 000 km. Nejdál z nich je kroužek družic, které visí pořád nad stejným místem na Zemi.',
  note: 'Dráhy jsou ve správném měřítku k Zemi. Družice jsou zvětšené a je jich v modelu mnohem míň než doopravdy. Měsíc tu chybí schválně: byl by devětkrát dál než vnější kroužek.',
  facts: [['Vesmírná stanice', 'asi 400 km nad zemí'], ['Navigační družice GPS', 'asi 20 200 km'], ['Geostacionární dráha', '35 786 km'], ['Měsíc', '384 400 km']],
  chipsTitle: 'Co tu najdeš', chips: [['Vesmírná stanice', orbIss], ...Object.keys(ORB_INFO).map(k => [ORB_INFO[k].name, () => showInfo(ORB_INFO[k])]), ['Jak se sem raketa dostane', () => openTopic('start-rakety')]] };
// pojmenované družice (data/druzice.js, ověřené údaje): každá má dráhu ve skutečné výšce a sklonu a tečku, která obíhá skutečnou dobou; geostacionární visí nad svým poledníkem
const SAT_COL = { 'lidé': 0xff8a5c, 'věda': 0xc9a6ff, 'internet': 0x7fd0ff, 'pozorování Země': 0x9be37a, 'navigace': 0x8ff0c8, 'počasí': 0xffd27a, 'televize': 0xffb0d8 };
const SATS = window.DRUZICE && DRUZICE.druzice || [];
const satCard = s => ({ name: s.title, txt: s.txt, facts: s.facts, sat: s.id, note: s.geo != null ? 'Družice je zvětšená. Visí nad rovníkem na ' + String(Math.abs(s.geo)).replace('.', ',') + '° ' + (s.geo < 0 ? 'západní' : 'východní') + ' délky a točí se spolu se Zemí.' : 'Dráha je ve správné výšce a sklonu, družice je zvětšená. Kde přesně na dráze právě je, model neukazuje.' });
SATS.forEach((s, k) => {
  if (s.id === 'iss' || s.id === 'gps') return; // stanice a dráhy GPS už ve scéně jsou
  const col = SAT_COL[s.kind] || 0xffffff, mark = new THREE.Object3D();
  if (s.geo != null) { mark.position.copy(latLon(0, s.geo)).multiplyScalar(ORB_R(35786)); geoG.add(mark, orbDot(mark.position.toArray(), col, .9), new THREE.Line(new THREE.BufferGeometry().setFromPoints([latLon(0, s.geo), mark.position]), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: .7 }))); }
  else { const node = new THREE.Group(), inc = new THREE.Group(), piv = new THREE.Group(), R = ORB_R(s.km); node.rotation.y = k * 1.3; inc.rotation.x = rad(s.inc); node.add(inc); inc.add(ring(R, col), piv); orbG.add(node); mark.position.set(R, 0, 0); piv.rotation.y = k * 2.1; piv.add(mark, orbDot([R, 0, 0], col, s.km < 2000 ? .16 : .5)); orbTurn.push([piv, s.min / 1440]); }
  label(s.name, mark, 0, () => orbG.visible && camD < 40 && (s.km > 2000 || camD < 6), () => showInfo(satCard(s)), 'sky'); // jména družic těsně u Země až po přiblížení, jinak by se slila
});
if (window.DRUZICE) {
  const D = DRUZICE, by = id => SATS.find(s => s.id === id);
  if (D.prehled) { ORBIT_CARD.txt = D.prehled.txt; ORBIT_CARD.facts = D.prehled.facts.concat(ORBIT_CARD.facts); }
  if (by('gps')) Object.assign(ORB_INFO.nav, { txt: by('gps').txt, facts: by('gps').facts });
  ORBIT_CARD.note = 'Dráhy jsou ve správném měřítku k Zemi, družice jsou zvětšené a je jich v modelu mnohem míň než doopravdy. Přibliž si Zemi a uvidíš jména družic na nízkých drahách. Měsíc je tu jen kulisa: ve stejném měřítku by byl devětkrát dál než vnější kroužek.';
  ORBIT_CARD.chips = [['Vesmírná stanice', orbIss], ...SATS.filter(s => s.id !== 'iss' && s.id !== 'gps').map(s => [s.name, () => showInfo(satCard(s))]), ...Object.keys(ORB_INFO).map(k => [ORB_INFO[k].name, () => showInfo(ORB_INFO[k])])].concat(D.smeti ? [[D.smeti.title, () => showInfo({ name: D.smeti.title, txt: D.smeti.txt, facts: D.smeti.facts, note: 'Smetí model neukazuje.' })]] : [], [['Jak se sem raketa dostane', () => openTopic('start-rakety')]]);
}
// co která barva a čára ve scéně znamená
const ORB_LEGEND = [['#bfe4ff', 'drobné tečky u Země: družice na nízkých drahách'], ['#8ff0c8', 'zelené kruhy: dráhy navigačních družic'], ['#ffd27a', 'zlatý kruh: geostacionární dráha, družice visí nad jedním místem'], ['#ff8a5c', 'stanice s lidmi'], ['#c9a6ff', 'vědecké družice'], ['#7fd0ff', 'internet'], ['#9be37a', 'pozorování Země'], ['#ffb0d8', 'televize']];
[['leo', 'Nízké dráhy, do 2 000 km'], ['nav', 'Navigační družice, 20 200 km'], ['geo', 'Geostacionární dráha, 35 786 km']].forEach(([k, t]) => label(t, orbMarks[k], 0, () => orbG.visible && camD < 40, () => showInfo(ORB_INFO[k]), 'sky')); // z dálky u Měsíce by se jmenovky drah slily do hromádky
const inOrb = () => KAP[kapI].slug === 'obezna-draha' && L.id === 'zeme';
// v kapitole Oběžná dráha jsou vidět dráhy družic a Měsíc se schová, v měřítku drah by byl daleko mimo záběr
function orbSync() { const on = inOrb(); home.visible = KAP[kapI].slug === 'domov'; // červená tečka domova patří jen do kapitoly Domov
  iss.scale.setScalar(on ? 2.6 : 1); orbG.visible = geoG.visible = on; moonRing.visible = !on; $('#moonView').hidden = L.group !== gE || on; }
function stepOrb(turn) { if (orbG.visible) for (const [g, T] of orbTurn) g.rotation.y += turn(T, 1.2); }

/* ---------- start rakety ve výseči atmosféry: raketa stoupá po ose výseče do zadané výšky, na oběžné dráze letí do strany ---------- */
// výška v km -> poloměr ve výseči; vrstvy nejsou v měřítku, proto po úsecích podle hranic vrstev
const CUT_KM = [[0, 4.8], [12, 5.8], [50, 6.8], [85, 7.7], [600, 8.8], [10000, 10]];
const cutR = km => { let i = 1; while (i < CUT_KM.length - 1 && km > CUT_KM[i][0]) i++; const [a, ra] = CUT_KM[i - 1], [b, rb] = CUT_KM[i]; return ra + (rb - ra) * Math.min(1, Math.max(0, (km - a) / (b - a))); };
console.assert(Math.abs(cutR(100) - 7.732) < .01 && cutR(0) === 4.8 && cutR(12) === 5.8, 'cutR: výšky ve výseči');
const rocket = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, map: canvasTex((g, s) => {
  const f = g.createLinearGradient(0, s * .68, 0, s); f.addColorStop(0, '#fff3b0'); f.addColorStop(.4, '#ff9a2e'); f.addColorStop(1, 'rgba(255,90,20,0)'); // plamen
  g.fillStyle = f; g.beginPath(); g.moveTo(s * .42, s * .68); g.lineTo(s * .58, s * .68); g.lineTo(s * .5, s); g.fill();
  g.fillStyle = '#e8473c'; g.beginPath(); g.moveTo(s * .4, s * .5); g.lineTo(s * .28, s * .72); g.lineTo(s * .4, s * .68); g.fill(); g.beginPath(); g.moveTo(s * .6, s * .5); g.lineTo(s * .72, s * .72); g.lineTo(s * .6, s * .68); g.fill(); // křidélka
  g.fillStyle = '#f4f6fb'; g.beginPath(); g.moveTo(s * .5, s * .04); g.quadraticCurveTo(s * .62, s * .2, s * .6, s * .34); g.lineTo(s * .6, s * .7); g.lineTo(s * .4, s * .7); g.lineTo(s * .4, s * .34); g.quadraticCurveTo(s * .38, s * .2, s * .5, s * .04); g.fill(); // trup
  g.fillStyle = '#3a8fd6'; g.beginPath(); g.arc(s * .5, s * .32, s * .055, 0, TAU); g.fill();
}) }));
rocket.scale.set(.95, .95, 1); rocket.renderOrder = 5; rocket.visible = false; airG.add(rocket);
const rocketTrail = new THREE.Line(new THREE.BufferGeometry().setFromPoints([cutAt(4.8, 0), cutAt(4.8, 0)]), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })); rocketTrail.position.z = .02; rocketTrail.visible = false; airG.add(rocketTrail);
let rocketKm = 0, rocketTo = 0, rocketOrbit = false, rocketK = 0;
// průvodce: doletí do výšky; orbit = na dráze letí do strany kolem Země
function rocketFly(km, orbit) { if (!rocket.visible) { rocketKm = 0; rocketK = 0; } rocket.visible = rocketTrail.visible = true; rocketTo = km; rocketOrbit = !!orbit; if (!lay.atmo) setLay('atmo', 1); }
function rocketOff() { rocket.visible = rocketTrail.visible = false; rocketOrbit = false; }
function stepRocket(dt) {
  if (!rocket.visible) return;
  rocketKm += (rocketTo - rocketKm) * Math.min(1, dt * .9);
  rocketK = rocketOrbit && Math.abs(rocketTo - rocketKm) < 5 ? (rocketK + dt * .22 + .9) % 1.8 - .9 : rocketK * (1 - Math.min(1, dt * 3)); // na dráze přelétá výsečí pořád dokola
  const r = cutMapR(cutR(rocketKm)); rocket.position.copy(cutAt(r, rocketK)).setZ(.06);
  rocket.material.rotation = (cutFlat ? -Math.PI / 2 : 0) + (rocketOrbit && Math.abs(rocketTo - rocketKm) < 5 ? -Math.PI / 2 - CUT_A * rocketK : 0);
  const p = rocketTrail.geometry.attributes.position; p.setXYZ(1, 0, r, 0); p.needsUpdate = true; rocketTrail.visible = !(rocketOrbit && Math.abs(rocketTo - rocketKm) < 5);
}

/* ---------- skutečná vzdálenost Měsíce: model má Měsíc blízko, tlačítko ho odsune na 30 průměrů Země ---------- */
const MOON_ORB = (13 / MOON_D - 1) / (60.3 / MOON_D - 1), MOON_REAL = 60.3 / MOON_D, moonMarks = []; let moonFar = false, moonK = 0;
const MOON_FAR_CARD = { name: 'Skutečná vzdálenost Měsíce', txt: 'Takhle daleko je Měsíc doopravdy. Mezi Zemi a Měsíc by se vešlo třicet Zemí vedle sebe. I světlu trvá cesta přes sekundu.', note: 'Velikost Země a Měsíce i jejich vzdálenost jsou teď ve stejném měřítku.', facts: [['Průměrná vzdálenost', '384 400 km'], ['Světlo ji uletí', 'asi za 1,3 sekundy'], ['Raketou (Apollo)', '3 dny']], onClose: () => { if (moonFar) toggleMoonFar(); } };
function toggleMoonFar() {
  if (ecl) endEclipse(); unfocus(); moonFar = !moonFar;
  if (moonFar) { showInfo(MOON_FAR_CARD); flyTo = { pos: V(0, 55, 150), target: V() }; } else { if (info === MOON_FAR_CARD) { info = null; card(baseCard()); $('#back').hidden = true; } flyTo = home0(); acts(); }
}
function stepMoonFar(dt) {
  // u drah družic je Měsíc jen kulisa kus za vnějším kroužkem; ve skutečném měřítku by byl devětkrát dál a skoro neviditelný
  const to = moonFar && L.id === 'mesic' ? 1 : inOrb() ? MOON_ORB : 0; if (moonK === to) return;
  moonK += (to - moonK) * Math.min(1, dt * 1.4); if (Math.abs(to - moonK) < .002) moonK = to;
  const f = 1 + (MOON_REAL - 1) * moonK; farSun.visible = moonK < .2; moon.position.x = MOON_D * f; moonRing.scale.setScalar(f); moonMarks.forEach(([o, p]) => o.position.copy(p).multiplyScalar(f));
}

/* ---------- skutečný poměr vrstev Země: výseč je roztažená, tlačítko ji smrští na skutečné tloušťky ---------- */
// [poloměr ve výseči, skutečný poloměr ve stejných jednotkách (povrch = 4,8)]; atmosféra je nakreslená do výšky 2 000 km
const CUT_REAL = [[0, 0], [1.2, .92], [2.6, 2.63], [4.2, 4.777], [4.8, 4.8], [5.8, 4.809], [6.8, 4.838], [7.7, 4.864], [8.8, 5.252], [10, 6.31]];
let cutReal = false, cutK = 0;
const cutMapR = r => { let i = 1; while (i < CUT_REAL.length - 1 && r > CUT_REAL[i][0]) i++; const [a, ra] = CUT_REAL[i - 1], [b, rb] = CUT_REAL[i]; return r + (ra + (rb - ra) * (r - a) / (b - a) - r) * cutK; };
// střed každé vrstvy na ose výseče: tam se po ťuknutí na vrstvu ukáže kroužek
layerMarks.forEach(([, o]) => { o.userData.mid = new THREE.Object3D(); o.userData.mid.position.copy(cutAt(o.position.length(), 0)); o.parent.add(o.userData.mid); });
const cutParts = []; // [objekt nebo geometrie, původní souřadnice]
cutG.traverse(o => {
  if (o === rocket || o === rocketTrail || o === cutG || o === airG || o === airClouds) return;
  if (o.geometry && (o.isMesh || o.isLine) && !o.isSprite) cutParts.push([o.geometry, Float32Array.from(o.geometry.attributes.position.array)]);
  else cutParts.push([o, o.position.clone()]);
});
function applyCut() {
  for (const [o, p] of cutParts) {
    if (o.isBufferGeometry) { const a = o.attributes.position; for (let i = 0; i < a.count; i++) { const x = p[i * 3], y = p[i * 3 + 1], r = Math.hypot(x, y), k = r > 1e-6 ? cutMapR(r) / r : 1; a.setXY(i, x * k, y * k); } a.needsUpdate = true; o.computeBoundingSphere(); }
    else { const r = Math.hypot(p.x, p.y), k = r > 1e-6 ? cutMapR(r) / r : 1; o.position.set(p.x * k, p.y * k, p.z); }
  }
}
function stepCut(dt) { const to = cutReal ? 1 : 0; if (cutK === to) return; cutK += (to - cutK) * Math.min(1, dt * 1.6); if (Math.abs(to - cutK) < .002) cutK = to; applyCut(); }
const CUT_REAL_CARD = { name: 'Skutečný poměr vrstev', txt: 'Takhle tlusté jsou vrstvy doopravdy. Kůra, po které chodíme, a vzduch, který dýcháme, jsou jen tenká slupka. Skoro celou Zemi tvoří plášť a jádro.', note: 'Atmosféra je tu nakreslená do výšky 2 000 km. Exosféra ve skutečnosti řídne ještě mnohem dál.', facts: [['Poloměr Země', '6 371 km'], ['Kůra pod pevninou', 'průměrně asi 30 km'], ['Počasí se odehrává', 'do výšky asi 12 km'], ['Hranice vesmíru', '100 km']], onClose: () => { if (cutReal) toggleCutReal(); } };
function toggleCutReal() { cutReal = !cutReal; if (cutReal) showInfo(CUT_REAL_CARD); else { if (info === CUT_REAL_CARD) { info = null; card(baseCard()); $('#back').hidden = true; } acts(); } }
const CUT_THIN = new Set(['Kura', 'Troposfera', 'Stratosfera', 'Mezosfera']);
const thinMark = new THREE.Object3D(); thinMark.position.copy(cutAt(4.25, 0)); cutG.add(thinMark);
label('kůra a vzduch do 85 km: jen tahle tenká čára', thinMark, 0, () => L.id === 'rez' && cutK > .5, () => showInfo(CUT_REAL_CARD), 'sky pic'); labels[labels.length - 1].align = () => cutFlat ? [-100, -50] : [-50, 60];
