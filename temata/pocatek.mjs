// Příběh kapitoly 10, Počátek. Krok = { view, text, run, keep }.
export default {
  slug: 'pocatek', ico: '💥', group: 'Počátek', kap: 10, thumb: 0, title: 'Velký třesk: jak vznikl vesmír a jak to víme',
  perex: 'Vesmír začal před asi 13,8 miliardy let jako nesmírně horký a hustý a od té doby se rozpíná a chladne. Během prvních minut vznikla jádra vodíku a helia, po stovkách tisíc let první atomy a asi po 200 milionech let první hvězdy.',
  sections: [
    { h: 'Co byl velký třesk', p: [
      'Velký třesk nebyl výbuch do prázdného prostoru. Je to název pro počátek rozpínání samotného vesmíru, který byl před asi 13,8 miliardy let nesmírně horký a hustý.',
      'Hned na začátku, během nepatrného zlomku sekundy, se vesmír prudce zvětšil. Tomuhle období se říká inflace. Potom se rozpínal mnohem pomaleji a postupně chladl.' ] },
    { h: 'První prvky a nejstarší světlo', p: [
      'Během prvních minut se z protonů a neutronů poskládala jádra nejlehčích prvků, hlavně vodíku a helia.',
      'Vesmír byl tehdy tak horký, že v něm světlo nemohlo volně letět. Až asi po 380 000 letech zchladl natolik, že vznikly první atomy a světlo se uvolnilo. Tohle nejstarší světlo pozorujeme dodnes jako reliktní záření, slabé mikrovlnné záření přicházející z celé oblohy.' ] },
    { h: 'První hvězdy a těžší prvky', p: [
      'První hvězdy se rozsvítily asi 200 milionů let po velkém třesku. Prvky těžší než vodík a helium, třeba uhlík, kyslík nebo železo, vznikly až uvnitř hvězd a při jejich zániku.' ] },
    { h: 'Jak to všechno víme', p: [
      'Galaxie se od sebe vzdalují, vesmír se tedy rozpíná. Reliktní záření je pozůstatek horkého počátku. A zastoupení vodíku a helia ve vesmíru odpovídá tomu, co teorie velkého třesku předpovídá.',
      'Co bylo před velkým třeskem, věda zatím neví.' ] },
  ],
  steps: [
    { view: 'vesmir', run: a => a.near(1.9), text: 'Když se díváme daleko do vesmíru, díváme se do minulosti. Světlo ze vzdálených galaxií k nám letělo miliardy let.' },
    { view: 'vesmir', keep: true, text: 'Před asi 13,8 miliardy let byl celý vesmír nesmírně horký a hustý. Od té doby se rozpíná a chladne. Tomu počátku říkáme velký třesk.' },
    { view: 'vesmir', keep: true, text: 'Během prvních minut vznikla jádra vodíku a helia. Asi po 380 000 letech vznikly první atomy a vesmírem se rozletělo světlo, které dodnes pozorujeme jako reliktní záření.' },
    { view: 'vesmir', keep: true, text: 'První hvězdy se rozsvítily asi 200 milionů let po velkém třesku. Uhlík, kyslík i železo vznikly až ve hvězdách.' },
    { view: 'vesmir', keep: true, text: 'Co bylo před velkým třeskem, zatím nikdo neví.' },
  ],
  facts: [['Stáří vesmíru', 'asi 13,8 miliardy let'], ['První jádra vodíku a helia', 'během prvních minut'], ['První atomy a reliktní záření', 'asi 380 000 let po velkém třesku'], ['První hvězdy', 'asi 200 milionů let po velkém třesku'], ['Těžší prvky', 'vznikly ve hvězdách']],
  sources: [
    ['Ask an Astrophysicist: Cosmology (NASA Goddard)', 'https://imagine.gsfc.nasa.gov/ask_astro/cosmology.html'],
    ['The early universe (CERN)', 'https://home.cern/science/physics/early-universe'],
    ['Early Universe (NASA Webb)', 'https://science.nasa.gov/mission/webb/early-universe/'],
    ['Cosmic History (NASA)', 'https://science.nasa.gov/universe/overview/'],
    ['WMAP Overview (NASA)', 'https://science.nasa.gov/mission/wmap/wmap-overview/'],
    ['Planck and the cosmic microwave background (ESA)', 'https://www.esa.int/articles/about-us/directorates/science/planck/planck-and-the-cosmic-microwave-background'],
  ],
};
