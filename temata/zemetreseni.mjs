// Místo: zemětřesení a litosférické desky. Krok = { view, text, run, keep }.
export default {
  slug: 'zemetreseni', published: '2026-11-30', updated: '2026-12-03', ico: '🌐', group: 'Pod povrchem', thumb: 1, title: 'Zemětřesení a litosférické desky: proč se Země třese',
  perex: 'Pevný povrch Země je rozlámaný na desky, které se velmi pomalu pohybují. Tam, kde se desky stýkají, se hromadí napětí. Když se náhle uvolní, zem se zatřese.',
  sections: [
    { h: 'Co jsou litosférické desky', p: [
      'Svrchní pevná vrstva Země je rozdělená na několik velkých a řadu menších desek. Desky se vůči sobě pohybují rychlostí několika centimetrů za rok, zhruba tak rychle, jak rostou nehty.',
      'Na hranicích se desky srážejí, vzdalují se od sebe nebo se o sebe třou. Právě tam leží většina zemětřesení a sopek.' ] },
    { h: 'Jak zemětřesení vzniká', p: [
      'Desky se o sebe na zlomech zaklesnou a v hornině roste napětí. Když překročí pevnost horniny, bloky se náhle posunou a uvolněná energie se rozběhne do okolí jako seismické vlny.' ] },
    { h: 'Jak se měří síla zemětřesení', p: [
      'Síla zemětřesení se udává magnitudou. Každý celý stupeň navíc znamená desetkrát větší výchylku na seismografu a asi dvaatřicetkrát víc uvolněné energie.',
      'Nejsilnější zaznamenané zemětřesení mělo magnitudu 9,5. Zasáhlo Chile 22. května 1960.' ] },
    { h: 'Kde se Země třese nejčastěji', p: [
      'Nejvíc silných zemětřesení je kolem Tichého oceánu, v pásu, kterému se říká Ohnivý kruh. Podle USGS tam vzniká asi 81 % největších zemětřesení.' ] },
    { h: 'Zemětřesení se nedá předpovědět', p: [
      'Podle USGS vědci neumějí velké zemětřesení předpovědět a nečekají, že se to v dohledné době naučí. Skutečná předpověď by musela určit tři věci: datum a čas, místo a magnitudu. Kdo tvrdí, že to dokáže, obvykle některý z těch údajů vynechá, nebo mluví tak obecně, že se nějaké zemětřesení vždycky najde.',
      'Vědci umějí něco jiného. Dokážou spočítat pravděpodobnost, že určitou oblast během daného počtu let zasáhne silné zemětřesení. USGS se proto soustředí na dlouhodobé snižování rizik a na bezpečnější stavby. Většině zemětřesení navíc nepředchází žádné varovné znamení.' ] },
  ],
  steps: [
    { view: 'rez', text: 'Kůra a nejsvrchnější plášť tvoří pevnou slupku Země. Není z jednoho kusu, je rozlámaná na desky.' },
    { view: 'mapa', run: a => { a.quakes(); a.look(15, -160, 3.3); }, text: 'Oranžové čáry jsou hranice desek. Tečky jsou zemětřesení s magnitudou aspoň 4,5 za posledních 30 dní podle USGS.' },
    { view: 'mapa', keep: true, text: 'Desky se pohybují o několik centimetrů za rok. Na jejich hranicích se hromadí napětí, a když se náhle uvolní, zem se zatřese.' },
    { view: 'mapa', keep: true, text: 'Každý stupeň magnitudy navíc znamená asi dvaatřicetkrát víc energie. Nejsilnější zaznamenané zemětřesení mělo magnitudu 9,5 a zasáhlo Chile v roce 1960.' },
  ],
  facts: [['Rychlost desek', 'několik centimetrů za rok'], ['Stupeň magnitudy navíc', '10krát větší výchylka, asi 32krát víc energie'], ['Nejsilnější zaznamenané', 'magnituda 9,5, Chile, 22. května 1960'], ['Nejvíc silných zemětřesení', 'kolem Tichého oceánu']],
  sources: [
    ['This Dynamic Earth: Understanding plate motions (USGS)', 'https://pubs.usgs.gov/gip/dynamic/understanding.html'],
    ['Volcanoes of the United States (USGS)', 'https://pubs.usgs.gov/gip/volcus/ustext.html'],
    ['This Dynamic Earth: Slabs (USGS)', 'https://pubs.usgs.gov/gip/dynamic/slabs.html'],
    ['The Interior of the Earth (USGS)', 'https://pubs.usgs.gov/gip/interior/index.html'],
    ['What is an earthquake and what causes them to happen? (USGS)', 'https://www.usgs.gov/faqs/what-earthquake-and-what-causes-them-happen'],
    ['Earthquake Magnitude, Energy Release, and Shaking Intensity (USGS)', 'https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity'],
    ['M 9.5 1960 Great Chilean Earthquake (USGS)', 'https://earthquake.usgs.gov/earthquakes/eventpage/official19600522191120_30/executive'],
    ['Where do earthquakes occur? (USGS)', 'https://www.usgs.gov/faqs/where-do-earthquakes-occur'],
    ['Can you predict earthquakes? (USGS)', 'https://www.usgs.gov/faqs/can-you-predict-earthquakes'],
  ],
};
