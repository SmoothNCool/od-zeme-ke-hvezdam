// Místo: reliktní záření. Krok = { view, text, run, keep }.
export default {
  slug: 'reliktni-zareni', published: '2026-11-30', updated: '2026-12-02', ico: '📡', group: 'Počátek', thumb: 0, title: 'Reliktní záření: nejstarší světlo ve vesmíru',
  perex: 'Reliktní záření je světlo, které se vesmírem šíří už od doby, kdy mu bylo asi 380 000 let. Přichází ze všech směrů oblohy a je to nejstarší světlo, jaké můžeme pozorovat. Okem ho nevidíme, zachytí ho jen přístroje citlivé na mikrovlny.',
  sections: [
    { h: 'Co je reliktní záření', p: [
      'Raný vesmír byl tak horký a hustý, že v něm světlo nemohlo volně letět. Asi 380 000 let po velkém třesku vesmír zchladl natolik, že vznikly první atomy, a světlo se uvolnilo.',
      'Tohle světlo letí vesmírem dodnes. Jak se vesmír rozpínal, jeho vlnová délka se natahovala, takže dnes ho pozorujeme jako slabé mikrovlnné záření. Jeho teplota je jen asi 2,7 kelvinu, necelé tři stupně nad absolutní nulou.' ] },
    { h: 'Jak bylo objeveno', p: [
      'Reliktní záření objevili v roce 1964 Arno Penzias a Robert Wilson. Objev zveřejnili o rok později. V anténě zachytili slabý šum, který přicházel rovnoměrně z celé oblohy a nedal se ničím odstranit. V roce 1978 za objev dostali Nobelovu cenu za fyziku.' ] },
    { h: 'Co z něj astronomové vyčetli', p: [
      'Záření je skoro dokonale rovnoměrné, ale ne úplně. Družice COBE, WMAP a Planck v něm změřily nepatrné rozdíly teploty. Jsou to stopy míst, kde byla hmota v raném vesmíru o trochu hustší. Z nich později vyrostly galaxie a kupy galaxií.',
      'Z měření reliktního záření pochází i dnešní odhad stáří vesmíru, asi 13,8 miliardy let.' ] },
    { h: 'Jak horký byl vesmír, když se záření uvolnilo', p: [
      'Když se reliktní záření uvolnilo, měl vesmír teplotu asi 3 000 kelvinů, tedy asi 2 700 °C. Předtím byl neprůhledný, podobně jako když stojíš v mlze. Rozpínáním vesmíru se vlnová délka tohoto světla natáhla asi na 1 milimetr. To odpovídá mikrovlnám.',
      'Rozdíly teploty v reliktním záření jsou nepatrné, asi jedna stotisícina. Přístroje, které je měří, proto musí být nesmírně citlivé. Evropská družice Planck odstartovala v roce 2009, aby reliktní záření prozkoumala podrobněji než kdokoli před ní. Její detektory rozlišily rozdíly teploty o několik miliontin stupně.' ] },
  ],
  steps: [
    { view: 'vesmir', run: a => { a.near(1.9); a.era(.3); }, text: 'Ze všech směrů oblohy k nám přichází slabé mikrovlnné záření. Je to nejstarší světlo, jaké můžeme pozorovat.' },
    { view: 'vesmir', keep: true, run: a => a.era(.26), text: 'Vyrazilo na cestu asi 380 000 let po velkém třesku, když vesmír zchladl natolik, že vznikly první atomy.' },
    { view: 'vesmir', keep: true, text: 'V roce 1964 ho objevili Arno Penzias a Robert Wilson jako slabý šum v anténě, který přicházel z celé oblohy.' },
    { view: 'vesmir', keep: true, run: a => a.era(.7), text: 'Nepatrné rozdíly v jeho teplotě jsou stopy míst, kde byla hmota o trochu hustší. Z nich později vyrostly galaxie.' },
  ],
  facts: [['Vzniklo', 'asi 380 000 let po velkém třesku'], ['Teplota dnes', 'asi 2,7 K'], ['Objev', '1964, Arno Penzias a Robert Wilson'], ['Nobelova cena', '1978'], ['Podrobně ho změřily', 'družice COBE, WMAP a Planck']],
  sources: [
    ['Planck and the cosmic microwave background (ESA)', 'https://www.esa.int/articles/about-us/directorates/science/planck/planck-and-the-cosmic-microwave-background'],
    ['WMAP Overview (NASA)', 'https://science.nasa.gov/mission/wmap/wmap-overview/'],
    ['Cosmic History (NASA)', 'https://science.nasa.gov/universe/overview/'],
    ['Planck reveals an almost perfect Universe (ESA)', 'https://www.esa.int/Newsroom/Press_Releases/Planck_reveals_an_almost_perfect_Universe'],
    ['Arno Penzias: Facts (Nobel Prize)', 'https://www.nobelprize.org/prizes/physics/1978/penzias/facts/'],
    ['The Nobel Prize in Physics 1978 (Nobel Prize)', 'https://www.nobelprize.org/prizes/physics/1978/summary/'],
    ['COBE (NASA)', 'https://science.nasa.gov/mission/cobe/'],
  ],
};
