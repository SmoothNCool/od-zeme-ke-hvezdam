// Článek tématu jako HTML. Stejnou funkci používá generátor stránek (nastroje/stranky.mjs) i aplikace v prohlížeči.
import FOTO from './foto/foto.mjs';
export const esc = s => String(s).replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// skutečný snímek, když k místu je (s autorem a licencí), jinak scéna z modelu
function hero(slug, title) {
  const f = FOTO[slug];
  return f ? `<figure class="hero"><img src="/temata/foto/${esc(slug)}.jpg" alt="${esc(f.alt)}" loading="lazy"><figcaption>${esc(f.alt)} Snímek: ${esc(f.credit)}, ${esc(f.license)}, zmenšeno. <a href="${esc(f.source)}" target="_blank" rel="noopener">Zdroj</a></figcaption></figure>`
    : `<figure class="hero"><img src="/temata/nahledy/${esc(slug)}.jpg" alt="Scéna z 3D modelu: ${esc(title.split(':')[0])}" width="640" height="360" loading="lazy"><figcaption>Scéna z průvodce</figcaption></figure>`;
}
// rel = další stránky téže kapitoly [{ slug, title }]: čtenář i vyhledávač se z článku dostane k sousedním
const datum = iso => { const [y, m, d] = iso.split('-').map(Number); return d + '. ' + m + '. ' + y; };
export function clanek(t, rel = []) {
  // graf za oddílem: vodorovné sloupce jako tabulka, text se nezapéká do obrázku; rows = [[popisek, hodnota]]
  const cz = v => String(v.toFixed(2)).replace('-', '−').replace('.', ','), ch = t.chart, lo = ch ? Math.min(0, ...ch.rows.map(r => r[1])) : 0, span = ch ? Math.max(...ch.rows.map(r => r[1])) - lo : 1;
  const chart = ch ? `<figure class="sloupce"><table><caption>${esc(ch.caption)}</caption>` + ch.rows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td><i class="${v < 0 ? 'm' : ''}" style="margin-left:${((Math.min(v, 0) - lo) / span * 100).toFixed(1)}%;width:${(Math.abs(v) / span * 100).toFixed(1)}%"></i></td><td>${cz(v)} °C</td></tr>`).join('') + '</table></figure>' : '';
  const sec = (t.sections || []).map((s, i) => `<h2>${esc(s.h)}</h2>` + s.p.map(p => `<p>${esc(p)}</p>`).join('') + (ch && ch.after === i ? chart : '')).join('');
  const steps = `<h2>${esc(t.stepsTitle || 'Co uvidíš v průvodci')}</h2><ol>` + t.steps.map((s, i) => `<li>${esc(s.text)} <button class="jdi" data-krok="${i}">ukázat v modelu ▸</button></li>`).join('') + '</ol>';
  const facts = t.facts && t.facts.length ? `<h2>${esc(t.factsTitle || 'Fakta')}</h2><dl>` + t.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('') + '</dl>' : '';
  const src = t.sources && t.sources.length ? '<h2>Zdroje</h2><ul class="src">' + t.sources.map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('') + '</ul>' : '';
  return `<button id="clanekX" aria-label="Zavřít" title="Zavřít">✕</button><p class="kicker"><a href="temata/">← Kapitoly a články</a></p><h1>${esc(t.title)}</h1><p class="perex">${esc(t.perex)}</p>${hero(t.slug, t.title)}` +
    `<p><button class="pill" id="clanekGo">▶ Spustit průvodce</button></p>${sec}${steps}${facts}${src}` + (t.updated ? `<p class="stav">Poslední úprava ${datum(t.updated)}. Údaje jsou ověřené proti zdrojům uvedeným výše. <a href="o-webu/">Jak web vzniká</a></p>` : '') + (rel.length ? `<h2>Další v kapitole ${esc(t.group)}</h2><ul class="dalsi">` + rel.map(r => `<li><a href="temata/${esc(r.slug)}/">${esc(r.title)}</a></li>`).join('') + '</ul>' : '');
}
