// Místo: start rakety. Krok = { view, text, run, keep }.
export default {
  slug: 'start-rakety', published: '2026-12-01', updated: '2026-12-03', ico: '🚀', group: 'Nad hlavou', thumb: 5, title: 'Start rakety: osm minut ze Země na oběžnou dráhu',
  perex: 'Nahoru do vesmíru je to blízko, asi 100 km. Raketa tu výšku zvládne za pár minut. Těžší je získat rychlost do strany, asi 28 000 km/h, aby loď kolem Země padala a nikdy nespadla.',
  sections: [
    { h: 'Kterými vrstvami atmosféry raketa prolétá', p: [
      'Nejníž je troposféra. Sahá průměrně do výšky asi 12 km a odehrává se v ní většina počasí. Nad ní leží stratosféra, asi do 50 km, a mezosféra, asi do 80 až 85 km. Ještě výš je termosféra, ve které obíhá Mezinárodní vesmírná stanice.',
      'Ostrá hranice mezi atmosférou a vesmírem neexistuje. Většinou se udává Kármánova hranice ve výšce 100 km. Americké letectvo považovalo za hranici vesmíru už 50 mil, tedy asi 80 km.' ] },
    { h: 'Jak proběhl start Artemis II', p: [
      'Raketa SLS s lodí Orion a čtyřmi astronauty odstartovala 1. dubna 2026 z Kennedyho vesmírného střediska na Floridě. Podle letového plánu NASA překonala rychlost zvuku 56 sekund po startu a po 2 minutách a 9 sekundách odhodila dva pomocné motory. Skutečné časy se mohly o několik sekund lišit. K odhození dochází ve výšce asi 45 km při rychlosti přes 4 800 km/h.',
      'Hlavní motory centrálního stupně měly podle plánu zhasnout 8 minut a 2 sekundy po startu. Raketa má v tu chvíli výšku asi 185 km a rychlost skoro 27 400 km/h. Za těch necelých šest minut vystoupala o dalších 140 km. Hlavně ale zrychlila o víc než 22 000 km/h.' ] },
    { h: 'Proč loď nespadne a proč má raketa stupně', p: [
      'Ve výšce Mezinárodní vesmírné stanice má zemská přitažlivost asi 90 procent síly, kterou má na povrchu. Stanice proto neustále padá k Zemi. Letí ale rychlostí asi 28 000 km/h, takže se křivka jejího pádu shoduje se zakřivením Země. Padá kolem planety a na zem nedopadne.',
      'Raketa má stupně, aby nemusela vézt nahoru vyhořelé motory a prázdné nádrže. Horní stupně jsou díky tomu účinnější.' ] },
    { h: 'Jak velká a silná je raketa SLS', p: [
      'Raketa SLS, která vynesla lodě Artemis I a Artemis II, měří asi 98 metrů. Je vyšší než socha Svobody. S plnými nádržemi váží asi 2 600 tun. V centrálním stupni je asi 2,8 milionu litrů silně zchlazeného kapalného vodíku a kyslíku.',
      'Centrální stupeň pohánějí čtyři motory RS-25. Nejvíc ale na začátku zabírají dva pomocné motory na tuhé palivo. Během prvních dvou minut letu dávají přes 75 % tahu celé rakety. Největší tah rakety SLS je o 15 % větší, než měla raketa Saturn V. K Měsíci tahle verze rakety dopraví náklad těžší než 27 tun.' ] },
  ],
  steps: [
    { view: 'rez', run: a => a.rocket(0), text: 'Raketa SLS mise Artemis II stojí na rampě na Floridě. Odstartovala 1. dubna 2026. Vrstvy atmosféry v modelu nejsou v měřítku.' },
    { view: 'rez', keep: true, run: a => a.rocket(12), text: 'Troposféra sahá asi do 12 km a je v ní většina počasí. Podle letového plánu překonala raketa SLS rychlost zvuku 56 sekund po startu.' },
    { view: 'rez', keep: true, run: a => a.rocket(45), text: 'Stratosféra, asi 45 km. Tady raketa SLS zhruba po dvou minutách odhazuje dva vyhořelé pomocné motory. Letí už rychlostí přes 4 800 km/h.' },
    { view: 'rez', keep: true, run: a => a.rocket(100), text: 'Ve výšce 100 km se většinou udává hranice vesmíru. Nahoře už raketa je, ale na oběžnou dráhu jí ještě chybí rychlost.' },
    { view: 'rez', keep: true, run: a => a.rocket(185), text: 'Asi 185 km. Zhruba osm minut po startu zhasínají hlavní motory. Raketa letí skoro 27 400 km/h a centrální stupeň se odděluje.' },
    { view: 'rez', keep: true, run: a => a.rocket(400, true), text: 'Na nízké dráze, třeba ve výšce stanice ISS kolem 400 km, letí loď do strany rychlostí asi 28 000 km/h. Neustále padá k Zemi, ale povrch se pod ní stejně rychle zakřivuje. Oběh trvá asi 90 minut.' },
  ],
  facts: [['Start Artemis II', '1. dubna 2026, Florida'], ['Odhození pomocných motorů', 'podle plánu po 2 min 9 s, asi 45 km'], ['Zhasnutí hlavních motorů', 'podle plánu po 8 min 2 s, asi 185 km'], ['Rychlost na nízké dráze', 'asi 7,8 km/s, tedy asi 28 000 km/h'], ['Jeden oběh na nízké dráze', 'asi 90 minut'], ['Hranice vesmíru', 'většinou 100 km']],
  sources: [
    ['Artemis II Launch Day Updates (NASA)', 'https://www.nasa.gov/blogs/missions/2026/04/01/live-artemis-ii-launch-day-updates/'],
    ['Space Launch System Reference Guide, Artemis II (NASA)', 'https://www.nasa.gov/wp-content/uploads/2025/12/sls-5558-artemis-ii-sls-reference-guide.pdf'],
    ['Earth’s Atmosphere: A Multi-layered Cake (NASA)', 'https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/'],
    ['What Is Microgravity? (NASA)', 'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/'],
    ['Types of orbits (ESA)', 'https://www.esa.int/Enabling_Support/Space_Transportation/Types_of_orbits'],
    ['Two Stage Balloon Rocket (NASA Glenn)', 'https://www.grc.nasa.gov/www/k-12/rocket/TRCRocket/balloon_staging.html'],
    ['X-15 Hypersonic Rocket Plane (NASA History)', 'https://www.nasa.gov/history/65-years-ago-first-factory-rollout-of-the-x-15-hypersonic-rocket-plane/'],
    ['Space Launch System (NASA)', 'https://www.nasa.gov/reference/space-launch-system/'],
  ],
};
