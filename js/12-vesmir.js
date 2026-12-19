// Vesmír navíc: vzdálené sondy, časová osa dobývání vesmíru, exoplanety. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
/* ---------- sondy na cestě ze sluneční soustavy ---------- */
// směr: ekliptikální délka a šířka v roce 2026 (přepočteno z rektascenze a deklinace), vzdálenost zaokrouhlená; v modelu stojí kousek za drahou Pluta, ve skutečnosti jsou mnohem dál
const PROBES = [
  ['Voyager 1', 255.9, 34.9, { name: 'Voyager 1', txt: 'Nejvzdálenější věc, kterou kdy lidé vyrobili. Odstartovala v roce 1977, proletěla kolem Jupiteru a Saturnu a v roce 2012 jako první opustila bublinu slunečního větru a vstoupila do mezihvězdného prostoru.',
    note: 'V kapitole Slunce a planety stojí v modelu hned za Kuiperovým pásem, ve skutečnosti je čtyřikrát dál než Pluto. Skutečné vzdálenosti uvidíš po ťuknutí na Okraj soustavy nahoře. Signál od ní letí k Zemi celý den.', facts: [['Start', '5. září 1977'], ['Daleko od Slunce', 'přes 170 au, skoro 26 miliard km'], ['Rychlost', 'asi 61 000 km/h'], ['Na palubě', 'Zlatá deska se zvuky a obrázky Země']], wiki: { t: 'Voyager 1' } }],
  ['Voyager 2', 290.5, -38.4, { name: 'Voyager 2', txt: 'Jediná sonda, která navštívila všechny čtyři obří planety: Jupiter, Saturn, Uran a Neptun. Uran a Neptun zblízka nikdo jiný nefotil. Od roku 2018 je taky v mezihvězdném prostoru.',
    note: 'V kapitole Slunce a planety stojí v modelu hned za Kuiperovým pásem, ve skutečnosti je víc než třikrát dál než Pluto. Skutečné vzdálenosti uvidíš po ťuknutí na Okraj soustavy nahoře.', facts: [['Start', '20. srpna 1977'], ['Daleko od Slunce', 'přes 140 au'], ['Navštívila', 'Jupiter, Saturn, Uran, Neptun']], wiki: { t: 'Voyager 2' } }],
  ['New Horizons', 294.5, .7, { name: 'New Horizons', txt: 'Sonda, která v roce 2015 jako první proletěla kolem Pluta a ukázala jeho povrch se srdcem z dusíkového ledu. Pak letěla dál do Kuiperova pásu.',
    note: 'V kapitole Slunce a planety stojí v modelu hned za drahou Pluta, ve skutečnosti je asi o dvě třetiny dál, než je Pluto od Slunce. Skutečné vzdálenosti uvidíš po ťuknutí na Okraj soustavy nahoře.', facts: [['Start', '19. ledna 2006'], ['U Pluta', '14. července 2015'], ['Daleko od Slunce', 'kolem 66 au']], wiki: { t: 'New Horizons' } }],
];
Object.assign(lay, { sondy: 1 }); LAY_VIEWS.soustava.push(['sondy', 'Vzdálené sondy']);
// sondy stojí za Kuiperovým pásem
const probeR = 60;
PROBES.forEach(([name, lon, lat, cardO]) => {
  // výška nad rovinou planet je poloviční, jinak by sondy v modelu visely nad soustavou
  const o = new THREE.Mesh(new THREE.OctahedronGeometry(.3), basic(0xd9e2ff)), b = rad(lat / 2), l = rad(lon);
  o.position.set(Math.cos(b) * Math.cos(l) * probeR, Math.sin(b) * probeR, -Math.cos(b) * Math.sin(l) * probeR); gOrb.add(o);
  const path = new THREE.Line(new THREE.BufferGeometry().setFromPoints([o.position.clone().multiplyScalar(.15), o.position.clone()]), new THREE.LineDashedMaterial({ color: 0x8d9bd6, dashSize: .8, gapSize: .6, transparent: true, opacity: .6 }));
  path.computeLineDistances(); gOrb.add(path); o.userData.path = path;
  cardO.obj = o; label(name, o, .35, () => inS() && !sizes && !!lay.sondy && (W > 700 || edge), () => cardAt(cardO, 18)); // na telefonu jen v kapitole Okraj soustavy, jinak je jmenovek moc
  PROBES.objs = (PROBES.objs || []).concat(o, path);
});

/* ---------- časová osa dobývání vesmíru ---------- */
const HISTORY = [
  ['1957', 'Sputnik 1', 'První umělá družice Země. Kovová koule s anténami obletěla Zemi zhruba za hodinu a půl a vysílala pípání, které chytali radioamatéři po celém světě.', '4. října 1957', 'Sputnik 1'],
  ['1957', 'Lajka', 'Fenka Lajka byla prvním živým tvorem na oběžné dráze. Start přežila, ale po několika hodinách zemřela, protože se kabina přehřála. S jejím návratem se nepočítalo.', '3. listopadu 1957', 'Lajka'],
  ['1961', 'Jurij Gagarin', 'První člověk ve vesmíru. V lodi Vostok 1 jednou obletěl Zemi, let trval 108 minut.', '12. dubna 1961', 'Jurij Gagarin'],
  ['1963', 'Valentina Těreškovová', 'První žena ve vesmíru. Za necelé tři dny obletěla Zemi 48krát.', '16. června 1963', 'Valentina Těreškovová'],
  ['1965', 'Alexej Leonov', 'První výstup do volného prostoru. Mimo loď strávil 12 minut a skafandr se mu nafoukl tak, že se do lodi sotva vrátil.', '18. března 1965', 'Alexej Leonov'],
  ['1969', 'Apollo 11', 'První lidé na Měsíci. Neil Armstrong a Buzz Aldrin prošli po povrchu, Michael Collins čekal na oběžné dráze. Celkem na Měsíci chodilo 12 lidí, naposledy v roce 1972.', '20. července 1969', 'Apollo 11'],
  ['1977', 'Voyager 1 a 2', 'Dvě sondy odstartovaly na cestu k obřím planetám. Dnes jsou nejdál ze všech lidských výrobků.', 'srpen a září 1977', 'Voyager 1'],
  ['1978', 'Vladimír Remek', 'První Čechoslovák ve vesmíru a zároveň první člověk ve vesmíru, který nebyl z USA ani ze Sovětského svazu. Strávil týden na stanici Saljut 6.', '2. března 1978', 'Vladimír Remek'],
  ['1990', 'Hubbleův dalekohled', 'Dalekohled na oběžné dráze nad atmosférou, která rozmazává obraz. Pomohl změřit, jak starý je vesmír. Jeho snímky se staly slavnými po celém světě.', '24. dubna 1990', 'Hubbleův vesmírný dalekohled'],
  ['1998', 'Mezinárodní vesmírná stanice', 'Začala stavba ISS, největší stavby ve vesmíru. Od listopadu 2000 se na ní posádky střídají bez přestávky.', '20. listopadu 1998', 'Mezinárodní vesmírná stanice'],
  ['2004', 'Cassini u Saturnu', 'Sonda Cassini začala obíhat Saturn a 13 let zkoumala jeho prstence a měsíce. Její výsadkový modul Huygens přistál na měsíci Titan.', '1. července 2004', 'Cassini-Huygens'],
  ['2012', 'Curiosity na Marsu', 'Vozítko velké jako auto přistálo na Marsu a zjistilo, že tam kdysi byla jezera vhodná pro život.', '6. srpna 2012', 'Mars Science Laboratory'],
  ['2014', 'Přistání na kometě', 'Modul Philae ze sondy Rosetta jako první přistál na jádru komety.', '12. listopadu 2014', 'Rosetta (sonda)'],
  ['2015', 'New Horizons u Pluta', 'První snímky Pluta zblízka. Ukázaly ledové hory a velké světlé srdce.', '14. července 2015', 'New Horizons'],
  ['2019', 'Odvrácená strana Měsíce', 'Čínská sonda Čchang-e 4 jako první přistála na straně Měsíce, kterou ze Země nikdy nevidíme.', '3. ledna 2019', 'Čchang-e 4'],
  ['2021', 'Perseverance a Webbův dalekohled', 'Vozítko Perseverance přistálo na Marsu a s ním první vrtulník na jiné planetě. Na konci roku odstartoval Webbův dalekohled, největší ve vesmíru.', '18. února a 25. prosince 2021', 'Vesmírný dalekohled Jamese Webba'],
  ['2024', 'Parker nejblíž Slunci', 'Sonda Parker Solar Probe proletěla jen 6,1 milionu km nad Sluncem, nejblíž ze všech lidských výrobků, rychlostí přes 690 000 km/h.', '24. prosince 2024', 'Parker Solar Probe'],
  ['2026', 'Artemis II', 'Čtyři astronauti obletěli Měsíc, první lidé u Měsíce po více než 53 letech. Doletěli dál od Země než kdokoli před nimi.', 'duben 2026', 'Artemis II'],
];
const histChips = () => HISTORY.map(e => [e[0] + ' · ' + e[1], () => showInfo({ name: e[1], txt: e[2], note: '', facts: [['Kdy', e[3]]], wiki: { t: e[4] }, chips: histChips(), chipsTitle: 'Časová osa' })]);

