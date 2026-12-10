// Místo: exoplanety. Krok = { view, text, run, keep }.
export default {
  slug: 'exoplanety', published: '2026-11-30', updated: '2026-12-02', ico: '🪐', group: 'Galaxie', thumb: 1, title: 'Exoplanety: planety u cizích hvězd a jak je hledáme',
  perex: 'Exoplaneta je planeta, která obíhá jinou hvězdu než Slunce. První byly objeveny v devadesátých letech, dnes jich astronomové potvrdili přes šest tisíc. Většina z nich leží v malém kousku Mléčné dráhy, do několika tisíc světelných let od Slunce.',
  sections: [
    { h: 'Co je exoplaneta', p: [
      'Exoplaneta je planeta mimo Sluneční soustavu. První exoplanety byly potvrzeny v roce 1992 u pulsaru, pozůstatku po zaniklé hvězdě. První planetu u hvězdy podobné Slunci, 51 Pegasi b, objevili astronomové v roce 1995.',
      'Dnes je potvrzených exoplanet přes 6 000 a další tisíce kandidátů čekají na ověření.' ] },
    { h: 'Jak se exoplanety hledají', p: [
      'Planeta je vedle své hvězdy nepatrná a slabá, přímo ji většinou vidět není. Nejvíc exoplanet se našlo tranzitní metodou. Když planeta přejde před hvězdou, hvězda na chvíli nepatrně zeslábne.',
      'Druhá nejúspěšnější metoda sleduje pohyb hvězdy. Planeta svou gravitací s hvězdou nepatrně pohupuje a to se projeví ve světle hvězdy.' ] },
    { h: 'Nejbližší exoplaneta a obyvatelná zóna', p: [
      'Nejbližší známá exoplaneta obíhá hvězdu Proxima Centauri, asi 4 světelné roky od nás.',
      'Astronomy zvlášť zajímají planety v obyvatelné zóně. Tak se říká vzdálenosti od hvězdy, ve které by na povrchu planety mohla být kapalná voda.' ] },
    { h: 'Jaké druhy exoplanet astronomové našli', p: [
      'Astronomové dělí exoplanety do čtyř skupin. Plynní obři jsou velcí jako Saturn nebo Jupiter, nebo i mnohem větší. Planety neptunského typu se velikostí podobají Neptunu nebo Uranu. Kamenné planety jsou velké jako Země nebo menší.',
      'Čtvrtou skupinou jsou superzemě. Mají dvakrát až desetkrát větší hmotnost než Země a jsou menší než Neptun. Žádná taková planeta ve Sluneční soustavě není. Mezi prvními objevenými exoplanetami byli takzvaní horcí Jupiteři. Jsou to plynní obři, kteří obíhají tak blízko své hvězdy, že jejich teplota stoupá do tisíců stupňů.' ] },
  ],
  steps: [
    { view: 'galaxie', run: a => a.tap('Tady je naše Slunce'), text: 'Kolem Slunce obíhá osm planet. Planety ale mají i jiné hvězdy. Říká se jim exoplanety.' },
    { view: 'galaxie', run: a => a.exo(), text: 'Astronomové jich potvrdili přes šest tisíc. Většina z nich leží v malém kousku galaxie kolem Slunce.' },
    { view: 'galaxie', keep: true, text: 'Nejvíc se jich našlo tranzitní metodou. Když planeta přejde před svou hvězdou, hvězda na chvíli nepatrně zeslábne.' },
    { view: 'galaxie', keep: true, text: 'Nejbližší známá exoplaneta obíhá hvězdu Proxima Centauri, asi 4 světelné roky od nás.' },
  ],
  facts: [['Potvrzených exoplanet', 'přes 6 000'], ['První potvrzené', '1992, u pulsaru'], ['První u hvězdy podobné Slunci', '51 Pegasi b, 1995'], ['Nejúspěšnější metoda', 'tranzitní'], ['Nejbližší', 'u hvězdy Proxima Centauri, asi 4 světelné roky']],
  sources: [
    ['Exoplanets (NASA)', 'https://science.nasa.gov/exoplanets/'],
    ['Nobel Winners Changed Our Understanding with Exoplanet Discovery (NASA)', 'https://science.nasa.gov/universe/exoplanets/nobel-winners-changed-our-understanding-with-exoplanet-discovery/'],
    ['Exoplanet and Candidate Statistics (NASA Exoplanet Archive)', 'https://exoplanetarchive.ipac.caltech.edu/docs/counts_detail.html'],
    ['Exoplanets: Facts (NASA)', 'https://science.nasa.gov/exoplanets/facts/'],
    ['How We Find and Characterize Exoplanets (NASA)', 'https://science.nasa.gov/exoplanets/how-we-find-and-characterize/'],
    ['The Habitable Zone (NASA)', 'https://science.nasa.gov/exoplanets/habitable-zone/'],
    ['NASA Exoplanet Archive', 'https://exoplanetarchive.ipac.caltech.edu/'],
    ['Exoplanet Types (NASA)', 'https://science.nasa.gov/exoplanets/planet-types/'],
  ],
};
