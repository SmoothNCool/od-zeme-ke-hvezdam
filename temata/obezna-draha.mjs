// Příběh kapitoly 4, Oběžná dráha. Krok = { view, text, run, keep }.
export default {
  slug: 'obezna-draha', ico: '🛰️', group: 'Oběžná dráha', kap: 5, thumb: 1, title: 'Mezinárodní vesmírná stanice: jak se žije na oběžné dráze',
  perex: 'Asi 400 km nad zemí obíhá Mezinárodní vesmírná stanice. Letí rychlostí 28 000 km/h a Zemi obletí zhruba za 90 minut. Lidé na ní žijí bez přestávky od listopadu 2000.',
  sections: [
    { h: 'Jak vysoko a jak rychle stanice letí', p: [
      'Mezinárodní vesmírná stanice (ISS) obíhá ve výšce asi 400 km. Letí rychlostí 28 000 km/h, takže Zemi obletí přibližně jednou za 90 minut, šestnáctkrát za den. Posádka tak vidí 16 východů a 16 západů Slunce denně.',
      'Stanice měří od konce ke konci 109 metrů, zhruba jako fotbalové hřiště.' ] },
    { h: 'Jak vysoko létají družice', p: [
      'Většina družic obíhá na nízkých drahách, do 2 000 km nad zemí. Patří sem i vesmírná stanice.',
      'Navigační družice létají mnohem výš. Družice systému GPS obíhají ve výšce asi 20 200 km a Zemi obletí dvakrát za den. Evropské družice Galileo jsou ve výšce 23 222 km.',
      'Ve výšce 35 786 km nad rovníkem oběhne družice Zemi přesně za dobu, za kterou se Země jednou otočí. Ze Země proto vypadá, že visí pořád nad stejným místem. Téhle dráze se říká geostacionární a využívají ji třeba družice, které sledují počasí. Měsíc je ještě asi devětkrát dál.' ] },
    { h: 'Proč se na stanici všechno vznáší', p: [
      'Není to tím, že by tam nebyla gravitace. Ve výšce stanice má gravitace stále asi 90 % síly, jakou má na povrchu Země.',
      'Stanice i posádka ale neustále padají kolem Země. Letí tak rychle, že Zemi pořád míjejí. Při volném pádu nic netlačí lidi ani věci k podlaze, a tak se vznášejí.' ] },
    { h: 'Jak posádka na stanici bydlí', p: [
      'Na stanici žije obvykle sedm lidí, při střídání posádek i víc. Obytný prostor má 388 metrů krychlových. Je v něm šest kajut na spaní, toalety, tělocvična a vyhlídkové okno s výhledem do všech stran. Ke stanici může být připojeno až osm kosmických lodí najednou. Loď k ní po startu ze Země doletí nejrychleji asi za čtyři hodiny.',
      'Astronauti cvičí aspoň dvě hodiny denně. Voda se na stanici čistí a používá znovu, takže se jí ze Země musí vozit o 65 % méně. Elektřinu vyrábí osm hlavních slunečních panelů s výkonem 75 až 90 kilowattů. Stanici provozuje pět kosmických agentur z 15 zemí.' ] },
  ],
  steps: [
    { view: 'zeme', run: a => { a.kap('obezna-draha'); a.near(3.4); }, text: 'Kolem Země obíhají družice v různých výškách. Většina létá nízko, navigační družice asi 20 000 km vysoko a nejdál jsou družice, které visí pořád nad stejným místem.' },
    { view: 'zeme', keep: true, still: true, run: a => a.iss(), text: 'Asi 400 km nad zemí obíhá Mezinárodní vesmírná stanice. V modelu letí dál od Země, než doopravdy je, jinak by nebyla vidět.' },
    { view: 'zeme', keep: true, still: true, text: 'Letí rychlostí 28 000 km/h. Zemi obletí asi za 90 minut, posádka tak vidí 16 východů Slunce denně.' },
    { view: 'zeme', keep: true, text: 'Gravitace tu má stále asi 90 % síly jako na zemi. Stanice i posádka ale neustále padají kolem Země, a proto se v ní všechno vznáší.' },
    { view: 'zeme', keep: true, text: 'Lidé na stanici žijí bez přestávky od listopadu 2000.' },
  ],
  facts: [['Výška', 'asi 400 km'], ['Rychlost', '28 000 km/h'], ['Jeden oblet Země', 'asi 90 minut'], ['Obletů za den', '16'], ['Délka', '109 m'], ['Trvale obydlená', 'od listopadu 2000'], ['Navigační družice GPS', 'asi 20 200 km'], ['Geostacionární dráha', '35 786 km']],
  sources: [
    ['International Space Station Facts and Figures (NASA)', 'https://www.nasa.gov/international-space-station/space-station-facts-and-figures/'],
    ['Spot the Station (NASA)', 'https://www.nasa.gov/spot-the-station/'],
    ['Catalog of Earth Satellite Orbits (NASA)', 'https://science.nasa.gov/earth/earth-observatory/catalog-of-earth-satellite-orbits'],
    ['Types of orbits (ESA)', 'https://www.esa.int/Enabling_Support/Space_Transportation/Types_of_orbits'],
    ['Space Segment (GPS.gov)', 'https://www.gps.gov/space-segment'],
    ['Galileo satellites (ESA)', 'https://www.esa.int/Applications/Satellite_navigation/Galileo/Galileo_satellites'],
    ['What Is Microgravity? (NASA)', 'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/'],
  ],
};
