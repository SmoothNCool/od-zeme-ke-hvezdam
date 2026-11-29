// Příběh kapitoly 9, Vesmír. Krok = { view, text, run, keep }.
export default {
  slug: 'vesmir', ico: '🔭', group: 'Vesmír', kap: 9, thumb: 0, title: 'Vesmír: Místní skupina galaxií, kosmická pavučina a stáří vesmíru',
  perex: 'Mléčná dráha je jen jedna z obrovského počtu galaxií. Spolu s Andromedou a více než padesáti dalšími galaxiemi tvoří Místní skupinu. Ve velkém měřítku jsou galaxie uspořádané do vláken kosmické pavučiny. Vesmír je starý asi 13,8 miliardy let.',
  sections: [
    { h: 'Místní skupina galaxií', p: [
      'Mléčná dráha patří do Místní skupiny, více než padesáti galaxií, které drží pohromadě gravitace.',
      'Galaxie v Andromedě je nejbližší velká galaxie. Je asi 2,5 milionu světelných let daleko, vidíme ji tedy takovou, jaká byla před 2,5 milionu let.' ] },
    { h: 'Kosmická pavučina', p: [
      'Galaxie nejsou ve vesmíru rozmístěné rovnoměrně. Tvoří vlákna a kupy, mezi kterými jsou obrovské skoro prázdné oblasti. Téhle stavbě se říká kosmická pavučina.' ] },
    { h: 'Jak je vesmír starý', p: [
      'Vesmír je starý asi 13,8 miliardy let. Od svého vzniku se rozpíná.' ] },
  ],
  steps: [
    { view: 'vesmir', text: 'Mléčná dráha patří do Místní skupiny, více než padesáti galaxií, které drží pohromadě gravitace.' },
    { view: 'vesmir', run: a => a.tap('Galaxie v Andromedě'), text: 'Nejbližší velká galaxie je Andromeda. Světlo z ní k nám letí 2,5 milionu let.' },
    { view: 'vesmir', run: a => a.near(2.4), text: 'Galaxie nejsou rozmístěné rovnoměrně. Tvoří vlákna kolem obrovských prázdnot, kosmickou pavučinu. Její tvar je tady jen ilustrační.' },
    { view: 'vesmir', keep: true, text: 'Vesmír je starý asi 13,8 miliardy let a od svého vzniku se rozpíná.' },
  ],
  facts: [['Místní skupina', 'více než 50 galaxií'], ['Galaxie v Andromedě', 'asi 2,5 milionu světelných let'], ['Stavba ve velkém měřítku', 'vlákna, kupy a prázdnoty'], ['Stáří vesmíru', 'asi 13,8 miliardy let']],
  sources: [
    ['Andromeda Galaxy (NASA)', 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/'],
    ['Large Scale Structures (NASA)', 'https://science.nasa.gov/universe/galaxies/large-scale-structures/'],
    ['Galaxies (NASA)', 'https://science.nasa.gov/universe/galaxies/'],
    ['Universe: Overview (NASA)', 'https://science.nasa.gov/universe/overview/'],
    ['WMAP Overview (NASA)', 'https://science.nasa.gov/mission/wmap/wmap-overview/'],
  ],
};
