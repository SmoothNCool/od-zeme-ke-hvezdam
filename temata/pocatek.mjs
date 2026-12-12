// Příběh kapitoly 10, Počátek. Krok = { view, text, run, keep }.
export default {
  slug: 'pocatek', published: '2026-11-30', updated: '2026-12-04', ico: '💥', group: 'Počátek', kap: 10, thumb: 0, title: 'Velký třesk: jak vznikl vesmír a jak to víme',
  perex: 'Vesmír začal před asi 13,8 miliardy let jako nesmírně horký a hustý a od té doby se rozpíná a chladne. Během prvních minut vznikla jádra vodíku a helia, po stovkách tisíc let první atomy a asi po 150 až 200 milionech let první hvězdy.',
  sections: [
    { h: 'Co byl velký třesk', p: [
      'Velký třesk nebyl výbuch do prázdného prostoru. Je to název pro počátek rozpínání samotného vesmíru, který byl před asi 13,8 miliardy let nesmírně horký a hustý.',
      'Hned na začátku, během nepatrného zlomku sekundy, se vesmír prudce zvětšil. Tomuhle období se říká inflace. Potom se rozpínal mnohem pomaleji a postupně chladl.' ] },
    { h: 'První prvky a nejstarší světlo', p: [
      'Během prvních minut se z protonů a neutronů poskládala jádra nejlehčích prvků, hlavně vodíku a helia.',
      'Vesmír byl tehdy tak horký, že v něm světlo nemohlo volně letět. Až asi po 380 000 letech zchladl natolik, že vznikly první atomy a světlo se uvolnilo. Tohle nejstarší světlo pozorujeme dodnes jako reliktní záření, slabé mikrovlnné záření přicházející z celé oblohy.' ] },
    { h: 'První hvězdy a těžší prvky', p: [
      'První hvězdy se rozsvítily asi 150 až 200 milionů let po velkém třesku. Prvky těžší než vodík a helium, třeba uhlík, kyslík nebo železo, vznikly až uvnitř hvězd a při jejich zániku.' ] },
    { h: 'Od prvních galaxií po dnešek', p: [
      'Hvězdy se brzy začaly shlukovat do galaxií. Dalekohled Jamese Webba pozoroval galaxie z doby necelých 300 milionů let po velkém třesku. Galaxie se postupně seřadily do vláken a kup, kterým říkáme kosmická pavučina.',
      'Slunce vzniklo před asi 4,6 miliardy let, tedy zhruba 9 miliard let po velkém třesku. Vesmír se rozpíná dál, a to čím dál rychleji. Běžná hmota, ze které jsou hvězdy, planety i lidé, tvoří jen asi 5 % vesmíru. Asi 27 % připadá na temnou hmotu a asi 68 % na temnou energii.' ] },
    { h: 'Jak to všechno víme', p: [
      'Galaxie se od sebe vzdalují, vesmír se tedy rozpíná. Reliktní záření je pozůstatek horkého počátku. A zastoupení vodíku a helia ve vesmíru odpovídá tomu, co teorie velkého třesku předpovídá.',
      'Co bylo před velkým třeskem, věda zatím neví.' ] },
    { h: 'Kdo na velký třesk přišel', p: [
      'Teorii velkého třesku navrhl podle CERN v roce 1927 Georges Lemaître. Podle něj se vesmír prudce rozepnul z nesmírně hustého a horkého stavu a rozpíná se dál. V roce 1929 zjistil Edwin Hubble, že čím je galaxie dál, tím větší má rudý posuv. Znamenalo to, že se vzdálené galaxie od nás vzdalují.',
      'Z toho plyne, že kdysi musely být galaxie těsně u sebe. V chladnoucím raném vesmíru se nejdřív objevily kvarky a elektrony, základní stavební kameny hmoty. O několik miliontin sekundy později se kvarky spojily do protonů a neutronů. Z kvarků a elektronů jsme složení i my.' ] },
  ],
  steps: [
    { view: 'vesmir', run: a => { a.near(1.9); a.era(1); }, text: 'Když se díváme daleko do vesmíru, díváme se do minulosti. Světlo ze vzdálených galaxií k nám letělo miliardy let.' },
    { view: 'vesmir', keep: true, run: a => a.era(0), text: 'Před asi 13,8 miliardy let byl celý vesmír nesmírně horký a hustý. Od té doby se rozpíná a chladne. Tomu počátku říkáme velký třesk.' },
    { view: 'vesmir', keep: true, run: a => a.era(.27), text: 'Během prvních minut vznikla jádra vodíku a helia. Asi po 380 000 letech vznikly první atomy a vesmírem se rozletělo světlo, které dodnes pozorujeme jako reliktní záření.' },
    { view: 'vesmir', keep: true, run: a => a.era(.56), text: 'První hvězdy se rozsvítily asi 150 až 200 milionů let po velkém třesku. Uhlík, kyslík i železo vznikly až ve hvězdách.' },
    { view: 'vesmir', keep: true, run: a => a.era(.9), text: 'Hvězdy se shlukly do galaxií a galaxie do vláken a kup. Asi 9 miliard let po velkém třesku vzniklo v jedné z galaxií Slunce.' },
    { view: 'vesmir', keep: true, run: a => a.era(1), text: 'Co bylo před velkým třeskem, zatím nikdo neví.' },
  ],
  facts: [['Stáří vesmíru', 'asi 13,8 miliardy let'], ['První jádra vodíku a helia', 'během prvních minut'], ['První atomy a reliktní záření', 'asi 380 000 let po velkém třesku'], ['První hvězdy', 'asi 150 až 200 milionů let po velkém třesku'], ['Těžší prvky', 'vznikly ve hvězdách'], ['Běžná hmota', 'asi 5 % vesmíru'], ['Temná hmota a temná energie', 'asi 27 % a 68 %']],
  sources: [
    ['Ask an Astrophysicist: Cosmology (NASA Goddard)', 'https://imagine.gsfc.nasa.gov/ask_astro/cosmology.html'],
    ['The early universe (CERN)', 'https://home.cern/science/physics/early-universe'],
    ['Early Universe (NASA Webb)', 'https://science.nasa.gov/mission/webb/early-universe/'],
    ['Cosmic History (NASA)', 'https://science.nasa.gov/universe/overview/'],
    ['Webb Pushes Boundaries of Observable Universe Closer to Big Bang (NASA)', 'https://science.nasa.gov/missions/webb/nasa-webb-pushes-boundaries-of-observable-universe-closer-to-big-bang'],
    ['Dark Matter and Dark Energy (NASA)', 'https://science.nasa.gov/universe/dark-matter-dark-energy/'],
    ['Sun: Facts (NASA)', 'https://science.nasa.gov/sun/facts/'],
    ['WMAP Overview (NASA)', 'https://science.nasa.gov/mission/wmap/wmap-overview/'],
    ['Planck and the cosmic microwave background (ESA)', 'https://www.esa.int/articles/about-us/directorates/science/planck/planck-and-the-cosmic-microwave-background'],
  ],
};
