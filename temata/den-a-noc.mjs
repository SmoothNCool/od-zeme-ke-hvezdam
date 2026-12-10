// Místo: den a noc. Krok = { view, text, run, keep }.
export default {
  slug: 'den-a-noc', published: '2026-11-30', updated: '2026-12-02', ico: '🌗', group: 'Domov', thumb: 0, title: 'Den a noc: proč se střídají a proč nejsou stejně dlouhé',
  perex: 'Den a noc se střídají, protože se Země otáčí kolem své osy. Slunce svítí vždy jen na polovinu planety. Kdo je zrovna na osvětlené polovině, má den, kdo na odvrácené, má noc.',
  sections: [
    { h: 'Proč se střídá den a noc', p: [
      'Země se otáčí kolem své osy od západu k východu. Slunce přitom osvětluje vždy jen polovinu planety. Jak se Země otáčí, místa na povrchu se střídavě dostávají na světlo a do stínu.',
      'Proto se nám zdá, že Slunce vychází na východě a zapadá na západě. Ve skutečnosti se pod ním otáčíme my.' ] },
    { h: 'Proč není den celý rok stejně dlouhý', p: [
      'Zemská osa je nakloněná o 23,4 stupně. V létě je naše polokoule přikloněná ke Slunci, Slunce je nad obzorem déle a dny jsou dlouhé. V zimě je odkloněná a dny jsou krátké.',
      'Na rovníku trvá den i noc po celý rok zhruba dvanáct hodin. Za polárním kruhem naopak Slunce část léta vůbec nezapadá a část zimy vůbec nevychází. Čím blíž k pólu, tím déle to trvá, na pólech půl roku.' ] },
    { h: 'Proč není po západu Slunce hned tma', p: [
      'Po západu Slunce se nesetmí naráz. Slunce je už pod obzorem, ale ještě zčásti osvětluje atmosféru. Té době se říká soumrak. Totéž se děje ráno před východem Slunce.',
      'Soumrak má tři stupně. Občanský soumrak večer končí, když je střed Slunce 6 stupňů pod obzorem. Do té doby často není potřeba umělé světlo a jsou vidět jen nejjasnější hvězdy a planety. Námořní soumrak končí při 12 stupních a do té chvíle je ještě vidět obzor. Astronomický soumrak končí při 18 stupních. Teprve potom mohou astronomové pozorovat i slabé mlhoviny a galaxie.' ] },
  ],
  steps: [
    { view: 'zeme', still: true, run: a => { a.dayside(); a.speed(3); }, text: 'Slunce svítí vždy jen na polovinu Země. Na osvětlené polovině je den, na odvrácené noc a svítí tam města.' },
    { view: 'zeme', keep: true, still: true, text: 'Země se otáčí od západu k východu. Proto se nám zdá, že Slunce vychází na východě a zapadá na západě.' },
    { view: 'zeme', keep: true, still: true, text: 'Zemská osa je nakloněná o 23,4 stupně. Proto jsou u nás dny v létě dlouhé a v zimě krátké.' },
  ],
  facts: [['Směr otáčení', 'od západu k východu'], ['Osvětlená část Země', 'vždy polovina'], ['Sklon osy', '23,4°'], ['Den na rovníku', 'celý rok zhruba 12 hodin']],
  sources: [
    ['Facts About Earth (NASA)', 'https://science.nasa.gov/earth/facts/'],
    ['What Causes the Seasons? (NASA Space Place)', 'https://spaceplace.nasa.gov/seasons/en/'],
    ['Why does the Sun rise in the east and set in the west? (NASA StarChild)', 'https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question14.html'],
    ['What Causes the Seasons? (NOAA National Weather Service)', 'https://www.weather.gov/fsd/season'],
    ['What Is a Solstice? (NOAA NESDIS)', 'https://www.nesdis.noaa.gov/about/k-12-education/optical-phenomena/what-solstice'],
    ['Definitions of Twilight (NOAA National Weather Service)', 'https://www.weather.gov/lmk/twilight-types'],
  ],
};
