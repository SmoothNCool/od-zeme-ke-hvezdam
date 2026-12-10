// Příběh kapitoly 7, Okraj soustavy. Krok = { view, text, run, keep }.
export default {
  slug: 'okraj-soustavy', published: '2026-11-29', updated: '2026-12-02', ico: '🧊', group: 'Slunce a planety', thumb: 0, title: 'Okraj Sluneční soustavy: Kuiperův pás, Pluto a sondy Voyager',
  perex: 'Za drahou Neptunu Sluneční soustava nekončí. Začíná tam Kuiperův pás, prstenec ledových těles, do kterého patří i Pluto. Ještě dál doletěly sondy Voyager, které už opustily bublinu slunečního větru.',
  sections: [
    { h: 'Kuiperův pás a Pluto', p: [
      'Kuiperův pás je oblast ledových těles za drahou Neptunu. Jeho hlavní část leží zhruba 30 až 50krát dál od Slunce než Země.',
      'Největším známým tělesem pásu je Pluto. Od roku 2006 se řadí mezi trpasličí planety. Sonda New Horizons kolem něj proletěla 14. července 2015 a pořídila první podrobné snímky jeho povrchu.' ] },
    { h: 'Kam doletěly sondy Voyager', p: [
      'Sondy Voyager 1 a Voyager 2 odstartovaly v roce 1977. Voyager 1 v srpnu 2012 jako první lidský výtvor opustil heliosféru, bublinu, kterou kolem Slunce vyfukuje sluneční vítr, a vstoupil do mezihvězdného prostoru. Voyager 2 ho následoval v listopadu 2018.',
      'Sluneční soustavu jako celek ale neopustily. Daleko za Kuiperovým pásem astronomové předpokládají Oortův oblak, obrovskou zásobárnu ledových těles. K jejímu vnitřnímu okraji doletí Voyager 1 asi za 300 let.' ] },
    { h: 'Proč z Kuiperova pásu nevznikla další planeta', p: [
      'Pluto bylo objeveno v roce 1930 a stalo se prvním nalezeným tělesem Kuiperova pásu. Další tělesa začali astronomové objevovat až na začátku devadesátých let. Pás nese jméno astronoma Gerarda Kuipera, který o tělesech za Plutem napsal v roce 1951 vědecký článek.',
      'Malá ledová tělesa v pásu se mohla spojit do planety. Zabránil tomu Neptun, jeho gravitace celou oblast příliš rozvířila. Všechna hmota Kuiperova pásu dohromady má nejvýš asi desetinu hmotnosti Země. Původně jí tam bylo nejspíš tolik jako v sedmi až deseti Zemích. Podle jedné dobře podložené teorie se většina ztratila, když se měnily dráhy čtyř obřích planet.' ] },
  ],
  steps: [
    { view: 'soustava', run: a => { a.kap('okraj-soustavy'); a.near(2.1); }, text: 'Tady jsou vzdálenosti od Slunce ve správném měřítku. Planety se tísní u Slunce, Země je skoro u něj.' },
    { view: 'soustava', keep: true, run: a => a.tap('Kuiperův pás'), text: 'Za drahou Neptunu začíná Kuiperův pás, prstenec ledových těles. Jeho hlavní část leží 30 až 50krát dál od Slunce než Země.' },
    { view: 'soustava', run: a => a.tap('Pluto, trpasličí planeta'), text: 'Patří do něj i Pluto. Od roku 2006 se řadí mezi trpasličí planety.' },
    { view: 'soustava', run: a => a.tap('New Horizons'), text: 'Sonda New Horizons proletěla kolem Pluta 14. července 2015 a poslala první podrobné snímky jeho povrchu.' },
    { view: 'soustava', run: a => a.tap('Voyager 1'), text: 'Nejdál doletěly sondy Voyager, obě odstartovaly v roce 1977. Voyager 1 v srpnu 2012 opustil bublinu slunečního větru a letí mezihvězdným prostorem.' },
  ],
  facts: [['Hlavní část Kuiperova pásu', '30 až 50krát dál od Slunce než Země'], ['Pluto', 'trpasličí planeta od roku 2006'], ['New Horizons u Pluta', '14. července 2015'], ['Start sond Voyager', '1977'], ['Voyager 1 v mezihvězdném prostoru', 'od srpna 2012'], ['Voyager 2 v mezihvězdném prostoru', 'od listopadu 2018']],
  sources: [
    ['Kuiper Belt: Facts (NASA)', 'https://science.nasa.gov/solar-system/kuiper-belt/facts/'],
    ['Pluto: Facts (NASA)', 'https://science.nasa.gov/dwarf-planets/pluto/facts/'],
    ['New Horizons (NASA)', 'https://science.nasa.gov/mission/new-horizons/'],
    ['Voyager: Interstellar Mission (NASA JPL)', 'https://science.nasa.gov/mission/voyager/interstellar-mission/'],
    ['Oort Cloud: Facts (NASA)', 'https://science.nasa.gov/solar-system/oort-cloud/facts/'],
    ['Voyager: Frequently Asked Questions (NASA)', 'https://science.nasa.gov/mission/voyager/frequently-asked-questions/'],
  ],
};