/* ---------- exoplanety: planety u jiných hvězd; údaje z archivu NASA, stav 27. 11. 2026 ---------- */
const EXO_COUNT = 6473, EXO_STARS = 4865, EXO_DATE = '27. 11. 2026';
// [jméno, vzdálenost v parsecích, poloměr v Zemích, oběh ve dnech, rok objevu, metoda, rovnovážná teplota K, článek, popis]
const EXO = [
  ['51 Pegasi b', 15.46, 14.1, 4.23, 1995, 'radiální rychlosti', 1329, '51 Pegasi b', 'První exoplaneta objevená u hvězdy podobné Slunci. Je to plynný obr, asi o polovinu lehčí než Jupiter, který obíhá svou hvězdu za čtyři dny. Objevitelé za ni dostali Nobelovu cenu.'],
  ['Proxima Centauri b', 1.3, 1.02, 11.18, 2016, 'radiální rychlosti', 218, 'Proxima Centauri b', 'Nejbližší známá exoplaneta. Obíhá nejbližší hvězdu po Slunci, je nejméně tak těžká jako Země a leží v pásmu, kde by mohla být tekutá voda.'],
  ['TRAPPIST-1 e', 12.43, .92, 6.1, 2017, 'tranzit', 250, 'TRAPPIST-1', 'Jedna ze sedmi planet velikosti Země u malé červené hvězdy TRAPPIST-1. Tři z nich leží v obyvatelné zóně.'],
  ['Kepler-452 b', 551.7, 1.63, 384.8, 2015, 'tranzit', 265, 'Kepler-452b', 'Planeta trochu větší než Země, která obíhá hvězdu podobnou Slunci za 385 dní. NASA ji nazvala větší a starší sestřenicí Země.'],
  ['K2-18 b', 38, 2.37, 32.9, 2015, 'tranzit', 284, 'K2-18b', 'Planeta větší než Země, v jejíž atmosféře Webbův dalekohled našel metan a oxid uhličitý.'],
  ['HD 209458 b', 48.3, 15.58, 3.52, 1999, 'radiální rychlosti', 1459, 'HD 209458 b', 'První exoplaneta, u které astronomové pozorovali přechod přes hvězdu a změřili složení atmosféry. Plyn se z ní odpařuje jako ocas komety.'],
  ['Kepler-186 f', 177.6, 1.17, 129.9, 2014, 'tranzit', 177, 'Kepler-186f', 'První objevená planeta velikosti Země v obyvatelné zóně jiné hvězdy.'],
];
const ly = pc => pc * 3.2616;
function exoCard(e) {
  const [name, pc, re, per, year, how, teq, wiki, txt] = e;
  return { name, txt, note: 'Údaje: NASA Exoplanet Archive. Teplota je odhad bez vlivu atmosféry.', wiki: { t: wiki }, chips: exoChips(), chipsTitle: 'Další exoplanety',
    facts: [['Vzdálenost', (ly(pc) < 10 ? dec1(ly(pc)) : num(Math.round(ly(pc)))) + ' světelných let'], [how === 'tranzit' ? 'Velikost' : 'Velikost, odhad z hmotnosti', dec1(re).replace('.', ',') + '× Země'], ['Jeden oběh', per < 10 ? dec1(per).replace('.', ',') + ' dne' : num(Math.round(per)) + ' dní'], ['Objevena', year + ', metodou ' + how], ['Teplota', 'asi ' + num(Math.round(teq - 273)) + ' °C']] };
}
const exoChips = () => EXO.map(e => [e[0], () => showInfo(exoCard(e))]);
const showExo = () => showInfo({ name: 'Exoplanety', txt: 'Planety, které obíhají kolem jiných hvězd než Slunce. První u hvězdy podobné Slunci našli astronomové v roce 1995, dnes jich známe tisíce. Většinu prozradí slabé zatemnění hvězdy, když planeta přechází před ní.',
  note: 'Počet je z archivu NASA ke dni ' + EXO_DATE + ' a stále roste.', wiki: { t: 'Exoplaneta' }, chips: exoChips(), chipsTitle: 'Zajímavé exoplanety',
  facts: [['Potvrzených exoplanet', num(EXO_COUNT)], ['U kolika hvězd', num(EXO_COUNT > 0 ? EXO_STARS : 0)], ['Objeveno přechodem před hvězdou', 'asi 74 %'], ['Objeveno kolísáním hvězdy', 'asi 19 %']] });
console.assert(Math.abs(4800 / EXO_COUNT - .74) < .01 && Math.abs(1204 / EXO_COUNT - .19) < .01, 'podíly metod objevu');

/* ---------- podmenu pro soustavu a galaxii: témata, která by se jinak v kartě ztratila ---------- */
const SUBS = {
  soustava: [['Planety', () => { setEdge(false); unfocus(); info = null; card(baseCard()); $('#back').hidden = true; }], ['Okraj soustavy', () => { quitModes(); setEdge(true); }], ['Kuiperův pás', () => { quitModes(); showInfo(INFO.Kuiper); }], ['Cesta do vesmíru', () => openJourney()]],
  galaxie: [['Mléčná dráha', () => { info = null; card(L); $('#back').hidden = true; }], ['Exoplanety', showExo]],
};
function subMenu() {
  const sub = $('#sub'), k = KAP[kapI], many = !!k.tabs, list = k.subs !== false && SUBS[L.id], on = L.id === 'slunce' ? 1 : 0; /* v pohledu Slunce dnes je zmáčknutá druhá položka nabídky */
  sub.querySelectorAll('.dyn').forEach(b => b.remove());
  sub.querySelectorAll('button').forEach(b => b.hidden = +b.dataset.kap !== kapI);
  if (list) list.forEach(([t, fn], k) => {
    const b = pill(t, () => { fn(); sub.querySelectorAll('.dyn').forEach(x => x.setAttribute('aria-pressed', x === b)); }, k === on); b.classList.add('dyn'); sub.append(b);
  });
  sub.hidden = !many && !list;
}

