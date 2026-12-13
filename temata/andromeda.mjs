// Místo: galaxie v Andromedě. Krok = { view, text, run, keep }.
export default {
  slug: 'andromeda', published: '2026-11-30', updated: '2026-12-13', ico: '🌀', group: 'Vesmír', thumb: 1, title: 'Galaxie v Andromedě: nejbližší velká sousedka Mléčné dráhy',
  perex: 'Galaxie v Andromedě je nejbližší velká galaxie. Je asi 2,5 milionu světelných let daleko, a přesto je za tmavé noci vidět pouhým okem jako slabá mlhavá skvrnka. Světlo, které z ní dnes vidíme, vyrazilo na cestu před 2,5 milionu let.',
  sections: [
    { h: 'Jak je Andromeda daleko a jak je velká', p: [
      'Galaxie v Andromedě, v katalozích označená M31, je asi 2,5 milionu světelných let daleko. Je to spirální galaxie podobně jako Mléčná dráha.',
      'Spolu s Mléčnou dráhou patří do Místní skupiny galaxií.' ] },
    { h: 'Jak Andromedu najít na obloze', p: [
      'Andromeda je vidět pouhým okem jako slabá protáhlá mlhavá skvrnka v souhvězdí Andromedy. Potřebuješ k tomu tmavou oblohu daleko od světel měst. U nás je nejlépe vidět na podzim.',
      'Je to jeden z nejvzdálenějších objektů, které lze vidět bez dalekohledu.' ] },
    { h: 'Srazí se Andromeda s Mléčnou dráhou?', p: [
      'Andromeda se k Mléčné dráze přibližuje. Dlouho se zdálo, že se obě galaxie za několik miliard let srazí. Novější výpočty z měření dalekohledů Hubble a Gaia ale ukazují, že srážka jistá není. Šance, že k ní během příštích 10 miliard let dojde, je asi poloviční.' ] },
    { h: 'Kdo Andromedu zapsal první a jak ji vyfotil Hubble', p: [
      'Nejstarší známou zprávu o Andromedě obsahuje Kniha stálic z roku 964. Napsal ji perský astronom Abd ar-Rahmán as-Súfí. Kdo galaxii objevil, se říct nedá, protože je na obloze snadno vidět. Je šestkrát širší než Měsíc v úplňku.',
      'Hubbleův dalekohled složil z jejích snímků obří mozaiku. Vznikala přes deset let a dalekohled při tom oběhl Zemi víc než tisíckrát. Obraz má nejméně 2,5 miliardy pixelů a je na něm vidět asi 200 milionů jednotlivých hvězd. I to je jen zlomek všech hvězd, které Andromeda má.' ] },
  ],
  steps: [
    { view: 'vesmir', run: a => a.kap('vesmir'), text: 'Mléčná dráha není ve vesmíru sama. Kolem ní je více než padesát dalších galaxií, většinou malých, a jedna velká sousedka.' },
    { view: 'vesmir', run: a => a.tap('Galaxie v Andromedě'), text: 'Galaxie v Andromedě je nejbližší velká galaxie. Je asi 2,5 milionu světelných let daleko.' },
    { view: 'vesmir', keep: true, text: 'Za tmavé noci je vidět pouhým okem jako slabá mlhavá skvrnka. Světlo, které vidíš, vyrazilo na cestu před 2,5 milionu let.' },
    { view: 'vesmir', keep: true, text: 'Andromeda se k nám přibližuje. Jestli se s Mléčnou dráhou srazí, jisté není. Podle novějších výpočtů je šance asi poloviční.' },
  ],
  facts: [['Vzdálenost', 'asi 2,5 milionu světelných let'], ['Typ', 'spirální galaxie'], ['Označení', 'M31'], ['Kde ji hledat', 'v souhvězdí Andromedy, u nás na podzim'], ['Srážka s Mléčnou dráhou', 'asi poloviční šance během 10 miliard let']],
  sources: [
    ['Messier 31, The Andromeda Galaxy (NASA)', 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/'],
    ['Apocalypse When? Hubble Casts Doubt on Certainty of Galactic Collision (NASA)', 'https://science.nasa.gov/missions/hubble/apocalypse-when-hubble-casts-doubt-on-certainty-of-galactic-collision/'],
    ['APOD: Andromeda in a Single Shot (NASA)', 'https://apod.nasa.gov/apod/ap210625.html'],
    ['NASA\'s Hubble Shows Milky Way is Destined for Head-On Collision (NASA)', 'https://science.nasa.gov/missions/hubble/nasas-hubble-shows-milky-way-is-destined-for-head-on-collision/'],
    ['Galaxies (NASA)', 'https://science.nasa.gov/universe/galaxies/'],
  ],
};
