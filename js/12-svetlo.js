// Ukázky v kapitole Vesmír: jak staré světlo vidíme (světlo letí z vybrané galaxie k nám a cestou ukazuje, co se děje na Zemi) a jak se vesmír rozpíná.
// Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
const VX_FAR = (x, y, z, size, spiral) => { const s = galaxy(size, spiral); s.material.color.set(0xffe9c8); s.position.set(x, y, z); s.visible = false; gU.add(s); return s; };
// [jméno, před kolika lety světlo vyletělo, těleso, co se tehdy dělo na Zemi]
const VX_STARS = [
  ['Velké Magellanovo mračno', 16e4, LOCAL[0][3].obj, 'V Africe už tehdy žili lidé jako my a v Evropě neandertálci.'],
  ['Galaxie v Andromedě', 25e5, LOCAL[2][3].obj, 'V Africe tehdy žili časní lidé rodu Homo a vyráběly se kamenné nástroje. Sonda Voyager 1 by k Andromedě letěla asi 44 miliard let, víc než třikrát déle, než je vesmír starý.'],
  ['Kupa galaxií v Panně', 54e6, VX_FAR(-170, 130, -620, 46, false), 'Dinosauři už byli pryč asi 12 milionů let. Na Zemi bylo velké teplo a rychle přibývalo druhů savců.'],
  ['Kupa ve Vlasech Bereniky', 32e7, VX_FAR(190, 140, -900, 52, false), 'Na Zemi rostly močálové pralesy, ze kterých je dnešní černé uhlí. První dinosauři se objevili až o 90 milionů let později.'],
  ['Kvasar 3C 273', 2e9, VX_FAR(-240, -50, -1000, 40, false), 'Na Zemi žily jen mikroorganismy a ve vzduchu už bylo trochu kyslíku.'],
  ['Galaxie MoM-z14', 135e8, VX_FAR(-40, 90, -1300, 34, false), 'Země ani Slunce ještě neexistovaly. Vesmír byl starý jen asi 280 milionů let a tahle galaxie je nejvzdálenější, jakou zatím známe (stav na konci roku 2026).'],
];
const VX_EARTH = [[45e8, 'Země už existuje'], [35e8, 'na Zemi už je život'], [24e8, 've vzduchu už je kyslík'], [54e7, 'moře jsou plná živočichů'], [38e7, 'na souši už rostou lesy'], [23e7, 'žijí dinosauři'], [66e6, 'dinosauři už nejsou'], [26e5, 'lidé dělají kamenné nástroje'], [3e5, 'žijí lidé jako my']]; // od kdy to platí, vždy až do dalšího řádku
const vxYears = y => { // „před“ + počet let: 160 000 lety, 2,5 milionu let, 54 miliony let, 13,5 miliardy let
  const u = y >= 1e9 ? [1e9, 'miliardy', 'miliardami'] : y >= 1e6 ? [1e6, 'milionu', 'miliony'] : null; if (!u) return num(Math.round(y / 1e3) * 1e3) + ' lety';
  const n = y / u[0] < 20 ? Math.round(y / u[0] * 10) / 10 : Math.round(y / u[0]); return num(n) + ' ' + (Number.isInteger(n) ? u[2] : u[1]) + ' let';
};
console.assert(vxYears(16e4) === num(160000) + ' lety' && vxYears(25e5) === '2,5 milionu let' && vxYears(54e6) === '54 miliony let' && vxYears(135e8) === '13,5 miliardy let', 'vxYears');
const vxOn = k => L.id === 'vesmir' && !inEra() && !!info && info.gx === k, vxTo = V();
const vxLine = loop([V(), V()], 0xffe066); vxLine.material.opacity = .45; vxLine.visible = false; vxLine.frustumCulled = false; gU.add(vxLine);
const vxLight = glow(0xfff2b0, 26); vxLight.visible = false; gU.add(vxLight);
VX_STARS.forEach(([name, , obj], i) => label(name, obj, .36, () => vxOn('svetlo'), () => vxPick(i), 'sky'));
let vxT0 = 0, vxText = ''; const VX_MS = 13000, vxChip = () => vxOn('svetlo') || vxOn('rozpinani') ? vxText : '';
function vxCard(o) { showInfo(o); spotObj = null; spotEl.hidden = true; if (W <= 700) setMin(true); }
function vxLightCard() {
  vxText = ''; flyTo = home0(); vxCard({ gx: 'svetlo', name: 'Jak staré světlo vidíš', txt: 'Světlo potřebuje na cestu čas. Čím vzdálenější galaxie, tím starší světlo z ní vidíš, takže se díváš do minulosti. Vyber galaxii, pusť z ní světlo k nám a sleduj, co se mezitím dělo na Zemi.',
    note: 'Blízké galaxie jsou v modelu zhruba ve správných vzdálenostech, čtyři nejvzdálenější jsou ve skutečnosti mnohem dál.', facts: VX_STARS.map(([n, y]) => [n, 'světlo vyletělo před ' + vxYears(y)]) });
}
function vxPick(i) {
  const [name, y, , txt] = VX_STARS[i]; vxT0 = performance.now(); vxText = 'Před ' + vxYears(y);
  vxCard({ gx: 'svetlo', vx: i, name, txt: 'Světlo, které z ní dnes vidíme, vyletělo asi před ' + vxYears(y) + '. ' + txt, note: 'Paprsek je zrychlený a ke konci cesty zpomaluje, aby se nedávné události daly přečíst.', facts: [['Světlo letělo', 'asi ' + vxYears(y).replace(' lety', ' let').replace('miliony let', 'milionů let')]] });
}
function vxExpand() {
  vxT0 = performance.now(); flyTo = home0(); vxCard({ gx: 'rozpinani', name: 'Vesmír se rozpíná', txt: 'Prostor mezi vzdálenými galaxiemi se zvětšuje. Čím je galaxie dál, tím rychleji se od nás vzdaluje: dvakrát vzdálenější zhruba dvakrát rychleji. Žádný střed přitom neexistuje, z každé galaxie by to vypadalo stejně.',
    note: 'Naše nejbližší okolí, Místní skupina, se nerozpíná, drží ji gravitace. Děj je mnohonásobně zrychlený. Rychlosti platí pro 70 km/s na megaparsek, různá měření dávají asi 67 až 73.', facts: VX_RUN.map(r => ['Galaxie ' + r[0] + ' milionů světelných let daleko', 'vzdaluje se asi ' + num(r[1]) + ' km/s']) });
}
// tři galaxie, na kterých jde rozpínání poznat: [miliony světelných let, rychlost v km/s, těleso, výchozí místo]
const VX_RUN = [[100, 2150, V(50, 10, -90)], [200, 4300, V(-95, 40, -180)], [400, 8600, V(130, 90, -380)]].map(([d, v0, p]) => [d, v0, VX_FAR(p.x, p.y, p.z, 24, true), p]);
VX_RUN.forEach(([d, v0, obj]) => label(num(v0) + ' km/s', obj, .4, () => vxOn('rozpinani'), null, 'star'));
const vxBack = gU.children.filter(o => o.isSprite).slice(0, 600).map(o => [o, o.position.clone()]), vxWeb = gU.children.find(o => o.isPoints);
function vxActs(a) {
  const s = Object.assign(pill('Jak staré světlo vidíš', vxLightCard), { id: 'vx-svetlo' }), r = Object.assign(pill('Vesmír se rozpíná', vxExpand), { id: 'vx-rozpinani' }); if (!info) a.append(s, r); else if (vxOn('rozpinani')) a.append(s);
  else if (vxOn('svetlo')) { VX_STARS.forEach(([n], i) => a.append(Object.assign(pill(n, () => vxPick(i), info.vx === i), { id: 'vx-' + i }))); const b = $('#vx-' + info.vx); if (b && W <= 700) requestAnimationFrame(() => { a.scrollLeft = b.offsetLeft - a.offsetLeft - 40; }); a.append(r); } // na telefonu je řada posuvná, vybraná galaxie má být vidět
}
let vxGrow = 1;
function vxStep(now) { // volá hlavní smyčka v pohledu na vesmír
  const light = vxOn('svetlo'), run = vxOn('rozpinani'), i = light && info.vx != null ? info.vx : -1;
  for (const s of VX_STARS.slice(2)) s[2].visible = light; for (const r of VX_RUN) r[2].visible = run; vxLine.visible = vxLight.visible = i >= 0;
  if (i >= 0) { // paprsek letí od galaxie k nám; čas ubývá nejdřív rychle, ke konci pomalu
    const [, y, obj] = VX_STARS[i], u = reduced ? 1 : Math.min(1, (now - vxT0) / VX_MS), left = y * (1 - u) ** 3, p = vxLine.geometry.attributes.position; obj.getWorldPosition(vxTo); gU.worldToLocal(vxTo);
    p.setXYZ(0, vxTo.x, vxTo.y, vxTo.z); p.setXYZ(1, 0, 0, 0); p.needsUpdate = true; vxLight.position.copy(vxTo).multiplyScalar((1 - u) ** 1.5); vxLight.scale.setScalar(26 * Math.max(.5, camera.position.distanceTo(vxLight.position) / 500));
    const e = VX_EARTH.filter(e => e[0] >= left).pop(); vxText = u === 1 ? 'Dnes světlo dorazilo k nám' : 'Před ' + vxYears(Math.max(1e3, left)) + ': ' + (e ? e[1] : 'Země ještě neexistuje');
  }
  const g = run ? 1 + (reduced ? 1 : Math.min(1, (now - vxT0) / 9000 % 1.25)) : 1; if (run) vxText = 'Vzdálenosti ' + num(Math.round(g * 10) / 10) + '× větší';
  if (g !== vxGrow) { vxGrow = g; vxWeb.scale.setScalar(g); for (const [o, p] of vxBack) o.position.copy(p).multiplyScalar(g); for (const r of VX_RUN) r[2].position.copy(r[3]).multiplyScalar(g); }
}
