// Místo: družice na obloze. Krok = { view, text, run, keep }.
export default {
  slug: 'druzice', published: '2026-11-30', updated: '2026-12-02', ico: '🛰️', group: 'Oběžná dráha', thumb: 1, title: 'Družice na noční obloze: jak je poznat a kdy je vidět stanice ISS',
  perex: 'Po setmění je na obloze často vidět světelná tečka, která pomalu a bez blikání pluje mezi hvězdami. Je to družice. Sama nesvítí, jen odráží sluneční světlo. Velmi jasná je Mezinárodní vesmírná stanice.',
  sections: [
    { h: 'Proč jsou družice vidět', p: [
      'Družice nesvítí vlastním světlem. Vidíme je, protože odrážejí světlo Slunce. Nejlépe jsou vidět krátce po západu nebo před východem Slunce. Na zemi už je tma, ale družice vysoko nad námi je ještě osvětlená.' ] },
    { h: 'Jak poznat družici od letadla a hvězdy', p: [
      'Družice vypadá jako hvězda, která se rovnoměrně pohybuje po obloze. Na rozdíl od letadla nemá blikající světla a nemění směr. Některé družice se ale mohou na chvíli prudce zjasnit.' ] },
    { h: 'Mezinárodní vesmírná stanice na obloze', p: [
      'Mezinárodní vesmírná stanice patří k nejjasnějším objektům na noční obloze. NASA ji uvádí jako třetí nejjasnější objekt na obloze. Je vidět pouhým okem jako velmi jasný bod, který se rychle pohybuje po obloze.',
      'Kdy přeletí nad tvým místem, ukáže služba NASA Spot the Station.' ] },
    { h: 'Proč stanice není vidět každý večer', p: [
      'Stanici uvidíš jen tehdy, když ti letí nad hlavou a zároveň na ni svítí Slunce. Ve dne vidět není, protože na denní obloze není dost jasná. Nejlépe se pozoruje za soumraku, za svítání nebo v noci. Příležitostí bývá podle místa od jedné za měsíc po několik za týden.',
      'Někdy stanice zhasne uprostřed oblohy a k obzoru už ji doletět neuvidíš. Vletěla totiž do stínu Země a Slunce na ni přestalo svítit. Jindy se naopak ze stínu vynoří a objeví se až vysoko na obloze. Při takových přeletech je vidět jen krátce.' ] },
  ],
  steps: [
    { view: 'obloha', run: a => a.night(), text: 'Po setmění bývají na obloze vidět světelné tečky, které pomalu plují mezi hvězdami. Jsou to družice.' },
    { view: 'obloha', run: a => a.fx('druzice'), text: 'Družice samy nesvítí, odrážejí světlo Slunce. Nejlépe jsou vidět krátce po západu Slunce, kdy je na zemi tma, ale vysoko nad námi ještě svítí Slunce. Dráhy družic v modelu jsou ilustrační.' },
    { view: 'obloha', keep: true, text: 'Od letadla družici poznáš snadno. Nebliká a nemění směr.' },
    { view: 'obloha', keep: true, text: 'Velmi jasná je Mezinárodní vesmírná stanice. NASA ji uvádí jako třetí nejjasnější objekt na obloze.' },
  ],
  facts: [['Proč jsou vidět', 'odrážejí světlo Slunce'], ['Kdy jsou vidět nejlépe', 'krátce po západu a před východem Slunce'], ['Mezinárodní vesmírná stanice', 'podle NASA třetí nejjasnější objekt na obloze']],
  sources: [
    ['Spot the Station (NASA)', 'https://www.nasa.gov/spot-the-station/'],
    ['Spot the Station: Frequently Asked Questions (NASA)', 'https://www.nasa.gov/missions/station/spot-the-station-frequently-asked-questions/'],
    ['Skywatching Tips From NASA', 'https://science.nasa.gov/skywatching/'],
  ],
};
