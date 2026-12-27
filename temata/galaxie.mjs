// Příběh kapitoly 8, Galaxie. Krok = { view, text, run, keep }.
export default {
  slug: 'galaxie', published: '2026-11-29', updated: '2026-12-27', ico: '🌌', group: 'Galaxie', kap: 8, thumb: 0, title: 'Mléčná dráha: naše galaxie a místo Slunce v ní',
  perex: 'Slunce je jedna z nejméně sta miliard hvězd Mléčné dráhy. Je to spirální galaxie s příčkou, široká asi 100 000 světelných let. Uprostřed má obří černou díru.',
  sections: [
    { h: 'Jak Mléčná dráha vypadá', p: [
      'Mléčná dráha je spirální galaxie s příčkou. Její disk s hvězdami, plynem a prachem je široký asi 100 000 světelných let a obsahuje nejméně sto miliard hvězd.',
      'Zvenku ji nikdo nevyfotil, žijeme uvnitř. Její podobu astronomové skládají z měření poloh a pohybů hvězd a plynu.' ] },
    { h: 'Kde v galaxii je Slunce', p: [
      'Slunce leží asi 26 000 světelných let od středu galaxie. Kolem středu obíhá a jeden oběh mu trvá zhruba 230 milionů let.' ] },
    { h: 'Co je uprostřed', p: [
      'Ve středu Mléčné dráhy je obří černá díra Sagittarius A*. Je asi čtyřmilionkrát hmotnější než Slunce.' ] },
    { h: 'Srazí se Mléčná dráha s galaxií v Andromedě?', p: [
      'Mléčná dráha patří do skupiny více než 50 galaxií, které se říká Místní skupina. Nejbližší velkou sousední galaxií je galaxie v Andromedě, vzdálená asi 2,5 milionu světelných let. K Mléčné dráze se přibližuje.',
      'V roce 2012 astronomové z měření Hubbleova dalekohledu vyvodili, že se obě galaxie asi za 4 miliardy let srazí. Studie z roku 2025, která použila data dalekohledů Hubble a Gaia, ukázala, že to jisté není. Vědci spočítali 100 000 možných průběhů příštích 10 miliard let. Šance, že ke srážce v té době dojde, vyšla asi poloviční. Ani při srážce by do sebe hvězdy nenarazily, jsou od sebe příliš daleko.' ] },
  ],
  steps: [
    { view: 'galaxie', text: 'Mléčná dráha je spirální galaxie s příčkou, široká asi 100 000 světelných let. Zvenku ji nikdo nevyfotil, model ukazuje, jak si ji astronomové složili z měření.' },
    { view: 'galaxie', run: a => a.tap('Tady je naše Slunce'), text: 'Slunce leží asi 26 000 světelných let od středu galaxie.' },
    { view: 'galaxie', run: a => a.gx('obeh'), text: 'Slunce i s námi obíhá kolem středu. Jeden oběh trvá asi 230 milionů let. Když před 66 miliony let vyhynuli dinosauři, bylo o víc než čtvrt kruhu jinde.' },
    { view: 'galaxie', run: a => a.gx('oci'), text: 'Téměř devět z deseti hvězd, které vidíš v noci pouhým okem, leží uvnitř modrého kroužku. Celá hvězdná obloha je jen naše nejbližší okolí.' },
    { view: 'galaxie', run: a => a.tap('Střed galaxie'), text: 'Uprostřed je obří černá díra Sagittarius A*, asi čtyřmilionkrát hmotnější než Slunce.' },
    { view: 'galaxie', run: a => a.tap('Mlhovina v Orionu'), text: 'V mlhovinách, jako je ta v Orionu, se z plynu a prachu rodí nové hvězdy.' },
    { view: 'galaxie', task: a => a.card('Střed Mléčné dráhy'), text: 'Teď ty: kde je v galaxii obří černá díra? Ťukni na to místo.', done: 'Ano, uprostřed. Černá díra Sagittarius A* je asi čtyřmilionkrát hmotnější než Slunce.' },
  ],
  facts: [['Typ', 'spirální galaxie s příčkou'], ['Průměr', 'asi 100 000 světelných let'], ['Hvězd', 'nejméně 100 miliard'], ['Slunce od středu', 'asi 26 000 světelných let'], ['Oběh Slunce kolem středu', 'zhruba 230 milionů let'], ['Černá díra ve středu', 'Sagittarius A*, asi 4 miliony hmotností Slunce']],
  sources: [
    ['The Milky Way Galaxy (NASA Goddard, Imagine the Universe)', 'https://imagine.gsfc.nasa.gov/science/objects/milkyway1.html'],
    ['Galaxies (NASA)', 'https://science.nasa.gov/universe/galaxies/'],
    ['Telescopes Get Extraordinary View of Milky Way\'s Black Hole (NASA JPL)', 'https://www.jpl.nasa.gov/edu/resources/teachable-moment/telescopes-get-extraordinary-view-of-milky-ways-black-hole/'],
    ['The Milky Way (NASA StarChild)', 'https://starchild.gsfc.nasa.gov/docs/StarChild/universe_level2/milky_way.html'],
    ['Sun: Facts (NASA)', 'https://science.nasa.gov/sun/facts/'],
    ['Beyond Our Solar System (NASA)', 'https://science.nasa.gov/resource/beyond-our-solar-system-poster-version-f/'],
    ['Hubble\'s Sharpest View of the Orion Nebula (NASA)', 'https://science.nasa.gov/asset/hubble/hubbles-sharpest-view-of-the-orion-nebula/'],
    ['NASA\'s Hubble Shows Milky Way is Destined for Head-On Collision (NASA)', 'https://science.nasa.gov/missions/hubble/nasas-hubble-shows-milky-way-is-destined-for-head-on-collision/'],
    ['Apocalypse When? Hubble Casts Doubt on Certainty of Galactic Collision (NASA)', 'https://science.nasa.gov/missions/hubble/apocalypse-when-hubble-casts-doubt-on-certainty-of-galactic-collision/'],
  ],
};
