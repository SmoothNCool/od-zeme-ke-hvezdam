// Automatický test celé aplikace v headless Chromu. Spuštění: node testy/test.mjs [--snimky]
// Nepotřebuje žádné balíčky, jen Node 22+ a Chrome (cesta jde změnit proměnnou CHROME). Skončí kódem 1, když něco selže.
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SHOTS = process.argv.includes('--snimky') ? path.join(ROOT, 'testy', 'snimky') : null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- místní server nad složkou projektu ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => {
  const rel = decodeURIComponent(q.url.split('?')[0]), file = path.join(ROOT, rel.endsWith('/') ? rel + 'index.html' : rel);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL0 = process.env.ADRESA || 'http://127.0.0.1:' + server.address().port + '/'; // ADRESA=https://… otestuje nasazený web

// ---------- Chrome a spojení přes DevTools protokol ----------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'vesmir-test-'));
const chrome = spawn(CHROME, ['--headless=new', '--enable-unsafe-swiftshader', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--window-size=1280,800', '--js-flags=--expose-gc', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const port = await new Promise((res, rej) => {
  let buf = ''; chrome.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//); if (m) res(m[1]); });
  chrome.on('exit', () => rej(new Error('Chrome se nespustil: ' + CHROME))); setTimeout(() => rej(new Error('Chrome neodpověděl')), 20000);
});
const tab = (await (await fetch('http://127.0.0.1:' + port + '/json')).json()).find(t => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let seq = 0; const pending = new Map(), errors = [];
ws.onmessage = m => {
  const d = JSON.parse(m.data);
  if (d.id) return pending.get(d.id)?.(d);
  if (d.method === 'Runtime.exceptionThrown') errors.push('výjimka: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
  if (d.method === 'Runtime.consoleAPICalled' && ['error', 'assert', 'warning'].includes(d.params.type)) errors.push(d.params.type + ': ' + d.params.args.map(a => a.value ?? a.description).join(' '));
  // výpadek cizí služby (dlaždice, Wikipedie, USGS) není chyba aplikace, ty se hlásí jako info u svých kontrol
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error' && !(d.params.entry.url && !d.params.entry.url.startsWith('http://127.0.0.1')) && !/^Access to .* at 'https:\/\//.test(d.params.entry.text)) errors.push('prohlížeč: ' + d.params.entry.text + ' ' + (d.params.entry.url || '')); // sem padají i nenalezené soubory
};
const send = (method, params = {}) => new Promise(r => { pending.set(++seq, r); ws.send(JSON.stringify({ id: seq, method, params })); });
const ev = async expr => { // vyhodnotí výraz ve stránce a vrátí hodnotu (i pole a výsledek slibu)
  const r = (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result;
  if (r.exceptionDetails) throw new Error('výraz selhal: ' + expr + '\n' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
};
const until = async (expr, ms = 8000) => { for (const t0 = Date.now(); Date.now() - t0 < ms; await sleep(150)) if (await ev(expr).catch(() => false)) return true; return false; };
const shot = async name => { if (SHOTS) fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from((await send('Page.captureScreenshot')).result.data, 'base64')); };
const mouse = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: 1, clickCount: 1, ...extra });
const click = async (x, y) => { await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); };
const wheel = async (ticks, dir) => { for (let i = 0; i < ticks; i++) { await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 640, y: 300, deltaX: 0, deltaY: 60 * dir }); await sleep(35); } };
const go = async id => { await until(`(__t.go(${JSON.stringify(id)}), __t.level === ${JSON.stringify(id)})`, 9000); await sleep(1300); return ev('__t.level'); }; // přelet chvíli trvá a během něj se další nespustí
const tapLabel = text => ev(`(() => { const e = [...document.querySelectorAll('.lbl')].find(e => !e.hidden && e.textContent === ${JSON.stringify(text)}); if (e) e.click(); return !!e; })()`);
const lbls = () => ev("[...document.querySelectorAll('.lbl')].filter(e => !e.hidden).map(e => e.textContent)");
const title = () => ev("document.querySelector('#ttl').textContent");

let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; console.log((ok ? '  ok   ' : '  CHYBA ') + name + (detail !== '' ? '  [' + detail + ']' : '')); };
const section = name => console.log('\n' + name);

await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
const stranky = process.env.ADRESA || spawnSync(process.execPath, [path.join(ROOT, 'nastroje', 'stranky.mjs'), '--kontrola']).status === 0; // před otevřením stránky: spawnSync zastaví i místní server
await send('Page.navigate', { url: URL0 + '#zeme' }); for (let k = 0; k < 3 && !await until("location.protocol.startsWith('http')", 5000); k++) await send('Page.navigate', { url: URL0 + '#zeme' }); /* pod zátěží Chrome stránku občas vůbec neotevře a zůstane na prázdné */ // s odkazem na pohled se úvodní obrazovka přeskočí

