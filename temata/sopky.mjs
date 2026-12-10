// Místo: sopky. Krok = { view, text, run, keep }.
export default {
  slug: 'sopky', published: '2026-11-30', updated: '2026-12-03', ico: '🌋', group: 'Pod povrchem', thumb: 1, title: 'Sopky: kde na Zemi jsou a proč soptí',
  perex: 'Sopka je místo, kde se roztavená hornina z hlubin dostává na povrch. Na Zemi je asi 1 350 sopek, které mohou být činné, a většina z nich leží na hranicích litosférických desek, mnoho kolem Tichého oceánu.',
  sections: [
    { h: 'Magma a láva', p: [
      'Roztavené hornině pod povrchem se říká magma. Jakmile vyteče na povrch, říká se jí láva.' ] },
    { h: 'Kolik sopek na Zemi je', p: [
      'Na Zemi je asi 1 350 potenciálně činných sopek. Do počtu se nezahrnují souvislé pásy sopek na dně oceánů. Zhruba 500 z nich soptilo v historické době.' ] },
    { h: 'Kde sopky leží', p: [
      'Většina sopek leží na hranicích litosférických desek. Tam, kde se jedna deska podsouvá pod druhou, se hornina v hloubce taví a magma stoupá k povrchu.',
      'Mnoho z nich leží kolem Tichého oceánu, v pásu zvaném Ohnivý kruh. Je to sopečně i seismicky nejaktivnější oblast světa. Některé sopky, třeba havajské, ale leží uprostřed desky nad takzvanou horkou skvrnou.' ] },
    { h: 'Velká erupce umí ochladit celou planetu', p: [
      'Sopky ovlivňují počasí i podnebí. Při výbuchu filipínské sopky Pinatubo v roce 1991 se jemný popel a plyny dostaly až do stratosféry a vytvořily mrak, který obletěl celou Zemi. Oxid siřičitý se v něm spojil s vodou na kapičky kyseliny sírové. Ty zastínily část slunečního světla a některé oblasti se ochladily až o 0,5 °C.',
      'Ještě silnější byl výbuch indonéské sopky Tambora v roce 1815, nejmohutnější erupce v zaznamenané historii. Teploty na Zemi po něm klesly až o 3 °C. Rok 1816 se v částech Evropy a v Severní Americe zapsal jako „rok bez léta“.' ] },
  ],
  steps: [
    { view: 'mapa', run: a => a.lay('sopky'), text: 'Trojúhelníky jsou sopky, které soptily v posledních zhruba 12 000 letech. Údaje jsou z programu Global Volcanism Program Smithsonova institutu.' },
    { view: 'mapa', keep: true, text: 'Na Zemi je asi 1 350 sopek, které mohou být činné. Zhruba 500 z nich soptilo v historické době.' },
    { view: 'mapa', keep: true, run: a => a.look(15, -160, 3.3), text: 'Většina leží na hranicích litosférických desek, mnoho z nich kolem Tichého oceánu v takzvaném Ohnivém kruhu.' },
    { view: 'mapa', keep: true, text: 'Roztavené hornině pod povrchem se říká magma. Když vyteče ven, je z ní láva.' },
  ],
  facts: [['Potenciálně činných sopek', 'asi 1 350'], ['Soptilo v historické době', 'asi 500'], ['Nejaktivnější oblast', 'Ohnivý kruh kolem Tichého oceánu'], ['Pod povrchem', 'magma'], ['Na povrchu', 'láva']],
  sources: [
    ['How many active volcanoes are there on Earth? (USGS)', 'https://www.usgs.gov/faqs/how-many-active-volcanoes-are-there-earth'],
    ['What is the difference between magma and lava? (USGS)', 'https://www.usgs.gov/faqs/what-difference-between-magma-and-lava'],
    ['This Dynamic Earth: Hotspots (USGS)', 'https://pubs.usgs.gov/gip/dynamic/hotspots.html'],
    ['Global Volcanism Program (Smithsonian Institution)', 'https://volcano.si.edu/gvp_about.cfm'],
    ['What is the "Ring of Fire"? (USGS)', 'https://www.usgs.gov/faqs/what-ring-fire'],
    ['This Dynamic Earth: Understanding plate motions (USGS)', 'https://pubs.usgs.gov/gip/dynamic/understanding.html'],
    ['Do volcanoes affect weather? (USGS)', 'https://www.usgs.gov/faqs/do-volcanoes-affect-weather'],
  ],
};
