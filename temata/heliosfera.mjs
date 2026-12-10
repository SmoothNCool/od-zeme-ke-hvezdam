// Místo: heliosféra. Krok = { view, text, run, keep }.
export default {
  slug: 'heliosfera', published: '2026-12-01', updated: '2026-12-02', ico: '🫧', group: 'Slunce a planety', thumb: 1, title: 'Heliosféra: bublina slunečního větru a kde končí',
  perex: 'Heliosféra je obří bublina, kterou kolem Slunce a planet vytváří sluneční vítr. Její vnější okraj se jmenuje heliopauza a sonda Voyager 1 ho překročila asi 122 au od Slunce. Sluneční soustava ale sahá mnohem dál, až k Oortovu oblaku.',
  sections: [
    { h: 'Sluneční vítr vytváří bublinu', p: [
      'Slunce do všech stran vysílá stálý proud elektricky nabitých částic, kterému se říká sluneční vítr. Vítr s sebou nese i magnetické pole Slunce.',
      'Sluneční vítr kolem Slunce a planet vytváří obří bublinu, heliosféru. Sahá daleko za dráhy planet a chrání je jako štít před kosmickým zářením z Galaxie.' ] },
    { h: 'Kde bublina končí', p: [
      'Daleko od Slunce sluneční vítr prudce zpomalí z nadzvukové rychlosti na podzvukovou. Voyager 1 tímto místem proletěl v prosinci 2004 ve vzdálenosti 94 au od Slunce, Voyager 2 v srpnu 2007 ve vzdálenosti 84 au.',
      'Vnější okraj heliosféry se jmenuje heliopauza. Voyager 1 ji překročil 25. srpna 2012 asi 122 au od Slunce, tedy asi 18 miliard kilometrů daleko. Voyager 2 ji překročil 5. listopadu 2018.' ] },
    { h: 'Co je za hranicí', p: [
      'Za heliopauzou začíná mezihvězdný prostor. Sondy Voyager v něm měřily magnetické pole, částice a vlny v plazmatu.',
      'Sluneční soustava tam ale nekončí. Mnohem dál leží Oortův oblak, obal z ledových těles kolem celé soustavy. Vědci jeho existenci předpokládají. Vnitřní okraj má být 2 000 až 5 000 au od Slunce, vnější 10 000 až 100 000 au. Voyager 1 do něj vstoupí asi za 300 let.' ] },
    { h: 'Jak se dá okraj heliosféry zmapovat od Země', p: [
      'Sluneční vítr doletí asi třikrát dál, než je Pluto. Hranici heliosféry přesto jde zkoumat i z oběžné dráhy kolem Země. NASA k tomu 19. října 2008 vypustila družici IBEX. Je velká asi jako pneumatika autobusu. Místo světla zachytává atomy s vysokou energií, které vznikají na samém okraji Sluneční soustavy.',
      'Cesta k Zemi trvá těmto atomům jeden měsíc až 11 let. IBEX z nich složil první mapu celé oblohy, která hranici heliosféry ukazuje. Vědce na ní překvapil jasný klikatý pruh, jehož původ neznali.' ] },
  ],
  steps: [
    { view: 'soustava', run: a => { a.kap('okraj-soustavy'); a.near(2.1); }, text: 'Tady jsou vzdálenosti od Slunce ve správném měřítku. Planety se tísní u Slunce, sluneční vítr ale letí mnohem dál.' },
    { view: 'soustava', keep: true, run: a => a.tap('Hranice slunečního větru, asi 120 au'), text: 'Sluneční vítr kolem Slunce a planet vytváří bublinu, heliosféru. V modelu je nakreslená jako koule, to je zjednodušení.' },
    { view: 'soustava', keep: true, text: 'Okraj bubliny se jmenuje heliopauza. Za ní začíná mezihvězdný prostor.' },
    { view: 'soustava', keep: true, run: a => a.tap('Voyager 1'), text: 'Voyager 1 heliopauzu překročil 25. srpna 2012 asi 122 au od Slunce. Voyager 2 ho následoval 5. listopadu 2018.' },
    { view: 'soustava', keep: true, text: 'Sluneční soustava sahá ještě dál. Oortův oblak má začínat 2 000 až 5 000 au od Slunce, daleko mimo tento záběr.' },
  ],
  facts: [['Co je heliosféra', 'bublina slunečního větru kolem Slunce a planet'], ['Voyager 1 překročil heliopauzu', '25. srpna 2012, asi 122 au'], ['Voyager 2 překročil heliopauzu', '5. listopadu 2018'], ['Za heliopauzou', 'mezihvězdný prostor'], ['Vnitřní okraj Oortova oblaku', '2 000 až 5 000 au'], ['Vnější okraj Oortova oblaku', '10 000 až 100 000 au']],
  sources: [
    ['Voyager: Interstellar Mission (NASA)', 'https://science.nasa.gov/mission/voyager/interstellar-mission/'],
    ['Heliosphere (NASA)', 'https://science.nasa.gov/heliophysics/focus-areas/heliosphere/'],
    ['Sun: Facts (NASA)', 'https://science.nasa.gov/sun/facts/'],
    ['Oort Cloud: Facts (NASA)', 'https://science.nasa.gov/solar-system/oort-cloud/facts/'],
    ['IBEX (NASA)', 'https://science.nasa.gov/mission/ibex/'],
  ],
};