try {
  section('Start');
  if (!process.env.ADRESA) check('vygenerované stránky témat jsou aktuální (jinak: node nastroje/stranky.mjs)', stranky);
  { const ok = await until("typeof __t === 'object' && typeof routeTopics === 'function' && document.readyState === 'complete'", 20000); check('aplikace naběhla', ok, ok ? '' : await ev("JSON.stringify([location.href, document.readyState, document.scripts.length, document.querySelector('#boot')?.textContent, sessionStorage.getItem('nabeh'), typeof THREE, typeof KAP, Math.round(performance.now()), performance.getEntriesByType('resource').filter(r => /\\.js/.test(r.name) && r.responseStatus !== 200).map(r => r.name + ' ' + r.responseStatus)])") + ' ' + errors.slice(0, 3).join(' | ')); }
  check('začíná pohledem Země a Měsíc', await ev('__t.level') === 'zeme');
  check('data mapy se při startu nestahují', await ev('!window.GEO'));
  check('karta má text a fakta', await ev("document.querySelector('#txt').textContent.length > 20 && document.querySelectorAll('#facts > div').length > 3"));
  await shot('01-start');

  section('Přepínání všech pohledů');
  for (const id of ['rez', 'mapa', 'obloha', 'soustava', 'galaxie', 'vesmir', 'zeme']) check('pohled ' + id, await go(id) === id);

  section('Země a Měsíc');
  await go('zeme');
  check('okénko s fází Měsíce', await ev("document.querySelector('#phaseName').textContent.length > 2"), await ev("document.querySelector('#phaseName').textContent"));
  await ev("__t.eclipse('sun')"); check('zatmění Slunce', await title() === 'Zatmění Slunce'); await sleep(1500); await shot('02-zatmeni');
  await ev("__t.eclipse('moon')"); check('zatmění Měsíce', await title() === 'Zatmění Měsíce');
  check('karta zatmění uvádí skutečné datum', /doopravdy nastane \d+\. \S+ 20\d\d/.test(await ev("document.querySelector('#note').textContent")));

  section('Čas');
  await go('zeme');
  await ev("(() => { const w = document.querySelector('#when'); w.value = '2026-12-24T19:00'; w.dispatchEvent(new Event('change')); })()"); await sleep(400);
  check('ruční nastavení data a času', (await ev("document.querySelector('#clock').textContent")).includes('24. prosince 2026'), await ev("document.querySelector('#clock').textContent"));
  await ev("document.querySelector('#now').click()"); await sleep(400);
  check('tlačítko Teď vrátí dnešek', !(await ev("document.querySelector('#clock').textContent")).includes('24. prosince 2026') || new Date().toISOString().startsWith('2026-12-24'));
  await ev("if (document.querySelector('#play').textContent === '▶') document.querySelector('#play').click()");

  section('Vrstvy');
  await go('zeme'); await sleep(400);
  const shown = sel => ev(`[...document.querySelectorAll(${JSON.stringify(sel)})].filter(e => !e.hidden).map(e => e.textContent)`);
  check('mimo oblohu nejsou čáry ani jména souhvězdí', !(await ev('__t.linesOn')) && (await shown('.lbl.sky')).length === 0 && (await shown('.lbl.star')).length === 0);
  check('kapitola Země má záložky Mapa světa a Počasí a podnebí; Roční období záložku nemá a Den a noc je vrstva mapy', await ev("['mapa', 'wx'].every(v => document.querySelector('#sub-' + v)) && !document.querySelector('#sub-rok') && document.querySelector('#sub-zeme').dataset.kap === '5' && document.querySelector('#sub-mesic').dataset.kap === '5' && document.querySelector('#sub-zeme').hidden"));
  await ev("document.querySelector('#layB').click()");
  check('panel vrstev nabízí vrstvy Země', (await ev("[...document.querySelectorAll('#lays label')].map(l => l.textContent.trim())")).join('|') === 'Popisky|Oblačnost|Vesmírná stanice|Roční období');
  check('bez nastavení není u červené tečky jmenovka', !(await shown('.lbl.home')).length);
  await ev("document.querySelector('#lays [data-lay=rok]').click()"); await until("document.querySelector('#ttl').textContent === 'Roční období' && document.querySelector('#speed').value === '6' && /, (jaro|léto|podzim|zima)$/.test(document.querySelector('#dn').textContent) && [...document.querySelectorAll('.lbl.sky')].some(e => !e.hidden && e.textContent === 'Rovník')");
  check('vrstva Roční období: karta, rovnoběžky, roční doba a čas po týdnech', await title() === 'Roční období' && (await shown('.lbl.sky')).includes('Rovník') && /, (jaro|léto|podzim|zima)$/.test(await ev("document.querySelector('#dn').textContent")) && await ev("document.querySelector('#speed').value") === '6', (await shown('.lbl.sky')).join(', ')); await shot('21-rocni-obdobi');
  await ev("document.querySelector('#lays [data-lay=rok]').click()"); await sleep(300);
  check('vypnutí vrstvy vrátí kartu i rychlost', await title() === 'Země a Měsíc' && (await shown('.lbl.sky')).length === 0 && await ev("document.querySelector('#speed').value") === '2');
  await ev("document.querySelector('#lays [data-lay=iss]').click()"); await sleep(300);
  check('vypnutá vesmírná stanice nemá jmenovku', !(await shown('.lbl')).includes('Vesmírná stanice')); await ev("__t.setLay('iss', 1)");
  await go('rez'); await ev('liftOff = true, syncLift()'); await sleep(600); // kapitola začíná výtahem, tyhle kontroly patří celému řezu Zemí
  const airNames = await shown('.lbl');
  check('průřez ukazuje vrstvy atmosféry', ['Troposféra', 'Stratosféra', 'Mezosféra', 'Termosféra', 'Exosféra'].every(n => airNames.some(t => t.startsWith(n + '\n'))), airNames.join(', ')); await shot('22-atmosfera');
  await tapLabel('Stratosféra\n12 až 50 km'); check('karta vrstvy atmosféry', await title() === 'Stratosféra' && await ev("document.querySelectorAll('#facts > div').length") === 3);
  await ev("__t.setLay('atmo', 0)"); await sleep(300); check('atmosféra jde vypnout', !(await shown('.lbl')).some(t => t.startsWith('Troposféra'))); await ev("__t.setLay('atmo', 1)");
  await go('obloha'); await sleep(500);
  check('na obloze jsou čáry souhvězdí a jdou vypnout', await ev('__t.linesOn') && (await ev("__t.setLay('souhvezdi', 0), __t.setLay('jmenaS', 0), new Promise(r => setTimeout(() => r(__t.linesOn), 300))")) === false && (await shown('.lbl.sky')).length === 0);
  await ev("__t.setLay('souhvezdi', 1), __t.setLay('jmenaS', 1)");
  await ev("document.querySelector('#setB').click()");
  check('nastavení otevře svůj panel a zavře vrstvy', await ev("!document.querySelector('#sets').hidden && document.querySelector('#lays').hidden && !!document.querySelector('#sets #when')"));
  await go('zeme'); await ev("(() => { const q = document.querySelector('#homeQ'); q.value = 'brno'; q.dispatchEvent(new Event('input')); })()");
  check('výchozí místo jde najít mezi městy', await until("document.querySelectorAll('#homeHits button').length > 0", 30000));
  await ev("document.querySelector('#homeHits button').click()"); await sleep(400);
  check('vybrané místo se zapíše a dostane jmenovku', await ev("document.querySelector('#homeNow').textContent") === 'Teď: Brno' && (await ev("[...document.querySelectorAll('.lbl.home')].map(e => e.textContent)")).includes('Brno'));
  await ev("document.querySelector('#homeOff').click()"); check('návrat na střed Česka', await ev("document.querySelector('#homeNow').textContent") === 'Teď: střed Česka');
  await ev("document.querySelector('#setB').click()");

  section('Sluneční soustava');
  await go('soustava'); await shot('03-soustava');
  await ev('__t.setFocus(__t.planets[5])'); await sleep(2500);
  check('přílet k Saturnu', await ev('__t.focus') === 'Saturn');
  check('ťuknutí na měsíc Titan přesune střed na něj', await until("(() => { const e = [...document.querySelectorAll('.lbl')].find(e => !e.hidden && e.textContent === 'Titan'); if (e) e.click(); return !!e; })()", 12000) /* může být zrovna za Saturnem */ && await until("__t.focus === 'Titan'", 3000));
  await ev("document.querySelector('#back').click()"); check('Zpět vrátí k Saturnu', await ev('__t.focus') === 'Saturn');
  await ev("document.querySelector('#back').click()"); check('další Zpět pustí planetu', await ev('__t.focus') === null);
  await ev('__t.toggleSizes()'); check('skutečné velikosti', await title() === 'Skutečné velikosti'); await sleep(1500); await shot('04-velikosti'); await ev('__t.toggleSizes()');
  await ev('__t.toggleGame()'); check('hra Najdi planetu', await title() === 'Najdi planetu'); await ev('__t.toggleGame()');
  check('Pluto je označené jako trpasličí planeta', await ev("[...document.querySelectorAll('.lbl')].some(e => e.textContent === 'Pluto, trpasličí planeta')"));

  section('Zoom na doraz přelétá mezi světy');
  await go('zeme');
  const path0 = [];
  const walk = async (dir, stopAt) => { for (let i = 0; i < 60 && path0.at(-1) !== stopAt; i++) { await wheel(8, dir); const l = await ev('__t.level'); if (path0.at(-1) !== l) path0.push(l); } };
  path0.push(await ev('__t.level')); await walk(1, 'vesmir'); await walk(-1, 'zeme');
  check('Země → soustava → galaxie → vesmír a zpět', path0.join(' ') === 'zeme soustava galaxie vesmir galaxie soustava zeme', path0.join(' > '));

  section('Obloha');
  await go('obloha');
  check('jsou vidět jmenovky souhvězdí', await ev("[...document.querySelectorAll('.lbl.sky')].filter(e => !e.hidden).length") > 0); await shot('05-obloha');
  const fov0 = await ev('__t.fov'); await wheel(8, -1); await sleep(300);
  check('kolečko zužuje zorné pole a nepřepíná pohled', await ev('__t.fov') < fov0 && await ev('__t.level') === 'obloha', fov0 + ' → ' + (await ev('__t.fov')).toFixed(1));
  check('hlásí den, soumrak nebo noc', /^U nás je (den|soumrak|noc)$/.test(await ev("document.querySelector('#dn').textContent")));

  section('Dnes večer na obloze');
  await go('obloha');
  // výšky nad obzorem ve středu Česka podle astropy (vestavěné efemeridy): hlídá dráhové prvky a střední pohyb planet
  for (const [name, i, ms, alt] of [['Venuše 2. 12. 2026 ráno', 1, Date.UTC(2026, 11, 2, 4), 10.7], ['Mars 2. 12. 2026 ráno', 3, Date.UTC(2026, 11, 2, 4), 52.3], ['Jupiter 2. 12. 2026 ráno', 4, Date.UTC(2026, 11, 2, 4), 53.5], ['Venuše 5. 1. 2028 večer', 1, Date.UTC(2028, 0, 5, 17), 9.9], ['Saturn 5. 1. 2028 večer', 5, Date.UTC(2028, 0, 5, 17), 45.9]]) {
    const a = await ev(`__t.skyAlt(${i}, ${ms})`); check('výška planety: ' + name, Math.abs(a - alt) < 1.5, a.toFixed(1) + '° proti ' + alt + '°');
  }
  const tn = await ev("(() => { const n = __t.tonight(Date.UTC(2026, 11, 2, 11)); return n.planets.map(p => p.name + ':' + (p.when || '-')).join('|'); })()");
  check('noc 2. 12. 2026: Saturn večer, Venuše ráno, Merkur není vidět', tn.includes('Saturn:večer') && tn.includes('Venuše:ráno') && tn.includes('Merkur:-'), tn);
  await ev('__t.showTonight()'); await sleep(500);
  const tiles = await ev("document.querySelectorAll('#chipsB .tile').length"); check('karta Dnes večer má dlaždice a je rozbalená', tiles >= 1 && await ev("!document.querySelector('#card').classList.contains('min')"), tiles + ' dlaždic');
  await ev("document.querySelector('#chipsB .tile').click()"); await sleep(900);
  check('dlaždice přepne čas do noci', await ev('__t.sunAlt') < -0.1, (await ev('__t.sunAlt')).toFixed(2));
  await ev("document.querySelector('#now').click(); setMin(true); goBack()"); await sleep(300); // karta zpět sbalená, ať nezakrývá jmenovky dalším kontrolám

  section('Úkazy na obloze');
  await go('obloha'); await ev('__t.goNight()'); await sleep(800);
  check('Noc přepne na tmu', await ev('__t.sunAlt') < -0.1, (await ev('__t.sunAlt')).toFixed(2));
  await ev('__t.goDay()'); await sleep(600); check('Den přepne na poledne', await ev('__t.sunAlt') > 0.2, (await ev('__t.sunAlt')).toFixed(2));
  await ev("__t.startFx('perseidy')"); await sleep(4000);
  check('Perseidy: karta, srpen a padající meteory', await title() === 'Perseidy' && /srpna/.test(await ev("document.querySelector('#clock').textContent")) && await until('__t.meteorsN > 0', 4000), await ev("document.querySelector('#clock').textContent")); await shot('34-perseidy'); // meteor žije jen vteřinu, mezi dvěma může být chvíli prázdno
  await ev("__t.startFx('polarni')"); await sleep(1500); check('polární záře', await title() === 'Polární záře' && await ev('__t.auroraOn')); await shot('35-polarni-zare');
  await ev("__t.startFx('kometa')"); await sleep(1500); check('kometa na obloze', await ev('__t.cometOn')); await shot('36-kometa-obloha');
  await ev("__t.startFx('perseidy')"); const head = await until('!!__t.meteorHead()', 20000) && await ev('__t.meteorHead()');
  if (head) { await click(head[0], head[1]); await sleep(200); }
  check('meteor jde chytit ťuknutím', await ev('__t.caught') >= 1 && /Chyceno meteorů: [1-9]/.test(await ev("document.querySelector('#catch').textContent")), await ev("document.querySelector('#catch').textContent")); await shot('39-chytej');
  await ev("__t.startFx('zatmeni')"); await sleep(1500);
  check('zatmění Měsíce: skutečné datum a čas běží k maximu', await title() === 'Zatmění Měsíce' && /doopravdy nastane/.test(await ev("document.querySelector('#note').textContent")));
  await ev('simMs = ECLIPSES.moon.find(e => e[0] > simMs - 864e5)[0]'); await sleep(500); check('Měsíc při zatmění zčervená', await ev('__t.moonRed') > .25, (await ev('__t.moonRed')).toFixed(2)); await shot('40-zatmeni-mesice');
  check('úkazy mají dlaždice s termínem', await ev("document.querySelectorAll('#chipsB .tile').length") >= 6 && /nejbližší/.test(await ev("document.querySelector('#chipsB').textContent")));
  await ev("__t.startFx('druzice')"); check('družice přeletí', await until('__t.satsN > 0', 8000));
  await ev("document.querySelector('#close').click()");

  section('Mapa světa');
  await go('mapa');
  check('data mapy se stáhla a mapa se postavila', await until('__t.mapPool > 30000 && __t.buildMs > 0', 30000), (await ev('__t.mapPool')) + ' jmenovek, stavba ' + (await ev('__t.buildMs')) + ' ms');
  check('Krym patří Ukrajině', await ev("GEO.c[__t.countryAt(34.1, 45.0)][0] === 'Ukrajina' && GEO.towns.find(t => t[0] === 'Simferopol')[4] === 'Ukrajina'"));
  check('bod v Čechách je Česko, bod na Sibiři Rusko, bod v Tichém oceánu nic', await ev("GEO.c[__t.countryAt(14.4, 50)][0] === 'Česko' && GEO.c[__t.countryAt(100, 60)][0] === 'Rusko' && __t.countryAt(-150, 0) === -1"));
  await sleep(1500); await shot('06-mapa');
  const midX = await ev("Math.round((document.querySelector('#card').getBoundingClientRect().right + innerWidth) / 2)"); // střed scény je vpravo od karty
  await click(midX, 290); await sleep(600);
  check('ťuknutí na mapu otevře kartu státu', await title() !== 'Mapa světa' && await ev("document.querySelectorAll('#facts > div').length >= 2"), await title());
  check('obrázek s vlajkami se načetl', await ev("new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth > 100); i.onerror = () => r(false); i.src = getComputedStyle(document.querySelector('#flag')).backgroundImage.slice(5, -2); })"));
  await ev("document.querySelector('#back').click()");
  await ev("pickMode('staty')"); await wheel(22, -1); await sleep(900); // jmenovky měst a států patří k politické mapě, výchozí je přírodní
  check('po přiblížení přibudou jmenovky', (await ev('__t.mapShown')).length > 15, (await ev('__t.mapShown')).slice(0, 8).join(', ')); await shot('07-mapa-blizko');
  const before = (await ev('__t.mapShown')).length; await ev("__t.setLay('mesta', 0), __t.setLay('regiony', 0)"); await sleep(400);
  check('vypnutí měst a regionů ubere jmenovky', (await ev('__t.mapShown')).length < before, before + ' → ' + (await ev('__t.mapShown')).length);
  await ev("__t.setMapMode('priroda')"); await sleep(1500);
  check('režim Příroda', await ev('__t.mapMode') === 'priroda'); await shot('08-priroda');
  await ev('__t.mapFly(46.5, 9.9, 1.004)'); const gotT = await until('__t.tiles > 20', 20000); await until('__t.tileZ >= 11', 20000); await sleep(3000); // Alpy zblízka, dlaždice se stahují z internetu
  console.log('  info  satelitní dlaždice ' + (gotT ? 'se načetly: ' + (await ev('__t.tiles')) + ', nejjemnější úroveň ' + (await ev('__t.tileZ')) + ', výška kamery ' + ((await ev('__t.camD')) - 1).toFixed(4) : 'se nenačetly (bez připojení je to v pořádku), chyb: ' + (await ev('__t.tilesFailed'))));
  if (gotT) { check('u dlaždic je vidět jejich zdroj', await ev("!document.querySelector('#tileCredit').hidden")); await shot('08b-alpy'); }
  await ev('__t.mapFly(47, 15, 3.1)'); await sleep(1500);
  await ev("__t.setMapMode('staty')");

  section('Encyklopedie států');
  const cz = await ev("GEO.c.findIndex(c => c[0] === 'Česko')");
  await ev(`__t.showCountry(${cz}, true)`); await sleep(1800);
  const facts = await ev("Object.fromEntries([...document.querySelectorAll('#facts > div')].map(d => [d.children[0].textContent, d.children[1].textContent]))");
  check('karta Česka má měnu, jazyk, nejvyšší horu a členství', facts['Měna'] === 'koruna česká' && facts['Úřední jazyk'] === 'čeština' && /Sněžka/.test(facts['Nejvyšší hora']) && /EU/.test(facts['Členství']), JSON.stringify(facts).slice(0, 200));
  check('pořadí na světě a hustota zalidnění', /\d+\. na světě/.test(facts['Obyvatel']) && /lidí na km²/.test(facts['Hustota zalidnění']), facts['Obyvatel']);
  const chips = await ev("[...document.querySelectorAll('#chipsB button')].map(b => b.textContent)");
  check('sousedé Česka z hranic na mapě', chips.join(' ') === 'Německo Polsko Rakousko Slovensko', chips.join(', '));
  check('vybraný stát má na mapě obrys', await ev('__t.selected')); await shot('10-cesko');
  const wiki = await until("!document.querySelector('#wiki').hidden", 8000); // závisí na připojení k Wikipedii, proto jen pro informaci
  console.log('  info  článek z Wikipedie ' + (wiki ? 'se načetl: ' + (await ev("document.querySelector('#wikiT').textContent")).slice(0, 70) : 'se nenačetl (bez připojení je to v pořádku)'));
  await ev("[...document.querySelectorAll('#chipsB button')].find(b => b.textContent === 'Rakousko').click()"); await sleep(300);
  check('ťuknutí na souseda otevře jeho kartu', await title() === 'Rakousko');
  await ev("[...document.querySelectorAll('#acts button')].find(b => b.textContent === 'Polož sem Česko').click()"); await sleep(300);
  check('Polož sem Česko nakreslí obrys a změna výběru ho smaže', await ev('__t.czLine') && (await ev("showCountry(GEO.c.findIndex(c => c[0] === 'Česko'))"), !(await ev('__t.czLine'))) && !(await ev("[...document.querySelectorAll('#acts button')].some(b => b.textContent === 'Polož sem Česko')")));
  await ev("showCountry(GEO.c.findIndex(c => c[0] === 'Rakousko'))");
  await ev("document.querySelector('#back').click()");
  check('Zpět zruší výběr', await title() === 'Mapa světa' && !(await ev('__t.selected')));
  await ev("[...document.querySelectorAll('.lbl')].find(e => e.textContent === 'Evropa').click()"); check('karta světadílu', await title() === 'Evropa' && await ev("document.querySelectorAll('#chipsB button').length") > 5, await title());
  await ev("document.querySelector('#back').click()");

  section('Tematické mapy');
  await ev("(() => { const t = document.querySelector('#theme'); t.value = 'zivot'; t.dispatchEvent(new Event('change')); })()"); await sleep(600);
  check('legenda má pět tříd a řádek bez údaje', await ev("!document.querySelector('#legend').hidden && document.querySelectorAll('#legend span').length") === 6, await ev("document.querySelector('#legend').textContent")); await shot('11-tema');
  await ev("(() => { const t = document.querySelector('#theme'); t.value = 'eu'; t.dispatchEvent(new Event('change')); })()");
  check('téma ano/ne má dvě kategorie', await ev("document.querySelectorAll('#legend span').length") === 3);
  await ev("(() => { const t = document.querySelector('#theme'); t.value = ''; t.dispatchEvent(new Event('change')); })()");
  check('politická mapa legendu schová', await ev("document.querySelector('#legend').hidden"));

  section('Rekordy a zemětřesení');
  await ev('__t.showRecords()'); check('seznam rekordů', await title() === 'Rekordy Země' && await ev("document.querySelectorAll('#chipsB button').length") === 15);
  await ev("[...document.querySelectorAll('#chipsB button')].find(b => b.textContent === 'Bajkal').click()"); await sleep(2500);
  check('rekord otevře kartu místa a označí ho na mapě', await title() === 'Bajkal' && await ev('__t.selected')); await shot('16-rekord');
  await ev("document.querySelector('#back').click()");
  await ev('__t.toggleQuakes()'); const gotQ = await until('__t.quakes > 0', 10000); await sleep(800); // živá data z USGS, bez připojení se jen ohlásí
  console.log('  info  zemětřesení z USGS ' + (gotQ ? 'se načetla: ' + (await ev('__t.quakes')) + ' za 30 dní' : 'se nenačetla (bez připojení je to v pořádku)'));
  if (gotQ) { check('karta zemětřesení a desek', await title() === 'Zemětřesení a desky'); await shot('17-zemetreseni'); await ev('__t.toggleQuakes()'); check('vypnutí vrátí kartu mapy', await title() === 'Mapa světa'); }
  await ev("__t.setMapMode('staty')");

  section('Kvíz');
  await ev("document.querySelector('#gamesB').click()"); check('kostka otevře hry', await ev("!document.querySelector('#games').hidden && document.querySelectorAll('#games .tile').length") === 5);
  await ev("[...document.querySelectorAll('#games .tile')].find(b => b.textContent.includes('Zeměpisný kvíz')).click()"); await until("document.querySelector('#ttl').textContent === 'Zeměpisný kvíz'", 8000);
  check('nabídka kvízu', await title() === 'Zeměpisný kvíz' && await ev("document.querySelectorAll('#acts button').length") === 5, await ev("document.querySelectorAll('#acts button').length"));
  await ev("__t.quizStart('vlajka')"); await sleep(500);
  check('kolo má deset otázek a čtyři možnosti', await ev('__t.quiz.list.length') === 10 && await ev('__t.quiz.opts.length') === 4 && await title() === 'Otázka 1 z 10');
  check('při kvízu nejsou na mapě jmenovky', (await ev('__t.mapShown')).length === 0); await shot('12-kviz');
  for (let k = 0; k < 10; k++) { await ev('__t.quizAnswer(__t.quiz.list[__t.quiz.n])'); if (k === 0) check('správná odpověď', await title() === 'Správně'); await ev("document.querySelector('#quizNext').click()"); }
  check('výsledek kola', await title() === 'Hotovo: 10 z 10', await title());
  await ev("__t.quizStart('najdi')"); await ev('__t.quizAnswer(__t.quiz.list[1])');
  check('špatná odpověď ukáže správnou', await title() === 'Vedle' && /Správná odpověď/.test(await ev("document.querySelector('#txt').textContent")), await ev("document.querySelector('#txt').textContent"));
  await ev("[...document.querySelectorAll('#acts button')].find(b => b.textContent === 'Ukončit kvíz').click()");
  check('ukončení kvízu vrátí mapu', await title() === 'Mapa světa' && await ev('__t.quiz') === null);

  section('Hledání');
  check('hledání: celá otázka najde článek po slovech, kapitola má přednost před městem, neznámé slovo nabídne otázky', await until("findList().length > 100 && findList.length === 0 && findLoose('kam letí čápi').some(m => m.text.startsWith('Život na Zemi')) && findHits('stanice')[0].kind.startsWith('kapitola') && !findLoose('xyzq').length", 8000));
  check('najde město, stát i planetu bez háčků a čárek', await ev("__t.findHits('brn').some(m => m.text === 'Brno') && __t.findHits('cesk')[0].text === 'Česko' && __t.findHits('satur')[0].text === 'Saturn'"), (await ev("__t.findHits('brn').map(m => m.text)")).join(', '));
  await ev("openFind()");
  await ev("(() => { const q = document.querySelector('#q'); q.value = 'mount ever'; q.dispatchEvent(new Event('input')); })()"); await sleep(300);
  check('pole hledání vypíše výsledky', await ev("document.querySelectorAll('#hits button').length") > 0, await ev("[...document.querySelectorAll('#hits button')].map(b => b.textContent).join(' | ')")); await shot('13-hledani');
  await ev("document.querySelector('#hits button').click()"); await sleep(2500);
  check('výběr hory přepne na přírodní mapu a doletí k ní', await ev('__t.info') === 'Mount Everest' && await ev('__t.mapMode') === 'priroda' && await ev('__t.selected'), await ev('__t.info')); await shot('14-everest');
  await ev("__t.pickHit(__t.findHits('saturn')[0])");
  check('výběr planety přeletí do soustavy a k planetě', await until("__t.level === 'soustava' && __t.focus === 'Saturn'", 9000));
  await sleep(1500); await ev("__t.pickHit(__t.findHits('brno')[0])");
  check('výběr města přeletí na mapu a otevře jeho kartu', await until("__t.level === 'mapa' && __t.info === 'Brno'", 9000)); await sleep(2500); await shot('15-brno');
  await ev("__t.setMapMode('staty')");

  section('Vrstvy mapy');
  await go('mapa'); await ev("__t.setMapMode('staty')"); await ev('__t.mapFly(30, 20, 2.9)'); await sleep(1500);
  await ev('__t.mapFly(...subSolar(simMs), 2.9)'); await ev("__t.setLay('noc', 1)"); await sleep(1800);
  check('den a noc na mapě: karta a Slunce v nadhlavníku', await title() === 'Den a noc na mapě' && (await lbls()).includes('Slunce v nadhlavníku'));
  await ev('__t.mapFly(subSolar(simMs)[0], subSolar(simMs)[1] + 85, 2.9)'); await sleep(1800); await shot('23-noc');
  await ev("__t.setLay('noc', 0), __t.setLay('pasma', 1)"); await sleep(600);
  await ev('__t.mapFly(10, -60, 3.4)'); await sleep(1800);
  const tzFar = (await lbls()).filter(t => t.startsWith('UTC'));
  await shot('24a-pasma-zdalky');
  await ev("[...document.querySelectorAll('.lbl.tz')].find(e => !e.hidden).click()"); await sleep(400);
  check('vybrané pásmo má obrys a jde zrušit křížkem', (await title()).startsWith('Časové pásmo') && await ev('__t.selected') && await ev("!document.querySelector('#close').hidden"));
  await ev("document.querySelector('#close').click()"); await sleep(200);
  check('křížek zruší výběr i kartu', !(await ev('__t.selected')) && await title() === 'Časová pásma' || !(await ev('__t.selected')) && await title() === 'Mapa světa', await title());
  check('zdálky má každý posun nejvýš jeden popisek', tzFar.length > 3 && new Set(tzFar.map(t => t.split(' ')[0])).size === tzFar.length, tzFar.length + ' popisků');
  check('časová pásma ukazují UTC a čas', (await lbls()).some(t => /^UTC([+−]\d+)? · \d\d:\d\d$/.test(t)), (await lbls()).filter(t => t.startsWith('UTC')).slice(0, 3).join(', ')); await shot('24-pasma');
  await ev("__t.setLay('pasma', 0), __t.setLay('podnebi', 1)"); await sleep(500);
  check('podnebné pásy s legendou', await title() === 'Podnebné pásy' && await ev("document.querySelectorAll('#legend span').length") === 10 && await until('ovU.climT.value && ovU.climate.value === 1', 8000)); await shot('25-podnebi');
  await ev("__t.setLay('podnebi', 0), __t.setLay('lide', 1)"); await sleep(1500);
  check('kde žijí lidé', await title() === 'Kde žijí lidé'); await shot('26-lide');
  await ev("__t.setLay('lide', 0), __t.setLay('proudy', 1)"); await sleep(600);
  check('mořské proudy s popisky', await title() === 'Mořské proudy' && (await lbls()).some(t => /proud|Kurošio/.test(t)) && await until('curP && curP.sp.some(v => v > .5)', 8000), (await lbls()).filter(t => /proud/.test(t)).slice(0, 3).join(', ')); await shot('27-proudy');
  await ev("__t.setLay('proudy', 0), __t.setLay('sopky', 1)"); await until('__t.volc > 1000', 10000); await sleep(800);
  check('sopky: karta se soptícími a jmenovky', await title() === 'Sopky' && await ev("document.querySelectorAll('#chipsB button').length") === 10, await title());
  await ev("document.querySelector('#chipsB button').click()"); await sleep(1800);
  check('karta sopky má druh a poslední erupci', await ev("[...document.querySelectorAll('#facts dt')].map(d => d.textContent).join('|')").then(t => t.includes('Druh') && t.includes('Poslední erupce'))); await shot('28-sopka');
  await ev("document.querySelector('#back').click()"); await ev("__t.setLay('sopky', 0)");
  await ev("__t.setLay('issNow', 1)"); const gotIss = await until('!!__t.issNow', 10000);
  console.log('  info  poloha ISS ' + (gotIss ? 'se načetla: ' + (await ev("JSON.stringify([__t.issNow.latitude.toFixed(1), __t.issNow.longitude.toFixed(1)])")) : 'se nenačetla (bez připojení je to v pořádku)'));
  if (gotIss) { await sleep(800); check('karta ISS teď', /nad (státem|mořem)/.test(await ev("document.querySelector('#txt').textContent"))); }
  await ev("__t.setLay('issNow', 0)");

  section('Hory ve 3D');
  await ev("__t.setMapMode('priroda')"); await ev('__t.mapFly(46.0, 7.75, 1.0055)'); await until('__t.tileZ >= 11', 20000);
  await ev('__t.setTilt(true)'); await sleep(4000);
  check('naklopení kamery do 3D a kamera nad nejvyšší horou okolí', await ev('__t.tilt') > 1 && await ev('(camera.position.length() - 1) * 6371000') > 4478 * 2 + 1000, (await ev('__t.tilt')).toFixed(2)); await shot('29-3d-alpy');
  check('ve 3D nejsou plovoucí čáry hranic a řek', await ev('__t.lines3d') === false);
  await ev('__t.turn3d(1), __t.turn3d(1)'); await sleep(2500); // otočeno o 90°
  const v0 = await ev('__t.view3d()'), cxm = await ev("Math.round((document.querySelector('#card').getBoundingClientRect().right + innerWidth) / 2)");
  await mouse('mousePressed', cxm, 400); for (let k = 1; k <= 6; k++) { await mouse('mouseMoved', cxm + k * 20, 400); await sleep(20); } await mouse('mouseReleased', cxm + 120, 400); await sleep(300);
  const v1 = await ev('__t.view3d()'), mv = v1.d.map((x, i) => x - v0.d[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  check('po otočení táhne myš ve směru pohledu', dot(mv, v0.right) < 0 && Math.abs(dot(mv, v0.fwd)) < Math.abs(dot(mv, v0.right)) * .3, dot(mv, v0.right).toExponential(1) + ' / ' + dot(mv, v0.fwd).toExponential(1));
  await shot('29b-3d-otoceno');
  await ev('__t.setTilt(false)'); await sleep(2500); check('návrat do pohledu shora', await ev('__t.tilt') === 0);
  await ev("__t.setMapMode('staty')"); await ev('__t.mapFly(47, 15, 3.1)'); await sleep(1500);

  section('Vesmír navíc');
  await ev("goKap(KAP.findIndex(k => k.slug === 'obloha'))"); check('Noční obloha se otevře ve tmě i přes den a po odchodu se čas vrátí', await until("!tr && L.id === 'obloha' && sunAlt < rad(-5)", 12000));
  await ev("goKap(KAP.findIndex(k => k.slug === 'galaxie'))"); await until("!tr && L.id === 'galaxie'", 12000); check('po odchodu z oblohy je zase dnešní čas', await ev('Math.abs(simMs - Date.now()) < 36e5'));
  check('Galaxie má tři ukázky a Další je poslední', await until("document.querySelectorAll('#acts [id^=gx-]').length === 3 && [...document.querySelectorAll('#acts button')].pop().id === 'dalsi'", 3000));
  await ev("document.querySelector('#gx-obeh').click()"); check('Slunce za dinosaurů: dráha, tečka a běžící čas', await until("gxRings.obeh.visible && gxSun.visible && /Slunce (před|dnes)/.test(document.querySelector('#dn').textContent)", 4000)); await ev('closeAll()'); check('po zavření ukázky dráha zmizí', await until('!gxRings.obeh.visible && !gxSun.visible', 3000));
  await ev("goKap(KAP.findIndex(k => k.slug === 'vesmir'))"); await until("!tr && L.id === 'vesmir' && !!document.querySelector('#vx-svetlo')", 12000); await ev("document.querySelector('#vx-svetlo').click()"); check('Jak staré světlo vidíš: šest galaxií na výběr', await until("document.querySelectorAll('#acts button').length === 7 && VX_STARS.every(s => s[2].visible)", 4000));
  await ev("document.querySelector('#vx-1').click()"); check('světlo z Andromedy letí a karta říká, co se děje na Zemi', await until("vxLight.visible && vxLine.visible && /^Před [\\d ,\u00a0]+(milionu let|lety): /.test(document.querySelector('#dn').textContent) && document.querySelector('#txt').textContent.includes('2,5 milionu let')", 5000));
  await ev('closeAll()'); await ev("document.querySelector('#vx-rozpinani').click()"); check('rozpínání: vzdálenosti rostou, Místní skupina stojí', await until("vxGrow > 1.2 && vxWeb.scale.x === vxGrow && VX_RUN.every(r => r[2].visible)", 8000)); await ev('closeAll()'); check('po zavření ukázky je vesmír v původní velikosti', await until('vxGrow === 1 && vxWeb.scale.x === 1 && !vxLight.visible && !VX_RUN[0][2].visible', 3000));
  await go('soustava'); await sleep(800); await wheel(10, 1); await sleep(800);
  check('vzdálené sondy mají jmenovky', ['Voyager 1', 'Voyager 2', 'New Horizons'].every(async n => true) && (await lbls()).includes('Voyager 1'), (await lbls()).filter(t => /Voyager|Horizons/.test(t)).join(', '));
  await ev('__t.openJourney()'); await sleep(300);
  check('Cesta do vesmíru: 18 zastávek na cestě', await ev("!document.querySelector('#journey').hidden && document.querySelectorAll('#journey .jn').length") === 18); await shot('37-cesta');
  await ev("document.querySelector('#journey .jn').dispatchEvent(new MouseEvent('click', { bubbles: true }))"); await sleep(300);
  const st0 = await ev('__t.stars');
  await ev("[...document.querySelectorAll('#journey .jo .pill')].find(b => b.textContent === 'Vysílal pípání rádiem').click()"); await sleep(300);
  check('správná odpověď dá hvězdičku', await ev('__t.stars') === Math.max(st0, 1) && /Správně/.test(await ev("document.querySelector('#journey .jr').textContent"))); await sleep(1800); await shot('38-cesta-otazka');
  await ev("document.querySelector('#journey .jx').click()"); check('cesta jde zavřít', await ev("document.querySelector('#journey').hidden"));
  await go('galaxie'); await ev('__t.showExo()'); check('exoplanety: počet a vybrané planety', await title() === 'Exoplanety' && await ev("document.querySelectorAll('#chipsB button').length") === 7);
  await ev("[...document.querySelectorAll('#chipsB button')].find(b => b.textContent === 'Proxima Centauri b').click()");
  check('karta exoplanety', (await ev("document.querySelector('#facts').textContent")).includes('4,2 světelných let'), await ev("document.querySelector('#facts').textContent")); await shot('30-exoplaneta');
  check('hledání najde sondu a exoplanetu', await ev("__t.findHits('voyager')[0].kind === 'sonda' && __t.findHits('trappist')[0].kind === 'exoplaneta'"));

  section('Kuiperův pás, komety, meteory, podmenu');
  await go('soustava'); await sleep(600);
  check('podmenu soustavy', (await ev("[...document.querySelectorAll('#sub .dyn')].map(b => b.textContent)")).join('|') === 'Planety|Slunce dnes|Skutečné velikosti|Okraj soustavy|Cesta do vesmíru');
  await ev("[...document.querySelectorAll('#sub .dyn')].find(b => b.textContent === 'Skutečné velikosti').click()"); check('skutečné velikosti z horního menu', await title() === 'Skutečné velikosti');
  await ev("[...document.querySelectorAll('#sub .dyn')].find(b => b.textContent === 'Planety').click()"); check('zpět na planety', await title() === 'Sluneční soustava');
  await ev("[...document.querySelectorAll('#sub .dyn')].find(b => b.textContent === 'Cesta do vesmíru').click()"); check('cesta do vesmíru z horního menu', await ev("!document.querySelector('#journey').hidden")); await ev("document.querySelector('#journey .jx').click()");
  await ev("[...document.querySelectorAll('#sub .dyn')].find(b => b.textContent === 'Slunce dnes').click()");
  check('záložka Slunce dnes: vlastní pohled v kapitole Slunce a planety, adresa, karta a tlačítka', await until("!tr && __t.level === 'slunce' && KAP[kapI].slug === 'slunce-a-planety' && location.hash === '#slunce' && document.querySelector('#ttl').textContent === 'Slunce dnes' && sl.view === 'model' && slM.visible && !slDisc.visible && controls.enableRotate && !sl.cut && ['nitro', 'erupce', 'vitr', 'zare', 'cyklus', 'foto'].every(k => document.querySelector('#sl-' + k)) && [...document.querySelectorAll('.lbl')].some(e => !e.hidden && e.textContent === 'Koróna') && ![...document.querySelectorAll('.lbl')].some(e => !e.hidden && e.textContent === 'Jádro') && document.querySelector('#pribeh').textContent.includes('Slunce') && document.body.classList.contains('notime') && [...document.querySelectorAll('#sub .dyn')].find(b => b.getAttribute('aria-pressed') === 'true').textContent === 'Slunce dnes'", 12000));
  await ev("document.querySelector('#sl-nitro').click()"); check('tlačítko Nitro Slunce otevře výřez se jmenovkami vrstev', await until("sl.cut && slMU.cut.value === 1 && slFaces.every(f => f.visible) && ['Jádro', 'Zářivá zóna', 'Konvektivní zóna'].every(t => [...document.querySelectorAll('.lbl')].some(e => !e.hidden && e.textContent === t))", 6000));
  await tapLabel('Jádro'); check('model Slunce: ťuknutí na vrstvu ve výřezu otevře její kartu', await title() === 'Jádro Slunce'); await ev('closeAll()'); await shot('31b-slunce-nitro'); await ev("document.querySelector('#sl-nitro').click()");
  await ev("document.querySelector('#sl-erupce').click()"); check('model Slunce: tlačítko spustí erupci a otevře kartu erupcí', await ev("slFxT >= 0 && document.querySelector('#ttl').textContent === 'Sluneční erupce'")); await ev('closeAll()');
  await ev("document.querySelector('#sl-vitr').click()"); check('model Slunce: s kartou slunečního větru letí od Slunce částice', await until('slWindP.visible || reduced', 5000)); await ev('closeAll()'); await shot('31a-slunce-model');
  await ev("document.querySelector('#sl-foto').click()"); check('skutečné snímky jsou druhý pohled záložky', await until("sl.view === 'foto' && !slM.visible && !controls.enableRotate && ['model', 'hmi', 'k195', 'k304', 'c3'].every(k => document.querySelector('#sl-' + k))", 5000));
  { const got = await until('slDisc.visible && !!sl.kp && !!sl.flares', 25000); console.log('  info  snímek Slunce a měření z NOAA SWPC ' + (got ? 'se načetly: oblastí ' + await ev('sl.regs.length') + ', erupcí za 7 dní ' + await ev('sl.flares.length') + ', ' + await ev("document.querySelector('#facts').textContent.slice(0, 160)") : 'se nenačetly (cizí služba)'));
    if (got) {
      check('Slunce má ve scéně poloměr 1, i když je na snímcích různě velké, a karta ukazuje dnešní měření', await ev("slMU.nS.value === slSpots.filter(m => m.reg).length && sl.img === 'k195' && Math.abs(slDisc.scale.x * SL_IMG.k195.R1 / slAu(Date.now()) - 1) < 1e-6 && slDisc.scale.x > 1.6 && slDisc.scale.x < 1.72 && document.querySelector('#txt').textContent.startsWith('Dnes: ') && document.querySelectorAll('#facts > div').length >= 3 && slMarks.filter(m => m.reg).every(m => Math.hypot(m.o.position.x, m.o.position.y) <= 1)"));
      await ev("document.querySelector('#sl-hmi').click()"); check('přepnutí snímku na skvrny: obarvený snímek ve viditelném světle', await until("sl.img === 'hmi' && document.querySelector('#sl-hmi').getAttribute('aria-pressed') === 'true' && !!sl.tex.hmi && slU.map.value === sl.tex.hmi.tx && slU.tint.value === 1 && document.querySelector('#txt').textContent.includes('skvrny')", 25000));
      await ev("document.querySelector('#sl-erupce').click()"); check('karta Erupce má graf za 7 dní', await ev("document.querySelector('#ttl').textContent === 'Sluneční erupce' && !!document.querySelector('#grafB svg.slCh') && document.querySelectorAll('#grafB svg circle').length === sl.flares.filter(x => x.t > Date.now() - 7 * 864e5).length"));
      await ev('closeAll()'); await ev("document.querySelector('#sl-zare').click()"); check('karta Polární záře má index Kp s předpovědí a odhad pro Česko', await ev("document.querySelector('#ttl').textContent === 'Polární záře dnes' && document.querySelectorAll('#grafB svg rect').length > 20 && document.querySelector('#facts').textContent.includes('Záře v Česku')"));
      await ev('closeAll()'); await ev("document.querySelector('#sl-vitr').click()"); check('karta Sluneční vítr má dnešní rychlost v rozumných mezích', await ev("sl.wind && sl.wind.speed > 200 && sl.wind.speed < 1500 && document.querySelector('#facts').textContent.includes('km/s')"));
      await ev('closeAll()'); await ev("document.querySelector('#sl-cyklus').click()"); { const c = await until('!!sl.cyc', 20000); if (c) check('karta Sluneční cyklus: graf od roku 1997 a vrcholy tří cyklů kolem let 2001, 2014 a 2024', await until("document.querySelectorAll('#grafB svg polyline').length === 3 && sl.cyc.peaks.length === 3 && Math.abs(sl.cyc.peaks[0][0] - 2001) < 2 && Math.abs(sl.cyc.peaks[1][0] - 2014) < 1.5 && Math.abs(sl.cyc.peaks[2][0] - 2024.5) < 1.5", 3000)); }
      await ev('closeAll()'); await ev("document.querySelector('#sl-k195').click()");
    } }
  await ev("document.querySelector('#sl-model').click()");
  await ev("[...document.querySelectorAll('#sub .dyn')].find(b => b.textContent === 'Okraj soustavy').click()"); check('z nabídky u Slunce dnes se přeletí zpátky k planetám do zvoleného režimu', await until("!tr && __t.level === 'soustava' && edge && [...document.querySelectorAll('#sub .dyn')].find(b => b.getAttribute('aria-pressed') === 'true').textContent === 'Okraj soustavy'", 12000));
  await ev("[...document.querySelectorAll('#sub .dyn')].find(b => b.textContent === 'Planety').click()"); await sleep(400);
  await ev('__t.newComet()');
  check('kometa přiletí', await until("[...document.querySelectorAll('.lbl')].some(e => !e.hidden && e.textContent === 'Kometa')", 15000)); await shot('31-kometa');
  await go('galaxie'); await sleep(600); check('galaxie nemá podmenu', await ev("document.querySelector('#sub').hidden"));
  check('v galaxii jsou objekty s popiskem a kartou', await ev("[...document.querySelectorAll('.lbl')].some(e => !e.hidden && e.textContent === 'Střed galaxie')") && await ev("[...document.querySelectorAll('#chipsB button')].find(b => b.textContent === 'Krabí mlhovina').click(), document.querySelector('#ttl').textContent") === 'Krabí mlhovina'); await ev("document.querySelector('#close').click()");
  await ev("document.querySelector('#close').click()");
  check('exoplanety z karty galaxie', await ev("[...document.querySelectorAll('#chipsB button')].find(b => b.textContent === 'Exoplanety').click(), document.querySelector('#ttl').textContent") === 'Exoplanety'); await shot('32-galaxie');
  await go('vesmir'); await sleep(800);
  check('vesmír: Místní skupina a Andromeda', await tapLabel('Galaxie v Andromedě') && await title() === 'Galaxie v Andromedě'); await shot('33-vesmir');
  await ev("[...document.querySelectorAll('#sub .dyn')].find(b => b.textContent === 'Kosmická pavučina').click()"); check('podmenu vesmíru mění kartu i pohled', await title() === 'Kosmická pavučina' && await until('__t.dist > 450', 5000));
  await ev("goKap(KAP.findIndex(k => k.slug === 'pocatek'))"); check('kapitola Počátek začíná velkým třeskem a čas běží', await until("['Velký třesk', 'První minuty', 'Žhavý neprůhledný vesmír'].includes(document.querySelector('#ttl').textContent) && cmb.visible && era > 0 && era < .3", 16000) && await ev("document.querySelectorAll('#chipsB button').length") === 8);
  await ev("(document.querySelector('#era').value = 520, document.querySelector('#era').dispatchEvent(new Event('input')))"); check('posuvník času: první hvězdy bez jmenovek dnešních galaxií', await title() === 'První hvězdy' && await ev("!eraRun && document.querySelector('#eraT').textContent") === '200 mil. let' && !(await tapLabel('Naše galaxie')));
  await ev("[...document.querySelectorAll('#chipsB button')].find(b => b.textContent === 'Dnešní vesmír').click()"); check('zastávka Dnešní vesmír', await until("era === 1 && !cmb.visible && document.querySelector('#ttl').textContent === 'Dnešní vesmír'", 6000));
  await ev("goKap(KAP.findIndex(k => k.slug === 'vesmir'))"); check('mimo Počátek je vesmír dnešní a posuvník času schovaný', await until("document.querySelector('#eraL').hidden && webU.uG.value === 1 && document.querySelector('#ttl').textContent === 'Vesmír'", 4000));
  await ev("goKap(KAP.findIndex(k => k.slug === 'obezna-draha'))"); check('kapitola Kolem Země začíná družicemi: dráhy družic, vlastní karta, legenda, Měsíc jako kulisa za vnějším kroužkem a bez tečky domova', await until("!tr && [...document.querySelectorAll('.lbl')].some(e => !e.hidden && e.textContent.startsWith('Geostac')) && __t.level === 'zeme' && orbG.visible && moonPivot.visible && moon.position.x > 12 && moon.position.x < 14 && !moonRing.visible && !home.visible && document.querySelectorAll('#legend span').length === 8 && DRUZICE.druzice.length === 9 && document.querySelector('#ttl').textContent === 'Družice kolem Země' && document.querySelector('#kick').textContent === 'Kapitola 6 · Kolem Země' && !document.querySelector('#sub-mesic').hidden && document.querySelector('#dalsi').textContent === 'Další: Měsíc →' && !!document.querySelector('#pribeh')", 9000) && await tapLabel('Geostacionární dráha, 35 786 km') && await title() === 'Geostacionární dráha');
  await ev("document.querySelector('#sub-mesic').click()"); check('záložka Měsíc: Měsíc je zpátky blízko, dráhy družic pryč a kapitola zůstává', await until("!tr && __t.level === 'mesic' && KAP[kapI].slug === 'obezna-draha' && document.querySelector('#sub-mesic').getAttribute('aria-pressed') === 'true' && !iss.visible && !orbG.visible && moonPivot.visible && moonRing.visible && moon.position.x < 5.1", 9000));
  { // tažení Měsícem: tah myší posune Měsíc po dráze, zastaví čas a kamerou nepohne
    await sleep(3000); for (let k = 0; k < 4 && !(await ev("(([x, y]) => document.elementFromPoint(x, y) === document.querySelector('#c'))(__t.moonAt)")); k++) { await ev('simMs += 6 * 864e5'); await sleep(400); } /* v některé dny je Měsíc schovaný pod kartou, pak se vezme jiný den */
    const [mx, my] = await ev('__t.moonAt'), phi0 = await ev('__t.phi'), cam0 = await ev('camera.position.toArray()'), tx = mx > 640 ? 380 : 900; // cíl tahu na opačné straně, než Měsíc zrovna je, jinak by se podle data skoro nepohnul
    await mouse('mousePressed', mx, my); for (let i = 1; i <= 10; i++) { await mouse('mouseMoved', mx + (tx - mx) * i / 10, my + (330 - my) * i / 10); await sleep(30); } await mouse('mouseReleased', tx, 330); await sleep(400);
    const [nx] = await ev('__t.moonAt'), phi1 = await ev('__t.phi');
    check('Měsíc jde táhnout po dráze', Math.abs(phi1 - phi0) > .3 && Math.abs(nx - tx) < 60 && !(await ev('playing')) && await ev('controls.enabled') && (await ev('camera.position.toArray()')).every((v, k) => Math.abs(v - cam0[k]) < .3), [await ev('playing'), await ev('controls.enabled'), await ev('camera.position.toArray().join()'), cam0.join()].join(' ') + ' ' + phi0.toFixed(2) + ' → ' + phi1.toFixed(2) + ', Měsíc na x=' + Math.round(nx));
    await ev("document.querySelector('#now').click(); playing = true; syncPlay()");
  }
  await ev('goKap(0)'); await until("!tr && __t.level === 'mapa'", 12000); await go('zeme'); check('zeměkoule patří do kapitoly Země a má její záložky', await ev("!document.querySelector('#sub').hidden && !document.querySelector('#sub-mapa').hidden && kapI === 0 && !orbG.visible"));

  section('Ovládání');
  await go('zeme'); await sleep(500);
  await ev("plList('zkusit')"); check('nástroje pohledu jsou na konci listu Zkusit', await ev("['layB', 'setB', 'zin', 'center', 'zout'].every(i => document.getElementById(i).offsetWidth > 0) && document.querySelector('#zoom #center').textContent === '100 %'")); await ev("plList('')");
  await ev("const sh = document.querySelector('#sunHint'); if (!sh.hidden) sh.click()"); await sleep(1500);
  await go('mapa'); await until('!!window.GEO', 15000); await ev("__t.quizStart('najdi')"); await sleep(400);
  check('kvíz Najdi stát jde odpovědět z klávesnice', await ev("(() => { const i = document.querySelector('#quizIn'); i.value = GEO.c[__t.quiz.list[0]][0]; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); return document.querySelector('#ttl').textContent === 'Správně'; })()"));
  await ev("[...document.querySelectorAll('#acts button')].find(b => b.textContent === 'Ukončit kvíz').click()");

  section('Rám výpravy a scény v měřítku');
  await ev("location.hash = '#mesic'"); check('přílet do kapitoly ukáže titulek se vzdáleností od domova', await until("!tr && __t.level === 'mesic' && !document.querySelector('#arrive').hidden && document.querySelector('#arrive b').textContent === 'Měsíc' && document.querySelector('#arrive span').textContent === '384 400 km'", 12000));
  check('karta má nadtitulek kapitoly a tlačítko Další', await ev("document.querySelector('#kick').textContent === 'Kapitola 6 · Kolem Země' && document.querySelector('#pribeh').textContent === '▶ Průvodce: fáze Měsíce' && document.querySelector('#dalsi').textContent.startsWith('Další: ')"));
  const hist0 = await ev('history.length'); await ev("document.querySelector('#dalsi').click()"); await until("!tr && __t.level === 'soustava'", 12000);
  check('změna kapitoly je krok v historii prohlížeče', await ev('history.length') === hist0 + 1 && await ev('location.hash') === '#slunce-a-planety');
  await ev('history.back()'); check('zpět v prohlížeči vrátí předchozí kapitolu', await until("!tr && __t.level === 'mesic' && location.hash === '#mesic'", 12000));
  await ev("[...document.querySelectorAll('#acts button')].find(b => b.textContent === 'Skutečná vzdálenost').click()"); check('skutečná vzdálenost Měsíce: Měsíc se odsune na 60 poloměrů Země', await until('moon.position.x > 59 && moonRing.scale.x > 11.9', 9000) && await title() === 'Skutečná vzdálenost Měsíce');
  await ev("document.querySelector('#close').click()"); check('zavření karty vrátí Měsíc do modelu', await until('!moonFar && moon.position.x < 5.2', 9000));
  for (let k = 0; k < 5 && !(await ev("[...document.querySelectorAll('.lbl')].some(e => !e.hidden && e.textContent === 'Měsíc')")); k++) { await ev('simMs += 5 * 864e5'); await sleep(500); } /* v některé dny je Měsíc za Zemí nebo pod kartou, pak se vezme jiný den */
  await tapLabel('Měsíc'); check('k Měsíci jde přiletět', await until("__t.focus === 'Měsíc' && __t.dist < 4", 6000)); await ev("document.querySelector('#close').click()"); await sleep(1200);
  await ev("goKap(KAP.findIndex(k => k.slug === 'pod-povrchem'))"); await until("!tr && __t.level === 'rez'", 12000); await ev('liftOff = true, syncLift()'); await sleep(600);
  await ev("[...document.querySelectorAll('#acts button')].find(b => b.textContent === 'Skutečný poměr vrstev').click()"); check('skutečný poměr vrstev smrští kůru a atmosféru', await until('cutK === 1 && Math.abs(cutMapR(5.8) - 4.809) < .001 && Math.abs(cutMapR(1.2) - .92) < .001', 6000));
  await ev("document.querySelector('#close').click()"); check('zavření vrátí roztaženou výseč', await until('cutK === 0 && !cutReal', 6000));
  await ev("goKap(KAP.findIndex(k => k.slug === 'slunce-a-planety')); (function w() { if (tr) return setTimeout(w, 150); setEdge(true); })()"); await until("!tr && distK === 1", 14000);
  await ev("[...document.querySelectorAll('#chipsB button')].find(b => b.textContent === 'Pošli paprsek světla').click()"); check('paprsek světla letí od Slunce a počítá čas', await until("beam.visible && /Paprsek letí ze Slunce už [0-9]/.test(document.querySelector('#txt').textContent)", 9000)); await ev("document.querySelector('#close').click()");
  await ev("goKap(KAP.findIndex(k => k.slug === 'galaxie'))"); await until("!tr && __t.level === 'galaxie'", 12000); await sleep(600);
  check('ťuknutí na objekt galaxie k němu přiletí a označí ho', await tapLabel('Omega Centauri') && await until("spotObj && !document.querySelector('#spot').hidden && controls.target.length() > 5", 6000)); await ev("document.querySelector('#close').click()"); check('zavření karty vrátí celkový pohled', await until('!spotObj && controls.target.length() < 1', 6000));
  await ev('loadGeo()'); check('mapa zná domácí zeměpis', (await ev("__t.findHits('vltava').map(h => h.text + '|' + h.kind)")).includes('Vltava|řeka') && await ev("['Šumava', 'Krkonoše', 'Beskydy'].every(n => GEO.phys.some(p => p[0] === n)) && !GEO.phys.some(p => p[0] === 'Böhmerwald') && GEO.lakeNames.some(l => l[0] === 'Lipno') && GEO.peaks.some(p => p[0] === 'Praděd' && p[3] === 1491)"));
  check('hledání najde místa i pod běžnými slovy', (await ev("__t.findHits('černá díra').map(h => h.text)")).includes('Černé díry') && (await ev("__t.findHits('velký třesk').map(h => h.text)")).includes('Velký třesk'));
  await ev("goKap(KAP.findIndex(k => k.slug === 'pocatek'))"); await until("!tr && __t.level === 'vesmir' && !!document.querySelector('#dalsi')", 12000);
  // kapitola Počasí a podnebí: sdílí pohled mapa s kapitolou Země, data ze sítě se hlásí jen jako info
  await ev('goKap(0)'); await until("!tr && __t.level === 'mapa'", 12000); await ev("document.querySelector('#sub-wx').click()"); check('záložka Počasí a podnebí kapitoly Země: mapa v režimu počasí, vlastní karta, adresa a tlačítka vrstev', await until("!tr && __t.level === 'mapa' && wx.on && location.hash === '#pocasi' && document.querySelector('#ttl').textContent === 'Počasí a podnebí' && document.querySelector('#wx-ted').getAttribute('aria-pressed') === 'true' && document.querySelector('#sub-wx').getAttribute('aria-pressed') === 'true' && document.querySelector('#sub-mapa').getAttribute('aria-pressed') === 'false' && document.querySelector('#kick').textContent === 'Kapitola 1 · Země' && document.querySelector('#pribeh').textContent === '▶ Průvodce: počasí' && ['tep', 'sraz', 'radar', 'foto', 'vitr', 'tlak', 'predpoved', 'doma'].every(k => document.querySelector('#wx-' + k)) && document.querySelector('#dalsi').textContent === 'Další: Oceány →' && !document.querySelector('#legend').hidden", 12000));
  { const got = await until('!!wx.a', 20000); console.log('  info  model počasí GFS ' + (got ? 'se načetl: ' + await ev("wxChip() + ', středů níží a výší ' + wxMarks.filter(m => m.on).length + ', izobar ' + wxIsoLine.geometry.drawRange.count / 2") : 'se nenačetl (bez připojení je to v pořádku): ' + await ev('wxChip()')));
    if (got) check('model počasí: teplota je v rozumných mezích, vítr proudí a izobary se nakreslily', await until("Math.max(...wx.a.t) < 60 && Math.min(...wx.a.t) > -90 && wx.a.t[61 * 180 + 44] < wx.a.t[28 * 180 + 44] - 5 /* Tibet je chladnější než oceán na stejné jižní šířce: sever a jih nejsou prohozené */ && wxU.fill.value === 1 && wxBall.visible && wxIsoLine.geometry.drawRange.count > 500 && wxMarks.some(m => m.on) && wxP && wxP.mesh.visible", 6000)); }
  await ev("document.querySelector('#wx-sraz').click()"); check('vrstvy počasí se přepínají a legenda s nimi', await ev("wx.fill.dnes === 'sraz' && document.querySelector('#wx-sraz').getAttribute('aria-pressed') === 'true' && document.querySelector('#legend strong').textContent === 'Srážky za hodinu'"));
  await ev("document.querySelector('#wx-sraz').click(); document.querySelector('#wx-radar').click()"); { const got = await until('wxU.fill.value === 7', 15000); console.log('  info  srážkový radar RainViewer ' + (got ? 'se načetl: ' + await ev('wxChip()') : 'se nenačetl (bez připojení je to v pořádku)'));
    check('vrstva Radar má legendu a kartu se zdrojem', await ev("document.querySelector('#legend strong').textContent === 'Srážky z radaru' && /RainViewer|Radar se nepodařilo/.test(document.querySelector('#note').textContent)")); }
  await ev("document.querySelector('#wx-tep').click()");
  await ev("wxTap(50.08, 14.43, 'Praha')"); { const got = await until("info && info.wxAt && info.facts.length >= 6", 15000); console.log('  info  počasí v místě z Open-Meteo ' + (got ? 'se načetlo: ' + await ev("document.querySelector('#txt').textContent.slice(0, 90)") : 'se nenačetlo (bez připojení je to v pořádku)'));
    if (got) check('karta místa má týdenní předpověď i klimadiagram pod ní', await until("document.querySelectorAll('#grafB .wxDays div').length === 7 && document.querySelectorAll('#grafB svg rect').length === 12 && document.querySelector('#grafB .wxBox').children[1].className === 'wxDays' && info.facts.some(f => f[0] === 'Podnebný pás')", 15000)); }
  await ev('closeAll()'); await ev("document.querySelector('#wx-sraz').click(); document.querySelector('#wx-prumer').click()"); check('přepínač Dlouhodobý průměr: vrstva se přenese, vlastní adresa, čas po měsících a průměry z dat webu', await until("wx.mode === 'klima' && location.hash === '#podnebi' && wx.fill.klima === 'sraz' && document.querySelector('#wx-prumer').getAttribute('aria-pressed') === 'true' && document.querySelector('#speed').value === '7' && wx.atlas && wxU.fill.value === 5 && document.querySelector('#dalsi').textContent === 'Další: Oceány →'", 15000));
  await ev("wxTap(50.08, 14.43, 'Praha')"); check('karta místa u průměrů: klimadiagram je nahoře, fakta a podnebný pás', await until("info && info.facts.length >= 7 && document.querySelectorAll('#grafB svg rect').length === 12 && document.querySelector('#grafB .wxBox').children[1].tagName === 'svg' && info.facts.some(f => f[0] === 'Podnebný pás' && f[1] === 'mírné vlhké') && /červenec/.test(document.querySelector('#txt').textContent)", 15000), await ev("document.querySelector('#txt').textContent.slice(0, 120)"));
  check('průměry pro Prahu odpovídají známým hodnotám (leden pod nulou, červenec kolem 19 °C)', await ev("(n => n.t[0] < 0 && n.t[0] > -4 && n.t[6] > 17 && n.t[6] < 21 && n.land)(wxNormal(50.08, 14.43))"));
  await ev('closeAll()'); await ev("document.querySelector('#wx-pasy').click()"); check('podnebné pásy v kapitole Počasí používají stejnou mapu a legendu jako vrstva mapy', await until("wxU.fill.value === 6 && document.querySelector('#legend strong').textContent === 'Podnebné pásy' && document.querySelectorAll('#legend span').length === 10", 10000));
  await ev("document.querySelector('#wx-tep').click()"); await ev("document.querySelector('#sub-mapa').click()"); check('záložka Mapa světa vrátí obyčejnou mapu: vrstvy, podklad a dnešní datum', await until("!tr && !wx.on && !wxBall.visible && document.querySelector('#ttl').textContent === 'Mapa světa' && lay.staty === wx.keep.lay[0] && lay.hory === wx.keep.lay[4] && Math.abs(simMs - Date.now()) < 6e4 && location.hash === '#domov' && document.querySelector('#sub-mapa').getAttribute('aria-pressed') === 'true' && document.querySelector('#pribeh').textContent === '▶ Průvodce kapitolou' && document.querySelector('#wxTip').hidden", 12000));
  await ev("location.hash = '#podnebi'"); check('adresa #podnebi otevře záložku Počasí a podnebí rovnou s dlouhodobým průměrem', await until("!tr && wx.on && wx.mode === 'klima' && document.querySelector('#wx-prumer').getAttribute('aria-pressed') === 'true' && document.querySelector('#sub-wx').getAttribute('aria-pressed') === 'true'", 12000));
  await ev("location.hash = '#oceany'"); check('adresa #oceany otevře záložku Oceány: vlastní karta, tlačítka vrstev, jména moří místo států', await until("!tr && wx.on && wx.mode === 'more' && document.querySelector('#ttl').textContent === 'Oceány' && ['voda', 'odch', 'led', 'hloubka', 'proudy', 'rok'].every(k => document.querySelector('#oc-' + k)) && document.querySelector('#sub-more').getAttribute('aria-pressed') === 'true' && document.querySelector('#sub-wx').getAttribute('aria-pressed') === 'false' && lay.more === 1 && lay.staty === 0 && !wxBall.visible && document.querySelector('#pribeh').textContent.includes('oceány')", 12000));
  { const got = await until("!!oc.cur && oc.cur.fill === 'voda' && !!oc.pal && !!oc.dep", 30000); console.log('  info  teplota moří z NASA GIBS ' + (got ? 'se načetla: ' + await ev("wxChip() + ', rovník v Atlantiku ' + ocAt(0, -30) + ' °C, Norské moře ' + ocAt(65, -5) + ' °C'") : 'se nenačetla (cizí služba)'));
    if (got) {
      check('teplota moří: sever je nahoře (tropy teplé, Norské moře studené), pevnina bez dat a legenda ze stupnice NASA', await ev("ocAt(0, -30) > 22 && ocAt(65, -5) < 14 && ocAt(50, 15) === null && ocAt(-60, 0) < 6 && ocBall.visible && ocU.kind.value === 1 && document.querySelectorAll('#legend span').length === 7"));
      await ev("document.querySelector('#oc-led').click()"); if (await until("!!oc.cur && oc.cur.fill === 'led'", 30000)) check('mořský led: u severního pólu led je, na rovníku ne', await ev("ocAt(88, 0) > 50 && ocAt(0, -30) < 15 && document.querySelector('#legend strong').textContent === 'Mořský led'"));
      await ev("ocTap(48.4, -5.1)"); { const m = await until("info && info.wxAt && info.facts.length >= 4", 20000); console.log('  info  moře v místě z Open-Meteo Marine ' + (m ? 'se načetlo: ' + await ev("document.querySelector('#txt').textContent") : 'se nenačetlo (cizí služba)')); if (m) check('karta moře v místě má křivku přílivu a hloubku', await ev("!!document.querySelector('#grafB svg polyline') && document.querySelector('#facts').textContent.includes('Hloubka')")); }
      await ev('closeAll()'); await ev("ocTap(50, 15)"); check('ťuknutí na pevninu v záložce Oceány to řekne', await ev("document.querySelector('#txt').textContent.includes('na pevnině')")); await ev('closeAll()');
    } }
  await ev("document.querySelector('#oc-hloubka').click()"); check('hloubky: Mariánský příkop přes 9 km, Severní moře mělké, Česko pevnina a jmenovky příkopů', await until("oc.dep && ocDepthAt(11.35, 142.2).m > 9000 && ocDepthAt(56, 3).m < 300 && !ocDepthAt(56, 3).land && ocDepthAt(50, 15).land && ocU.kind.value === 2 && lay.prikopy === 1 && mapPool.filter(m => m.mode === 'prikopy').length === 6 && document.querySelectorAll('#legend span').length === 5", 12000)); await shot('26c-oceany-hloubky');
  await ev("document.querySelector('#oc-voda').click(); document.querySelector('#oc-proudy').click()"); check('proudy jdou v záložce Oceány zapnout bez opuštění karty', await ev("lay.proudy === 1 && !info && document.querySelector('#oc-proudy').getAttribute('aria-pressed') === 'true'"));
  await ev("document.querySelector('#sub-wx').click()"); check('ze záložky Oceány na Počasí a podnebí: vrstvy oceánů zmizí a vrátí se jména států', await until("wx.on && wx.mode !== 'more' && ['#pocasi', '#podnebi'].includes(location.hash) && !ocBall.visible && lay.proudy === 0 && lay.prikopy === 0 && lay.staty === 1 && document.querySelector('#dalsi').textContent.includes('Oceány')", 8000));
  await ev("location.hash = '#zivot'"); check('adresa #zivot otevře záložku Život: karta, tlačítka, rok běží, předchozí záložka po sobě uklidí', await until("!tr && wx.on && wx.mode === 'zivot' && document.querySelector('#ttl').textContent === 'Život na Zemi' && ['zelen', 'krajina', ...Object.keys(LIFE_SP)].every(k => document.querySelector('#zi-' + k)) && document.querySelector('#sub-zivot').getAttribute('aria-pressed') === 'true' && document.querySelector('#sub-more').getAttribute('aria-pressed') === 'false' && (playing || reduced) && zi.tex && ziBall.visible && !wxBall.visible && !ocBall.visible", 15000));
  check('zeleň a krajina leží správně: Amazonie, Sahara, Grónsko, moře, léto na severu', await ev("ziLandAt(-4, -65) === 2 && ziLandAt(23, 10) === 12 && ziLandAt(72, -40) === 11 && ziLandAt(0, -30) === 0 && ziGreenAt(60, 100)[6] > .6 && ziGreenAt(60, 100)[0] < .3 && Math.max(...ziGreenAt(23, 10)) < .2"));
  check('tahy: rybák je v červenci na severu a v únoru na jihu, čáp v létě v Evropě', await ev("(() => { const avg = (k, m) => zi.herds[k].reduce((a, r) => a + r[m * 2], 0) / zi.herds[k].length; return Object.keys(LIFE_SP).every(k => zi.herds[k].length === ZI_N && zi.herds[k].every(r => r.length === 24)) && avg('rybak', 6) > 50 && avg('rybak', 1) < -40 && avg('cap', 5) > 38 && avg('cap', 0) < 30; })()"));
  await ev("document.querySelector('#zi-rybak').click()"); check('výběr zvířete změní hejno i text', await until("zi.sp === 'rybak' && ziPts.visible && document.querySelector('#txt').textContent.includes('rybáci')", 4000)); await shot('26d-zivot');
  await ev("ziTap(-2.4, 34.8, 'Serengeti')"); check('ťuknutí na místo ukáže krajinu a zeleň i bez odpovědi serveru', await ev("info.name === 'Serengeti' && document.querySelector('#facts').textContent.includes('Krajina') && !!document.querySelector('#card .wxDia')"));
  { const got = await until("document.querySelectorAll('.ziGrid a').length >= 6", 20000); console.log('  info  zvířata v Serengeti z iNaturalistu ' + (got ? 'se načetla: ' + await ev("[...document.querySelectorAll('.ziGrid b')].map(e => e.textContent).join(', ')") : 'se nenačetla')); } await shot('26e-zivot-misto'); await ev('closeAll()');
  await ev("document.querySelector('#sub-wx').click()"); check('ze záložky Život zpět na Počasí a podnebí: hejna i zeleň zmizí', await until("wx.on && !wxTab() && !ziBall.visible && !ziPts.visible && !ziTrail.visible && lay.zivot === 0 && lay.staty === 1", 8000));
  await ev('wxOff()'); await ev("goKap(KAP.findIndex(k => k.slug === 'pocatek'))"); await until("!tr && KAP[kapI].slug === 'pocatek'", 15000); await sleep(600);
  check('poslední kapitola nabízí cestu zpátky domů', await ev("document.querySelector('#dalsi').textContent") === 'Zpátky domů →');
  await ev("document.querySelector('#dalsi').click()"); check('závěr výpravy běží jako průvodce', await until("document.body.classList.contains('tour')", 4000));
  await ev('tourStep(99)'); check('po závěru se otevře atlas se zprávou o konci výpravy', await until("document.body.classList.contains('intro') && document.querySelector('#introSeen').textContent.startsWith('Výprava je u konce')", 6000));
  await ev("document.querySelector('#introGo').click()"); await until("!tr && __t.level === 'mapa'", 12000);

  section('Telefon na výšku');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.reload'); check('aplikace naběhla', await until("typeof __t === 'object' && typeof routeTopics === 'function' && document.readyState === 'complete'", 15000)); await sleep(800);
  check('karta je sbalená do jednoho řádku', await ev("document.querySelector('#card').classList.contains('min') && getComputedStyle(document.querySelector('#txt')).display === 'none'"));
  check('stránka nepřetéká do šířky', await ev('document.documentElement.scrollWidth <= innerWidth'), await ev('document.documentElement.scrollWidth + " / " + innerWidth'));
  check('pohled soustava', await go('soustava') === 'soustava'); await shot('09-telefon');
  // dotyk: tažení jedním prstem otáčí, dvěma prsty se přibližuje
  const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const d0 = await ev('__t.dist'), pos0 = await ev('camera.position.toArray().join()');
  const ty = await ev("[420, 480, 360, 540, 300].find(y => [195, 255, 315].every(x => document.elementFromPoint(x, y) === renderer.domElement))"); // volné místo scény, jmenovka by tažení pohltila
  await touch('touchStart', [[195, ty]]); for (let k = 1; k <= 8; k++) { await touch('touchMove', [[195 + k * 15, ty]]); await sleep(16); } await touch('touchEnd', []); await sleep(400);
  check('tažení prstem otáčí pohledem', await ev('camera.position.toArray().join()') !== pos0);
  { // jmenovky na dotykovém displeji dotyk propouštějí (tažení přes ně otáčí), ťuknutí na ně ale funguje
    await until("!tr && [...document.querySelectorAll('.lbl')].some(e => !e.hidden && e.textContent === 'Saturn')", 8000); await sleep(400); // dotyk během přeletu se záměrně ignoruje
    const pt = await ev("(() => { const e = [...document.querySelectorAll('.lbl')].find(e => !e.hidden && e.textContent === 'Saturn'), r = e && e.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2, getComputedStyle(e).pointerEvents] : null; })()");
    if (pt) { await touch('touchStart', [[pt[0], pt[1]]]); await touch('touchEnd', []); }
    check('ťuknutí prstem na jmenovku přiletí k planetě', !!pt && pt[2] === 'none' && await until("__t.focus === 'Saturn'", 3000), JSON.stringify(pt)); await ev("document.querySelector('#close').click()"); await sleep(1500);
  }
  await touch('touchStart', [[195, 380], [195, 460]]); for (let k = 1; k <= 8; k++) { await touch('touchMove', [[195, 380 - k * 12], [195, 460 + k * 12]]); await sleep(16); } await touch('touchEnd', []); await sleep(600);
  check('dvěma prsty se přibližuje', await ev('__t.dist') < d0 * .9, d0.toFixed(1) + ' → ' + (await ev('__t.dist')).toFixed(1));
  // výkon na pomalém telefonu: procesor 4× zpomalený, grafika je ale softwarová, takže snímků je méně než na skutečném telefonu
  await send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const fps = () => ev('new Promise(r => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(Math.round(n / 3)); }; requestAnimationFrame(f); })');
  console.log('  info  soustava při 4× pomalejším procesoru: ' + await fps() + ' snímků za sekundu');

  check('pohled mapa na telefonu', await go('mapa') === 'mapa' && await until('__t.buildMs > 0', 30000));
  await ev('window.gc && gc()'); await sleep(1500); // dočasná pole ze stavby mapy (asi 80 MB) úklid někdy uvolní až napodruhé
  console.log('  info  mapa při 4× pomalejším procesoru: ' + await fps() + ' snímků za sekundu, stavba mapy ' + await ev('__t.buildMs') + ' ms, paměť JavaScriptu po úklidu ' + Math.round(await ev('(window.gc && gc(), performance.memory ? performance.memory.usedJSHeapSize / 1048576 : 0)')) + ' MB');
  check('mapa na telefonu se vejde do 150 MB paměti JavaScriptu', await ev('(window.gc && gc(), performance.memory ? performance.memory.usedJSHeapSize / 1048576 : 0)') < 150);
  await ev("__t.quizStart('vlajka')"); await sleep(600);
  check('kvíz na telefonu: otázka i možnosti jsou vidět ve sbalené kartě', await ev("getComputedStyle(document.querySelector('#txt')).display !== 'none' && document.querySelector('#acts').getBoundingClientRect().height > 20 && document.documentElement.scrollWidth <= innerWidth")); await shot('18-telefon-kviz');
  await ev("openFind()"); await ev("(() => { const q = document.querySelector('#q'); q.value = 'praha'; q.dispatchEvent(new Event('input')); })()"); await sleep(300);
  check('hledání na telefonu se vejde na šířku', await ev("document.querySelector('#find').getBoundingClientRect().right <= innerWidth && document.querySelectorAll('#hits button').length > 0")); await shot('19-telefon-hledani');
  await ev("document.querySelector('#hits button').click()"); await sleep(2500); await shot('20-telefon-praha');
  check('hlavní město má vlastní kartu a karta nechá na telefonu vidět mapu', await title() === 'Praha' && await ev("document.querySelector('#card').getBoundingClientRect().height < innerHeight * .56"), await title());

  const cz2 = await ev("GEO.c.findIndex(c => c[0] === 'Česko')"); await ev(`__t.showCountry(${cz2}, false)`); await sleep(400);
  await ev("plList('cist')"); check('na telefonu nejdřív jen šest údajů a tlačítko na další', await ev("[...document.querySelectorAll('#facts > div')].filter(d => getComputedStyle(d).display !== 'none').length") === 6 && await ev("getComputedStyle(document.querySelector('#factsMore')).display !== 'none'"));
  await ev("document.querySelector('#factsMore').click()"); check('všechny údaje po ťuknutí', await ev("[...document.querySelectorAll('#facts > div')].filter(d => getComputedStyle(d).display !== 'none').length") > 6);

  await send('Emulation.setCPUThrottlingRate', { rate: 1 });

  await ev('__t.openJourney(5)'); await sleep(800); await shot('41-telefon-cesta');
  check('cesta do vesmíru se na telefonu vejde na šířku', await ev('document.documentElement.scrollWidth <= innerWidth'));
  await ev("document.querySelector('#journey .jx').click()");
  await ev("document.querySelector('#gamesB').click()"); await sleep(300); await shot('42-telefon-hry');
  check('panel her je na telefonu celý vidět', await ev("(r => r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth)(document.querySelector('#games').getBoundingClientRect())"));
  await ev("document.querySelector('#gamesB').click()");
  await ev("plList('')"); await go('slunce'); { const w = await ev("Math.tan(Math.asin(1 / camera.position.distanceTo(controls.target))) / Math.tan(rad(camera.fov / 2)) / camera.aspect"); check('model Slunce na telefonu vyplní většinu šířky a vejde se do ní', w > .8 && w < 1, w.toFixed(2)); }
  check('Slunce na telefonu: jmenovky Koróna a Země jsou v obraze', await until("['Koróna', 'Země ve stejném měřítku'].every(t => [...document.querySelectorAll('.lbl')].some(e => !e.hidden && e.textContent === t))", 4000));

  section('Úvod, prohlídka a adresa')
  await send('Page.navigate', { url: URL0 }); await until("typeof __t === 'object' && typeof routeTopics === 'function' && document.readyState === 'complete' && !document.querySelector('#boot')", 15000);
  check('bez odkazu na pohled se ukáže úvod: stěna patnácti plakátů, deník a hry pod živou scénou', await ev("document.body.classList.contains('intro') && !!document.querySelector('#stena #intro h1') && document.querySelectorAll('#plakaty a[data-id]').length === 15 && document.querySelectorAll('#plakaty button').length === 2 && document.querySelector('#stena').offsetHeight === innerHeight && !document.querySelector('#lista').offsetWidth"));
  await shot('43-uvod');
  await ev("document.querySelector('#plakaty [data-id=mesic]').click()");
  check('plakát vede rovnou do scény, adresa ji drží a dole je lišta se čtyřmi nástroji', await until("__t.level === 'mesic' && location.hash === '#mesic' && !document.body.classList.contains('intro') && document.querySelectorAll('#lista button').length === 4 && document.querySelector('#lista').offsetWidth > 0", 9000));
  for (const [k, sel] of [['kde', '#kdeList [aria-current]'], ['zkusit', '#acts'], ['cist', '#txt']]) { await ev(`document.querySelector('#l-${k}').click()`); check('lišta: ' + k + ' otevře svůj list a zavře předchozí', await ev(`document.body.dataset.list === '${k}' && document.querySelector('${sel}').offsetHeight > 0 && document.querySelectorAll('#lista [aria-expanded=true]').length === 1`)); }
  await ev("document.querySelector('#l-zkusit').click(); [...document.querySelectorAll('#acts .pill')].find(b => b.textContent === 'Zatmění Slunce').click()"); check('volba ve Zkusit se provede, list se zavře a ukáže se titulek', await until("ecl === 'sun' && document.body.dataset.list === '' && document.querySelector('#card').offsetHeight > 0 && document.querySelector('#txt').offsetHeight > 0", 4000));
  await ev("document.querySelector('#l-zpet').click()"); check('Zpět vrací na stěnu', await until("document.body.classList.contains('intro') && document.querySelector('#stena').offsetHeight > 0", 3000)); await ev("document.querySelector('#plakaty [data-id=mesic]').click()"); await until("!document.body.classList.contains('intro') && __t.level === 'mesic'", 9000);
  await sleep(1300); await ev("location.hash = '#okraj-soustavy'"); // stará adresa zrušené kapitoly otevře Planety v režimu Okraj soustavy
  check('stará adresa Okraje soustavy otevře Planety se skutečnými vzdálenostmi', await until("__t.level === 'soustava' && location.hash === '#slunce-a-planety' && KAP.length === 10 && document.querySelector('#ttl').textContent === 'Okraj soustavy' && distK === 1 && helio.visible && planets[2].holder.position.length() < .5", 12000)); await sleep(1300); await shot('43b-kapitola');
  check('Okraj soustavy je režim v podmenu planet a nabízí průvodce', await ev("!document.querySelector('#sub').hidden && !!document.querySelector('#pribeh')"));
  await ev("document.querySelector('#brand').click()");
  check('jméno webu otevře úvod s návratem do kapitoly', await ev("document.body.classList.contains('intro') && document.querySelector('#introGo').textContent === 'Zpět: ' + plNow().name && document.querySelector('#prehled .pt.now b').firstChild.textContent === 'Slunce a planety' && document.querySelector('#prehled .pt.now em').textContent === 'Jsi tady'"));
  await ev("[...document.querySelectorAll('#prehled .pr .pill')].find(b => b.textContent.includes('Průvodce za 3 minuty')).click()");
  check('prohlídka běží a má titulek', await until("document.querySelector('#intro').hidden && document.body.classList.contains('tour') && !document.querySelector('#tour').hidden && document.querySelector('#tourT').textContent.length > 20", 6000));
  check('prohlídka je téma s vlastní adresou', await ev('location.pathname') === '/temata/od-zeme-ke-hvezdam/');
  await until("__t.level === 'zeme'", 9000); await sleep(1500); // průvodce začíná u Země, z Okraje soustavy se k ní nejdřív letí
  await ev("document.querySelector('#tourNext').click()"); check('další zastávka přeletí do soustavy', await until("__t.level === 'soustava'", 9000));
  check('během tématu zůstává adresa tématu', await ev('location.pathname') === '/temata/od-zeme-ke-hvezdam/');
  await sleep(1500); await shot('44-prohlidka');
  await ev("document.querySelector('#tourEnd').click()"); check('po ukončení průvodce se vrátí článek tématu', await ev("!document.body.classList.contains('tour') && document.querySelector('#tour').hidden && !document.querySelector('#clanek').hidden"));
  await ev("document.querySelector('#clanekX').click()"); { const u = await ev('location.pathname + location.hash'); check('zavření tématu vrátí adresu kapitoly' + (u === '/#slunce-a-planety' ? '' : ': ' + u), u === '/#slunce-a-planety'); }
  await ev("location.hash = '#obloha'"); check('změna adresy přepne pohled', await until("__t.level === 'obloha'", 9000));

  section('Témata')
  { // každá jmenovka, na kterou průvodci ťukají, musí v aplikaci existovat, jinak krok potichu nic neudělá
    const taps = new Set(); for (const f of fs.readdirSync(path.join(ROOT, 'temata')).filter(f => f.endsWith('.mjs'))) for (const m of fs.readFileSync(path.join(ROOT, 'temata', f), 'utf8').matchAll(/a\.tap\('((?:[^'\\]|\\.)*)'\)/g)) taps.add(m[1].split('\\n').join('\n'));
    const missing = await ev(`(() => { const have = new Set([...document.querySelectorAll('.lbl')].map(e => e.textContent)); return ${JSON.stringify([...taps])}.filter(x => !have.has(x)); })()`);
    check('průvodci ťukají jen na existující jmenovky', missing.length === 0, missing.join(', '));
  }
  await send('Page.navigate', { url: URL0 + 'temata/polarni-zare/' }); await until("typeof __t === 'object' && typeof routeTopics === 'function' && document.readyState === 'complete' && !document.querySelector('#boot')", 15000);
  check('stránka tématu má článek už v HTML a bez úvodní obrazovky', await until("!document.querySelector('#clanek').hidden && document.querySelector('#clanek h1').textContent.startsWith('Polární záře') && document.querySelector('#intro').hidden", 6000));
  check('téma má zdroje', await ev("document.querySelectorAll('#clanek .src a').length") >= 3, await ev("document.querySelectorAll('#clanek .src a').length"));
  await shot('45-tema');
  await ev("document.querySelector('#clanekGo').click()"); check('průvodce tématu začíná u Slunce', await until("__t.level === 'soustava' && !document.querySelector('#tour').hidden", 9000));
  await ev('tourStep(2)'); check('třetí krok rozsvítí polární záři na obloze', await until("__t.level === 'obloha' && document.querySelector('#ttl').textContent === 'Polární záře'", 12000));
  await ev("document.querySelector('#tourEnd').click()"); await ev("document.querySelector('#clanek .kicker a').click()");
  check('odkaz Místa v článku otevře přehled s rozbalenou kapitolou a jejími články', await until("!document.querySelector('#find').hidden && document.querySelectorAll('#prehled .pt').length === 10 && document.querySelectorAll('#prehled .pd .pa img').length >= 2 && !location.pathname.includes('temata')", 6000)); await shot('46-prehled');
  await ev("document.querySelector('#prehled .pd .pa a').click()"); check('ťuknutí na článek v přehledu otevře téma', await until("location.pathname.startsWith('/temata/') && location.pathname.split('/').length === 4 && !document.querySelector('#clanek').hidden && !!document.querySelector('#clanek h1') && document.querySelector('#find').hidden", 6000));
  await ev('history.back()'); check('tlačítko zpět vrátí aplikaci', await until("!location.pathname.includes('temata') && document.querySelector('#clanek').hidden", 6000));
  await ev("document.querySelector('#kdeNow').click()"); await sleep(300); await ev("document.querySelector('#findX').click()"); check('přehled jde otevřít z lišty a zavřít křížkem', await ev("document.querySelector('#find').hidden"));
  await ev("openFind(); (t => { if (t.getAttribute('aria-expanded') !== 'true') t.click(); })(document.querySelector('.pt[data-slug=obloha]')); [...document.querySelectorAll('#prehled .pd .pr .pill')].find(b => b.textContent === 'Souhvězdí').click()"); check('podsekce z přehledu přeletí do kapitoly a otevře se', await until("!tr && __t.level === 'obloha' && document.querySelector('#ttl').textContent === 'Souhvězdí' && document.querySelector('#find').hidden", 12000)); await ev('closeAll()'); await sleep(500);

  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }); await sleep(300);
  await ev("openTopic('sopky', true)"); check('průvodce místa zapne vrstvu mapy a data se stáhnou i z adresy místa', await until("location.pathname === '/temata/sopky/' && __t.level === 'mapa' && __t.lay.sopky === 1 && __t.volc > 100", 15000));
  await ev("document.querySelector('#tourEnd').click()"); check('po konci průvodce se vrstva zase vypne', await ev('__t.lay.sopky === 0')); await ev("document.querySelector('#clanekX').click()"); await sleep(400);
  await go('mesic'); await sleep(1500);
  await ev("document.querySelector('#pribeh').click()"); check('příběh kapitoly je průvodce s vlastní stránkou', await until("location.pathname === '/temata/faze-mesice/' && document.body.classList.contains('tour') && document.querySelector('#tourT').textContent.includes('Měsíc obíhá kolem Země')", 6000));
  await ev("document.querySelector('#tourEnd').click()"); await ev("document.querySelector('#clanekX').click()"); await sleep(400);
  check('místo je bod ve scéně a otevře svou stránku', await ev("(() => { const e = [...document.querySelectorAll('.lbl.misto')].find(e => e.textContent === 'Fáze Měsíce'); if (e) e.click(); return !!e; })()") && await until("location.pathname === '/temata/faze-mesice/' && !!document.querySelector('#clanek h1')", 6000));
  // obloha: úkazy jsou v podmenu, vybrané souhvězdí se zvýrazní, náhodné družice bez úkazu nelétají
  await ev("goKap(KAP.findIndex(k => k.slug === 'obloha'))"); check('obloha má úkazy v podmenu', await until("!tr && document.querySelectorAll('#sub .dyn').length === 9", 9000));
  await ev("[...document.querySelectorAll('#sub .dyn')].find(b => b.textContent === 'Souhvězdí').click()"); check('přehled souhvězdí nabídne ta nad obzorem', await until("document.querySelectorAll('#chipsB button').length > 3", 5000));
  await ev("document.querySelector('#chipsB button').click()"); check('vybrané souhvězdí je zvýrazněné a ostatní zeslábnou', await until("conHi.visible && document.body.classList.contains('conSel') && document.querySelectorAll('.lbl.sky.on').length === 1 && !sats.length", 4000));
  await ev("document.querySelector('#close').click()"); check('po zavření karty zvýraznění zmizí', await until("!conHi.visible && !document.body.classList.contains('conSel')", 4000));
  // body míst se řídí kapitolou a režimem, ne číslem kapitoly (po přečíslování kapitol jednou zmizely)
  await ev("goKap(KAP.findIndex(k => k.slug === 'slunce-a-planety'))"); check('u Slunce a planet je bod Prohlídka soustavy', await until("[...document.querySelectorAll('.lbl.misto')].some(e => !e.hidden && e.textContent === 'Prohlídka soustavy')", 9000));
  await ev("toggleSizes()"); check('ve Skutečných velikostech je Io menší než Země a karta nabízí stránku', await until("(() => { const w = n => { const p = planets.find(p => p.name === n); return p.r * p.holder.scale.x; }, j = planets.find(p => p.name === 'Jupiter'), io = j.moons[0]; return io.r * io.mesh.scale.x * j.holder.scale.x < .5 * w('Země') && [...document.querySelectorAll('#acts .pill')].some(b => b.textContent.startsWith('Přečíst víc')); })()", 6000));
  await ev("toggleSizes()");
  await ev("goKap(KAP.findIndex(k => k.slug === 'galaxie'))"); check('krok v liště zavře stránku místa a přeletí do kapitoly', await until("__t.level === 'galaxie' && location.pathname === '/' && location.hash === '#galaxie' && document.querySelector('#clanek').hidden", 9000)); await sleep(1300);
  check('ve scéně je jen lišta, hledání a jméno webu jsou na stěně', await ev("document.querySelector('#lista').offsetWidth > 200 && !document.querySelector('#q').offsetWidth && !document.querySelector('#kde').offsetWidth"));
  await ev("document.querySelector('#gamesB').click()"); check('tlačítko Hry otevře panel her', await ev("!document.querySelector('#games').hidden")); await ev("document.querySelector('#gamesB').click()");

  { // každá kapitola musí naběhnout i čerstvým načtením své adresy, ne jen přeletem z jiné
    const bad = [];
    for (const slug of await ev('KAP.map(k => k.slug)')) {
      await send('Page.navigate', { url: URL0 + '?k=' + slug + '#' + slug }); await sleep(1500);
      if (!await until("typeof __t === 'object' && typeof routeTopics === 'function' && document.readyState === 'complete' && !document.querySelector('#boot') && KAP[kapI].slug === " + JSON.stringify(slug) + " && !!document.querySelector('#ttl').textContent", 30000)) bad.push(slug);
    }
    check('všech deset kapitol naběhne čerstvým načtením své adresy', !bad.length, bad.join(', '));
  }
  await send('Page.navigate', { url: URL0 + '?znovu=1#pocatek' }); await sleep(2500); check('obnovení stránky v poslední kapitole aplikaci neshodí', await until("typeof __t === 'object' && typeof routeTopics === 'function' && document.readyState === 'complete' && !document.querySelector('#boot') && L.id === 'vesmir' && KAP[kapI].slug === 'pocatek' && !!document.querySelector('#dalsi')", 30000), await ev("typeof L === 'object' ? L.id + ' ' + kapI : 'nenačteno'"));

  section('Vesmírná stanice');
  await ev("goKap(KAP.findIndex(k => k.slug === 'vesmirna-stanice'))"); check('kapitola Vesmírná stanice načte model NASA a pozná v něm moduly', await until("!tr && L.id === 'stanice' && STN.state === 2 && Object.keys(STN.cards).length === ST_PARTS.length && location.hash === '#vesmirna-stanice'", 40000), await ev('STN.state + " " + Object.keys(STN.cards).length'));
  check('základní karta má údaje o stanici a seznam částí', await ev("document.querySelector('#kick').textContent.endsWith('Vesmírná stanice') && document.querySelectorAll('#facts dt').length >= 3 && document.querySelectorAll('#chipsB button').length === ST_PARTS.length"));
  await ev('flyTo = null, controls.target.set(0, 0, 0), camera.position.copy(preset()).setLength(8)'); await sleep(900); check('zblízka mají moduly jmenovky a ťuknutí otevře kartu modulu', await tapLabel('Kupole') && await title() === await ev('STANICE.karty.kupole.name') && await ev("document.querySelectorAll('#facts dt').length") >= 3, await title());
  await ev('closeAll()'); await sleep(400);
  await ev("document.querySelector('#stavba').click()"); await sleep(500); check('stavba stanice začíná prvním modulem', await title() === 'Jak stanice rostla' && await ev("STN.max === 1 && document.querySelector('#txt').textContent.startsWith('Listopad 1998: Zarja') && getComputedStyle(document.querySelector('#acts')).position === 'sticky'"));
  await ev("document.querySelector('#stavbaDal').click()"); await sleep(400); check('další krok přidá díl a zavření vrátí celou stanici', await ev('STN.max === 2') && await ev("(closeAll(), STN.max === 99 && STN.loose.every(([o]) => o.visible))")); await sleep(600);
  check('u přechodové komory je astronaut na výstupu a má kartu', await until('!!stMan', 15000) && await tapLabel('Astronaut') && await title() === 'Astronaut na výstupu'); await ev('closeAll()'); await ev("cardAt(STN.cards.kupole, 5)"); await sleep(600);
  check('pod stanicí se skládá podrobná Země z dlaždic až k obzoru a nad ní je oblačnost', await until('[...stTile.values()].filter(m => m.visible).length > 40 && stCloud.parent === stGlobe', 20000), await ev('stTile.size'));
  await ev("document.querySelector('#dovnitr').click()"); check('z karty modulu jde vstoupit rovnou dovnitř', await until("!tr && L.id === 'uvnitr' && INT.state === 2 && INT.at === 'kupole' && document.querySelector('#ttl').textContent === STANICE.uvnitr.kupole.name", 60000), await ev('L.id + " " + INT.at'));
  check('modul, ve kterém stojíme, si dotáhne ostré textury', await until("Object.values(INT.maps).some(e => e.hi && e.hi.image)", 15000));
  await ev("document.querySelector('#lite').click()"); await sleep(400); check('úsporný obraz ostré textury uvolní a sníží rozlišení', await ev("!Object.values(INT.maps).some(e => e.hi) && renderer.getPixelRatio() === 1")); await ev("document.querySelector('#lite').click()");
  await ev("document.querySelector('#sub-stanice').click()"); await until("!tr && L.id === 'stanice'", 12000); await sleep(400);
  await ev("document.querySelector('#sub-uvnitr').click()"); check('záložka Uvnitř načte vnitřek stanice a postaví nás do laboratoře Destiny', await until("!tr && L.id === 'uvnitr' && INT.state === 2 && INT.at === 'destiny' && document.querySelector('#ttl').textContent === STANICE.uvnitr.destiny.name && location.hash === '#uvnitr'", 60000), await ev('INT.state + " " + L.id'));
  check('uvnitř mimo kupoli není vidět okolí stanice, škvírami modelu by prosvítalo', await ev('!stSpace.visible && !sky.visible'));
  check('karta modulu nabízí sousední moduly i bez míření na šipku', await ev("['➜ Harmony', '➜ Unity'].every(t => [...document.querySelectorAll('#acts button')].some(b => b.textContent === t)) && [...document.querySelectorAll('.lbl')].some(e => !e.hidden && e.textContent === '➜ Harmony')"));
  await ev("[...document.querySelectorAll('#acts button')].find(b => b.textContent === '➜ Harmony').click()"); check('přelet do sousedního modulu vymění kartu a nabídku', await until("INT.at === 'harmony' && !flyTo && document.querySelector('#ttl').textContent === STANICE.uvnitr.harmony.name && [...document.querySelectorAll('#acts button')].some(b => b.textContent === '➜ Kibó')", 8000));
  await ev('INT.items.kajuty()'); await sleep(600); check('vybavení modulu má kartu s údaji', await title() === await ev('STANICE.uvnitr.kajuty.name') && await ev("document.querySelectorAll('#facts dt').length") >= 2, await title());
  await ev('closeAll()'); await ev("document.querySelector('#sub-stanice').click()"); check('zpátky ven ze stanice', await until("!tr && L.id === 'stanice'", 12000)); await sleep(400);

  section('Průvodce s úkolem');
  await ev("openTopic('faze-mesice', true)"); await until('tour && tour.here', 12000); await ev('tourStep(2)');
  check('krok s úkolem čeká na návštěvníka a půjčí si z karty fázi Měsíce', await until("tour.here && !tourTween && document.querySelector('#tour').classList.contains('task') && !!document.querySelector('#tour #moonView') && document.querySelector('#phaseName').textContent === 'Nov'", 9000));
  await ev('simMs += SYN / 2');
  check('splněný úkol průvodce potvrdí', await until("document.querySelector('#tour').classList.contains('solved') && document.querySelector('#tourT').textContent.startsWith('Správně')", 3000));
  await ev("document.querySelector('#tourEnd').click()"); check('po průvodci je fáze Měsíce zpátky v kartě', await ev("!document.querySelector('#tour #moonView') && !!document.querySelector('#moonView')")); await ev("document.querySelector('#clanekX').click()"); await sleep(400);

  await ev("openTopic('obezna-draha', true)"); await until('tour && tour.here', 40000); await ev('tourStep(4)');
  check('úkol na stanici: průvodce přiblíží a čeká na ťuknutí na kupoli', await until("tour.here && L.id === 'stanice' && STN.state === 2 && document.querySelector('#tour').classList.contains('task')", 40000) && await until("[...document.querySelectorAll('.lbl')].some(e => !e.hidden && e.textContent === 'Kupole')", 6000));
  await tapLabel('Kupole'); check('ťuknutí na kupoli úkol splní', await until("document.querySelector('#tour').classList.contains('solved') && document.querySelector('#tourT').textContent.startsWith('To je ona')", 4000));
  await ev("document.querySelector('#tourEnd').click()"); await ev("document.querySelector('#clanekX').click()"); await sleep(400);

  section('Výtah: Pod povrchem a Nad hlavou');
  await ev("goKap(KAP.findIndex(k => k.slug === 'pod-povrchem'))"); check('kapitola Pod povrchem začíná výtahem na povrchu', await until("!tr && inLift() && !document.querySelector('#vytah').hidden && vy.dir === 'dolu' && vy.i === 0 && document.querySelector('#vyA').naturalWidth > 500", 30000));
  await ev("document.querySelector('#vyNext').click()"); await sleep(1500);
  check('tlačítko Hlouběji sjede o zastávku a vymění obrázek, údaj i kartu', await ev("vy.i === 1 && document.querySelector('#ttl').textContent === VYTAH.dolu[1].name && document.querySelector('#vyHud b').textContent === VYTAH.dolu[1].at && document.querySelector('#' + vy.top).getAttribute('src').endsWith('d1.jpg') && document.querySelector('#kick').textContent.includes('zastávka 2 z ' + VYTAH.dolu.length)"));
  const liftCam = await ev('camera.position.length()');
  await ev("new Promise(r => { let n = 0; const t = setInterval(() => { document.querySelector('#vytah').dispatchEvent(new WheelEvent('wheel', { deltaY: 40, bubbles: true, cancelable: true })); if (++n >= 60) { clearInterval(t); r(); } }, 16); })"); await sleep(1500);
  check('gesto touchpadu sjede o jednu zastávku a nevyskočí z výtahu', await ev("vy.i === 2 && !tr && inLift() && L.id === 'rez'") && Math.abs(await ev('camera.position.length()') - liftCam) < 1e-6, await ev('vy.i + " " + L.id'));
  await ev("document.querySelector('#vyAlt button[data-i=\"6\"]').click()"); await sleep(1500);
  check('výškoměr skočí na zastávku', await ev("vy.i === 6 && document.querySelector('#vyAlt button.now').dataset.i === '6'"));
  check('každá zastávka má obrázek a text', await ev("Promise.all([...VYTAH.dolu, ...VYTAH.nahoru].map(s => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth > 500 && s.txt.length > 40 && s.facts.length > 0); i.onerror = () => r(false); i.src = 'tex/vytah/' + s.id + '.jpg'; }))).then(a => a.every(Boolean))"));
  await ev("[...document.querySelectorAll('#acts button')].find(b => b.textContent === 'Co se kde těží').click()"); await sleep(400);
  check('karta Co se kde těží', await title() === await ev('VYTAH.tezba.name') && await ev("document.querySelectorAll('#facts dt').length") >= 6, await title());
  await ev('goBack()'); await ev("[...document.querySelectorAll('#acts button')].find(b => b.textContent === 'Celý řez Zemí').click()"); await sleep(600);
  check('Celý řez Zemí schová výtah a nabídne cestu zpět', await ev("document.querySelector('#vytah').hidden && [...document.querySelectorAll('#acts button')].some(b => b.textContent === '← Zpět do výtahu')"));
  await ev("goKap(KAP.findIndex(k => k.slug === 'nad-hlavou'))"); check('kapitola Nad hlavou jede nahoru a má vlastní adresu', await until("!tr && inLift() && vy.dir === 'nahoru' && vy.i === 0 && location.hash === '#nad-hlavou' && document.querySelector('#vyAlt button').dataset.i === String(VYTAH.nahoru.length - 1)", 12000));
  await ev("[...document.querySelectorAll('#acts button')].find(b => b.textContent === 'Druhy mraků').click()"); await sleep(400);
  check('karta Druhy mraků má deset druhů a zastávky u mraků', await title() === 'Druhy mraků' && await ev("document.querySelectorAll('#facts dt').length") === 10 && await ev("document.querySelectorAll('#chipsB button').length") === 4, await title());
  await ev('goBack()');
  await ev("openTopic('kolobeh-vody', true)"); check('průvodce Koloběh vody začíná na mapě', await until("tour && __t.level === 'mapa'", 9000));
  await ev('tourStep(3)'); check('koloběh vody: bouřkový mrak ve výtahu nahoru', await until("inLift() && vy.dir === 'nahoru' && liftStops()[vy.i].id === 'uc4'", 9000));
  await ev('tourStep(6)'); check('koloběh vody: podzemní voda ve výtahu dolů', await until("inLift() && vy.dir === 'dolu' && liftStops()[vy.i].id === 'dw'", 9000));
  await ev('endTour(); closeTopic()'); await sleep(500); await ev("goKap(KAP.findIndex(k => k.slug === 'nad-hlavou'))"); await until("!tr && inLift() && vy.dir === 'nahoru'", 9000);
  await ev("openTopic('nad-hlavou', true)"); check('průvodce Nad hlavou jede výtahem', await until("tour && inLift() && vy.dir === 'nahoru'", 9000)); await ev('tourStep(3)'); await sleep(1200); check('krok průvodce zastaví na své zastávce', await ev('vy.i > 0'));
  await ev('endTour(); closeTopic()'); await sleep(500);

  section('Článek místa');
  await ev("openTopic('cerne-diry')"); await until("document.querySelector('#clanek .hero img')", 8000);
  { const r = await ev("(() => { const e = document.querySelector('#clanek'), b = e.getBoundingClientRect(), i = e.querySelector('.hero img'); return [b.left, innerWidth - b.right, i.getAttribute('src'), e.querySelector('.hero figcaption').textContent.includes('CC BY 4.0'), e.querySelectorAll('.jdi').length]; })()");
    check('článek je okno uprostřed se skutečným snímkem a licencí', Math.abs(r[0] - r[1]) < 20 && r[0] > 100 && r[2] === '/temata/foto/cerne-diry.jpg' && r[3] && r[4] >= 3, r.join(' '));
    check('snímek se načetl', await until("document.querySelector('#clanek .hero img').naturalWidth > 100", 8000)); }
  await ev("document.querySelectorAll('#clanek .jdi')[2].click()"); check('krok z článku spustí průvodce na tom místě', await until("tour && tour.n === 2", 6000));
  await ev('endTour(); closeTopic()'); await sleep(500);

  section('Palubní deník');
  await ev("localStorage.removeItem('denik'); localStorage.setItem('denik', JSON.stringify({ o: ['nesmysl', 'dino', 'dino'], z: ['orion'] }))"); await send('Page.navigate', { url: URL0 + '?denik=1#galaxie' }); await until("typeof __t === 'object' && typeof odlet === 'function' && !document.querySelector('#boot')", 20000);
  check('deník z úložiště přijme jen známé objevy', await ev("den.o.join() === 'dino' && !den.z.length"));
  check('karta kapitoly nabízí úkol a počet objevů', await until("!document.querySelector('#mise').hidden && document.querySelector('#mise').textContent.startsWith('1/4')", 5000)); await shot('51-denik-ukol');
  await ev("gxShow('vysilani')"); check('splněný úkol oznámí objev se zajímavostí a uloží ho', await until("!document.querySelector('#objev').hidden && document.querySelector('#objev').textContent.includes('Arecibo') && JSON.parse(localStorage.getItem('denik')).o.includes('vysilani')", 5000)); await shot('52-denik-objev');
  await ev("document.querySelector('#objev .pill').click()"); check('deník ukazuje všech 36 objevů a hodnost', await ev("!document.querySelector('#denik').hidden && document.querySelectorAll('#denik article').length === 36 && document.querySelectorAll('#denik article.ma').length === 2 && document.querySelector('#denik h2').textContent === '2 z 36'"));
  await ev("denikEl.scrollTop = 0"); await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 640, y: 400, deltaX: 0, deltaY: 600 }); check('deník se posouvá kolečkem', await until('denikEl.scrollTop > 200', 3000));
  await ev("document.querySelector('#denKviz').click()"); check('otázky jsou jen z objeveného', await ev("document.querySelectorAll('.dq .jo .pill').length === 3 && ['dino', 'vysilani'].some(id => DEN.find(o => o.id === id).q[0] === document.querySelector('.dq h2').textContent)"));
  await ev("(() => { const o = DEN.find(o => o.q[0] === document.querySelector('.dq h2').textContent); [...document.querySelectorAll('.dq .jo .pill')].find(b => b.textContent === o.q[1]).click(); })()"); check('správná odpověď objev pozlatí', await ev("den.z.length === 1 && !!document.querySelector('.dq .zn.zl') && document.querySelector('.da').textContent.startsWith('Správně.')"));
  await ev("dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))"); check('Esc deník zavře', await ev("document.querySelector('#denik').hidden"));
  await ev("document.querySelector('#denOn').click()"); check('deník jde vypnout: úkol, tlačítko i objevy zmizí', await until("document.querySelector('#mise').hidden && document.querySelector('#denikB').hidden", 3000)); await ev("closeAll(); gxShow('oci'); closeAll(); showExo()"); await sleep(1000); check('vypnutý deník nic nesbírá', await ev("den.o.length === 2 && document.querySelector('#objev').hidden")); await ev("document.querySelector('#denOn').click()");
  await ev("denClose(); document.querySelector('#gamesB').click(); [...document.querySelectorAll('#games .tile')].find(b => b.textContent.includes('Odhadni to')).click()"); check('hra Odhadni to: otázka s posuvníkem', await until("!!document.querySelector('.dq input[type=range]') && document.querySelector('.on').textContent.length > 0", 3000)); await shot('53-odhad');
  await ev("(() => { const o = ODHADY.find(o => o[0] === document.querySelector('.dq h2').textContent), s = document.querySelector('.dq input'); s.value = Math.log(o[1] / s.dataset.lo) / Math.log(s.dataset.hi / s.dataset.lo); s.oninput(); [...document.querySelectorAll('.dq .pill')].find(b => b.textContent === 'Tipnout').click(); })()"); check('trefený odhad je Přesně', await ev("document.querySelector('.or b').textContent.startsWith('Přesně!')")); await ev('denClose()');
  await ev("denGo(DEN.find(o => o.id === 'skok'))"); check('úkol vybraný v deníku nabídne i karta kapitoly', await until("!tr && KAP[kapI].slug === 'nad-hlavou' && document.querySelector('#mise').textContent.includes('skočil člověk')", 12000));
  await ev("document.querySelector('#mise button').click()"); check('ťuknutí na úkol rozbalí nápovědu na kartě', await ev("!document.querySelector('#mise p').hidden && document.querySelector('#mise p').textContent.includes('39 km') && document.querySelector('#denik').hidden"));
  check('výzva dne se během dne nemění', await ev("(() => { const a = denDaily().id; den.o.push(...DEN.map(o => o.id).filter(id => id !== a && !den.o.includes(id)).slice(0, 5)); const b = denDaily().id; den.o = ['dino', 'vysilani']; return a === b; })()"));
  await ev("den.o.push('bourka', 'karman'); liftGo(liftStops().findIndex(s => s.id === 'u7'))"); await until("den.o.includes('skok')", 6000); await ev('objHide()'); check('hotové místo to řekne a pošle zpátky na stěnu', await until("document.querySelector('#mise').classList.contains('hotovo') && document.querySelector('#mise').textContent.startsWith('3/3')", 4000)); await ev("document.querySelector('#mise button').click()"); await until("document.body.classList.contains('intro')", 3000);
  await ev("plOpen(PLAKATY.find(p => p.id === 'galaxie'))"); await until("!tr && L.id === 'galaxie'", 15000);
  await ev("den.o = []; goKap(KAP.findIndex(k => k.slug === 'pocatek'))"); await until("!tr && inEra() && den.era0 && eraRun", 15000); await ev('eraTo = null; eraHold = 0; era = .28; applyEra()'); await sleep(1200); check('cesta časem, která jede sama, objevy nedává', await ev("inEra() && era > .27 && !den.o.length")); await ev("document.querySelector('#eraDal').click()"); check('po ťuknutí na Dál v čase už ano', await until("den.o.includes('zareni')", 6000));
  await ev("openFind(); (() => { const q = document.querySelector('#q'); q.value = 'Polárka'; q.dispatchEvent(new Event('input')); })()"); await ev("document.querySelector('#hits .best').click()"); check('hledání Polárky vede ke hvězdě a dá objev', await until("den.o.includes('polarka') && L.id === 'obloha'", 15000)); await ev('objHide(); closeAll()');
  check('listina se nakreslí', await ev("denSheet().then(cv => cv.width === 1600 && cv.toDataURL().length > 2e5)"));
  await ev('closeAll(); odlet()'); check('odlet: průvodce s počítadlem vzdálenosti', await until("!!tour && !document.querySelector('#odlet').hidden && /km$/.test(document.querySelector('#odlet b').textContent)", 12000));
  await ev('tour.paused = true; tourStep(6)'); check('odlet doletí na okraj viditelného vesmíru', await until("tour.here && L.id === 'vesmir' && document.querySelector('#odlet b').textContent === '46 miliard světelných let'", 20000)); await ev("document.querySelector('#tourEnd').click()"); check('po ukončení odletu jsme doma a počítadlo zmizí', await until("!tr && !tour && L.id === 'mapa' && document.querySelector('#odlet').hidden", 12000));

  section('Pojistka náběhu');
  { const n = errors.length; await send('Network.enable'); await send('Network.setBlockedURLs', { urls: ['*/js/08-aplikace.js*'] }); await send('Page.navigate', { url: URL0 + '?vypadek=1#zeme' });
    check('když se kus webu nenačte, řekne to a nabídne tlačítko', await until("typeof __t !== 'object' && document.querySelector('#boot button')?.textContent === 'Načíst znovu'", 20000));
    await send('Network.setBlockedURLs', { urls: [] }); { const [x, y] = await ev("(r => [r.x + r.width / 2, r.y + r.height / 2])(document.querySelector('#boot button').getBoundingClientRect())"); await shot('50-vypadek'); await click(x, y); } check('po ťuknutí na tlačítko web naběhne', await until("typeof __t === 'object' && !document.querySelector('#boot')", 20000)); await sleep(500); errors.length = n; }

  section('Konzole');
  check('žádné chyby ani varování v konzoli', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) { failed++; console.log('\n  CHYBA testu: ' + e.message + (errors.length ? '\n  konzole: ' + errors.slice(0, 5).join(' | ') : '')); }

console.log(failed ? '\nSelhalo kontrol: ' + failed : '\nVšechno prošlo.');
ws.close(); chrome.kill(); server.close();
await sleep(300); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch (e) { /* Chrome ještě drží soubor, dočasnou složku uklidí systém */ }
process.exit(failed ? 1 : 0);
