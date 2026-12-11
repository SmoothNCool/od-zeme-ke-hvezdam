// Téma: polární záře od Slunce až po oblohu. Krok = { view, text, run, keep: nezavírat to, co předchozí krok otevřel }.
export default {
  slug: 'polarni-zare', published: '2026-11-29', updated: '2026-12-02', ico: '🌌', group: 'Noční obloha', thumb: 2, title: 'Polární záře: jak vzniká a proč je zelená',
  perex: 'Polární záři rozsvěcí sluneční vítr. Elektrony urychlené v magnetickém poli Země narazí vysoko v atmosféře do kyslíku a dusíku. Zelenou a červenou barvu dává kyslík, modrou a fialovou dusík.',
  sections: [
    { h: 'Jak polární záře vzniká', p: [
      'Ze Slunce do všech stran neustále proudí nabité částice, hlavně elektrony a protony. Říká se tomu sluneční vítr. K Zemi letí několik dní.',
      'Zemi obklopuje magnetické pole, které většinu částic odkloní. Sluneční vítr mu ale dodává energii. Ta urychlí elektrony, které pak podél magnetického pole sletí k polárním oblastem a vletí do horních vrstev atmosféry.',
      'Elektrony narážejí do atomů kyslíku a molekul dusíku a předávají jim energii. Atomy se jí zbavují tak, že vyzáří světlo. To světlo je polární záře.' ] },
    { h: 'Proč má polární záře různé barvy', p: [
      'Barva záleží na tom, který plyn svítí a v jaké výšce. Nejčastější zelenou vyzařuje kyslík ve výšce zhruba 100 až 200 km. Červenou vyzařuje taky kyslík, ale výš, nad 200 km. Modrou vyzařuje dusík. Pod 100 km dává spodnímu okraji záře růžový až červenofialový nádech.' ] },
    { h: 'Kdy je polární záře vidět z Česka', p: [
      'Polární záře se běžně drží v oválu kolem magnetických pólů, nejčastěji zhruba mezi 60. a 75. stupněm zeměpisné šířky. Při silné geomagnetické bouři se ovál rozšíří k rovníku a záře je vidět i u nás, většinou nízko nad severním obzorem.',
      'Výjimečně silná byla v noci z 10. na 11. května 2024, při nejsilnější geomagnetické bouři od roku 2003. Tehdy záře svítila vysoko na obloze i nad Českem. Slunce je nejaktivnější zhruba jednou za 11 let.' ] },
    { h: 'Polární záře svítí i na jiných planetách', p: [
      'Polární záře není jen pozemský jev. Může vzniknout na planetách a měsících, které mají atmosféru. Obvykle svítí tam, kde se magnetické pole planety setkává s její atmosférou. Polární záři na noční straně Jupiteru zachytila v roce 1979 sonda Voyager 1.',
      'Záři na Zemi vědci zkoumají přístroji na zemi, z balonů, z družic a taky ze sondážních raket, které měří přímo při průletu oblohou. Astronauti na Mezinárodní vesmírné stanici nad polárními zářemi pravidelně přelétají a někdy letí přímo skrz ně. Pomoct můžeš i ty. V projektu NASA Aurorasaurus lidé hlásí, kde polární záři viděli.' ] },
  ],
  steps: [
    { view: 'soustava', run: a => a.tap('Slunce'), text: 'Všechno začíná na Slunci. Do všech stran z něj neustále proudí nabité částice, sluneční vítr.' },
    { view: 'zeme', text: 'K Zemi letí několik dní. Většinu částic odkloní magnetické pole Země, které planetu obklopuje jako štít.' },
    { view: 'obloha', run: a => a.fx('polarni'), text: 'Sluneční vítr dodá magnetickému poli energii. Ta urychlí elektrony, které podél pole sletí k polárním oblastem. Vysoko v atmosféře narazí do kyslíku a dusíku a ty se rozzáří.' },
    { view: 'obloha', keep: true, text: 'Zelenou barvu dává kyslík ve výšce 100 až 200 km, červenou kyslík ještě výš. U nás je polární záře vidět jen při silných bouřích, nízko nad severem.' },
  ],
  facts: [['Výška zelené záře', '100 až 200 km'], ['Výška červené záře', 'nad 200 km'], ['Zelená a červená', 'kyslík'], ['Modrá a fialová', 'dusík'], ['Cyklus sluneční aktivity', 'zhruba 11 let'], ['Silná bouře viditelná z Česka', '10. až 11. května 2024']],
  sources: [
    ['Aurora (NOAA Space Weather Prediction Center)', 'https://www.spaceweather.gov/phenomena/aurora'],
    ['Solar Wind (NOAA Space Weather Prediction Center)', 'https://www.spaceweather.gov/phenomena/solar-wind'],
    ['Auroras (NASA)', 'https://science.nasa.gov/sun/auroras/'],
    ['SOHO Pick of the Week, 6. 2. 2004 (NASA a ESA)', 'https://soho.nascom.nasa.gov/pickoftheweek/old/06feb2004/'],
    ['The Evolution and Impact of Active Region 13664 (NOAA SWPC)', 'https://www.spaceweather.gov/news/evolution-and-impact-active-region-13664'],
    ['Historic Geomagnetic Storm Dazzles (NASA Earth Observatory)', 'https://science.nasa.gov/earth/earth-observatory/historic-geomagnetic-storm-dazzles-152815'],
    ['What\'s the Big Deal about Solar Cycles? (NOAA NESDIS)', 'https://www.nesdis.noaa.gov/news/whats-the-big-deal-about-solar-cycles'],
    ['Extrémně jasná polární záře 10./11. května 2024 (Česká astronomická společnost)', 'https://www.astro.cz/clanky/multimedia/fotogalerie-extremne-jasna-polarni-zare-10-11-kvetna-2024.html'],
  ],
};