/* ---------- Kuiperův pás: ledová tělesa za Neptunem; v modelu mezi 40 a 54, Pluto v něm leží ---------- */
Object.assign(lay, { kuiper: 1 }); LAY_VIEWS.soustava.push(['kuiper', 'Kuiperův pás']);
const kuiper = (() => {
  const pos = [], col = [], c = new THREE.Color();
  for (let i = 0; i < 2600; i++) {
    const a = Math.random() * TAU, r = 40 + Math.random() * 14, y = (Math.random() - .5) * 4 * Math.random();
    pos.push(Math.cos(a) * r, y, Math.sin(a) * r); c.setHSL(.58, .25, .55 + Math.random() * .3); col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: .22, vertexColors: true, transparent: true, opacity: .8 }));
})();
gOrb.add(kuiper);
const kuiperMark = new THREE.Object3D(); kuiperMark.position.set(30, 0, 36); gOrb.add(kuiperMark);
INFO.Kuiper = { name: 'Kuiperův pás', txt: 'Za drahou Neptunu obíhá Slunce obrovský prstenec ledových těles, zbytků ze vzniku sluneční soustavy. Leží v něm i Pluto a další trpasličí planety. Odtud přilétá část komet.', note: 'Ještě mnohem dál je Oortův oblak, obří koule ledových těles, odkud přilétají komety s nejdelšími drahami. V modelu není, nevešel by se.',
  facts: [['Kde je', 'za Neptunem, asi 30 až 50 au od Slunce'], ['Z čeho je', 'led, prach a kamení'], ['Známá tělesa', 'Pluto, Haumea, Makemake, Arrokoth'], ['Navštívila ho', 'sonda New Horizons, Pluto v roce 2015, Arrokoth v roce 2019']], wiki: { t: 'Kuiperův pás' } };
label('Kuiperův pás', kuiperMark, .3, () => inS() && !sizes && !!lay.kuiper, () => showInfo(INFO.Kuiper));

/* ---------- kapitola Okraj soustavy: vzdálenosti od Slunce ve správném měřítku (1 au = DIST_U jednotek); Slunce a planety zůstávají zvětšené ---------- */
const DIST_U = .4, AU9 = [.387, .723, 1, 1.524, 5.203, 9.537, 19.19, 30.07, 39.48], PROBE_AU = [172, 144, 66], HELIO_R = 120 * DIST_U;
let distK = 0, distWas = -1;
// Okraj soustavy: režim kapitoly Slunce a planety se vzdálenostmi ve skutečném měřítku
let edge = false;
const inDist = () => edge && L.id === 'soustava' && !sizes && !game;
function setEdge(on) { if (edge === on) return; edge = on; unfocus(); info = null; card(baseCard()); $('#back').hidden = true; acts(); flyTo = on ? { pos: presetK(2.1), target: V() } : home0(); }
planets.forEach((p, i) => p.df = AU9[i] * DIST_U / p.R);
const distFar = () => distK > .5 && camera.position.distanceTo(controls.target) > 60; // z dálky se vnitřek soustavy slije, jmenovky drobností by se jen kupily
// hranice bubliny slunečního větru; ve skutečnosti to není přesná koule
const helio = new THREE.Group(); helio.visible = false; gOrb.add(helio);
helio.add(ring(HELIO_R, 0x5f8fe0), new THREE.Mesh(new THREE.SphereGeometry(HELIO_R, 48, 24), new THREE.MeshBasicMaterial({ color: 0x4a7bd0, transparent: true, opacity: .07, depthWrite: false, side: THREE.BackSide })));
const helioMark = new THREE.Object3D(); helioMark.position.set(-HELIO_R * .7, 0, HELIO_R * .7); helio.add(helioMark);
INFO.Helio = { name: 'Hranice slunečního větru', txt: 'Slunce do všech stran vysílá sluneční vítr, proud nabitých částic. Ten kolem celé soustavy vyfukuje obří bublinu, které se říká heliosféra. Na její hranici sluneční vítr končí a začíná mezihvězdný prostor.', note: 'Bublina ve skutečnosti není přesná koule, v modelu je zjednodušená.',
  facts: [['Voyager 1 ji překročil', 'v srpnu 2012'], ['Voyager 2 ji překročil', 'v listopadu 2018'], ['Jak daleko', 'asi 120 au od Slunce']], wiki: { t: 'Heliopauza' } };
label('Hranice slunečního větru, asi 120 au', helioMark, 0, () => inS() && helio.visible, () => showInfo(INFO.Helio), 'sky');
const EDGE_CARD = { name: 'Okraj soustavy', txt: 'Tady jsou vzdálenosti od Slunce ve správném měřítku. Planety se tísní u Slunce a Země je skoro u něj. Za Neptunem leží Kuiperův pás. Ještě dál je hranice bubliny slunečního větru, kterou už obě sondy Voyager překročily.',
  note: 'Slunce a planety jsou zvětšené, jinak by nebyly vidět. Oortův oblak, zásobárna komet, začíná mnohem dál. Voyager 1 k němu poletí ještě asi 300 let. Nejbližší hvězda je víc než 1 500krát dál než Voyager 1.',
  facts: [['Co je au', 'vzdálenost Země od Slunce, 150 milionů km'], ['Neptun', '30 au od Slunce'], ['Kuiperův pás', 'asi 30 až 50 au'], ['Hranice slunečního větru', 'asi 120 au'], ['Voyager 1', 'přes 170 au']],
  chipsTitle: 'Co tu najdeš', chips: [['Pošli paprsek světla', () => beamStart()], ['Kuiperův pás', () => showInfo(INFO.Kuiper)], ['Hranice slunečního větru', () => showInfo(INFO.Helio)], ...PROBES.map(p => [p[0], () => cardAt(p[3], 18)])] };
