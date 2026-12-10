// Místo: temný věk a první hvězdy. Krok = { view, text, run, keep }.
export default {
  slug: 'prvni-hvezdy', published: '2026-12-01', updated: '2026-12-02', ico: '✨', group: 'Počátek', thumb: 3, title: 'Temný věk a první hvězdy: kdy se ve vesmíru rozsvítilo',
  perex: 'Asi 380 000 let po velkém třesku se vesmírem rozletělo nejstarší světlo. Potom zůstal vesmír až 200 milionů let tmavý, protože v něm nesvítila žádná hvězda. Když se první hvězdy rozsvítily, začaly v nich vznikat těžší prvky, třeba uhlík, kyslík a železo.',
  sections: [
    { h: 'Temný věk vesmíru', p: [
      'Asi 380 000 let po velkém třesku vesmír zchladl natolik, že vznikly první atomy. Uvolnilo se při tom světlo, které pozorujeme jako reliktní záření. Je to nejstarší světlo, jaké můžeme ve vesmíru vidět.',
      'Dalších asi 200 milionů let zůstal vesmír tmavý. Nesvítily v něm žádné hvězdy. Vyplňoval ho hlavně vodík a helium. Tomuhle období se říká temný věk.' ] },
    { h: 'První hvězdy a těžší prvky', p: [
      'Podle CERN vznikly první hvězdy z oblaků plynu asi 150 až 200 milionů let po velkém třesku. Podle teorie měly 30krát až 300krát větší hmotnost než Slunce a zářily jako miliony Sluncí. Hořely jen několik milionů let a pak vybuchly jako supernovy.',
      'Na počátku vesmíru vznikl jen vodík, helium a stopy lithia a berylia. Těžší prvky, třeba uhlík, kyslík a železo, vznikají až v nitrech hvězd. Výbuchy supernov je rozmetají do okolí a obohatí oblaka, ze kterých vznikají další hvězdy.' ] },
    { h: 'Co zjistil dalekohled Jamese Webba', p: [
      'Světlo nejstarších galaxií se cestou k nám rozpínáním vesmíru natáhlo do infračervené oblasti. Proto je Webb postavený na pozorování infračerveného světla.',
      'V lednu 2026 NASA oznámila, že Webb potvrdil vzdálenost galaxie MoM-z14. Vidíme ji tak, jak vypadala asi 280 milionů let po velkém třesku. Podle vědců, kteří ji zkoumali, je takových jasných raných galaxií asi stokrát víc, než teorie před startem Webbu předpovídaly.' ] },
    { h: 'Jak první hvězdy ukončily temný věk', p: [
      'Když se první hvězdy rozsvítily, temný věk skončil. Hvězdy vyzařovaly silné ultrafialové světlo. To rozbíjelo atomy vodíku, které vyplňovaly vesmír, na elektrony a protony. Tomuhle období se říká epocha reionizace. Trvalo do doby, kdy byl vesmír starý asi miliardu let.',
      'Kdy přesně první hvězdy vznikly a kdy reionizace začala, vědci nevědí. Reionizace je ale jeden z mála nepřímých způsobů, jak nejstarší hvězdy zkoumat. Hubbleův dalekohled dohlédl do doby asi 500 milionů let po velkém třesku. Galaxie z té doby jsou kompaktnější a mají méně zřetelnou stavbu než galaxie v našem okolí.' ] },
  ],
  steps: [
    { view: 'vesmir', run: a => { a.near(1.9); a.era(.26); }, text: 'Asi 380 000 let po velkém třesku vesmír zprůhledněl. Rozletělo se jím nejstarší světlo, kterému říkáme reliktní záření.' },
    { view: 'vesmir', keep: true, run: a => a.era(.4), text: 'Potom přišel temný věk. Až 200 milionů let nesvítila ve vesmíru žádná hvězda. Scéna cesty časem je ilustrační.' },
    { view: 'vesmir', keep: true, run: a => a.era(.52), text: 'První hvězdy se rozsvítily asi 150 až 200 milionů let po velkém třesku, přesně to vědci nevědí. Podle teorie měly 30krát až 300krát větší hmotnost než Slunce.' },
    { view: 'vesmir', keep: true, run: a => a.era(.66), text: 'Během několika set milionů let se první hvězdy shlukly do prvních galaxií. Webb pozoroval galaxii z doby asi 280 milionů let po velkém třesku.' },
    { view: 'vesmir', keep: true, text: 'Uhlík, kyslík i železo vznikly až v nitrech hvězd.' },
  ],
  facts: [['Reliktní záření', 'asi 380 000 let po velkém třesku'], ['Temný věk', 'asi 150 až 200 milionů let'], ['První hvězdy', 'asi 150 až 200 milionů let po velkém třesku'], ['Hmotnost prvních hvězd', '30krát až 300krát větší než Slunce (teorie)'], ['Galaxie MoM-z14', 'asi 280 milionů let po velkém třesku'], ['Těžší prvky', 'vznikají v nitrech hvězd']],
  sources: [
    ['Cosmic History (NASA)', 'https://science.nasa.gov/universe/overview/'],
    ['Early Universe (NASA Webb)', 'https://science.nasa.gov/mission/webb/early-universe/'],
    ['Webb Pushes Boundaries of Observable Universe Closer to Big Bang (NASA)', 'https://science.nasa.gov/missions/webb/nasa-webb-pushes-boundaries-of-observable-universe-closer-to-big-bang'],
    ['The early universe (CERN)', 'https://home.cern/science/physics/early-universe'],
    ['Stars (NASA)', 'https://science.nasa.gov/universe/stars/'],
  ],
};
