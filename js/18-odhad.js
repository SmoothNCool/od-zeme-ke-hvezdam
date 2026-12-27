// Hra Odhadni to: tip na posuvníku po řádech, pak správná hodnota a o kolik se tip lišil. Otázky jsou v data/odhady.js, okno sdílí s palubním deníkem (16-denik.js).
const odhNice = v => +v.toPrecision(2), odhVal = (u, lo, hi) => odhNice(Math.exp(Math.log(lo) + (Math.log(hi) - Math.log(lo)) * u)); // posuvník 0 až 1 → hodnota
function odhText(v, unit) { // 4,5 miliardy let, 380 000 km, 1,3 milionu
  const big = v >= 1e9 ? [v / 1e9, 'miliardy', 'miliard'] : v >= 1e6 ? [v / 1e6, 'milionu', 'milionů'] : null, n = big ? Math.round(big[0] * 10) / 10 : v;
  const word = big ? ' ' + (!Number.isInteger(n) ? big[1] : n === 1 ? big[1] === 'miliardy' ? 'miliarda' : 'milion' : n < 5 ? big[1] === 'miliardy' ? 'miliardy' : 'miliony' : big[2]) : ''; return nb(num(n)) + word + (unit ? '\u00a0' + unit : '');
}
console.assert(odhText(45e8, 'let') === '4,5 miliardy\u00a0let' && odhText(66e6, 'let') === '66 milionů\u00a0let' && odhText(2e6, 'km') === '2 miliony\u00a0km', 'odhText');
// meze posuvníku se posunou náhodně (po celých řádech), aby správná odpověď neležela pokaždé uprostřed
function odhRange([, right, , lo, hi]) { const w = Math.round(Math.log10(hi / lo)), r = Math.log10(right), ok = Array.from({ length: w + 2 }, (_, k) => Math.floor(r) - w + k).filter(a => (r - a) / w > .14 && (r - a) / w < .86), a = ok[Math.floor(Math.random() * ok.length)]; return [10 ** a, 10 ** (a + w)]; }
console.assert(ODHADY.every(o => Array.from({ length: 20 }, () => odhRange(o)).every(([lo, hi]) => lo < o[1] * .8 && hi > o[1] * 1.25)), 'odhRange: správná hodnota leží uvnitř mezí');
const odhRate = f => f < 1.3 ? [3, 'Přesně!'] : f < 2.2 ? [2, 'Skoro!'] : f < 5 ? [1, 'Řádově dobře.'] : [0, 'Tohle překvapí skoro každého.']; // f = kolikrát se tip liší
function odhPlay() {
  const set = denMix(ODHADY).slice(0, 6), marks = []; let i = 0; if (denikEl.hidden) denBack = document.activeElement; objHide(); denikEl.hidden = false; document.body.classList.add('dopen');
  const step = () => {
    const wrap = denEl('div', 'dw dq'); denikEl.replaceChildren(wrap); denikEl.scrollTop = 0;
    if (i === set.length) {
      const sum = marks.reduce((a, m) => a + m[1], 0), list = denEl('ul', 'ov'); wrap.append(denHead(sum + ' z ' + set.length * 3 + ' bodů', sum >= 14 ? 'Máš výborný cit pro velká čísla.' : sum >= 8 ? 'Slušný odhad. Vesmír se odhaduje těžko, protože je mnohem větší než všechno kolem nás.' : 'Vesmír se odhaduje těžko, protože je mnohem větší než všechno kolem nás. Zkus to znovu, některá čísla už znáš.', 'Odhadni to'));
      for (const [o, pts, tip] of marks) { const l = denEl('li'); l.append(denEl('b', '', o[0]), denEl('span', '', odhText(o[1], o[2]) + ' (tvůj tip ' + odhText(tip, o[2]) + ')')); l.className = 'b' + pts; list.append(l); }
      const r = denEl('div', 'pr'), again = Object.assign(pill('Hrát znovu', odhPlay), { className: 'pill go' }); r.append(again, pill('Zavřít', denClose)); wrap.append(list, r); again.focus({ preventScroll: true }); return;
    }
    const o = set[i], [text, right, unit, , , why] = o, [lo, hi] = odhRange(o), out = denEl('output', 'on'), sl = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 1, step: .002, value: 0 }), scale = denEl('div', 'os'), res = denEl('div', 'or'), go = Object.assign(pill('Tipnout', () => {
      const tip = odhVal(+sl.value, lo, hi), f = Math.max(tip / right, right / tip), [pts, say] = odhRate(f), at = v => Math.log(v / lo) / Math.log(hi / lo) * 100; marks.push([o, pts, tip]); sl.disabled = true; go.remove();
      const line = denEl('div', 'ol'), a = denEl('i', 'ot'), b = denEl('i', 'op'); line.setAttribute('aria-hidden', 'true'); a.style.left = at(tip) + '%'; b.style.left = at(right) + '%'; line.append(a, b); sl.after(line);
      res.append(denEl('b', '', say + ' Je to ' + odhText(right, unit) + '.'), denEl('p', '', (f < 1.3 ? '' : 'Tvůj tip byl ' + (f < 10 ? num(Math.round(f * 10) / 10) : odhText(odhNice(f), '')) + '× ' + (tip > right ? 'víc' : 'míň') + '. ') + nb(why)));
      const nx = Object.assign(pill(i + 1 < set.length ? 'Další odhad →' : 'Výsledek →', () => { i++; step(); }), { className: 'pill go' }); res.append(nx); nx.focus({ preventScroll: true }); nx.scrollIntoView({ block: 'nearest' });
    }), { className: 'pill go' }), show = () => { const t = odhText(odhVal(+sl.value, lo, hi), unit); out.textContent = t; sl.setAttribute('aria-valuetext', t); };
    sl.setAttribute('aria-label', 'Tvůj odhad'); sl.dataset.lo = lo; sl.dataset.hi = hi; sl.oninput = show; show(); scale.append(denEl('span', '', odhText(lo, unit)), denEl('span', '', odhText(hi, unit))); res.setAttribute('aria-live', 'polite');
    wrap.append(denHead(text, 'Odhad ' + (i + 1) + ' z ' + set.length + '. Posuň a tipni si.', 'Odhadni to'), out, sl, scale, go, res); sl.focus({ preventScroll: true });
  }; step();
}
