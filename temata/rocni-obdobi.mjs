// Téma: roční období. Krok = { view, text, run, keep }. thumb = číslo kroku, ze kterého se fotí náhled.
export default {
  slug: 'rocni-obdobi', published: '2026-11-29', updated: '2026-12-02', ico: '🍂', group: 'Domov', thumb: 0, title: 'Roční období: proč je v létě teplo a v zimě zima',
  perex: 'Roční období způsobuje sklon zemské osy, ne vzdálenost od Slunce. Polokoule přikloněná ke Slunci má léto, protože na ni světlo dopadá strměji a den je delší.',
  sections: [
    { h: 'Proč se střídají roční období', p: [
      'Země oběhne Slunce jednou za rok. Její osa přitom není kolmá k dráze, je skloněná asi o 23,4 stupně a míří po celý rok stejným směrem.',
      'Část roku je tak ke Slunci přikloněná severní polokoule. Slunce na ní vystupuje výš nad obzor, jeho světlo dopadá strměji a den je delší než noc. Je léto. O půl roku později je přikloněná jižní polokoule a na severní je zima.',
      'Na severní a jižní polokouli jsou proto roční období vždy opačná.' ] },
    { h: 'Vzdálenost od Slunce za to nemůže', p: [
      'Dráha Země kolem Slunce je skoro kruhová. Slunci je Země nejblíž začátkem ledna, kdy je na severní polokouli zima, a nejdál začátkem července.' ] },
    { h: 'Slunovraty a rovnodennosti', p: [
      'Při letním slunovratu kolem 21. června je severní polokoule ke Slunci přikloněná nejvíc a den je u nás nejdelší. Při zimním slunovratu kolem 21. prosince je den nejkratší. Při jarní a podzimní rovnodennosti, kolem 20. března a kolem 23. září, jsou den a noc přibližně stejně dlouhé.' ] },
    { h: 'Proč meteorologům začíná jaro už 1. března', p: [
      'Roční období se počítají dvěma způsoby. Astronomická období se řídí polohou Země vůči Slunci. Meteorologická období vycházejí z ročního chodu teplot a drží se celých měsíců. Na severní polokouli je jaro od března do května, léto od června do srpna, podzim od září do listopadu a zima od prosince do února.',
      'Meteorologům to usnadňuje práci. Období jsou podobně dlouhá a sezonní statistiky se dají snadno spočítat z měsíčních. Astronomická období trvají 89 až 93 dní, protože dráha Země kolem Slunce není přesný kruh, ale mírně protáhlá elipsa. Data slunovratů a rovnodenností se navíc mírně posouvají. Země totiž oběhne Slunce za 365,24 dne a kalendář to dorovnává přestupným dnem.' ] },
  ],
  steps: [
    { view: 'rok', run: a => { a.speed(6); a.near(.8); }, text: 'Země oběhne Slunce jednou za rok. Její osa je skloněná asi o 23,4 stupně a míří pořád stejným směrem.' },
    { view: 'rok', run: a => { a.near(.8); a.date(5, 21); }, text: 'Když je ke Slunci přikloněná severní polokoule, dopadá na ni světlo strměji a den je delší. Je u nás léto.' },
    { view: 'rok', run: a => { a.near(.8); a.date(11, 21); }, text: 'O půl roku později je přikloněná jižní polokoule. U nás je zima a na jihu léto.' },
    { view: 'rok', run: a => { a.near(.8); a.speed(6); }, text: 'Vzdálenost od Slunce za to nemůže. Země je Slunci nejblíž začátkem ledna, kdy je u nás zima.' },
  ],
  facts: [['Sklon zemské osy', 'asi 23,4 stupně'], ['Letní slunovrat', 'kolem 21. června'], ['Zimní slunovrat', 'kolem 21. prosince'], ['Země nejblíž Slunci', 'začátkem ledna']],
  sources: [
    ['What Causes the Seasons? (NASA Space Place)', 'https://spaceplace.nasa.gov/seasons/en/'],
    ['Facts About Earth (NASA)', 'https://science.nasa.gov/earth/facts/'],
    ['The Seasons, the Equinox, and the Solstices (NOAA National Weather Service)', 'https://www.weather.gov/cle/seasons'],
    ['What Causes the Seasons? (NOAA National Weather Service)', 'https://www.weather.gov/fsd/season'],
    ['Embracing the Equinox (NASA)', 'https://science.nasa.gov/solar-system/skywatching/night-sky-network/embracing-the-equinox/'],
    ['Earth Fact Sheet (NASA NSSDC)', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html'],
    ['Meteorological Versus Astronomical Seasons (NOAA NCEI)', 'https://www.ncei.noaa.gov/news/meteorological-versus-astronomical-seasons'],
  ],
};