const sunGlows = gOrb.children.filter(o => o.isSprite).map(o => [o, o.scale.x]), kuiperAt = kuiperMark.position.clone(), probeObjs = PROBES.objs.filter(o => o.isMesh), probeAt = probeObjs.map(o => o.position.clone());
// paprsek světla: letí od Slunce směrem k Voyageru 1, čas běží podle skutečné rychlosti světla (8,3 minuty na 1 au), jen zrychleně
const beam = glow(0xfff6c0, 5); beam.visible = false; gOrb.add(beam);
const beamLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(), V()]), new THREE.LineBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: .8 })); beamLine.visible = false; beamLine.frustumCulled = false; gOrb.add(beamLine);
const BEAM_S = 28, BEAM_MARKS = [[1, 'Země'], [5.2, 'Jupiter'], [9.5, 'Saturn'], [19.2, 'Uran'], [30, 'Neptun'], [50, 'vnější okraj Kuiperova pásu'], [120, 'hranice slunečního větru']];
let beamT = -1, beamTx = '';
const BEAM_CARD = { name: 'Paprsek světla', txt: 'Paprsek právě opouští Slunce.', note: 'Světlo je nejrychlejší věc ve vesmíru, za sekundu uletí 300 000 km. I tak mu cesta na okraj soustavy trvá hodiny.', facts: [['Ze Slunce k Zemi', 'asi 8 minut'], ['K Neptunu', 'asi 4 hodiny'], ['K sondě Voyager 1', 'skoro celý den']], onClose: () => { beamT = -1; beam.visible = beamLine.visible = false; } };
function beamStart() { beamT = 0; beamTx = ''; showInfo(BEAM_CARD); flyTo = { pos: presetK(2.1), target: V() }; }
function stepBeam(dt) {
  if (beamT < 0) return; if (!inDist() || info !== BEAM_CARD) { beamT = -1; beam.visible = beamLine.visible = false; return; }
  if (distK < .98 || tr) return; beamT = Math.min(BEAM_S, beamT + dt);
  const au = PROBE_AU[0] * Math.pow(beamT / BEAM_S, 2.4), min = au * 8.317, last = [...BEAM_MARKS].reverse().find(m => au >= m[0]);
  beam.visible = beamLine.visible = true; beam.position.copy(probeAt[0]).normalize().multiplyScalar(au * DIST_U); beamLine.geometry.attributes.position.setXYZ(1, beam.position.x, beam.position.y, beam.position.z); beamLine.geometry.attributes.position.needsUpdate = true;
  const time = min < 90 ? Math.round(min) + ' min' : String(Math.round(min / 6) / 10).replace('.', ',') + ' h';
  const tx = beamT >= BEAM_S ? 'Paprsek dorazil k sondě Voyager 1. Letěl skoro celý den.' : 'Paprsek letí ze Slunce už ' + time + '.' + (last ? ' Je tak daleko jako ' + last[1] + '.' : '');
  if (tx !== beamTx) $('#txt').textContent = beamTx = tx;
}
function stepDist(dt) {
  if (tr) return; // měřítko se mění až po příletu, aby bylo vidět, jak se planety stáhnou ke Slunci
  const to = inDist() ? 1 : 0; distK += (to - distK) * Math.min(1, dt * .9); if (Math.abs(to - distK) < .002) distK = to;
  if (distK === distWas) return; distWas = distK; const mix = f => 1 + (f - 1) * distK;
  gPath.children.forEach((o, i) => o.scale.setScalar(mix(planets[i].df)));
  sunGlows.forEach(([o, s]) => o.scale.set(s * mix(.012), s * mix(.012), 1));
  kuiper.scale.setScalar(mix(.36)); kuiperMark.position.copy(kuiperAt).multiplyScalar(mix(.36));
  probeObjs.forEach((o, i) => { const f = mix(PROBE_AU[i] * DIST_U / probeR); o.position.copy(probeAt[i]).multiplyScalar(f); o.userData.path.scale.setScalar(f); });
  cometPlane.scale.setScalar(mix(.3)); belt.visible = !!lay.pas && distK < .5; helio.visible = distK > .5;
}

/* ---------- komety: místo jedné nehybné sem tam nějaká proletí kolem Slunce ---------- */
cometPlane.children[0].visible = false; // stará pevná dráha
Object.assign(comet, { txt: 'Kometa je hrouda ledu a prachu velká jen pár kilometrů. Většinu času je daleko za planetami. Když se přiblíží ke Slunci, led se začne odpařovat a vznikne ohon, který míří vždy od Slunce. V modelu sem tam nějaká proletí.', note: 'Některé komety se vracejí po desítkách let, jako Halleyova, jiné po tisících let a některé jen jednou proletí.' });
const cometPath = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0x5fa8b8, dashSize: .9, gapSize: .7, transparent: true, opacity: .5 })); cometPlane.add(cometPath);
let cv = { on: false, wait: 4 };
const cometAt = (q, s) => V(q - s * s / (4 * q), 0, -s); // parabola s přísluním ve vzdálenosti q
function newComet() {
  const q = 3.5 + Math.random() * 6, S = Math.sqrt(4 * q * 45); /* přilétá a mizí asi 45 jednotek od Slunce, kousek za drahou Pluta */
  cometPlane.rotation.set(rad(-35 + Math.random() * 70), Math.random() * TAU, rad(-20 + Math.random() * 40));
  cometPath.geometry.setFromPoints(Array.from({ length: 81 }, (_, i) => cometAt(q, S * (i / 40 - 1)))); cometPath.computeLineDistances();
  cv = { on: true, t: 0, dur: 26 + Math.random() * 8, q, S };
}
function stepComet(dt) {
  if (!cv.on) {
    comet.holder.visible = cometPath.visible = false; cv.wait -= dt; if (cv.wait <= 0) newComet();
    if (focus === comet) { unfocus(); card(baseCard()); }
    return;
  }
  cv.t += dt / cv.dur;
  if (cv.t >= 1) { cv = { on: false, wait: 15 + Math.random() * 25 }; return; }
  // pohyb po parabole podle Keplerova zákona ploch (Barkerova rovnice): daleko od Slunce pomalu, u Slunce plynule zrychlí a zase zpomalí
  const De = cv.S / (2 * cv.q), W = (cv.t * 2 - 1) * (De + De ** 3 / 3), s = 2 * cv.q * 2 * Math.sinh(Math.asinh(1.5 * W) / 3);
  comet.holder.scale.setScalar(Math.min(1, cv.t * 14, (1 - cv.t) * 14)); /* neobjeví se a nezmizí skokem */
  comet.holder.position.copy(cometAt(cv.q, s)); comet.holder.visible = true; cometPath.visible = false; // dráhu prolétající komety nekreslit, jen ji samotnou
  const cd = comet.holder.position.length(), tl = Math.min(9, 60 / cd);
  tail.forEach((sp, i) => sp.position.copy(comet.holder.position).multiplyScalar((i + 1) * tl / 12 / cd));
}

/* ---------- padající hvězdy na noční obloze: meteory, které shoří v atmosféře ---------- */
const meteors = new THREE.Group(); gO.add(meteors);
let meteorWait = 3;
function stepMeteors(dt) {
  stepMeteorAnim(dt);
  if (L.id !== 'obloha' || sunAlt > rad(-6)) return;
  meteorWait -= dt; if (meteorWait > 0) return; meteorWait = 2 + Math.random() * 7;
  const az = Math.random() * TAU, alt = rad(25 + Math.random() * 50), len = rad(5 + Math.random() * 9), dirA = Math.random() * TAU;
  const p = (a, h) => V(Math.cos(h) * Math.sin(a), Math.sin(h), -Math.cos(h) * Math.cos(a)).multiplyScalar(1900);
  const a2 = az + Math.cos(dirA) * len / Math.max(.3, Math.cos(alt)), h2 = alt + Math.sin(dirA) * len;
  spawnMeteor(p(az, alt), p(a2, h2), 0xffffff);
}

