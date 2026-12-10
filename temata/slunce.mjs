// Místo: Slunce. Krok = { view, text, run, keep }.
export default {
  slug: 'slunce', published: '2026-11-30', updated: '2026-12-02', ico: '☀️', group: 'Slunce a planety', thumb: 0, title: 'Slunce: naše hvězda a jak svítí',
  perex: 'Slunce je hvězda, obří koule žhavého plynu uprostřed Sluneční soustavy. V jeho jádru se vodík mění na helium a uvolněná energie nám dává světlo a teplo. Bez Slunce by na Zemi nebyl život.',
  sections: [
    { h: 'Jak je Slunce velké a jak je daleko', p: [
      'Slunce má průměr asi 1,4 milionu km, je tedy asi stodevětkrát širší než Země. Tvoří 99,8 % hmoty celé Sluneční soustavy.',
      'Od Země je průměrně asi 150 milionů km daleko. Jeho světlo k nám letí přibližně 8 minut.' ] },
    { h: 'Jak Slunce svítí', p: [
      'V jádru Slunce je teplota asi 15 milionů °C. Jádra vodíku se tam slučují na helium a při tom se uvolňuje energie. Tomu ději se říká jaderná fúze.',
      'Povrch Slunce, který vidíme, je mnohem chladnější, má asi 5 500 °C. Slunce nemá pevný povrch, je celé z horkého, elektricky nabitého plynu, plazmatu.' ] },
    { h: 'Sluneční skvrny a sluneční cyklus', p: [
      'Na povrchu Slunce se objevují tmavší a chladnější místa, sluneční skvrny. Jejich počet se mění v cyklu, který trvá přibližně 11 let.',
      'Ze Slunce také neustále proudí nabité částice, sluneční vítr. Když zasáhnou magnetické pole Země, mohou vyvolat polární záři.' ] },
    { h: 'Jak je Slunce staré', p: [
      'Slunce vzniklo asi před 4,6 miliardy let. Je zhruba v polovině svého života.' ] },
    { h: 'Jak se Slunce otáčí a jak dlouho putuje energie z jádra', p: [
      'Slunce se otáčí kolem své osy, ale ne všude stejně rychle. Na rovníku se otočí jednou za 25 pozemských dní, u pólů jednou za 36 dní.',
      'Energie z jádra se dostává ven velmi pomalu. K horní hranici vrstvy, které se říká konvektivní zóna, jí to trvá asi 170 000 let. Nad povrchem má Slunce ještě vnější atmosféru, korónu. Ta má až 2 miliony °C, je tedy mnohem žhavější než povrch pod ní. Proč je koróna tak horká, patří k největším záhadám Slunce.' ] },
  ],
  steps: [
    { view: 'soustava', run: a => a.tap('Slunce'), text: 'Slunce je hvězda. Tvoří 99,8 % hmoty celé Sluneční soustavy a je asi stodevětkrát širší než Země.' },
    { view: 'soustava', keep: true, text: 'V jeho jádru je asi 15 milionů °C. Vodík se tam slučuje na helium a uvolněná energie Slunce rozzařuje.' },
    { view: 'soustava', keep: true, text: 'Povrch, který vidíme, má asi 5 500 °C. Tmavší místa na něm jsou sluneční skvrny, jejich počet se mění v cyklu dlouhém asi 11 let.' },
    { view: 'soustava', keep: true, text: 'Slunce vzniklo asi před 4,6 miliardy let a je zhruba v polovině svého života.' },
  ],
  facts: [['Průměr', 'asi 1,4 milionu km'], ['Podíl na hmotě soustavy', '99,8 %'], ['Teplota v jádru', 'asi 15 milionů °C'], ['Teplota povrchu', 'asi 5 500 °C'], ['Sluneční cyklus', 'asi 11 let'], ['Stáří', 'asi 4,6 miliardy let']],
  sources: [
    ['Sun: Facts (NASA)', 'https://science.nasa.gov/sun/facts/'],
    ['Sun Fact Sheet (NASA NSSDC)', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html'],
    ['Auroras (NASA)', 'https://science.nasa.gov/sun/auroras/'],
    ['How Old Is the Sun? (NASA Space Place)', 'https://spaceplace.nasa.gov/sun-age/en/'],
    ['Voyager 1: What Is a Light-Day (NASA)', 'https://science.nasa.gov/mission/voyager/voyager-1/voyager-1-what-is-a-light-day/'],
    ['Sunspots and Solar Flares (NASA Space Place)', 'https://spaceplace.nasa.gov/solar-activity/en/'],
    ['What Is the Solar Cycle? (NASA Space Place)', 'https://spaceplace.nasa.gov/solar-cycles/en/'],
  ],
};
