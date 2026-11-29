// Příběh kapitoly 4, Oběžná dráha. Krok = { view, text, run, keep }.
export default {
  slug: 'obezna-draha', ico: '🛰️', group: 'Oběžná dráha', kap: 4, thumb: 1, title: 'Mezinárodní vesmírná stanice: jak se žije na oběžné dráze',
  perex: 'Asi 400 km nad zemí obíhá Mezinárodní vesmírná stanice. Letí rychlostí 28 000 km/h a Zemi obletí zhruba za 90 minut. Lidé na ní žijí bez přestávky od listopadu 2000.',
  sections: [
    { h: 'Jak vysoko a jak rychle stanice letí', p: [
      'Mezinárodní vesmírná stanice (ISS) obíhá ve výšce asi 400 km. Letí rychlostí 28 000 km/h, takže Zemi obletí přibližně jednou za 90 minut, šestnáctkrát za den. Posádka tak vidí 16 východů a 16 západů Slunce denně.',
      'Stanice měří od konce ke konci 109 metrů, zhruba jako fotbalové hřiště.' ] },
    { h: 'Proč se na stanici všechno vznáší', p: [
      'Není to tím, že by tam nebyla gravitace. Ve výšce stanice má gravitace stále asi 90 % síly, jakou má na povrchu Země.',
      'Stanice i posádka ale neustále padají kolem Země. Letí tak rychle, že Zemi pořád míjejí. Při volném pádu nic netlačí lidi ani věci k podlaze, a tak se vznášejí.' ] },
  ],
  steps: [
    { view: 'zeme', run: a => a.near(.6), text: 'Asi 400 km nad zemí obíhá Mezinárodní vesmírná stanice. V modelu letí dál od Země, než doopravdy je, jinak by nebyla vidět.' },
    { view: 'zeme', keep: true, run: a => a.iss(), text: 'Letí rychlostí 28 000 km/h. Zemi obletí asi za 90 minut, posádka tak vidí 16 východů Slunce denně.' },
    { view: 'zeme', keep: true, text: 'Gravitace tu má stále asi 90 % síly jako na zemi. Stanice i posádka ale neustále padají kolem Země, a proto se v ní všechno vznáší.' },
    { view: 'zeme', keep: true, text: 'Lidé na stanici žijí bez přestávky od listopadu 2000.' },
  ],
  facts: [['Výška', 'asi 400 km'], ['Rychlost', '28 000 km/h'], ['Jeden oblet Země', 'asi 90 minut'], ['Obletů za den', '16'], ['Délka', '109 m'], ['Trvale obydlená', 'od listopadu 2000']],
  sources: [
    ['International Space Station Facts and Figures (NASA)', 'https://www.nasa.gov/international-space-station/space-station-facts-and-figures/'],
    ['Spot the Station (NASA)', 'https://www.nasa.gov/spot-the-station/'],
    ['What Is Microgravity? (NASA)', 'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/'],
  ],
};
