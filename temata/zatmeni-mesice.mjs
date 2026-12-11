// Téma: zatmění Měsíce. Krok = { view, text, run, keep }. thumb = číslo kroku, ze kterého se fotí náhled.
export default {
  slug: 'zatmeni-mesice', published: '2026-11-29', updated: '2026-12-02', ico: '🌘', group: 'Noční obloha', thumb: 2, title: 'Zatmění Měsíce: proč Měsíc zčervená',
  perex: 'Zatmění Měsíce nastává při úplňku, když Měsíc vstoupí do stínu Země. Při úplném zatmění nezmizí, ale potemní a zčervená, protože na něj dopadá jen světlo lomené zemskou atmosférou.',
  sections: [
    { h: 'Jak zatmění Měsíce vzniká', p: [
      'Měsíc sám nesvítí, jen odráží sluneční světlo. Při úplňku stojí na opačné straně Země než Slunce. Když se přitom Slunce, Země a Měsíc seřadí téměř přesně do přímky, Země Měsíci světlo zastíní.',
      'Nestává se to při každém úplňku. Dráha Měsíce je proti dráze Země kolem Slunce skloněná asi o 5 stupňů, takže Měsíc většinou stín Země mine nad ním nebo pod ním.' ] },
    { h: 'Proč je Měsíc při zatmění červený', p: [
      'Ve stínu Země není úplná tma. Zemská atmosféra ohýbá sluneční světlo dovnitř stínu a cestou z něj rozptýlí modrou barvu. Na Měsíc tak dopadá hlavně červené světlo, stejné jako při východu a západu Slunce.' ] },
    { h: 'Druhy zatmění Měsíce', p: [
      'Při úplném zatmění se celý Měsíc ponoří do plného stínu Země. Při částečném do něj vstoupí jen část kotouče. Při polostínovém projde Měsíc jen vnějším, slabým stínem a potemnění je sotva znát.',
      'Úplná fáze může trvat nejvýš asi 1 hodinu 47 minut. Zatmění Měsíce je vidět odevšad, kde je Měsíc zrovna nad obzorem, a dívat se na něj je bezpečné i bez jakékoli ochrany očí.' ] },
    { h: 'Kdy bude zatmění Měsíce vidět z Česka', p: [
      'Nejbližší úplné zatmění Měsíce dobře viditelné z Česka nastane 31. prosince 2028 večer. Úplné zatmění 26. června 2029 od nás uvidíme jen zčásti, protože Měsíc brzy po začátku úplné fáze zapadne. Další celé úplné zatmění bude z Česka vidět v noci z 20. na 21. prosince 2029.' ] },
    { h: 'Proč je každé zatmění jinak tmavé', p: [
      'Barva a jas Měsíce se při různých zatměních hodně liší. Astronomové je hodnotí Danjonovou stupnicí, která má pět stupňů od 0 do 4. Nula znamená velmi tmavé zatmění, při kterém je Měsíc skoro neviditelný. Čtyřka znamená velmi jasné zatmění s měděně červenou nebo oranžovou barvou.',
      'Záleží na tom, kolik oblaků a prachu je zrovna v zemské atmosféře. Po velkých sopečných erupcích bývají úplná zatmění neobvykle tmavá. Stalo se to po výbuchu sopky Agung v roce 1963, El Chichón v roce 1982 a Pinatubo v roce 1991. Při zatmění 9. prosince 1992, rok a půl po výbuchu Pinatuba, byl Měsíc tak tmavý, že byl pouhým okem špatně vidět.' ] },
  ],
  steps: [
    { view: 'mesic', still: true, text: 'Měsíc sám nesvítí, jen odráží sluneční světlo. Při úplňku stojí na opačné straně Země než Slunce.' },
    { view: 'mesic', keep: true, still: true, text: 'Většinou Měsíc stín Země mine, protože jeho dráha je skloněná asi o 5 stupňů. Jen občas se úplněk trefí přesně do stínu.' },
    { view: 'obloha', run: a => a.fx('zatmeni'), text: 'Pak Měsíc potemní a zčervená. Model právě přeskočil na nejbližší úplné zatmění.' },
    { view: 'obloha', keep: true, text: 'Červené světlo na něj ohýbá zemská atmosféra. Je to stejná barva jako při západu Slunce a dívat se můžeš bez ochrany očí.' },
  ],
  facts: [['Kdy nastává', 'jen při úplňku'], ['Sklon dráhy Měsíce', 'asi 5 stupňů'], ['Nejdelší úplná fáze', 'asi 1 hodina 47 minut'], ['Nejbližší úplné z Česka', '31. prosince 2028']],
  sources: [
    ['Lunar Eclipses and Solar Eclipses (NASA)', 'https://science.nasa.gov/moon/eclipses/'],
    ['Lunar Eclipses: 2021 to 2030 (NASA Eclipse Web Site)', 'https://eclipse.gsfc.nasa.gov/LEdecade/LEdecade2021.html'],
    ['Five Millennium Catalog of Lunar Eclipses (NASA)', 'https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html'],
    ['Visual Appearance of Lunar Eclipses (NASA)', 'https://eclipse.gsfc.nasa.gov/LEcat5/appearance.html'],
    ['Eclipses (NASA)', 'https://science.nasa.gov/eclipses/'],
  ],
};
