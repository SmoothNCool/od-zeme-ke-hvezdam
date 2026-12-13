// Místo: koloběh vody, cesta jedné kapky. Krok = { view, text, run, keep }.
export default {
  slug: 'kolobeh-vody', published: '2026-12-03', updated: '2026-12-03', ico: '💧', group: 'Počasí a podnebí', thumb: 0, title: 'Koloběh vody: cesta kapky z moře do mraků a zpátky',
  perex: 'Voda na Zemi pořád obíhá. Z oceánu se vypaří, ve vzduchu z ní vznikne mrak, spadne jako déšť nebo sníh a řekami a podzemím se vrací zpátky do moře. Ve vzduchu vydrží asi 10 dní, v oceánu přes 3 000 let.',
  sections: [
    { h: 'Vypařování: většina vody je v oceánech', p: [
      'Na Zemi je asi 1,39 miliardy km³ vody a 96,5 % z ní je v oceánech. Slunce hladinu ohřívá a voda se mění v neviditelnou vodní páru. Sůl při tom zůstává v moři. Asi 90 % vlhkosti ve vzduchu pochází z vody vypařené z oceánů, moří, jezer a řek. Zbytek vydýchají hlavně rostliny.',
      'Ve vzduchu je vody málo, jen asi 12 900 km³. To je tisícina procenta vší vody na Zemi. Rychle se ale střídá. Jedna molekula vody zůstane ve vzduchu průměrně asi 10 dní. Většina vody vypařené z oceánu spadne zase do oceánu. Nad pevninu se dostane jen asi desetina.' ] },
    { h: 'Jak z páry vznikne mrak a déšť', p: [
      'Teplý vzduch s párou stoupá a nahoře chladne. Pára se pak sráží na zrnkách prachu, soli a kouře a vznikají drobné kapičky. Nejmenší měří jen asi setinu milimetru. Mrak je obrovské množství takových kapiček. Vysoko, v deseti kilometrech, je kolem −50 °C. Tam jsou mraky z ledových krystalků.',
      'Kapičky se v mraku spojují a rostou. Když jsou moc těžké, spadnou jako déšť nebo sníh. V bouřkovém mraku vynášejí silné proudy vzduchu kapky vysoko do mrazu, kde zmrznou a rostou v kroupy. Za rok takto vzduchem projde asi půl milionu km³ vody.' ] },
    { h: 'Voda na pevnině: led, půda, podzemí a řeky', p: [
      'Sladké vody je na Zemi jen asi 2,5 %. Skoro 69 % z ní je zmrzlých v ledovcích a ve věčném sněhu. Asi 30 % je pod zemí. Ve sladkých jezerech je jen 0,26 % sladké vody a ve všech řekách světa 0,006 %. Pod zemí je tedy víc než stokrát víc sladké vody než v řekách a jezerech dohromady.',
      'Když zaprší, část vody steče po povrchu do potoků a část se vsákne do půdy. Tam ji pijí kořeny rostlin. Rostliny si nechají jen asi 1 % vody, kterou nasají, a zbytek vypaří listy zpátky do vzduchu. Voda, kterou kořeny nezachytí, prosakuje hlouběji, až zaplní póry a pukliny v hornině. Tak vzniká podzemní voda. Na povrch se vrací v pramenech a napájí řeky.' ] },
    { h: 'Jak dlouho voda kde zůstává', p: [
      'Na každém místě se voda zdrží jinak dlouho. Ve vzduchu asi 10 dní, v půdě jeden až dva měsíce. Podzemní voda mělko pod povrchem může být stará jen pár hodin, ve velké hloubce i několik tisíc let. V oceánu stráví kapka přes 3 000 let, než se znovu vypaří. V ledovcích Antarktidy a Grónska leží voda tisíce až statisíce let.',
      'Ze Země se celkem vypaří zhruba stejně vody, kolik jí zase spadne. Voda tedy nemizí ani nepřibývá, jen mění místo a podobu. Kapka, která dnes teče v řece, byla předtím v moři, v mraku, v ledu nebo pod zemí. A řeka ji zase odnese do moře.' ] },
  ],
  steps: [
    { view: 'mapa', text: 'Cesta kapky začíná v oceánu. Je v něm 96,5 % vší vody na Zemi a pochází z něj asi 86 % deště a sněhu.' },
    { view: 'rez', run: a => a.lift('u2'), text: 'Vodní pára stoupá se vzduchem a chladne. Sráží se na zrnkách prachu a soli na drobné kapičky a vzniká mrak.' },
    { view: 'rez', run: a => a.lift('uc3'), text: 'V deseti kilometrech je kolem −50 °C. Mraky tu nejsou z kapiček, ale z ledových krystalků.' },
    { view: 'rez', run: a => a.lift('uc4'), text: 'V bouřkovém mraku kapky rostou a padají jako déšť. Silné proudy vzduchu je vynášejí i do mrazu, kde z nich vznikají kroupy.' },
    { view: 'rez', run: a => a.lift('u0'), text: 'Déšť dopadl na zem. Část vody steče do potoků, část se vypaří a část se vsákne.' },
    { view: 'rez', run: a => a.lift('d1'), text: 'Voda se vsakuje do půdy a pijí ji kořeny rostlin. Rostliny většinu vody vypaří listy zpátky do vzduchu.' },
    { view: 'rez', run: a => a.lift('dw'), text: 'Hlouběji voda zaplní póry a pukliny v hornině. Je tu asi 30 % sladké vody na Zemi a na povrch se vrací v pramenech.' },
    { view: 'mapa', text: 'Řeky odnesou vodu zpátky do moře a cesta začíná znovu. Ve vzduchu byla kapka asi 10 dní, v oceánu zůstane přes 3 000 let.' },
  ],
  facts: [['Voda v oceánech', '96,5 % vší vody na Zemi'], ['Sladká voda', 'asi 2,5 %, z toho skoro 69 % v ledu'], ['Podzemní voda', 'asi 30 % sladké vody'], ['Řeky a sladká jezera', 'dohromady asi 0,27 % sladké vody'], ['Voda ve vzduchu', 'asi 12 900 km³, vymění se asi za 10 dní'], ['Kapka v oceánu', 'přes 3 000 let'], ['Z oceánu pochází', 'asi 86 % deště a sněhu']],
  sources: [
    ['The Water Cycle, tabulka rozdělení vody na Zemi podle Gleicka 1996 (NASA Earth Observatory)', 'https://science.nasa.gov/earth/earth-observatory/the-water-cycle/'],
    ['Evaporation and the Water Cycle (USGS)', 'https://www.usgs.gov/special-topics/water-science-school/science/evaporation-and-water-cycle'],
    ['Condensation and the Water Cycle (USGS)', 'https://www.usgs.gov/water-science-school/science/condensation-and-water-cycle'],
    ['The Water Cycle (UCAR Center for Science Education)', 'https://scied.ucar.edu/learning-zone/how-weather-works/water-cycle'],
    ['The Hydrologic Cycle (NOAA JetStream)', 'https://www.noaa.gov/jetstream/atmosphere/hydro'],
    ['How Clouds Form (NOAA JetStream)', 'https://www.noaa.gov/jetstream/clouds/how-clouds-form'],
    ['Ten Basic Clouds (NOAA JetStream)', 'https://www.noaa.gov/jetstream/clouds/ten-basic-clouds'],
    ['Severe Weather 101: Hail Basics (NOAA National Severe Storms Laboratory)', 'https://www.nssl.noaa.gov/education/svrwx101/hail/'],
    ['Ground Water (USGS, General Interest Publication)', 'https://pubs.usgs.gov/gip/gw/gw_a.html'],
    ['How Ground Water Occurs (USGS, General Interest Publication)', 'https://pubs.usgs.gov/gip/gw/how_a.html'],
    ['Where is Earth\'s Water?, tabulka rozdělení vody na Zemi (USGS)', 'https://www.usgs.gov/water-science-school/science/where-earths-water'],
    ['U.S. Standard Atmosphere, 1976 (NOAA, NASA, USAF)', 'https://ntrs.nasa.gov/citations/19770009539'],
  ],
};
