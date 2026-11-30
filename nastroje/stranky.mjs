// Vygeneruje stránky témat pro vyhledávače a sdílení: temata/<slug>/index.html, temata/index.html, temata/seznam.json a sitemap.xml.
// Spuštění z kořene projektu po každé změně tématu nebo index.html: node nastroje/stranky.mjs
// S přepínačem --kontrola nic nezapisuje a skončí kódem 1, když je některý výstup zastaralý (volá ho test).
// Zdroj je index.html (šablona) a moduly temata/*.mjs. Výstup se commituje, web se při nasazení nesestavuje.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { clanek, esc } from '../temata/sablona.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://vesmir.pages.dev'; // po koupi domény změnit tady a v index.html
const SITE = 'Od Země ke hvězdám';
const tpl = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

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
  // atlas kapitol je na stránkách míst schovaný a bez hlavního nadpisu, ten patří článku
  h = swap(h, /<div id="intro">/, '<div id="intro" hidden>'); h = swap(h, /<h1>Výprava od domova na okraj vesmíru<\/h1>/, '<p class="h">Výprava od domova na okraj vesmíru</p>');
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
const topics = [];
for (const f of files) {
  const t = (await import(pathToFileURL(path.join(ROOT, 'temata', f)))).default;
  if (t.slug + '.mjs' !== f) throw new Error(f + ': slug musí odpovídat jménu souboru');
  if (!t.sources || !t.sources.length) console.warn('POZOR ' + f + ': téma nemá zdroje, takhle nesmí ven');
  const url = `${ORIGIN}/temata/${t.slug}/`;
  write(`temata/${t.slug}/index.html`, page({
    url, title: `${t.title} · ${SITE}`, desc: t.perex,
    body: `<article id="clanek" data-slug="${t.slug}">${clanek(t)}</article>`,
    ld: { '@context': 'https://schema.org', '@type': 'Article', headline: t.title, description: t.perex, inLanguage: 'cs', url, image: ORIGIN + '/og.jpg',
      isAccessibleForFree: true, publisher: { '@type': 'Organization', name: SITE, url: ORIGIN + '/' }, citation: (t.sources || []).map(s => s[1]) },
  }));
  const img = fs.existsSync(path.join(ROOT, 'temata', 'nahledy', t.slug + '.jpg')) ? `temata/nahledy/${t.slug}.jpg` : undefined;
  topics.push({ slug: t.slug, ico: t.ico, group: t.group, kap: t.kap, title: t.title, perex: t.perex, img, thumb: t.thumb });
}
// pořadí skupin v katalogu; téma bez známé skupiny jde na konec
const GROUPS = ['Domov', 'Pod povrchem a nad hlavou', 'Obloha', 'Oběžná dráha', 'Měsíc', 'Slunce a planety', 'Okraj soustavy', 'Galaxie', 'Vesmír', 'Počátek']; // kapitoly výpravy
topics.sort((a, b) => (GROUPS.indexOf(a.group) + 99) % 99 - (GROUPS.indexOf(b.group) + 99) % 99 || !!b.kap - !!a.kap); // v každé kapitole nejdřív její příběh
write('temata/seznam.json', JSON.stringify(topics, null, 1));
write('temata/index.html', page({
  url: ORIGIN + '/temata/', title: `Místa k objevení · ${SITE}`, desc: 'Příběhy deseti kapitol výpravy od domova na okraj vesmíru a průvodci po jevech na Zemi a ve vesmíru: krok za krokem ve 3D modelu, s vysvětlením a zdroji.',
  body: '<nav id="topicsStatic" aria-label="Témata"><h1>Místa k objevení</h1><ul>' + topics.map(t => `<li><a href="temata/${t.slug}/">${esc(t.title)}</a>: ${esc(t.perex)}</li>`).join('') + '</ul></nav>',
  ld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Témata', inLanguage: 'cs', url: ORIGIN + '/temata/', hasPart: topics.map(t => `${ORIGIN}/temata/${t.slug}/`) },
}));
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  ['/', '/temata/', ...topics.map(t => `/temata/${t.slug}/`)].map(u => `<url><loc>${ORIGIN}${u}</loc></url>`).join('') + '</urlset>\n');
if (CHECK) process.exit(stale ? 1 : 0);
console.log('hotovo: ' + topics.length + ' témat');