// sondy jdou vypnout jako vrstva; hesla vesmíru jdou najít
const applyLay1 = applyLay;
applyLay = () => { applyLay1(); PROBES.objs.forEach(o => o.visible = !!lay.sondy); kuiper.visible = !!lay.kuiper; };
const findList1 = findList;
findList = () => {
  if (findFixed) return findFixed;
  findList1();
  for (const [name, , , c] of PROBES) findFixed.push({ text: name, kind: 'sonda', run: () => goThen(lv('soustava'), () => { quitModes(); if (!lay.sondy) setLay('sondy', 1); showInfo(c); }) });
  for (const e of EXO) findFixed.push({ text: e[0], kind: 'exoplaneta', run: () => goThen(lv('galaxie'), () => showInfo(exoCard(e))) });
  for (const e of HISTORY) findFixed.push({ text: e[1], kind: 'dobývání vesmíru, ' + e[0], run: () => goThen(lv('soustava'), () => histChips().find(c => c[0].endsWith(e[1]))[1]()) });
  findFixed.push({ text: 'Exoplanety', kind: 'heslo', run: () => goThen(lv('galaxie'), showExo) }, { text: 'Dobývání vesmíru', kind: 'časová osa', run: () => goThen(lv('soustava'), () => openJourney()) });
  findFixed.forEach(f => f.n = norm(f.text));
  return findFixed;
};
applyLay();

/* ---------- Mléčná dráha: skutečné objekty na svých místech; 1 jednotka modelu = 1 000 světelných let, Slunce je 26 až 27 000 ly od středu ---------- */
// poloha z galaktických souřadnic: délka l (0° = směr ke středu galaxie), šířka b, vzdálenost od Slunce v ly
const galAt = (l, b, ly) => V(-Math.cos(rad(l)) * Math.cos(rad(b)), Math.sin(rad(b)), -Math.sin(rad(l)) * Math.cos(rad(b))).multiplyScalar(ly / 1000).add(ourSun.position);
const galNear = () => camera.position.distanceTo(ourSun.getWorldPosition(v)) < 45; // mlhoviny do 10 000 světelných let se zdálky slévají se Sluncem, jména dostanou až zblízka
const GAL_OBJ = [
  ['Střed galaxie', 0, 0, 26000, 0xffd27a, 0, { name: 'Střed Mléčné dráhy', txt: 'Uprostřed galaxie je obří černá díra Sagittarius A*. Je čtyři milionykrát těžší než Slunce. Kolem ní je nejhustší shluk hvězd v celé galaxii. Ze Země ho vidíme v souhvězdí Střelce, ale zakrývá ho prach, proto ho astronomové pozorují hlavně v rádiovém a infračerveném světle.', facts: [['Daleko od Slunce', 'asi 26 000 světelných let'], ['Černá díra', 'Sagittarius A*, 4 miliony Sluncí'], ['První snímek Sgr A*', '2022, dalekohled EHT']], wiki: { t: 'Sagittarius A*' } }],
  ['Mlhovina v Orionu', 209, -19.4, 1344, 0xff7fae, 1.6, { name: 'Mlhovina v Orionu', txt: 'Nejbližší velká porodnice hvězd. Za jasné zimní noci je vidět i pouhým okem jako mlhavá hvězdička pod Orionovým pásem. Rodí se v ní tisíce nových hvězd.', facts: [['Daleko od Slunce', 'asi 1 300 až 1 500 světelných let'], ['Kdy je vidět', 'u nás v zimě, v souhvězdí Orion']], wiki: { t: 'Velká mlhovina v Orionu' } }],
  ['Krabí mlhovina', 184.6, -5.8, 6500, 0x9fd8ff, 1.6, { name: 'Krabí mlhovina', txt: 'Zbytek hvězdy, která vybuchla jako supernova. Výbuch v roce 1054 zaznamenali čínští astronomové, byl vidět i ve dne. Uprostřed zůstala neutronová hvězda, která se otočí třicetkrát za sekundu.', facts: [['Daleko od Slunce', 'asi 6 500 světelných let'], ['Výbuch viděli lidé', 'v roce 1054']], wiki: { t: 'Krabí mlhovina' } }],
  ['Orlí mlhovina', 17, .8, 7000, 0xff9f7a, 1.6, { name: 'Orlí mlhovina', txt: 'Je v ní slavné místo Pilíře stvoření: vysoké sloupy plynu a prachu, ve kterých vznikají nové hvězdy. Fotka z Hubbleova dalekohledu patří k nejznámějším snímkům vesmíru.', facts: [['Daleko od Slunce', 'asi 6 500 až 7 000 světelných let'], ['Pilíře stvoření', 'vysoké asi 4 až 5 světelných let']], wiki: { t: 'Orlí mlhovina' } }],
  ['Éta Carinae', 287.6, -.6, 7500, 0xfff0c0, 1.4, { name: 'Éta Carinae', txt: 'Jedna z nejhmotnějších a nejjasnějších hvězd v naší galaxii. V 19. století prudce zjasnila a vyvrhla obří oblak plynu. Astronomové čekají, že jednou vybuchne jako supernova.', facts: [['Daleko od Slunce', 'asi 7 500 světelných let'], ['Je to', 'dvojhvězda, větší hvězda je asi stokrát těžší než Slunce']], wiki: { t: 'Éta Carinae' } }],
  ['Omega Centauri', 309.1, 15, 17000, 0xfff6d8, 2, { name: 'Omega Centauri', txt: 'Největší kulová hvězdokupa naší galaxie, koule z asi deseti milionů hvězd. Možná je to zbytek malé galaxie, kterou Mléčná dráha kdysi pohltila.', facts: [['Daleko od Slunce', 'asi 17 000 světelných let'], ['Hvězd', 'asi 10 milionů']], wiki: { t: 'Omega Centauri' } }],
  ['Hvězdokupa M13', 59, 40.9, 25000, 0xfff6d8, 2, { name: 'Kulová hvězdokupa M13', txt: 'Kulová hvězdokupa v souhvězdí Herkula, jedna z nejjasnějších na severní obloze. V roce 1974 k ní lidé poslali rádiovou zprávu z observatoře Arecibo.', facts: [['Daleko od Slunce', 'asi 25 000 světelných let'], ['Hvězd', 'statisíce']], wiki: { t: 'Messier 13' } }],
];
for (const [name, l, b, ly, color, size, cardO] of GAL_OBJ) {
  const o = size ? glow(color, size) : new THREE.Object3D(); o.position.copy(l || b || ly < 25000 ? galAt(l, b, ly) : V()); gG.add(o);
  cardO.obj = o; label(name, o, size ? .6 : 6, () => L.id === 'galaxie' && (ly > 10000 || galNear()), () => cardAt(cardO, 26), 'sky'); // jmenovka středu stojí nad jasným jádrem, na něm není čitelná
}
// kroužek kolem Slunce: do 3 000 světelných let leží asi 80 % známých exoplanet (NASA Exoplanet Archive, listopad 2026)
const exoRing = ring(3, 0x8ff0c8); exoRing.material.opacity = .9; exoRing.position.copy(ourSun.position); gG.add(exoRing); const exoOn = () => !!info && (info.name === 'Exoplanety' || info === INFO.NaseSlunce);
// na kartě galaxie tlačítka ke všem objektům a k exoplanetám
LV[lv('galaxie')].chips = [['Exoplanety', () => showExo()], ...GAL_OBJ.map(o => [o[0], () => cardAt(o[6], 26)])]; LV[lv('galaxie')].chipsTitle = 'Co v galaxii najdeš';
Object.assign(INFO.NaseSlunce, { txt: 'Slunce leží v menším rameni galaxie, kterému se říká Orionovo rameno, asi 26 000 světelných let od středu. Kolem středu galaxie oběhne jednou za zhruba 230 milionů let.', note: 'Zelený kroužek ukazuje 3 000 světelných let kolem Slunce. Leží v něm asi čtyři z pěti známých exoplanet.', facts: [['Rameno', 'Orionovo rameno'], ['Daleko od středu', 'asi 26 000 světelných let'], ['Jeden oběh kolem středu', 'asi 230 milionů let']],
  chips: [['Exoplanety', () => showExo()]], chipsTitle: 'Planety u jiných hvězd' });

