// Vygeneruje stránky témat pro vyhledávače a sdílení: temata/<slug>/index.html, temata/index.html, temata/seznam.json a sitemap.xml.
// Spuštění z kořene projektu po každé změně tématu nebo index.html: node nastroje/stranky.mjs
// S přepínačem --kontrola nic nezapisuje a skončí kódem 1, když je některý výstup zastaralý (volá ho test).
// Zdroj je index.html (šablona) a moduly temata/*.mjs. Výstup se commituje, web se při nasazení nesestavuje.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { clanek, esc } from '../temata/sablona.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://zivyvesmir.cz'; // při změně domény změnit tady, v index.html a v robots.txt
const SITE = 'Živý vesmír';
let tpl = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
// titulek do 60 znaků (jméno webu jen když se vejde), popis z celých vět perexu do 158 znaků
const titleOf = t => (t + ' · ' + SITE).length <= 60 ? t + ' · ' + SITE : t;
const descOf = p => { let out = ''; for (const v of p.match(/[^.!?]+[.!?]+/g) || [p]) { if (out && (out + v).length > 158) break; out += v; } return out.trim(); };

// nahradí právě jeden výskyt, jinak skončí chybou: šablona se změnila a generátor by tiše psal nesmysly
function swap(html, re, to) {
  const n = (html.match(new RegExp(re.source, re.flags.replace('g', '') + 'g')) || []).length;
  if (n !== 1) throw new Error('šablona: čekám právě jeden výskyt ' + re + ', je jich ' + n);
  return html.replace(re, () => to);
}
function page({ url, title, desc, body, ld }) {
  let h = tpl;
  h = swap(h, /<meta charset="utf-8">/, '<meta charset="utf-8">\n<base href="/">');
  h = swap(h, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  h = swap(h, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
  h = swap(h, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  h = swap(h, /<meta property="og:type" content="[^"]*">/, '<meta property="og:type" content="article">');
  h = swap(h, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  h = swap(h, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`);
  h = swap(h, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`);
  h = swap(h, /<script type="application\/ld\+json">.*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  // úvod je na stránkách míst bez hlavního nadpisu, ten patří článku
  h = swap(h, /<h1>Výprava od domova na okraj vesmíru<\/h1>/, '<p class="h">Výprava od domova na okraj vesmíru</p>');
  return swap(h, /<noscript>/, body + '\n<noscript>');
}
const CHECK = process.argv.includes('--kontrola'); let stale = 0;
const same = (a, b) => a.replace(/\r\n/g, '\n') === b.replace(/\r\n/g, '\n');
const write = (rel, text) => {
  const f = path.join(ROOT, rel);
  if (CHECK) { if (!fs.existsSync(f) || !same(fs.readFileSync(f, 'utf8'), text)) { stale++; console.log('zastaralé: ' + rel); } return; }
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text);
};

const files = fs.readdirSync(path.join(ROOT, 'temata')).filter(f => f.endsWith('.mjs') && f !== 'sablona.mjs').sort();
const topics = [], mods = [];
for (const f of files) mods.push([f, (await import(pathToFileURL(path.join(ROOT, 'temata', f)))).default]);
// úvodní stránka nese v HTML odkazy na všechny stránky (přehled je jinak skládá až skript), šablona je pak předá i stránkám míst
tpl = swap(tpl, /<div id="prehled">.*?<\/div><p id="findNote">/, '<div id="prehled"><nav aria-label="Kapitoly a články"><ul>' + mods.map(([, t]) => `<li><a href="temata/${t.slug}/">${esc(t.title)}</a></li>`).join('') + '</ul></nav></div><p id="findNote">');
write('index.html', tpl);
for (const [f, t] of mods) {
  if (t.slug + '.mjs' !== f) throw new Error(f + ': slug musí odpovídat jménu souboru');
  if (!t.sources || !t.sources.length) console.warn('POZOR ' + f + ': téma nemá zdroje, takhle nesmí ven');
  const url = `${ORIGIN}/temata/${t.slug}/`;
  write(`temata/${t.slug}/index.html`, page({
    url, title: titleOf(t.title), desc: descOf(t.perex),
    body: `<article id="clanek" data-slug="${t.slug}">${clanek(t, mods.map(m => m[1]).filter(x => x.group === t.group && x.slug !== t.slug))}</article>`,
    ld: { '@context': 'https://schema.org', '@type': 'Article', headline: t.title, description: t.perex, inLanguage: 'cs', url, image: ORIGIN + (['foto', 'nahledy'].map(d => `/temata/${d}/${t.slug}.jpg`).find(p => fs.existsSync(path.join(ROOT, p))) || '/og.jpg'),
      datePublished: t.published, dateModified: t.updated, author: { '@type': 'Organization', name: SITE, url: ORIGIN + '/o-webu/' },
      isAccessibleForFree: true, publisher: { '@type': 'Organization', name: SITE, url: ORIGIN + '/' }, citation: (t.sources || []).map(s => s[1]) },
  }));
  const img = fs.existsSync(path.join(ROOT, 'temata', 'nahledy', t.slug + '.jpg')) ? `temata/nahledy/${t.slug}.jpg` : undefined;
  if (!/^\d{4}-\d\d-\d\d$/.test(t.published || '') || !/^\d{4}-\d\d-\d\d$/.test(t.updated || '')) throw new Error(f + ': chybí published nebo updated ve tvaru RRRR-MM-DD');
  topics.push({ slug: t.slug, ico: t.ico, group: t.group, kap: t.kap, title: t.title, perex: t.perex, img, thumb: t.thumb });
}
// pořadí skupin v katalogu; téma bez známé skupiny jde na konec
const GROUPS = ['Země', 'Počasí a podnebí', 'Noční obloha', 'Pod zemí', 'Atmosféra', 'Vesmírná stanice', 'Kolem Země', 'Slunce a planety', 'Galaxie', 'Vesmír', 'Počátek']; // kapitoly výpravy
topics.sort((a, b) => (GROUPS.indexOf(a.group) + 99) % 99 - (GROUPS.indexOf(b.group) + 99) % 99 || !!b.kap - !!a.kap); // v každé kapitole nejdřív její příběh
write('temata/seznam.json', JSON.stringify(topics, null, 1));
write('temata/index.html', page({
  url: ORIGIN + '/temata/', title: `Články a průvodci · ${SITE}`, desc: 'Příběhy jedenácti kapitol výpravy od domova na okraj vesmíru a průvodci po jevech na Zemi a ve vesmíru: krok za krokem ve 3D modelu, s vysvětlením a zdroji.',
  body: '<nav id="topicsStatic" aria-label="Témata"><h1>Články a průvodci</h1><ul>' + topics.map(t => `<li><a href="temata/${t.slug}/">${esc(t.title)}</a>: ${esc(t.perex)}</li>`).join('') + '</ul></nav>',
  ld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Témata', inLanguage: 'cs', url: ORIGIN + '/temata/', hasPart: topics.map(t => `${ORIGIN}/temata/${t.slug}/`) },
}));
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  ['/', '/temata/', '/o-webu/'].map(u => `<url><loc>${ORIGIN}${u}</loc></url>`).join('') + mods.map(([, t]) => `<url><loc>${ORIGIN}/temata/${t.slug}/</loc><lastmod>${t.updated}</lastmod></url>`).join('') + '</urlset>\n');
// stránka O webu: samostatná, bez 3D modelu; zdroje dat přebírá z nastavení aplikace, ať jsou na jednom místě
const credit = tpl.match(/<p id="credit">(.*?)<\/p>/s)[1];
write('o-webu/index.html', `<!doctype html>
<html lang="cs">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>O webu ${SITE}: jak vzniká a odkud jsou data</title>
<meta name="description" content="Jak vzniká web ${SITE}, jak se ověřují údaje, co je v 3D modelu přesné a co jen ilustrace, odkud jsou data a snímky a co web ví o návštěvnících.">
<link rel="canonical" href="${ORIGIN}/o-webu/">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Source+Sans+3:wght@400;700&display=swap">
<style>body{margin:0;background:#0a0c10;color:#f3ecdd;font:17px/1.6 'Source Sans 3',system-ui,sans-serif}main{max-width:720px;margin:0 auto;padding:28px 20px 60px}h1,h2{font-family:'Fraunces',Georgia,serif;font-weight:600;line-height:1.2}h1{font-size:32px;margin:14px 0 10px}h2{font-size:22px;margin:30px 0 6px}a{color:#e8b04a}p,li{color:#e4dccb}small{color:#a39a88}</style>
<body>
<main>
<p><a href="/">← ${SITE}</a></p>
<h1>O webu ${SITE}</h1>
<p>${SITE} je výprava od domova na okraj vesmíru: živý 3D model Země, Sluneční soustavy, galaxie a vesmíru v jedenácti kapitolách a ${mods.length} článků s průvodci. Je zdarma, bez registrace a bez reklam.</p>
<h2>Kdo za tím stojí</h2>
<p>Jmenuju se <a href="https://davidzelenka.cz" rel="author">David Zelenka</a>. Živím se marketingem, ne astronomií, a ${SITE} je můj projekt pro radost. Dělám ho ve volném čase, protože mě vesmír baví.</p>
<p>Chtěl jsem udělat místo, kde budou podstatné informace pohromadě a v souvislostech. Web, který je hezký, užitečný a dobře se používá, a kde si vesmír můžeš prohlédnout a osahat, ne o něm jen číst.</p>
<p>Nejsem astronom. Proto si každý údaj nechávám ověřit proti zdrojům a pod články je uvádím. Když najdeš chybu, něco ti tu chybí nebo máš nápad, napiš mi na <a href="mailto:jsem@davidzelenka.cz">jsem@davidzelenka.cz</a>.</p>
<h2>Jak vznikají texty a jak se ověřují</h2>
<p>Texty vznikají s pomocí umělé inteligence. Každý údaj se před zveřejněním nezávisle ověřuje proti primárním zdrojům, hlavně NASA, ESA, NOAA, USGS a dalším vědeckým institucím. Zdroje najdeš pod každým článkem spolu s datem poslední úpravy.</p>
<p>Kde věda odpověď nezná nebo se zdroje liší, text to říká. Astrologie na webu není.</p>
<h2>Co je v modelu přesné a co je ilustrace</h2>
<ul>
<li>Polohy planet, Měsíce a Slunce se počítají pro nastavené datum. Planety na obloze sedí zhruba na jeden stupeň, Měsíc je méně přesný.</li>
<li>Velikosti a vzdálenosti nejsou ve většině pohledů v měřítku, jinak by planety nebyly vidět. Kde měřítko platí, model to píše (skutečné velikosti, okraj soustavy, dráhy družic).</li>
<li>3D model Mezinárodní vesmírné stanice vytvořila NASA (<a href="https://science.nasa.gov/resource/international-space-station-3d-model/" target="_blank" rel="noopener">International Space Station 3D Model</a>, vnitřek ISS (E) Internal a skafandr <a href="https://science.nasa.gov/3d-resources/extravehicular-mobility-unit/" target="_blank" rel="noopener">Extravehicular Mobility Unit</a>), pro web jsou zmenšené. NASA tento web nijak nepodporuje ani neschvaluje.</li>
<li>Obrázky zastávek výtahu v kapitolách Pod zemí a Atmosféra jsou ilustrace vytvořené umělou inteligencí podle ověřených údajů, ne fotografie.</li>
<li>Kometa, polární záře a přelety družic na obloze jsou ukázky, ne předpověď pro konkrétní noc. Tvar kosmické pavučiny a vzhled raného vesmíru jsou ilustrační.</li>
</ul>
<h2>Odkud jsou data a snímky</h2>
<p>${credit}</p>
<p>Fotografie u článků mají autora, licenci a odkaz na zdroj přímo pod snímkem.</p>
<h2>Soukromí</h2>
<ul>
<li>Web nepoužívá cookies a nechce po tobě žádné údaje.</li>
<li>Výchozí místo, navštívené kapitoly a hvězdičky z her se ukládají jen ve tvém prohlížeči a nikam se neposílají.</li>
<li>Návštěvnost měří Cloudflare Web Analytics, které nepoužívá cookies a nesleduje jednotlivé lidi.</li>
<li>Písma se načítají z Google Fonts. Články z Wikipedie, aktuální zemětřesení (USGS) a polohu vesmírné stanice si prohlížeč stahuje přímo z jejich serverů.</li>
</ul>
<p><small>Poslední úprava stránky: 10. 12. 2026</small></p>
</main>
</body>
</html>
`);

if (CHECK) process.exit(stale ? 1 : 0);
console.log('hotovo: ' + topics.length + ' témat');
