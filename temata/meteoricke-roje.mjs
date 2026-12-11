// Téma: meteorické roje. Krok = { view, text, run, keep }. thumb = číslo kroku, ze kterého se fotí náhled.
export default {
  slug: 'meteoricke-roje', published: '2026-11-29', updated: '2026-12-02', ico: '🌠', group: 'Noční obloha', thumb: 2, title: 'Meteorické roje: odkud se berou padající hvězdy',
  perex: 'Padající hvězda je zrnko prachu, které vletí do zemské atmosféry a shoří. Meteorický roj nastává, když Země prolétá proudem prachu, který za sebou nechala kometa nebo planetka.',
  sections: [
    { h: 'Co je meteor', p: [
      'Meteor je světelná stopa, kterou zanechá úlomek horniny nebo zrnko prachu, když vletí do atmosféry a žárem se vypaří. Tělísku, dokud letí vesmírem, se říká meteoroid. Kus, který průlet přežije a dopadne na zem, je meteorit.' ] },
    { h: 'Proč padají v rojích', p: [
      'Komety za sebou podél své dráhy nechávají proud prachu. Když Země při oběhu kolem Slunce takový proud křižuje, vletí do atmosféry mnoho zrnek během několika nocí. Protože Země prolétá stejným místem každý rok, vrací se roj každý rok přibližně ve stejném datu.',
      'Všechny meteory jednoho roje letí téměř rovnoběžně. Ze Země to vypadá, že se rozbíhají z jednoho bodu na obloze, kterému se říká radiant. Podle souhvězdí, ve kterém radiant leží, má roj obvykle jméno.' ] },
    { h: 'Tři nejznámější roje', p: [
      'Perseidy vrcholí kolem 12. až 13. srpna. Za ideálních podmínek jich je vidět až kolem 100 za hodinu a do atmosféry vlétají rychlostí 59 km za sekundu. Jejich mateřským tělesem je kometa 109P/Swift–Tuttle.',
      'Geminidy vrcholí kolem 13. až 14. prosince a s až 150 meteory za hodinu patří k nejsilnějším rojům roku. Nepocházejí z komety, ale z planetky 3200 Phaethon.',
      'Leonidy vrcholí kolem 17. až 18. listopadu. Bývají slabé, ale s rychlostí 71 km za sekundu patří k nejrychlejším. Jejich mateřským tělesem je kometa 55P/Tempel–Tuttle.' ] },
    { h: 'Meteory padají každou noc, i mimo roje', p: [
      'Kvůli padající hvězdě nemusíš čekat na roj. Za každé jasné noci bývá vidět několik meteorů za hodinu. Vědci odhadují, že na Zemi každý den dopadne asi 44 tun meteoritického materiálu. Některé meteory jsou jasnější než Venuše. Těm se říká bolidy.',
      'Z původního tělesa obvykle doletí až na zem méně než 5 %. Meteority se nejsnáz hledají v pouštích, kde tmavý kámen na písku vynikne, a na ledových pláních Antarktidy. Většina nalezených meteoritů pochází z rozbitých planetek, některé ale z Měsíce nebo z Marsu.' ] },
  ],
  steps: [
    { view: 'soustava', text: 'Komety za sebou podél své dráhy nechávají proud prachu.' },
    { view: 'zeme', text: 'Země takovým proudem prolétá každý rok přibližně ve stejném datu. Proto se roje pravidelně vracejí.' },
    { view: 'obloha', run: a => a.fx('perseidy'), text: 'Zrnka vletí do atmosféry rychlostí desítek kilometrů za sekundu a shoří. Zdánlivě vylétají z jednoho místa, z radiantu.' },
    { view: 'obloha', keep: true, text: 'Tohle jsou Perseidy, které vrcholí kolem 12. až 13. srpna. V modelu padají mnohem častěji než doopravdy. Zkus si nějaký chytit ťuknutím.' },
  ],
  facts: [['Perseidy', 'kolem 12. až 13. srpna, až kolem 100 za hodinu'], ['Geminidy', 'kolem 13. až 14. prosince, až kolem 150 za hodinu'], ['Leonidy', 'kolem 17. až 18. listopadu, 71 km/s'], ['Mateřská tělesa', 'komety, u Geminid planetka']],
  sources: [
    ['Meteors and Meteorites: Facts (NASA)', 'https://science.nasa.gov/solar-system/meteors-meteorites/facts/'],
    ['Perseids (NASA)', 'https://science.nasa.gov/solar-system/meteors-meteorites/perseids/'],
    ['Geminids (NASA)', 'https://science.nasa.gov/solar-system/meteors-meteorites/geminids/'],
    ['Leonids (NASA)', 'https://science.nasa.gov/solar-system/meteors-meteorites/leonids/'],
    ['Meteor Shower Calendar (International Meteor Organization)', 'https://www.imo.net/calendar/'],
    ['Glossary (International Meteor Organization)', 'https://www.imo.net/resources/glossary/'],
  ],
};
