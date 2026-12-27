// Stejné kontroly jako test.mjs, ale v několika souběžných Chromech. Spuštění: node testy/casti.mjs (i s ADRESA=https://…).
// Řeže test.mjs podle názvů oddílů; úvod souboru, oddíl Start a Konzole má každá část.
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(DIR, 'test.mjs'), 'utf8');
const at = name => { const s = `  section('${name}')`, i = src.indexOf(s); if (i < 0 || src.indexOf(s, i + 1) > 0) throw new Error('oddíl nenalezen právě jednou: ' + name); return i; };
const cuts = ['Přepínání všech pohledů', 'Obloha', 'Mapa světa', 'Vesmír navíc', 'Rám výpravy a scény v měřítku', 'Telefon na výšku', 'Úvod, prohlídka a adresa', 'Vesmírná stanice', 'Palubní deník', 'Konzole'].map(at);
const parts = cuts.slice(0, -1).map((c, i) => src.slice(0, cuts[0]) + src.slice(c, cuts[i + 1]) + src.slice(cuts.at(-1)));
const t0 = Date.now(), codes = await Promise.all(parts.map((code, i) => new Promise(done => {
  const f = path.join(DIR, `.cast-${process.pid}-${i}.mjs`); fs.writeFileSync(f, code); let out = '';
  const p = spawn(process.execPath, [f, ...process.argv.slice(2)]); p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  p.on('close', c => { fs.rmSync(f, { force: true }); console.log(`\n===== část ${i + 1}, ${Math.round((Date.now() - t0) / 1000)} s =====\n` + out); done(c); });
})));
console.log(codes.some(c => c !== 0) ? 'Selhalo: část ' + codes.flatMap((c, i) => c !== 0 ? [i + 1] : []).join(', ') : 'Všechny části prošly');
process.exitCode = codes.some(c => c !== 0) ? 1 : 0;
