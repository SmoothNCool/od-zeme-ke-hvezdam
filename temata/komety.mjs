// Místo: komety. Krok = { view, text, run, keep }.
export default {
  slug: 'komety', published: '2026-11-30', updated: '2026-12-02', ico: '☄️', group: 'Slunce a planety', thumb: 1, title: 'Komety: ledové návštěvy z okraje Sluneční soustavy',
  perex: 'Kometa je kus ledu, prachu a kamení, který zbyl ze vzniku Sluneční soustavy. Většinu času je to tmavé zmrzlé těleso daleko od Slunce. Když se ke Slunci přiblíží, začne se vypařovat a narostou jí ohony dlouhé miliony kilometrů.',
  sections: [
    { h: 'Z čeho kometa je', p: [
      'Jádro komety tvoří zmrzlé plyny, prach a kamení. Bývá velké jen několik kilometrů, asi jako malé město.',
      'Když se kometa přiblíží ke Slunci, led se začne měnit v plyn a strhává s sebou prach. Kolem jádra vznikne obří zářící obal, kterému se říká koma.' ] },
    { h: 'Proč má kometa ohon', p: [
      'Sluneční záření a sluneční vítr odfukují plyn a prach z komy pryč. Vzniknou dva ohony, prachový a plynný, které mohou měřit miliony kilometrů.',
      'Ohony míří vždy směrem od Slunce. Kometa je tedy nemusí táhnout za sebou. Když se od Slunce vzdaluje, letí ohonem napřed.' ] },
    { h: 'Odkud komety přilétají', p: [
      'Komety s krátkou dobou oběhu, do 200 let, přicházejí většinou z Kuiperova pásu za drahou Neptunu. Komety, kterým oběh trvá déle než 200 let, často tisíce i miliony let, přilétají většinou z mnohem vzdálenějšího Oortova oblaku.',
      'Nejznámější je Halleyova kometa. Ke Slunci se vrací přibližně jednou za 76 let, patří tedy mezi krátkoperiodické. Vědci se ale domnívají, že původně přišla z Oortova oblaku. Naposledy byla u Slunce v roce 1986, příště se vrátí v roce 2061.' ] },
    { h: 'Co zjistily sondy, které ke kometám doletěly', p: [
      'Sonda Stardust v lednu 2004 proletěla asi 240 km od jádra komety Wild 2. Nasbírala částice z komety a v roce 2006 je dopravila na Zemi. Vědci v nich našli minerály, které vznikly blízko Slunce nebo jiných hvězd. Materiál z vnitřní části soustavy se tedy zřejmě dostal až tam, kde komety vznikaly.',
      'Mise Deep Impact v červenci 2005 poslala do cesty kometě Tempel 1 projektil. Srážka vyhodila zpod povrchu spoustu jemného prachu a druhá část sondy všechno sledovala. Vědcům to pomohlo určit, z čeho jádro uvnitř je a jakou má stavbu. Komety možná kdysi přinesly na mladou Zemi vodu a organické látky, stavební kameny života.' ] },
  ],
  steps: [
    { view: 'soustava', text: 'Daleko za planetami obíhají miliardy ledových těles. Občas se některé vydá na cestu ke Slunci a stane se z něj kometa.' },
    { view: 'soustava', run: a => a.tap('Kometa'), text: 'Jádro komety je z ledu, prachu a kamení a měří jen pár kilometrů. Kometa v modelu je ilustrační, neodpovídá žádné skutečné.' },
    { view: 'soustava', keep: true, text: 'U Slunce se led mění v plyn. Sluneční záření a sluneční vítr ho odfukují do ohonů dlouhých miliony kilometrů. Ohony míří vždy směrem od Slunce.' },
    { view: 'soustava', keep: true, text: 'Nejznámější je Halleyova kometa. Vrací se přibližně jednou za 76 let, příště v roce 2061.' },
  ],
  facts: [['Z čeho je', 'zmrzlé plyny, prach a kamení'], ['Velikost jádra', 'několik kilometrů'], ['Délka ohonů', 'až miliony kilometrů'], ['Směr ohonů', 'vždy od Slunce'], ['Krátkoperiodické komety', 'většinou z Kuiperova pásu'], ['Halleyova kometa', 'jednou za 76 let, příště 2061']],
  sources: [
    ['Comets (NASA)', 'https://science.nasa.gov/solar-system/comets/'],
    ['Comets: Facts (NASA)', 'https://science.nasa.gov/solar-system/comets/facts/'],
    ['What Is a Comet? (NASA Space Place)', 'https://spaceplace.nasa.gov/comets/en/'],
    ['What types of comets are there? (ESA)', 'https://www.esa.int/Science_Exploration/Space_Science/Comet_Interceptor/What_types_of_comets_are_there'],
    ['Kuiper Belt and Oort Cloud in context (ESA)', 'https://www.esa.int/ESA_Multimedia/Images/2014/12/Kuiper_Belt_and_Oort_Cloud_in_context'],
    ['1P/Halley (NASA)', 'https://science.nasa.gov/solar-system/comets/1p-halley/'],
    ['Oort Cloud: Facts (NASA)', 'https://science.nasa.gov/solar-system/oort-cloud/facts/'],
    ['Deep Impact (EPOXI) (NASA)', 'https://science.nasa.gov/mission/deep-impact-epoxi/'],
  ],
};
