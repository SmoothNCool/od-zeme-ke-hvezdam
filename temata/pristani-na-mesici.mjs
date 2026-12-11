// Místo: přistání na Měsíci. Krok = { view, text, run, keep }.
export default {
  slug: 'pristani-na-mesici', published: '2026-11-30', updated: '2026-12-02', ico: '👨‍🚀', group: 'Kolem Země', thumb: 0, title: 'Přistání na Měsíci: lety Apollo a první lidé na jiném světě',
  perex: 'Dne 20. července 1969 přistáli na Měsíci první lidé, Neil Armstrong a Buzz Aldrin z lodi Apollo 11. Do roku 1972 na Měsíci přistálo ještě pět dalších posádek. Celkem po něm chodilo dvanáct lidí.',
  sections: [
    { h: 'Apollo 11: první přistání', p: [
      'Apollo 11 odstartovalo 16. července 1969. O čtyři dny později, 20. července, přistál lunární modul Eagle v Moři klidu. Na povrch vystoupili Neil Armstrong a Buzz Aldrin, třetí člen posádky Michael Collins mezitím obíhal kolem Měsíce ve velitelském modulu.',
      'Armstrong při prvním kroku řekl slavnou větu: „Je to malý krok pro člověka, obrovský skok pro lidstvo.“' ] },
    { h: 'Šest přistání, dvanáct lidí', p: [
      'Na Měsíci přistálo šest výprav Apollo, od Apolla 11 v červenci 1969 po Apollo 17 v prosinci 1972. Po povrchu chodilo celkem dvanáct astronautů.',
      'Astronauti přivezli na Zemi 382 kilogramů měsíčních hornin a půdy. Vědci je zkoumají dodnes.' ] },
    { h: 'Od té doby', p: [
      'Od prosince 1972 žádný člověk na Měsíci nestál.' ] },
    { h: 'Jak dlouho byli první lidé na Měsíci', p: [
      'Armstrong a Aldrin strávili na Měsíci 21 hodin a 36 minut. Armstrong vystoupil z modulu skoro čtyři hodiny po přistání. Vycházka po povrchu trvala něco přes dvě a půl hodiny a astronauti se při ní vzdálili nejvýš asi 90 metrů od modulu. Před odletem si v modulu odpočinuli a sedm hodin spali.',
      'Na Měsíci po posádce zůstaly pamětní medaile a křemíkový kotouček se vzkazy ze 73 zemí. Armstrongův první krok sledovalo v televizi asi 650 milionů lidí. Apollo 11 se vrátilo 24. července 1969, tedy osm dní po startu. Kabina s astronauty dosedla na hladinu Tichého oceánu nedaleko záchranné lodi USS Hornet.' ] },
  ],
  steps: [
    { view: 'mesic', still: true, run: a => a.moon(), text: 'Dne 20. července 1969 přistáli na Měsíci první lidé, Neil Armstrong a Buzz Aldrin z lodi Apollo 11.' },
    { view: 'mesic', keep: true, still: true, text: 'Třetí člen posádky, Michael Collins, na ně čekal na oběžné dráze kolem Měsíce.' },
    { view: 'mesic', keep: true, still: true, text: 'Do prosince 1972 přistálo na Měsíci šest výprav. Po povrchu chodilo dvanáct lidí a přivezli 382 kilogramů hornin.' },
    { view: 'mesic', keep: true, still: true, text: 'Od té doby žádný člověk na Měsíci nestál.' },
  ],
  facts: [['První přistání', '20. července 1969, Apollo 11'], ['První lidé na Měsíci', 'Neil Armstrong a Buzz Aldrin'], ['Přistání s posádkou', '6, v letech 1969 až 1972'], ['Lidí na povrchu', '12'], ['Poslední výprava', 'Apollo 17, prosinec 1972'], ['Přivezené vzorky', '382 kg']],
  sources: [
    ['Apollo 11 (NASA)', 'https://www.nasa.gov/mission/apollo-11/'],
    ['Apollo 11 Mission Overview (NASA)', 'https://www.nasa.gov/history/apollo-11-mission-overview/'],
    ['The Apollo Program (NASA)', 'https://www.nasa.gov/the-apollo-program/'],
    ['Moon Exploration (NASA)', 'https://science.nasa.gov/moon/exploration/'],
    ['Lunar Rocks and Soils from Apollo Missions (NASA)', 'https://curator.jsc.nasa.gov/lunar/'],
  ],
};
