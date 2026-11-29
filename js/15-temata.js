// Témata: katalog, článek tématu a adresy /temata/<slug>/. Témata jsou moduly v temata/*.mjs a stahují se, až když je někdo otevře.
// kořen webu: stránky témat mají <base href="/">
const ROOT = new URL('.', document.baseURI).href;
let topic = null, topicList = null;
const topicsEl = Object.assign(document.createElement('div'), { id: 'topics', hidden: true });
document.body.append(topicsEl);
const clanekEl = () => $('#clanek') || document.body.appendChild(Object.assign(document.createElement('article'), { id: 'clanek', hidden: true }));
const topicUrl = slug => ROOT + 'temata/' + (slug ? slug + '/' : '');
function setTopicUrl(url, push) { if (location.href !== url) history[push ? 'pushState' : 'replaceState'](null, '', url); }
// dokud je téma otevřené, drží adresu tématu; setLevel ji podle toho nepřepisuje
const holdUrl = on => { if (on) document.body.dataset.tema = '1'; else delete document.body.dataset.tema; };

async function openCatalog(push = true) {
  closeTopic(false); closeAll();
  if ($('#topicsStatic')) $('#topicsStatic').remove();
  if (!topicList) try { topicList = await (await fetch(ROOT + 'temata/seznam.json')).json(); } catch (e) { topicList = []; }
  const h = document.createElement('h2'), x = document.createElement('button'), g = document.createElement('div');
  h.textContent = 'Témata'; x.className = 'jx'; x.textContent = '✕'; x.setAttribute('aria-label', 'Zavřít témata'); x.onclick = () => closeCatalog();
  g.className = 'tg';
  if (!topicList.length) g.textContent = 'Seznam témat se nepodařilo načíst. Zkus to prosím znovu.';
  let group;
  for (const t of topicList) {
    if (t.group !== group) { group = t.group; const gh = document.createElement('h3'); gh.textContent = group || 'Další'; g.append(gh); }
    const a = document.createElement('a'), b = document.createElement('b'), p = document.createElement('small');
    a.href = topicUrl(t.slug); a.className = 'tc';
    if (t.img) { const im = document.createElement('img'); im.src = ROOT + t.img; im.alt = ''; im.loading = 'lazy'; a.append(im); }
    else { const i = document.createElement('span'); i.textContent = t.ico || '✦'; a.append(i); }
    b.textContent = t.title; p.textContent = t.perex; a.append(b, p);
    a.onclick = e => { e.preventDefault(); openTopic(t.slug); }; g.append(a);
  }
  topicsEl.replaceChildren(h, x, g); topicsEl.hidden = false; holdUrl(true); setTopicUrl(topicUrl(''), push); document.title = 'Témata · Od Země ke hvězdám';
}
function closeCatalog(restore = true) { if (topicsEl.hidden) return; topicsEl.hidden = true; if (restore) leaveTopics(); }
function leaveTopics() { holdUrl(false); setTopicUrl(ROOT + '#' + L.id, true); document.title = 'Od Země ke hvězdám'; }

// načtení modulu tématu; kliknutí na „Spustit průvodce“ na něj počká (na stránce pro vyhledávače je tlačítko v HTML dřív, než modul dorazí)
let topicP = Promise.resolve();
async function loadTopic(slug, el) {
  if (topic && topic.slug === slug) return;
  let mod, tpl;
  try { [mod, tpl] = await Promise.all([import(ROOT + 'temata/' + slug + '.mjs'), import(ROOT + 'temata/sablona.mjs')]); }
  catch (e) { const p = document.createElement('p'); p.textContent = 'Tohle téma se nepodařilo načíst. Zkus to prosím znovu.'; el.replaceChildren(p, pill('Zavřít', () => closeTopic())); delete el.dataset.slug; return; }
  topic = mod.default;
  // na stránce vygenerované pro vyhledávače už článek je, jinak se vykreslí ze stejné šablony
  if (el.dataset.slug !== slug) { el.innerHTML = tpl.clanek(topic); el.dataset.slug = slug; }
  document.title = topic.title + ' · Od Země ke hvězdám';
}
async function openTopic(slug, autostart, push = true) {
  closeCatalog(false); if (tour) endTour();
  const el = clanekEl();
  closeAll(); el.hidden = false; holdUrl(true); setTopicUrl(topicUrl(slug), push); document.body.classList.add('tema'); resize();
  topicP = loadTopic(slug, el); await topicP; el.scrollTop = 0;
  if (autostart && topic) startGuide();
}
function startGuide() { const el = $('#clanek'); el.hidden = true; startTour(topic.steps, () => { if (topic) el.hidden = false; }); }
document.addEventListener('click', async e => {
  const t = e.target.closest('#clanekGo,#clanekX,#clanek .kicker a'); if (!t) return;
  e.preventDefault();
  if (t.id === 'clanekX') return closeTopic();
  if (t.id !== 'clanekGo') return openCatalog();
  await topicP; if (topic && !tour) startGuide();
});
function closeTopic(restore = true) {
  if (!topic && !document.body.classList.contains('tema')) return;
  if (tour) { tour.onEnd = null; endTour(); }
  topic = null; const el = $('#clanek'); if (el) el.hidden = true; document.body.classList.remove('tema'); resize();
  if (restore) leaveTopics();
}
// adresa -> stav (načtení stránky, tlačítka zpět a vpřed)
function routeTopics(push) {
  const m = location.pathname.match(/\/temata\/(?:([a-z0-9-]+)\/)?$/);
  if (!m) { closeCatalog(false); closeTopic(false); holdUrl(false); return; }
  if (m[1]) openTopic(m[1], false, push); else openCatalog(push);
}
addEventListener('popstate', () => routeTopics(false));
$('#topicsB').onclick = () => topicsEl.hidden ? openCatalog() : closeCatalog();
$('#navTopics').onclick = $('#topicsB').onclick; $('#navGames').onclick = e => { e.stopPropagation(); $('#gamesB').click(); };
$('#brand').onclick = e => { e.preventDefault(); closeAll(); go(0); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !tour) { if (!topicsEl.hidden) closeCatalog(); else if (topic) closeTopic(); } });
routeTopics(false);