/* ---------- Vesmír: Místní skupina zhruba v měřítku (1 jednotka = 6 250 ly), ostatní galaxie daleko za ní ---------- */
const LOCAL = [
  ['Velké Magellanovo mračno', V(8, -16, 18), 3.2, { name: 'Velké Magellanovo mračno', txt: 'Trpasličí galaxie, která je průvodcem Mléčné dráhy. Z jižní polokoule je vidět pouhým okem jako odtržený kus Mléčné dráhy. V roce 1987 v ní vybuchla supernova, nejbližší, jakou lidé viděli za skoro 400 let.', facts: [['Daleko', 'asi 160 000 světelných let'], ['Kde je vidět', 'hlavně z jižní polokoule']], wiki: { t: 'Velké Magellanovo mračno' } }],
  ['Malé Magellanovo mračno', V(14, -24, 13), 2.2, { name: 'Malé Magellanovo mračno', txt: 'Menší sestra Velkého Magellanova mračna. Obě mračna pojmenovali Evropané podle mořeplavce Magellana, jehož výprava je popsala při cestě kolem světa.', facts: [['Daleko', 'asi 200 000 světelných let'], ['Kde je vidět', 'hlavně z jižní polokoule']], wiki: { t: 'Malé Magellanovo mračno' } }],
  ['Galaxie v Andromedě', V(200, 60, -330), 32, { name: 'Galaxie v Andromedě', txt: 'Nejbližší velká galaxie, větší než Mléčná dráha. Je to jedna z nejvzdálenějších věcí, které jsou vidět pouhým okem, jako slabá mlhavá skvrnka na podzimní obloze. Blíží se k nám. Podle nových měření z dalekohledů Hubble a Gaia ale srážka není jistá: šance, že se galaxie během příštích 10 miliard let srazí a splynou, je asi poloviční.', facts: [['Daleko', 'asi 2,5 milionu světelných let'], ['Hvězd', 'asi bilion'], ['Kdy je vidět', 'u nás na podzim, v souhvězdí Andromeda']], wiki: { t: 'Galaxie v Andromedě' } }],
  ['Galaxie v Trojúhelníku', V(110, -50, -400), 11, { name: 'Galaxie v Trojúhelníku', txt: 'Třetí největší galaxie Místní skupiny. Je to spirální galaxie, menší než Mléčná dráha i Andromeda.', facts: [['Daleko', 'asi 3 miliony světelných let']], wiki: { t: 'Galaxie v Trojúhelníku' } }],
];
for (const [name, pos, size, cardO] of LOCAL) {
  const s = galaxy(size, size > 5); s.material.color.set(0xdfe6ff); s.position.copy(pos); gU.add(s);
  label(name, s, .36, () => L.id === 'vesmir' && eraOk(), () => cardAt(cardO, size > 20 ? 130 : size > 8 ? 90 : 60), 'sky'); cardO.obj = s;
}
// ostatní galaxie daleko za Místní skupinou; ve skutečnosti jsou nejbližší další skupiny miliony světelných let daleko
for (const s of gU.children.slice(0, 600)) { s.position.setLength(520 + Math.random() * 1300); s.scale.multiplyScalar(2.6); }
const localMark = new THREE.Object3D(); localMark.position.set(60, 45, -120); gU.add(localMark);
const LOCAL_CARD = { name: 'Místní skupina', txt: 'Mléčná dráha patří do skupiny více než padesáti galaxií, které drží pohromadě gravitace. Největší jsou Andromeda a naše galaxie, ostatní jsou většinou malé trpasličí galaxie.', note: 'Místní skupina je v modelu zhruba ve správných vzdálenostech. Ostatní galaxie jsou ve skutečnosti mnohem dál, než jak je model ukazuje.', facts: [['Galaxií', 'více než 50'], ['Průměr', 'asi 10 milionů světelných let'], ['Největší', 'Andromeda a Mléčná dráha']], wiki: { t: 'Místní skupina galaxií' } };
label('Místní skupina galaxií', localMark, 0, () => L.id === 'vesmir' && eraOk(), () => showInfo(LOCAL_CARD), 'star');

/* ---------- dějiny vesmíru: od Velkého třesku po člověka ---------- */
const COSMIC = [
  ['před 13,8 miliardy let', 'Velký třesk', 'Vesmír vznikl z nesmírně horkého a hustého stavu a od té doby se rozpíná. Prostor, čas i hmota vznikly zároveň.', 'Velký třesk'],
  ['asi 380 000 let po třesku', 'Vesmír zprůhledněl', 'Vesmír vychladl natolik, že se z částic poskládaly atomy a světlo mohlo volně letět. To nejstarší světlo zachycujeme dodnes jako reliktní záření.', 'Reliktní záření'],
  ['asi 200 milionů let po třesku', 'První hvězdy', 'Z oblaků vodíku a hélia se zrodily první hvězdy. Byly obří a v jejich nitru vznikly těžší prvky, ze kterých jsme dnes složení i my.', 'Hvězda'],
  ['před asi 13 miliardami let', 'Mléčná dráha', 'Nejstarší hvězdy naší galaxie jsou staré přes 13 miliard let. Galaxie rostla tím, že pohlcovala menší galaxie.', 'Galaxie Mléčná dráha'],
  ['před 4,6 miliardy let', 'Slunce', 'Z oblaku plynu a prachu se zrodilo Slunce. Ze zbytku kolem něj vznikly planety.', 'Slunce'],
  ['před 4,5 miliardy let', 'Země a Měsíc', 'Země se zformovala ze srážek menších těles. Brzy do ní narazilo těleso velké jako Mars a z vyvrženého materiálu vznikl Měsíc.', 'Země'],
  ['před 3,5 miliardy let', 'První život', 'Nejstarší jisté stopy života jsou mikroorganismy v moři. Dalších víc než dvě miliardy let byl život jen jednobuněčný.', 'Vznik života'],
  ['před 230 až 66 miliony let', 'Dinosauři', 'Dinosauři vládli Zemi přes 160 milionů let. Vyhynuli po dopadu planetky na poloostrov Yucatán. Ptáci jsou jejich přímí potomci.', 'Dinosauři'],
  ['před asi 300 000 lety', 'Člověk', 'V Africe se objevil moderní člověk. Kdyby se celé dějiny vesmíru stlačily do jednoho roku, objevili by se lidé 31. prosince asi jedenáct minut před půlnocí.', 'Člověk moudrý'],
];
const cosmicChips = () => COSMIC.map(e => [e[1], () => showInfo({ name: e[1], txt: e[2], note: '', facts: [['Kdy', e[0]]], wiki: { t: e[3] }, chips: cosmicChips(), chipsTitle: 'Dějiny vesmíru' })]);
const showCosmic = () => showInfo({ name: 'Dějiny vesmíru', txt: 'Vesmír je starý 13,8 miliardy let. Většinu té doby tu nebyla Země ani Slunce. Vyber si událost.', note: 'Kdyby se celé dějiny vesmíru stlačily do jednoho roku, Slunce by vzniklo na začátku září a dinosauři by žili od Vánoc.', facts: [['Stáří vesmíru', '13,8 miliardy let'], ['Stáří Země', '4,5 miliardy let']], wiki: { t: 'Vznik a vývoj vesmíru' }, chips: cosmicChips(), chipsTitle: 'Od velkého třesku po člověka' });
const WEB_CARD = { name: 'Kosmická pavučina', txt: 'Galaxie nejsou ve vesmíru rozmístěné rovnoměrně. Tvoří vlákna a kupy, mezi kterými jsou obrovské skoro prázdné oblasti.', note: 'Tvar pavučiny je v modelu ilustrační. Skutečnou mapují přehlídky oblohy jako SDSS a DESI.', facts: [], chipsTitle: 'Cesta časem',
  // odskok do kapitoly Počátek do doby před prvními hvězdami: odtud je vidět, jak se rozptýlená hmota stahuje do vláken
  chips: [['Podívej se, jak pavučina vznikla', () => { goKap(KAP.findIndex(k => k.slug === 'pocatek')); const w = setInterval(() => { if (tr || !inEra()) return; clearInterval(w); setTimeout(() => { era = .4; eraTo = null; eraHold = 0; eraRun = true; playing = true; syncPlay(); applyEra(); }, 450); }, 200); }]] };
