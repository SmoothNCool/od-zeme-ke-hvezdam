// Příběh kapitoly 3, Obloha. Krok = { view, text, run, keep }.
export default {
  slug: 'obloha', published: '2026-11-29', updated: '2026-12-02', ico: '✨', group: 'Noční obloha', kap: 2, thumb: 1, title: 'Noční obloha: souhvězdí, Polárka a planety viditelné okem',
  perex: 'Obloha je pohled ze Země do vesmíru. Hvězdy na ní jsou ve dne i v noci, jen je ve dne přesvítí Slunce. Astronomové ji rozdělili na 88 souhvězdí a během noci se celá otáčí kolem Polárky.',
  sections: [
    { h: 'Co jsou souhvězdí', p: [
      'Mezinárodní astronomická unie dělí celou oblohu na 88 souhvězdí s přesně danými hranicemi. Každá hvězda tak patří do některého z nich.',
      'Souhvězdí jsou obrazce při pohledu ze Země. Hvězdy jednoho souhvězdí bývají od nás různě daleko a ve vesmíru k sobě většinou nepatří.' ] },
    { h: 'Proč se obloha otáčí', p: [
      'Země se otáčí kolem své osy, a proto se nám zdá, že se otáčí obloha. Hvězdy během noci opisují kruhy kolem bodu, kam míří zemská osa. Na severní polokouli leží skoro přesně v tom bodě Polárka, a tak zůstává na místě.',
      'Během roku se noční obloha mění, protože Země obíhá kolem Slunce a její noční strana míří pokaždé jinam.' ] },
    { h: 'Planety viditelné pouhým okem', p: [
      'Bez dalekohledu je na obloze vidět pět planet: Merkur, Venuše, Mars, Jupiter a Saturn.' ] },
    { h: 'Proč se hvězdy třpytí a planety ne', p: [
      'Hvězdy na obloze se třpytí, jako by měnily jas. Ve skutečnosti většina z nich svítí stálým světlem. Třpyt způsobuje vzduch nad námi. Pohyb vzduchu v atmosféře světlo hvězdy cestou k zemi trochu ohýbá, takže část k nám dorazí přímo a část se odchýlí. Hvězdy nízko nad obzorem se třpytí víc, protože se na ně díváme přes silnější vrstvu atmosféry.',
      'Podle toho poznáš planetu. Hvězdy se třpytí, planety obvykle svítí klidně. Hvězdy jsou tak daleko, že je vidíme jen jako body. Planety jsou nám mnohem blíž a v triedru nebo dalekohledu vypadají jako malé kotoučky. Jejich světlo proto vzduch tolik nerozechvěje.' ] },
  ],
  steps: [
    { view: 'obloha', run: a => a.night(), text: 'Takhle vypadá obloha nad Českem dnes v noci. Hvězdy jsou na ní i ve dne, jen je přesvítí Slunce.' },
    { view: 'obloha', keep: true, text: 'Astronomové oblohu rozdělili na 88 souhvězdí. Jsou to obrazce při pohledu ze Země, hvězdy jednoho souhvězdí k sobě ve vesmíru většinou nepatří.' },
    { view: 'obloha', keep: true, run: a => { a.north(); a.speed(3); }, text: 'Během noci se obloha otáčí kolem Polárky. Ve skutečnosti se otáčí Země pod námi.' },
    { view: 'obloha', run: a => a.night(), text: 'Pouhým okem je na obloze vidět i pět planet: Merkur, Venuše, Mars, Jupiter a Saturn.' },
  ],
  facts: [['Souhvězdí', '88 na celé obloze'], ['Střed otáčení severní oblohy', 'u Polárky'], ['Planety viditelné okem', 'Merkur, Venuše, Mars, Jupiter, Saturn']],
  sources: [
    ['The Constellations (Mezinárodní astronomická unie)', 'https://www.iau.org/IAU/IAU/Astronomy-FAQs/Constellations.aspx'],
    ['What Are Constellations? (NASA Space Place)', 'https://spaceplace.nasa.gov/constellations/en/'],
    ['What is the North Star and How Do You Find It? (NASA)', 'https://science.nasa.gov/solar-system/skywatching/night-sky-network/what-is-the-north-star-and-how-do-you-find-it/'],
    ['Skywatching (NASA)', 'https://science.nasa.gov/skywatching/'],
    ['Why do stars twinkle? (NASA StarChild)', 'https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question26.html'],
    ['What\'s Up: June 2024 Skywatching Tips from NASA (NASA)', 'https://science.nasa.gov/solar-system/skywatching/whats-up-june-2024-skywatching-tips-from-nasa/'],
  ],
};
