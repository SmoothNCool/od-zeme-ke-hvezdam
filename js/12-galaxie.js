// Ukázky v kapitole Galaxie: kam došlo naše vysílání, odkud jsou hvězdy na obloze a jak Slunce obíhá střed galaxie.
// 1 jednotka modelu = 1 000 světelných let. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
const GX = {
  vysilani: { btn: 'Kam došlo naše vysílání', name: 'Kam došlo naše vysílání', dist: 15,
    txt: 'Červený kroužek je všechno, co o nás galaxie zatím mohla zaslechnout. Rádiem vysíláme něco přes 100 let a signál letí rychlostí světla, takže i ten nejstarší je nejvýš asi 100 až 130 světelných let daleko. Celá galaxie měří asi 100 000 světelných let.',
    note: 'Signály cestou slábnou. Běžné rozhlasové a televizní vysílání by s technikou, jakou máme my, šlo i u nejbližších hvězd zachytit jen velmi těžko.',
    facts: [['Kam vysílání došlo', 'nejdál asi 100 až 130 světelných let'], ['Šířka galaxie', 'asi 100 000 světelných let'], ['Zpráva z Areciba, vyslaná 1974', 'letí ke hvězdokupě M13, cesta potrvá asi 25 000 let']] },
  oci: { btn: 'Hvězdy, které vidíš', name: 'Hvězdy, které vidíš na obloze', dist: 22,
    txt: 'Téměř devět z deseti hvězd, které vidíš v noci pouhým okem, leží uvnitř modrého kroužku. Zhruba polovina je blíž než 400 světelných let. Celá hvězdná obloha je tedy jen naše nejbližší okolí. Světlý pás Mléčné dráhy je zbytek galaxie: hvězd je v něm tolik a jsou tak daleko, že splývají.',
    note: 'Kroužek má poloměr 1 000 světelných let. Podíl hvězd je spočítaný z katalogu HYG 4.1 pro hvězdy do 6. hvězdné velikosti.',
    facts: [['Poloměr kroužku', '1 000 světelných let'], ['Hvězd vidíš najednou', 'za opravdu tmavé noci zhruba 2 000']] },
  obeh: { btn: 'Slunce za dinosaurů', name: 'Slunce za dinosaurů', dist: 0,
    txt: 'Slunce i s námi obíhá kolem středu galaxie. Jeden oběh trvá asi 230 milionů let. Když před 66 miliony let vyhynuli dinosauři, bylo Slunce o víc než čtvrt kruhu jinde. Nejstarší jistě doložení dinosauři žili asi před 230 miliony let, tedy zhruba o jeden celý oběh dřív. Slunce bylo tehdy přibližně tam, kde je dnes.',
    note: 'Žlutá tečka projede celý poslední oběh za dvanáct vteřin. Ramena galaxie se mezitím pohybují také, model je nechává stát.',
    facts: [['Jeden oběh', 'asi 230 milionů let'], ['Rychlost Slunce', 'asi 230 km za sekundu'], ['Oběhů od vzniku Slunce', 'asi 20']] },
};
const gxOn = k => L.id === 'galaxie' && !!info && info.gx === k, gxAny = () => !!info && !!info.gx;
const gxRing = (r, color, at) => { const o = ring(r, color); o.material.opacity = .95; if (at) o.position.copy(at); o.visible = false; gG.add(o); return o; };
const GX_R = 27, GX_YEAR = 230, gxAt = (mil, out) => { const a = mil / GX_YEAR * TAU; return out.set(Math.cos(a) * GX_R, 0, Math.sin(a) * GX_R); }; // kde bylo Slunce před mil miliony let; při pohledu od severu obíhá po směru hodinových ručiček
console.assert(gxAt(66, V()).x < 0 && gxAt(66, V()).z > 0 && gxAt(230, V()).distanceTo(ourSun.position) < .01, 'gxAt: před 66 miliony let o víc než čtvrt kruhu jinde, před 230 miliony let zase tady');
const gxRings = { vysilani: gxRing(.1, 0xff6a5a, ourSun.position), oci: gxRing(1, 0x7fc4ff, ourSun.position), obeh: gxRing(GX_R, 0xffe066) };
const gxSun = glow(0xffe066, 5); gxSun.visible = false; gG.add(gxSun); const gxDino = glow(0xff9f5a, 4); gxAt(66, gxDino.position); gxDino.visible = false; gG.add(gxDino);
label('Vyhynutí dinosaurů, před 66 miliony let', gxDino, .6, () => gxOn('obeh'), () => {}, 'star'); label('Kam došlo naše vysílání', gxRings.vysilani, .1, () => gxOn('vysilani'), null, 'star'); label('Hvězdy viditelné okem', gxRings.oci, 1, () => gxOn('oci'), null, 'star');
let gxT0 = 0, gxText = ''; const gxChip = () => gxOn('obeh') ? gxText : '';
function gxShow(k) {
  const o = GX[k]; gxT0 = performance.now(); showInfo({ name: o.name, txt: o.txt, note: o.note, facts: o.facts, gx: k });
  if (o.dist) spot(ourSun, o.dist); else { unspot(); flyTo = home0(); } spotObj = null; spotEl.hidden = true; if (W <= 700) setMin(true); // na telefonu by rozbalená karta zakryla, co ukazuje
}
function gxActs(a) { for (const k in GX) a.append(Object.assign(pill(GX[k].btn, () => gxShow(k), info ? info.gx === k : undefined), { id: 'gx-' + k })); }
let gxBase = null;
function gxStep(now) { // volá hlavní smyčka v pohledu na galaxii
  for (const k in gxRings) gxRings[k].visible = gxOn(k); const run = gxOn('obeh'); gxSun.visible = gxDino.visible = run;
  if (run) { const f = reduced ? 1 : Math.min(1, (now - gxT0) / 12000 % 1.25), mil = Math.round(GX_YEAR * (1 - f)); gxAt(GX_YEAR * (1 - f), gxSun.position); gxText = mil ? 'Slunce před ' + mil + ' miliony let' : 'Slunce dnes'; }
  ourSun.scale.setScalar((gxOn('vysilani') ? .5 : 4) * THREE.MathUtils.clamp(camera.position.distanceTo(ourSun.position) / 60, .1, 1)); // zblízka by zář Slunce zakryla kroužky kolem něj
  // zblízka se tisíce zářících bodů u středu sečtou do bílé skvrny, proto s přiblížením slábnou
  if (!gxBase) gxBase = gG.children.filter(o => o.isPoints || o.isMesh && o.geometry.type === 'PlaneGeometry').map(o => [o.material, o.material.opacity]);
  const k = THREE.MathUtils.clamp(camera.position.length() / 95, .22, 1); for (const [m, o] of gxBase) m.opacity = o * k;
}