// podmenu vesmíru mění i pohled: zblízka Místní skupina, zdálky pavučina galaxií
SUBS.galaxie = null; SUBS.vesmir = [['Místní skupina', () => { flyTo = home0(); showInfo(LOCAL_CARD); }], ['Kosmická pavučina', () => { flyTo = { pos: preset().multiplyScalar(2), target: V() }; showInfo(WEB_CARD); }]];
/* ---------- kapitola Počátek: cesta časem od velkého třesku po dnešek; era 0 = velký třesk, 1 = dnes ---------- */
// zastávka = [poloha na posuvníku, čas od velkého třesku v sekundách, název, text, poznámka, údaje]; vzhled scény je ilustrační, časy a údaje mají zdroje u příběhu kapitoly
const ERA_Y = 31557600, ERA = [
  [0, 0, 'Velký třesk', 'Před asi 13,8 miliardy let byl celý vesmír nesmírně horký a hustý. Nebyl to výbuch do prázdného prostoru. Začal se rozpínat prostor sám.', 'Co bylo před velkým třeskem, věda zatím neví.', [['Kdy', 'před asi 13,8 miliardy let']]],
  [.12, 180, 'První minuty', 'Vesmír se rozpíná a chladne. Během prvních minut se z protonů a neutronů poskládala jádra nejlehčích prvků, hlavně vodíku a helia.', 'Potom zůstane vesmír ještě stovky tisíc let žhavou neprůhlednou mlhou, světlo v ní nemůže volně letět.', [['Vznikla', 'jádra vodíku a helia'], ['Skoro všechny těžší prvky', 'vzniknou až ve hvězdách']], 'Žhavý neprůhledný vesmír'],
  [.26, 38e4 * ERA_Y, 'Vesmír zprůhledněl', 'Asi po 380 000 letech vesmír zchladl natolik, že vznikly první atomy. Světlo se uvolnilo a letí vesmírem dodnes. Říkáme mu reliktní záření.', 'Skvrny znázorňují nepatrné rozdíly v teplotě záření, v modelu jsou silně zvýrazněné. Z hustších míst později vyrostly galaxie.', [['Kdy', 'asi 380 000 let po velkém třesku'], ['Teplota záření dnes', 'asi 2,7 K'], ['Objev', '1964, Arno Penzias a Robert Wilson']]],
  [.4, 2e7 * ERA_Y, 'Temný věk', 'Ve vesmíru zatím nesvítí žádná hvězda. Je plný vodíku a helia a gravitace plyn pomalu stahuje do hustších oblaků.', 'Záře z počátku vesmíru mezitím zeslábla a pro oči by zmizela.', [['Hvězdy', 'ještě žádné'], ['Skončil', 'když se rozsvítily první hvězdy']]],
  [.52, 2e8 * ERA_Y, 'První hvězdy', 'Asi 150 až 200 milionů let po velkém třesku se začaly rozsvěcet první hvězdy. Přesně to zatím nevíme. V jejich nitru začaly vznikat těžší prvky, třeba uhlík a kyslík.', '', [['Kdy', 'asi 150 až 200 milionů let po velkém třesku'], ['Uhlík, kyslík, železo', 'vznikly až ve hvězdách']]],
  [.66, 5e8 * ERA_Y, 'První galaxie', 'Hvězdy se shlukují do galaxií. Galaxie se postupně řadí do vláken a kup, kterým říkáme kosmická pavučina.', 'Tvar pavučiny je v modelu ilustrační.', [['Nejstarší pozorované galaxie', 'z doby necelých 300 milionů let po velkém třesku'], ['Pozoroval je', 'dalekohled Jamese Webba']]],
  [.84, 9.2e9 * ERA_Y, 'Slunce a Země', 'Asi 9 miliard let po velkém třesku vzniklo v jedné z galaxií Slunce a kolem něj planety. Vesmír byl tou dobou ve dvou třetinách svého dnešního věku.', '', [['Slunce', 'před asi 4,6 miliardy let'], ['Země', 'před asi 4,5 miliardy let']]],
  [1, 13.8e9 * ERA_Y, 'Dnešní vesmír', 'Vesmír je starý asi 13,8 miliardy let a rozpíná se dál, čím dál rychleji. V pozorovatelném vesmíru jsou nejméně stovky miliard galaxií.', 'Hvězdy, planety i my jsme z běžné hmoty. Temnou hmotu a temnou energii nevidíme, známe je jen z toho, jak působí na své okolí.', [['Stáří', 'asi 13,8 miliardy let'], ['Běžná hmota', 'asi 5 %'], ['Temná hmota', 'asi 27 %'], ['Temná energie', 'asi 68 %']]],
];
let era = 1, eraI = 0, eraRun = false, eraTo = null;
const inEra = () => KAP[kapI].slug === 'pocatek' && L.id === 'vesmir';
const eraOk = () => !inEra() || era > .8; // jmenovky dnešních galaxií v raném vesmíru nemají co dělat
// čas od velkého třesku v sekundách pro polohu posuvníku; mezi zastávkami roste po řádech
function eraTime(p) {
  let i = ERA.length - 2; while (i && ERA[i][0] > p) i--;
  const f = (p - ERA[i][0]) / (ERA[i + 1][0] - ERA[i][0]), a = ERA[i][1], b = ERA[i + 1][1];
  return a ? a * Math.pow(b / a, f) : b * f ** 4;
}
function eraText(sec) {
  const r = (x, u, n = 2) => String(Number(x.toPrecision(n))).replace('.', ',') + ' ' + u, y = sec / ERA_Y;
  return sec < 1 ? 'první okamžik' : sec < 90 ? r(sec, 's') : sec < 5400 ? r(sec / 60, 'min') : sec < 129600 ? r(sec / 3600, 'h') : y < 1 ? r(sec / 86400, 'dní') : y < 1e3 ? r(y, 'let') : y < 1e6 ? r(y / 1e3, 'tis. let') : y < 1e9 ? r(y / 1e6, 'mil. let') : r(y / 1e9, 'mld. let', 3);
}
console.assert(eraText(eraTime(.26)) === '380 tis. let' && eraText(eraTime(1)) === '13,8 mld. let' && eraText(eraTime(.12)) === '3 min', 'eraTime: zastávky cesty časem');
// mid = čas už od zastávky poodešel: zastávka s vlastním názvem pro mezidobí ho ukáže (První minuty by jinak svítily i u tisíců let)
const eraCard = (i, mid) => ({ name: mid ? ERA[i][6] : ERA[i][2], txt: ERA[i][3], note: ERA[i][4], facts: ERA[i][5], chipsTitle: 'Cesta časem', chips: ERA.map(e => [e[2], () => { eraRun = false; eraTo = e[0]; }]) });
// žhavá mlha raného vesmíru a reliktní záření: koule kolem scény, hot = jednolitá záře, white = bílý žár počátku, b = jas
const cmbU = { hot: { value: 0 }, white: { value: 0 }, b: { value: 1 }, t: { value: 0 } }; // t = čas: žhavá mlha se převaluje, ať je vidět, že scéna běží
const cmb = new THREE.Mesh(new THREE.SphereGeometry(2600, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: cmbU,
  vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform float hot,white,b,t;varying vec3 vD;float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){vec3 p=vD*11.0+vec3(0.0,t*0.5,t*0.3);float v=n(p)*0.55+n(p*2.1)*0.33+n(p*4.3)*0.12;v=smoothstep(0.3,0.7,v);vec3 base=mix(vec3(1.0,0.5,0.13),vec3(1.0,0.95,0.84),white);vec3 mot=vec3(1.0,0.46,0.1)*(0.3+1.05*v);vec3 c=mix(mot,base,hot)*b*mix(vec3(0.9,0.2,0.08),vec3(1.0),b);gl_FragColor=vec4(c,1.0);}' }));
cmb.renderOrder = -1; cmb.visible = false; gU.add(cmb);
// galaxie pavučiny: na začátku rovnoměrně rozptýlená hmota (p0), která se časem stáhne do vláken (g); f = jaká část bodů už svítí
const webU = { uG: { value: 1 }, uF: { value: 1 } }, eraGal = [];
{
  const web = gU.children.find(o => o.isPoints), n = web.geometry.attributes.position.count, p0 = [], aR = [];
  for (let k = 0; k < n; k++) { const v = V(gauss(), gauss(), gauss()).normalize().multiplyScalar(430 * Math.cbrt(Math.random())); p0.push(v.x, v.y, v.z); aR.push(Math.random()); }
  web.geometry.setAttribute('p0', new THREE.Float32BufferAttribute(p0, 3)); web.geometry.setAttribute('aR', new THREE.Float32BufferAttribute(aR, 1));
  web.material.onBeforeCompile = sh => { Object.assign(sh.uniforms, webU);
    sh.vertexShader = 'attribute vec3 p0;attribute float aR;uniform float uG,uF;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = mix(p0, position, uG);').replace('gl_PointSize = size;', 'gl_PointSize = size * step(aR, uF);'); };
  for (const o of gU.children) if (o.isSprite) eraGal.push([o.material, .56 + Math.random() * .26]);
}
function applyEra() {
  const on = inEra(), p = on ? era : 1, ss = THREE.MathUtils.smoothstep;
  cmb.visible = on && p < .5; cmbU.white.value = 1 - ss(p, 0, .12); cmbU.hot.value = 1 - ss(p, .14, .26); cmbU.b.value = 1 - ss(p, .28, .48);
  webU.uG.value = ss(p, .4, .9); webU.uF.value = ss(p, .44, .74);
  for (const [m, t] of eraGal) m.opacity = ss(p, t, t + .1);
  gU.scale.setScalar(.5 + .5 * ss(p, .2, 1)); // rozpínání jen naznačené
  $('#eraL').hidden = !on; document.body.classList.toggle('era', on); if (!on) return;
  $('#era').value = Math.round(p * 1000); $('#eraT').textContent = eraText(eraTime(p));
  let i = ERA.length - 1; while (i && ERA[i][0] > p + .004) i--;
  const mid = ERA[i][6] && p > ERA[i][0] + .03 ? .5 : 0;
  if (i + mid !== eraI) { eraI = i + mid; if (!info) { card(eraCard(i, mid)); acts(); } }
}
// celá cesta časem trvá necelou minutu; bílý žár prvních okamžiků jen pár vteřin, jinak to vypadá, že se nic neděje
function stepEra(dt) {
  if (!inEra() || tr) return; cmbU.t.value += dt;
  if (eraTo !== null) { const d = eraTo - era, st = dt * .22; if (Math.abs(d) <= st) { era = eraTo; eraTo = null; eraHold = eraWait(era); } else era += Math.sign(d) * st; applyEra(); }
  else if (eraRun && playing) {
    if (eraHold > 0) { eraHold -= dt; return; } // na zastávce čas chvíli stojí, ať se dá karta přečíst
    const next = ERA.find(e => e[0] > era + 1e-6), to = Math.min(1, era + dt / (era < .12 ? 14 : 42));
    if (next && to >= next[0]) { era = next[0]; eraHold = eraWait(era); } else era = to;
    if (era >= 1) eraRun = false; applyEra();
  }
}
// začátek cesty časem: skok na velký třesk a přehrávání až po dnešek
// jak dlouho čas na zastávce počká: podle délky textu karty (stejný vzorec jako titulky průvodce), mínus doba, po kterou karta svítí cestou dál
let eraHold = 0;
const eraWait = p => { const e = ERA.find(e => Math.abs(e[0] - p) < .004); return !e ? 0 : p < .01 ? 6 : Math.max(4, tourMs(e[3]) / 1000 - 5); };
const eraNext = () => { const n = ERA.find(e => e[0] > era + .004); if (n) { eraHold = 0; eraRun = true; playing = true; syncPlay(); eraTo = n[0]; } };
function eraStart() { era = 0; eraTo = null; eraRun = true; eraHold = eraWait(0); playing = true; syncPlay(); applyEra(); }
{ const dl = Object.assign(document.createElement('datalist'), { id: 'eraTicks' }); ERA.forEach(e => dl.append(Object.assign(document.createElement('option'), { value: Math.round(e[0] * 1000) }))); document.body.append(dl); $('#era').setAttribute('list', 'eraTicks'); }
$('#era').oninput = () => { eraRun = false; eraTo = null; eraHold = 0; era = $('#era').value / 1000; applyEra(); };
$('#play').addEventListener('click', () => { if (playing && inEra()) eraRun = era < 1; });
LV[lv('vesmir')].chipsTitle = 'Co ve vesmíru najdeš'; LV[lv('vesmir')].chips = [['Galaxie v Andromedě', () => cardAt(LOCAL[2][3], 130)], ['Magellanova mračna', () => cardAt(LOCAL[0][3], 60)], ['Místní skupina', () => showInfo(LOCAL_CARD)], ['Dějiny vesmíru', showCosmic]];
