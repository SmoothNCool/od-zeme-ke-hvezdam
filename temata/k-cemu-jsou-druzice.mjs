// Místo: k čemu jsou družice. Krok = { view, text, run, keep }.
export default {
  slug: 'k-cemu-jsou-druzice', published: '2026-12-01', updated: '2026-12-13', ico: '📡', group: 'Kolem Země', kap: 6, thumb: 3, title: 'Družice: k čemu jsou a proč létají v různých výškách',
  perex: 'Družice pozorují Zemi, určují polohu, sledují počasí a přenášejí hovory i televizi. Výška dráhy se volí podle úkolu. Z nízké dráhy jsou dobře vidět podrobnosti, na vysoké může družice zůstat nad jedním místem.',
  sections: [
    { h: 'Nízké dráhy: blízko Země a rychle', p: [
      'Za nízkou dráhu se považuje výška do 2 000 km. Družice tu letí rychlostí asi 7,8 km za sekundu a jeden oběh jí trvá asi 90 minut. Na nízké dráze létá i Mezinárodní vesmírná stanice, která Zemi obletí asi šestnáctkrát denně.',
      'Z malé výšky jsou na snímcích vidět větší podrobnosti. Proto tu létá většina vědeckých družic, které pozorují Zemi. Když družice obíhá přes póly, Země se pod ní otáčí a družice tak za den uvidí většinu povrchu.' ] },
    { h: 'Navigační družice: ve střední výšce', p: [
      'Družice systému GPS obíhají ve výšce asi 20 200 km a Zemi obletí dvakrát denně. Létají v šesti rovinách, aby z téměř každého místa na Zemi byly vidět aspoň čtyři z nich.',
      'Evropský systém Galileo má družice o něco výš, 23 222 km nad Zemí, a rozmístěné ve třech rovinách.' ] },
    { h: 'Geostacionární dráha: družice nad jedním místem', p: [
      'Čím výš družice obíhá, tím pomaleji letí. Ve výšce 35 786 km nad rovníkem jí jeden oběh trvá 23 hodin, 56 minut a 4 sekundy, stejně dlouho jako jedno otočení Země. Ze Země to vypadá, že družice stojí nad jedním místem.',
      'Taková družice vidí stále stejnou část povrchu. Hodí se proto pro sledování počasí a pro přenos telefonních hovorů, televize a rádia. Tři rovnoměrně rozmístěné družice pokryjí téměř celou Zemi.' ] },
    { h: 'Odpor vzduchu a dráha synchronní se Sluncem', p: [
      'I na nízké dráze zbývá trochu vzduchu. Družice se o něj brzdí a pomalu klesá. Kdyby se nic nedělo, sestupovala by stále níž a rychleji, až by shořela v atmosféře nebo spadla na zem. Proto musí občas zapnout motory a vrátit se výš. Při klidném Slunci to stačí asi čtyřikrát za rok. Když je Slunce hodně aktivní, může to být nutné každé dva až tři týdny.',
      'Některé družice létají po dráze, které se říká synchronní se Sluncem. Rovník přelétají pokaždé ve stejný místní čas. Družice Terra například přelétá rovník nad Brazílií vždy asi v půl jedenácté dopoledne. Snímky stejného místa z různých let pak mají podobné osvětlení a dají se dobře porovnávat.' ] },
  ],
  steps: [
    { view: 'zeme', run: a => { a.kap('obezna-draha'); a.near(3.4); }, text: 'Kolem Země obíhají družice v různých výškách. Dráhy jsou v modelu ve správném měřítku. Družice jsou zvětšené a je jich mnohem méně než ve skutečnosti.' },
    { view: 'zeme', keep: true, run: a => a.tap('Nízké dráhy, do 2 000 km'), text: 'Nízké dráhy sahají do výšky 2 000 km. Družice tu Zemi obletí asi za 90 minut a zblízka pořizují podrobné snímky.' },
    { view: 'zeme', keep: true, run: a => a.tap('Navigační družice, 20 200 km'), text: 'Družice GPS obíhají asi 20 200 km vysoko a Zemi obletí dvakrát denně. Evropské družice Galileo létají o něco výš, 23 222 km nad Zemí.' },
    { view: 'zeme', keep: true, run: a => a.tap('Geostacionární dráha, 35 786 km'), text: 'Ve výšce 35 786 km nad rovníkem trvá oběh stejně dlouho jako otočení Země. Družice tak zůstává nad jedním místem a hodí se pro počasí a spojení.' },
    { view: 'zeme', keep: true, text: 'Čím výš družice obíhá, tím pomaleji letí. Na nízké dráze je to asi 7,8 km za sekundu, na geostacionární asi 3 km za sekundu.' },
    { view: 'zeme', run: a => { a.kap('obezna-draha'); a.near(3.4); }, task: a => a.card('Geostacionární dráha'), text: 'Teď ty: na které dráze zůstává družice pořád nad stejným místem? Ťukni na její jmenovku.', done: 'Ano, geostacionární dráha, 35 786 km nad rovníkem.' },
  ],
  facts: [['Nízká dráha', 'do 2 000 km'], ['Oběh na nízké dráze', 'asi 90 minut'], ['Družice GPS', 'asi 20 200 km, dva oběhy denně'], ['Družice Galileo', '23 222 km'], ['Geostacionární dráha', '35 786 km'], ['Oběh na geostacionární dráze', '23 h 56 min 4 s']],
  sources: [
    ['Catalog of Earth Satellite Orbits (NASA)', 'https://science.nasa.gov/earth/earth-observatory/catalog-of-earth-satellite-orbits'],
    ['Types of orbits (ESA)', 'https://www.esa.int/Enabling_Support/Space_Transportation/Types_of_orbits'],
    ['GPS Space Segment (GPS.gov)', 'https://www.gps.gov/space-segment'],
    ['Galileo satellites (ESA)', 'https://www.esa.int/Applications/Satellite_navigation/Galileo/Galileo_satellites'],
  ],
};
