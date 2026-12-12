// Hlas, zatmění, fáze Měsíce, skutečné velikosti, světlo, hra. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
/* ---------- hlas ---------- */
const synth = window.speechSynthesis; if (synth) synth.getVoices(); else $('#read').hidden = true;
function say(text) { // false = zařízení má hlasy, ale žádný český
  if (!synth) return; synth.cancel();
  const vs = synth.getVoices(), cs = vs.find(v => v.lang.toLowerCase().startsWith('cs'));
  if (vs.length && !cs) return false;
  const u = new SpeechSynthesisUtterance(text); u.lang = 'cs-CZ'; if (cs) u.voice = cs; u.rate = .9; synth.speak(u);
}
$('#read').onclick = () => {
  if (synth.speaking) return synth.cancel();
  if (say(readText) === false) $('#note').textContent = 'V tomhle zařízení chybí český hlas. Dá se doinstalovat v nastavení systému.';
};

/* ---------- zatmění ---------- */
// skutečná zatmění podle NASA (F. Espenak, Eclipses 2021–2030), čas největší fáze v UTC
const ECLIPSES = {
  sun: [[Date.UTC(2027, 1, 6, 16, 0), 'prstencové zatmění Slunce, vidět bude v Chile a Argentině'], [Date.UTC(2027, 7, 2, 10, 7), 'úplné zatmění Slunce. Celé Slunce se schová ve Španělsku a v Egyptě, u nás Měsíc zakryje jen jeho část'],
    [Date.UTC(2028, 0, 26, 15, 9), 'prstencové zatmění Slunce, vidět bude ve Španělsku a v Jižní Americe'],
    [Date.UTC(2028, 6, 22, 2, 57), 'úplné zatmění Slunce, vidět bude v Austrálii'],
    [Date.UTC(2030, 5, 1, 6, 29), 'prstencové zatmění Slunce. Prstenec uvidí v Řecku a Turecku, u nás Měsíc zakryje část Slunce'],
    [Date.UTC(2030, 10, 25, 6, 52), 'úplné zatmění Slunce, vidět bude v jižní Africe a v Austrálii']],
  moon: [[Date.UTC(2028, 0, 12, 4, 14), 'částečné zatmění Měsíce, vidět bude i z Evropy'],
    [Date.UTC(2028, 6, 6, 18, 21), 'částečné zatmění Měsíce, u nás jen závěr při východu Měsíce'],
    [Date.UTC(2028, 11, 31, 16, 53), 'úplné zatmění Měsíce na Silvestra, vidět bude i z Evropy'],
    [Date.UTC(2029, 5, 26, 3, 23), 'úplné zatmění Měsíce, u nás začátek před západem Měsíce nad ránem'],
    [Date.UTC(2029, 11, 20, 22, 43), 'úplné zatmění Měsíce, vidět bude i z Evropy'],
    [Date.UTC(2030, 5, 15, 18, 35), 'částečné zatmění Měsíce, u nás jen závěr při východu Měsíce']],
};
for (const k in ECLIPSES) for (const [t] of ECLIPSES[k]) { // každé datum musí padnout na nov, resp. úplněk
  const off = Math.abs(((moonPhi(t) - (k === 'sun' ? 0 : Math.PI)) / TAU + 1.5) % 1 - .5) * TAU;
  console.assert(off < .25, 'zatmění mimo nov/úplněk', k, new Date(t).toISOString(), off);
}
let eclAt = 0; // okamžik maxima zatmění: tam se čas sám zastaví, ať jde stín v klidu prohlédnout
function eclipse(kind) {
  if (ecl === kind) return endEclipse();
  moonFar = false; // zatmění se předvádí v modelu s Měsícem blízko
  const list = ECLIPSES[kind], ev = list.find(e => e[0] > simMs + 864e5 && (kind === 'sun' || e[1].startsWith('úplné'))) || list[0], half = kind === 'sun' ? 0 : .5;
  const syzygy = NEW0 + (Math.round((ev[0] - NEW0) / SYN - half) + half) * SYN; // nov nebo úplněk modelu nejbližší skutečnému zatmění
  ecl = kind; playing = true; syncPlay(); earth.material.uniforms.ecl.value = kind === 'sun' ? 1 : 0; moon.material.color.set(0xffffff);
  simMs = syzygy - (kind === 'sun' ? .3 : .45) / TAU * SYN; eclAt = syzygy;
  flyTo = kind === 'sun' ? { pos: V(10, 3, 7), target: V() } : { pos: V(-4, 4, 13), target: V(-2.5) };
  const real = 'Tohle zatmění doopravdy nastane ' + fmtD.format(ev[0]) + ': ' + ev[1] + '. Zatmění je vzácné, většinou Měsíc proletí kousek nad stínem nebo pod ním.';
  card(kind === 'sun'
    ? { name: 'Zatmění Slunce', txt: 'Měsíc se dostal přesně mezi Slunce a Zemi. Jeho stín dopadá na Zemi. Kdo stojí v tom stínu, tomu se ve dne na chvíli setmí.', note: real }
    : { name: 'Zatmění Měsíce', txt: 'Země se dostala přesně mezi Slunce a Měsíc. Měsíc se schoval do stínu Země, potemní a zčervená.', note: real });
  acts();
}
function endEclipse() { ecl = null; eclAt = 0; simMs = Date.now(); playing = !reduced; syncPlay(); earth.material.uniforms.ecl.value = 0; moon.material.color.set(0xffffff); flyTo = home0(); card(L); acts(); }

