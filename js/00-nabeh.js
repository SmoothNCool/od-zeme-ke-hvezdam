// Pojistka náběhu: aplikace je z desítek souborů a bez kteréhokoli z nich se nespustí. Když se některý nenačte, stránka se jednou sama obnoví, podruhé to řekne a nabídne tlačítko.
// Musí být první ze všech skriptů.
addEventListener('error', e => {
  if (!e.target || e.target.tagName !== 'SCRIPT' || typeof __t === 'object') return; // knihovny stažené až za běhu mají vlastní hlášky
  let again = true; try { again = !!sessionStorage.getItem('nabeh'); sessionStorage.setItem('nabeh', '1'); } catch (err) { /* bez úložiště rovnou hláška, jinak by se stránka mohla obnovovat pořád dokola */ }
  if (!again) return location.reload();
  const b = document.querySelector('#boot'); if (!b || b.querySelector('button')) return;
  b.textContent = 'Část webu se nenačetla. Zkontroluj připojení a zkus to znovu.'; const t = Object.assign(document.createElement('button'), { className: 'pill go', textContent: 'Načíst znovu' }); t.onclick = () => location.reload(); b.append(t);
}, true); // chyba načtení souboru neprobublává, zachytí se jen při sestupu
addEventListener('load', () => { if (typeof __t === 'object') try { sessionStorage.removeItem('nabeh'); } catch (e) { /* nevadí */ } });
