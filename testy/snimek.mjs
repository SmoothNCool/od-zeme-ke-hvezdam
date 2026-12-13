// Pomocník na snímky jednotlivých pohledů (stejné spouštění Chromu jako test.mjs).
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SHOTS = path.join(ROOT, 'testy', 'snimky');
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
const chrome = spawn(CHROME, ['--headless=new', ...(process.env.GPU ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--enable-unsafe-swiftshader']), '--remote-debugging-port=0', '--user-data-dir=' + profile, '--window-size=1280,800', '--js-flags=--expose-gc', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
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
const title = () => ev("document.querySelector('#ttl').textContent");


// Snímky na zkoušku: [GPU=1] node testy/snimek.mjs kroky.json (GPU=1 kreslí skutečnou grafickou kartou), kde kroky = [{ "ev": "výraz", "go": "pohled", "wait": ms, "shot": "jméno", "w": 1280, "h": 800 }]
const steps = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: URL0 + (process.argv[3] || '#zeme') }); await until("typeof __t === 'object'", 15000);
try {
  for (const s of steps) {
    if (s.w) await send('Emulation.setDeviceMetricsOverride', { width: s.w, height: s.h, deviceScaleFactor: s.dpr || 1, mobile: !!s.mobile });
    if (s.go) await go(s.go);
    if (s.ev) console.log(JSON.stringify(await ev(s.ev)));
    if (s.drag) { const [x0, y0, x1, y1] = s.drag === 'moon' ? [...await ev('__t.moonAt'), ...s.to] : s.drag; await mouse('mousePressed', x0, y0); for (let i = 1; i <= 12; i++) { await mouse('mouseMoved', x0 + (x1 - x0) * i / 12, y0 + (y1 - y0) * i / 12); await sleep(30); } await mouse('mouseReleased', x1, y1); } // tah myší: [x0, y0, x1, y1] nebo 'moon' a to: [x, y]
    if (s.wait) await sleep(s.wait);
    if (s.shot) await shot(s.shot);
  }
} finally { if (errors.length) console.log(errors.join(' | ')); ws.close(); chrome.kill(); server.close(); await sleep(300); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch (e) { /* Chrome ještě drží soubor, dočasnou složku uklidí systém */ } }