/* ---------- fáze Měsíce, jak ji vidíme ze Země ---------- */
const PHASES = [[.25, 'Nov'], [Math.PI/2 - .2, 'Dorůstající srpek'], [Math.PI/2 + .2, 'První čtvrť'], [Math.PI - .25, 'Dorůstající Měsíc'], [Math.PI + .25, 'Úplněk'],
  [Math.PI*1.5 - .2, 'Couvající Měsíc'], [Math.PI*1.5 + .2, 'Poslední čtvrť'], [TAU - .25, 'Couvající srpek'], [TAU, 'Nov']];
let phaseDrawn = -1, phaseRed = 0;
function drawPhase(phi, red = 0) { // red = jak hluboko je Měsíc ve stínu Země
  if (Math.abs(phi - phaseDrawn) < .02 && Math.abs(red - phaseRed) < .04) return; phaseDrawn = phi; phaseRed = red;
  const g = $('#phase').getContext('2d'), c = 64, R = 58, dark = '#1b2136', lit = `rgb(${242 * (1 - .5 * red) | 0},${239 * (1 - .85 * red) | 0},${228 * (1 - .9 * red) | 0})`, cos = Math.cos(phi);
  g.clearRect(0, 0, 128, 128);
  g.fillStyle = dark; g.beginPath(); g.arc(c, c, R, 0, TAU); g.fill();
  g.fillStyle = lit; g.beginPath(); g.arc(c, c, R, -Math.PI/2, Math.PI/2, phi > Math.PI); g.fill(); // dorůstá = svítí pravá půlka
  g.fillStyle = cos < 0 ? lit : dark; g.beginPath(); g.ellipse(c, c, Math.abs(cos) * R, R, 0, 0, TAU); g.fill();
  $('#phaseName').textContent = red > .5 ? 'Zatmělý úplněk' : PHASES.find(p => phi <= p[0])[1];
}

/* ---------- skutečné velikosti, světlo, hra ---------- */
function toggleSizes() {
  sizes = !sizes; game = null; unfocus();
  flyTo = overview(); card(baseCard());
  acts();
}
const QUIZ = [['Saturn', 'Najdi planetu s prstenci.'], ['Země', 'Najdi planetu, na které bydlíme.'], ['Mars', 'Najdi červenou planetu.'],
  ['Jupiter', 'Najdi největší planetu.'], ['Slunce', 'Najdi hvězdu, která nám svítí.'], ['Merkur', 'Najdi planetu, která je nejblíž u Slunce.'],
  ['Venuše', 'Najdi nejteplejší planetu.'], ['Uran', 'Najdi planetu, která obíhá položená na boku.'], ['Neptun', 'Najdi planetu, která je od Slunce nejdál.'],
  ['Jupiter', 'Najdi planetu s Velkou rudou skvrnou.'], ['Mars', 'Najdi planetu s nejvyšší sopkou Sluneční soustavy.'], ['Merkur', 'Najdi nejmenší planetu.'],
  ['Saturn', 'Najdi planetu, která by plavala na vodě.'], ['Venuše', 'Najdi planetu, která je skoro stejně velká jako Země.']];
const starsRow = () => game.stars ? '⭐'.repeat(game.stars) : 'Za každou správnou odpověď je hvězdička.';
const GAME_N = 8; // otázek v jednom kole
function ask() {
  if (game.n >= GAME_N) { game.over = true; game.wait = true; spotObj = null; spotEl.hidden = true; const t = 'Konec kola. Napoprvé se ti povedlo ' + game.first + ' z ' + GAME_N + '.'; card({ name: 'Konec kola', txt: t, note: game.first === GAME_N ? 'Všechno napoprvé. Ve sluneční soustavě se vyznáš jako doma.' : 'Zkus další kolo, otázky se střídají.', say: t }); say(t); return acts(); }
  game.n++; game.miss = false;
  // otázky se losují bez opakování: až když dojdou všechny, zamíchají se znovu (a nová sada nezačne tou, která právě byla)
  if (!game.bag || !game.bag.length) { game.bag = [...QUIZ].sort(() => Math.random() - .5); if (game.bag[game.bag.length - 1] === game.q) game.bag.reverse(); }
  const q = game.bag.pop();
  game.q = q; game.wait = false; card({ name: 'Najdi planetu', txt: q[1], note: starsRow(), say: q[1] }); say(q[1]);
}
function answer(p) {
  if (game.wait) return;
  if (p.name === game.q[0]) {
    game.stars++; game.wait = true; if (!game.miss) game.first++; spotObj = p.holder; const t = 'Správně! To je ' + p.name + '.';
    card({ name: 'Správně!', txt: 'To je ' + p.name + '.', note: starsRow(), say: t }); say(t);
    const g = game; setTimeout(() => { if (game === g) { spotObj = null; spotEl.hidden = true; ask(); } }, 2600);
  } else { game.miss = true; const t = 'Tohle je ' + p.name + '. Zkus to znovu. ' + game.q[1]; card({ name: 'Zkus to znovu', txt: 'Tohle je ' + p.name + '. ' + game.q[1], note: starsRow(), say: t }); say(t); }
}
function toggleGame() {
  if (game) { game = null; if (synth) synth.cancel(); card(L); return acts(); }
  if (sizes) toggleSizes(); unfocus(); flyTo = home0();
  game = { stars: 0, n: 0, first: 0 }; ask(); acts();
}
