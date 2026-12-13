// Příběh kapitoly 6, Slunce a planety. Krok = { view, text, run, keep }.
export default {
  slug: 'slunce-a-planety', published: '2026-11-29', updated: '2026-12-13', ico: '☀️', group: 'Slunce a planety', kap: 8, thumb: 0, title: 'Sluneční soustava: Slunce a osm planet',
  perex: 'Sluneční soustavu tvoří jedna hvězda, osm planet, trpasličí planety, stovky měsíců a nespočet menších těles. Čtyři vnitřní planety jsou kamenné, čtyři vnější jsou obři z plynu a ledu.',
  sections: [
    { h: 'Slunce uprostřed', p: [
      'Slunce je hvězda a tvoří 99,8 % hmoty celé Sluneční soustavy. Jeho gravitace drží na drahách všechno ostatní, od planet po zrnka prachu.' ] },
    { h: 'Kamenné planety a obři', p: [
      'Nejblíž Slunci obíhají čtyři kamenné planety: Merkur, Venuše, Země a Mars. Za Marsem leží hlavní pás asteroidů.',
      'Dál obíhají čtyři obří planety. Jupiter a Saturn jsou plynní obři, Uran a Neptun ledoví obři.',
      'Mezinárodní astronomická unie zatím uznala pět trpasličích planet: Ceres, Pluto, Haumeu, Makemake a Eris.' ] },
    { h: 'Jak je Sluneční soustava stará', p: [
      'Sluneční soustava vznikla asi před 4,6 miliardy let z hustého oblaku mezihvězdného plynu a prachu.' ] },
    { h: 'Kde je Sluneční soustava v Mléčné dráze', p: [
      'Sluneční soustava leží v galaxii, které říkáme Mléčná dráha. Je to spirální galaxie s příčkou a má dvě hlavní a dvě menší ramena. Slunce najdeš v malém neúplném rameni, kterému se říká rameno Orionu.',
      'Ani Slunce nestojí na místě. I s planetami obíhá kolem středu galaxie rychlostí přes 700 000 km/h. Jeden oběh mu přesto trvá asi 230 milionů let. Nejbližší sousední hvězdou je červený trpaslík Proxima Centauri. Od Slunce je 4,24 světelného roku daleko. O něco dál, 4,37 světelného roku, jsou dvě hvězdy podobné Slunci, Alfa Centauri A a B.' ] },
  ],
  steps: [
    { view: 'soustava', text: 'Kolem Slunce obíhá osm planet. Vzdálenosti ani velikosti tu nejsou v měřítku, jinak by planety nebyly vidět.' },
    { view: 'soustava', run: a => a.tap('Slunce'), text: 'Slunce je hvězda a tvoří 99,8 % hmoty celé soustavy. Jeho gravitace drží všechno ostatní na drahách.' },
    { view: 'soustava', run: a => a.near(.42), text: 'Čtyři vnitřní planety jsou kamenné: Merkur, Venuše, Země a Mars.' },
    { view: 'soustava', text: 'Dál obíhají obři. Jupiter a Saturn jsou plynní, Uran a Neptun ledoví.' },
    { view: 'soustava', run: a => a.tap('Pás asteroidů'), text: 'Mezi Marsem a Jupiterem obíhá pás asteroidů, zbytky ze stavby planet.' },
    { view: 'soustava', run: a => a.speed(7), text: 'Čím blíž je planeta Slunci, tím rychleji obíhá. Merkuru trvá jeden oběh 88 dní, Neptunu 165 let.' },
    { view: 'soustava', run: a => a.speed(7), task: a => a.card('Merkur'), text: 'Teď ty: která planeta oběhne Slunce nejrychleji? Ťukni na ni.', done: 'Ano, Merkur. Jeden oběh mu trvá jen 88 dní.' },
    { view: 'soustava', text: 'Celá soustava vznikla asi před 4,6 miliardy let z oblaku plynu a prachu.' },
  ],
  facts: [['Hvězda', 'Slunce, 99,8 % hmoty soustavy'], ['Planet', '8'], ['Uznaných trpasličích planet', '5'], ['Kamenné planety', 'Merkur, Venuše, Země, Mars'], ['Obří planety', 'Jupiter, Saturn, Uran, Neptun'], ['Stáří', 'asi 4,6 miliardy let']],
  sources: [
    ['Solar System: Facts (NASA)', 'https://science.nasa.gov/solar-system/solar-system-facts/'],
    ['Sun: Facts (NASA)', 'https://science.nasa.gov/sun/facts/'],
    ['About the Planets (NASA)', 'https://science.nasa.gov/solar-system/planets/'],
    ['Dwarf Planets (NASA)', 'https://science.nasa.gov/dwarf-planets/'],
  ],
};
