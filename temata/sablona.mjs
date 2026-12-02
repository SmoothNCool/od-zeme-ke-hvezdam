// Článek tématu jako HTML. Stejnou funkci používá generátor stránek (nastroje/stranky.mjs) i aplikace v prohlížeči.
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function clanek(t) {
  const sec = (t.sections || []).map(s => `<h2>${esc(s.h)}</h2>` + s.p.map(p => `<p>${esc(p)}</p>`).join('')).join('');
  const steps = `<h2>${esc(t.stepsTitle || 'Co uvidíš v průvodci')}</h2><ol>` + t.steps.map((s, i) => `<li>${esc(s.text)} <button class="jdi" data-krok="${i}">ukázat v modelu ▸</button></li>`).join('') + '</ol>';
  const facts = t.facts && t.facts.length ? `<h2>${esc(t.factsTitle || 'Fakta')}</h2><dl>` + t.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('') + '</dl>' : '';
  const src = t.sources && t.sources.length ? '<h2>Zdroje</h2><ul class="src">' + t.sources.map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('') + '</ul>' : '';
  return `<button id="clanekX" aria-label="Zavřít" title="Zavřít">✕</button><p class="kicker"><a href="temata/">Místa k objevení</a></p><h1>${esc(t.title)}</h1><p class="perex">${esc(t.perex)}</p><figure class="hero"><img src="/temata/nahledy/${esc(t.slug)}.jpg" alt="" width="640" height="360" loading="lazy"><figcaption>Scéna z průvodce</figcaption></figure>` +
    `<p><button class="pill" id="clanekGo">▶ Spustit průvodce</button></p>${sec}${steps}${facts}${src}`;
}
