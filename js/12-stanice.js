// Kapitola Vesmírná stanice: 3D model stanice od NASA (tex/stanice.glb, zmenšený ISS_stationary.glb), na moduly jde ťuknout.
// Model i zavaděč se stahují až při prvním vstupu do kapitoly. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
gI.add(new THREE.AmbientLight(0xffffff, .35));
const ST_SUN = V(6, 5, 8).normalize();
const iLight = new THREE.DirectionalLight(0xffffff, 1.6); iLight.position.copy(ST_SUN).multiplyScalar(10); gI.add(iLight);
// Země pod stanicí: koule je blíž a menší než ve skutečnosti, ale ve stejném poměru (poloměr 6 371 km, stanice 400 km nad povrchem), takže zabírá na obloze stejný úhel
const ST_ED = 3000, ST_ER = ST_ED * 6371 / 6771, stEarth = new THREE.Group(); stEarth.position.y = -ST_ED; gI.add(stEarth); // směrem k Zemi míří v modelu kupole, tedy dolů
stEarth.add(new THREE.Mesh(new THREE.SphereGeometry(ST_ER, 128, 96), earthMat(ST_SUN)));
const stAir = atmosphere(1, ST_SUN); stAir.scale.setScalar(ST_ER * .985); gI.add(stAir); stAir.position.y = -ST_ED;
const stSun = glow(0xfff1cf, 900); stSun.position.copy(ST_SUN).multiplyScalar(5200); gI.add(stSun);
const stMoon = new THREE.Mesh(new THREE.SphereGeometry(5000 * Math.tan(rad(.26)), 24, 16), new THREE.MeshLambertMaterial({ map: moonT })); gI.add(stMoon); // skutečná úhlová velikost, půl stupně
// stanice obletí Zemi asi za 90 minut, krajina pod ní ubíhá touhle rychlostí; Měsíc stojí vůči Slunci podle své dnešní fáze
function stStep(dt) { stEarth.rotation.x += dt * TAU / (92 * 60); stMoon.position.copy(ST_SUN).applyAxisAngle(V(0, 1, 0), moonPhi(simMs)).multiplyScalar(5000); }
const STN = { root: null, state: 0, parts: {}, cards: {} };
// [klíč karty v data/stanice.js, číslo dílu v modelu NASA, text jmenovky, 1 = jmenovka je vidět i zdálky]
const ST_PARTS = [['zarja', 1, 'Zarja'], ['unity', 2, 'Unity'], ['zvezda', 5, 'Zvezda', 1], ['destiny', 9, 'Destiny'], ['quest', 12, 'Quest'], ['harmony', 26, 'Harmony'], ['columbus', 27, 'Columbus'], ['kibo', 30, 'Kibó', 1],
  ['tranquility', 37, 'Tranquility'], ['kupole', 38, 'Kupole'], ['canadarm', 11, 'Canadarm2'], ['panely', 8, 'Sluneční panely', 1], ['nosnik', 14, 'Nosník'], ['ams', 42, 'AMS-02'], ['pirs', 13, 'Pirs'], ['poisk', 34, 'Poisk'], ['rassvet', 39, 'Rassvet'], ['leonardo', 40, 'Leonardo']];
const ST_SIZE = 10; // delší rozměr stanice ve scéně; ve skutečnosti 109 m
function stLoad() {
  if (STN.state) return; STN.state = 1;
  const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js';
  s.integrity = 'sha384-fljlqkjWlmSFjkESkQvm77heIZpoWmXEOzlCA7kOpGUH+95Zk0yGfQieWM2q136E'; s.crossOrigin = 'anonymous';
  const fail = () => { STN.state = -1; if (L.id === 'stanice' && !info) card(baseCard()); };
  s.onerror = fail;
  s.onload = () => new THREE.GLTFLoader().load(SITE + 'tex/stanice.glb', g => {
    const box = new THREE.Box3().setFromObject(g.scene), size = box.getSize(V()), k = ST_SIZE / Math.max(size.x, size.y, size.z);
    g.scene.scale.setScalar(k); g.scene.position.copy(box.getCenter(V())).multiplyScalar(-k);
    STN.root = g.scene; gI.add(g.scene); gI.updateMatrixWorld(true);
    g.scene.traverse(o => { const m = /^(\d\d)[ _]/.exec(o.name); if (m && !STN.parts[+m[1]]) STN.parts[+m[1]] = o; }); // díly modelu nesou číslo v pořadí montáže
    for (const [id, n, short, big] of ST_PARTS) { // jmenovka sedí ve středu dílu, počátek dílu bývá jinde
      const part = STN.parts[n], c = window.STANICE && STANICE.karty[id]; if (!part || !c) continue;
      const at = new THREE.Object3D(); new THREE.Box3().setFromObject(part).getCenter(at.position); gI.add(at);
      const o = Object.assign({ obj: at, note: '' }, c); STN.cards[id] = o;
      label(short, at, .2, () => L.id === 'stanice' && (big || camera.position.distanceTo(controls.target) < 11), () => cardAt(o, 5)); // zdálky by se jmenovky modulů slily do sloupce
    }
    STN.state = 2; if (L.id === 'stanice' && !info) card(baseCard());
  }, null, fail);
  document.head.append(s);
}
// základní karta kapitoly: údaje o celé stanici a seznam částí, na které jde přiletět
function stCard() {
  const c = window.STANICE && STANICE.karty.stanice; if (!c) return L;
  return Object.assign({}, c, { name: L.name, txt: STN.state < 0 ? 'Model stanice se nepodařilo načíst. Zkus stránku obnovit.' : STN.state < 2 ? 'Načítám model stanice…' : c.txt,
    chipsTitle: 'Části stanice', chips: ST_PARTS.filter(p => STN.cards[p[0]]).map(p => [STN.cards[p[0]].name, () => cardAt(STN.cards[p[0]], 5)]) });
}
