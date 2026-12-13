// Téma: fáze Měsíce. Krok = { view, text, run, keep }. thumb = číslo kroku, ze kterého se fotí náhled.
export default {
  slug: 'faze-mesice', published: '2026-11-29', updated: '2026-12-11', ico: '🌙', group: 'Kolem Země', thumb: 1, title: 'Fáze Měsíce: proč Měsíc dorůstá a couvá',
  perex: 'Měsíc sám nesvítí, jen odráží sluneční světlo, a osvětlenou má vždy právě polovinu. Jak obíhá kolem Země, díváme se na tu osvětlenou polovinu pokaždé z jiného úhlu. Proto vidíme nov, srpek, čtvrť nebo úplněk.',
  sections: [
    { h: 'Jak fáze Měsíce vznikají', p: [
      'Slunce svítí vždy na polovinu Měsíce, stejně jako svítí na polovinu Země. Měsíc ale obíhá kolem Země, a tak se mění, jak velkou část té osvětlené poloviny od nás vidíme.',
      'Když je Měsíc zhruba mezi Zemí a Sluncem, je k nám obrácená jeho neosvětlená strana a je nov. Když je na opačné straně než Slunce, vidíme osvětlenou polovinu celou a je úplněk. Mezi tím vidíme srpek, polovinu kotouče nebo víc než polovinu.',
      'Fáze nezpůsobuje stín Země. Ten na Měsíc dopadne jen při zatmění Měsíce.' ] },
    { h: 'Osm fází Měsíce', p: [
      'Koloběh začíná novem. Následuje dorůstající srpek, první čtvrť, dorůstající Měsíc a úplněk. Pak Měsíc couvá: couvající Měsíc, poslední čtvrť, couvající srpek a znovu nov.' ] },
    { h: 'Jak dlouho trvá jeden koloběh', p: [
      'Od novu k dalšímu novu uběhne asi 29 a půl dne. Samotný oběh kolem Země přitom Měsíci trvá jen asi 27 dní. Země se totiž mezitím posune po své dráze kolem Slunce, takže Měsíc musí popojet o kus dál, aby se dostal do stejné polohy vůči Slunci.',
      'Měsíc se kolem své osy otočí za stejnou dobu, za jakou oběhne Zemi. Proto k nám má obrácenou pořád stejnou stranu.' ] },
    { h: 'Kdy Měsíc vychází a proč svítí i jeho tmavá část', p: [
      'Měsíc v každé fázi vychází v jinou dobu. Úplněk vychází kolem západu Slunce a zapadá kolem jeho východu. První čtvrť vychází kolem poledne a zapadá kolem půlnoci. Poslední čtvrť vychází kolem půlnoci a zapadá kolem poledne. Měsíc proto často uvidíš i ve dne, jen je bledý a nevýrazný.',
      'Když je Měsíc úzký srpek, bývá slabě vidět i jeho tmavá část. Sluneční světlo se totiž odráží od Země a dopadá na Měsíc. Při pohledu z Měsíce je v tu dobu Země skoro v úplňku, a tak na něj odráží dost světla. Tomuto slabému světlu se říká popelavý svit.' ] },
  ],
  steps: [
    { view: 'mesic', still: true, run: a => a.speed(4), text: 'Měsíc obíhá kolem Země. Slunce svítí vždy na jeho polovinu, tu obrácenou ke Slunci.' },
    { view: 'mesic', keep: true, still: true, run: a => a.phase(0), text: 'Ze Země vidíme z té osvětlené poloviny pokaždé jinou část. Když je Měsíc mezi námi a Sluncem, je k nám obrácená jeho neosvětlená strana. To je nov.' },
    { view: 'mesic', keep: true, still: true, run: a => a.phase(0), see: '#moonView', task: a => a.moonIs('Úplněk'), almost: a => a.moonAt(Math.PI, .7), almostText: 'Skoro. Ještě kousek po dráze, až bude kotouč celý.', text: 'Teď ty: chyť Měsíc a odtáhni ho po dráze tam, kde bude úplněk.', done: 'Správně, to je úplněk. Měsíc je na opačné straně než Slunce a vidíme celou jeho osvětlenou polovinu.' },
    { view: 'mesic', keep: true, still: true, run: a => a.phase(Math.PI), see: '#moonView', task: a => a.moonIs('První čtvrť'), almost: a => a.moonAt(Math.PI / 2, .6), almostText: 'Skoro. Ještě kousek, až bude svítit přesně pravá polovina.', text: 'Ještě jednou: najdi první čtvrť. Poznáš ji podle toho, že svítí pravá polovina kotouče.', done: 'To je první čtvrť. Ze Země teď vidíme právě polovinu osvětlené strany Měsíce.' },
    { view: 'mesic', keep: true, still: true, run: a => a.speed(4), text: 'Od novu k novu uběhne asi 29 a půl dne. Stín Země s fázemi nesouvisí, ten na Měsíc dopadne jen při zatmění.' },
  ],
  facts: [['Od novu k novu', 'asi 29 a půl dne'], ['Oběh kolem Země', 'asi 27 dní'], ['Osvětlená část', 'vždy polovina Měsíce'], ['K Zemi obrácená', 'stále stejná strana']],
  sources: [
    ['Moon Phases (NASA)', 'https://science.nasa.gov/moon/moon-phases/'],
    ['Moon: Facts (NASA)', 'https://science.nasa.gov/moon/facts/'],
    ['Top Moon Questions (NASA)', 'https://science.nasa.gov/moon/top-moon-questions/'],
    ['What Are the Moon\'s Phases? (NASA Space Place)', 'https://spaceplace.nasa.gov/moon-phases/en/'],
    ['Moon Fact Sheet (NASA NSSDC)', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html'],
  ],
};
