// Místo: zatmění Slunce. Krok = { view, text, run, keep }. thumb = číslo kroku, ze kterého se fotí náhled.
export default {
  slug: 'zatmeni-slunce', published: '2026-11-30', updated: '2026-12-02', ico: '🌑', group: 'Kolem Země', thumb: 0, title: 'Zatmění Slunce: proč se ve dne setmí',
  perex: 'Při zatmění Slunce se Měsíc dostane přesně mezi Slunce a Zemi a jeho stín dopadne na zemský povrch. Kdo stojí v nejtmavší části stínu, uvidí na pár minut místo Slunce černý kotouč se zářící korónou.',
  sections: [
    { h: 'Jak zatmění Slunce vzniká', p: [
      'Zatmění Slunce může nastat jen při novu, kdy je Měsíc mezi Zemí a Sluncem. Měsíc tehdy vrhá na Zemi stín a lidem v tom stínu Slunce částečně nebo úplně zakryje.',
      'Slunce je asi čtyřsetkrát širší než Měsíc, ale je taky asi čtyřsetkrát dál. Proto jsou oba kotouče na obloze skoro stejně velké a Měsíc dokáže Slunce zakrýt celé.' ] },
    { h: 'Proč není zatmění každý měsíc', p: [
      'Dráha Měsíce kolem Země je vůči dráze Země kolem Slunce skloněná asi o 5 stupňů. Při většině novů proto stín Měsíce Zemi mine, projde nad ní nebo pod ní.' ] },
    { h: 'Druhy zatmění Slunce', p: [
      'Při úplném zatmění Měsíc zakryje celý sluneční kotouč a je vidět koróna, vnější atmosféra Slunce. Při prstencovém zatmění je Měsíc od Země dál, vypadá menší a kolem něj zůstane zářící prstenec. Při částečném zatmění Měsíc zakryje jen část Slunce.' ] },
    { h: 'Jak zatmění bezpečně pozorovat', p: [
      'Do Slunce se nikdy nedívej bez speciálních brýlí pro pozorování zatmění. Běžné sluneční brýle nestačí. Jedinou výjimkou je krátká chvíle úplného zatmění, kdy je Slunce zakryté celé.' ] },
    { h: 'Jak úzký je pruh, kde je zatmění úplné', p: [
      'Úplné zatmění uvidí jen lidé v úzkém pruhu, kudy projde nejtmavší část měsíčního stínu. Ten pruh může být široký i méně než 80 km. Polostín, ve kterém je zatmění jen částečné, může být široký 1 600 km i víc. Stín Měsíce přeběhne přes Zemi za čtyři až pět hodin.',
      'Během úplného zatmění se obloha setmí jako za svítání nebo za soumraku. Zatmění může nastat jen ve dvou obdobích roku, kdy jsou Slunce, Měsíc a Země v jedné řadě. Každé takové období trvá asi 35 dní. Další přijde necelého půl roku po tom předchozím.' ] },
  ],
  steps: [
    { view: 'mesic', still: true, run: a => a.ecl('sun'), text: 'Měsíc se dostal přesně mezi Slunce a Zemi. Jeho stín dopadá na zemský povrch a tam, kam dopadne, nastává zatmění Slunce.' },
    { view: 'mesic', keep: true, still: true, text: 'Slunce je asi čtyřsetkrát širší než Měsíc, ale taky asi čtyřsetkrát dál. Na obloze jsou proto skoro stejně velké a Měsíc dokáže Slunce zakrýt celé.' },
    { view: 'mesic', keep: true, still: true, text: 'Zatmění není při každém novu. Dráha Měsíce je skloněná asi o 5 stupňů, takže jeho stín Zemi většinou mine.' },
    { view: 'mesic', keep: true, still: true, text: 'Do Slunce se nikdy nedívej bez speciálních brýlí pro pozorování zatmění. Běžné sluneční brýle nestačí.' },
  ],
  facts: [['Kdy může nastat', 'jen při novu'], ['Sklon dráhy Měsíce', 'asi 5°'], ['Slunce proti Měsíci', 'asi 400krát širší a 400krát dál'], ['Druhy', 'úplné, prstencové, částečné'], ['Co je vidět při úplném', 'sluneční koróna']],
  sources: [
    ['Eclipses (NASA)', 'https://science.nasa.gov/eclipses/'],
    ['Why Do Eclipses Happen? (NASA)', 'https://science.nasa.gov/eclipses/geometry/'],
    ['Types of Solar Eclipses (NASA)', 'https://science.nasa.gov/eclipses/types/'],
    ['Eclipse Viewing Safety (NASA)', 'https://science.nasa.gov/eclipses/safety/'],
  ],
};
