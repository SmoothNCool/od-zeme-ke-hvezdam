// Místo: život hvězd. Krok = { view, text, run, keep }.
export default {
  slug: 'zivot-hvezd', published: '2026-11-30', updated: '2026-12-02', ico: '⭐', group: 'Galaxie', thumb: 1, title: 'Život hvězd: od mlhoviny po supernovu',
  perex: 'Hvězdy se rodí v oblacích plynu a prachu, většinu života svítí díky jaderné fúzi a nakonec zanikají. Jak hvězda skončí, záleží na její hmotnosti. Z menších hvězd, jako je Slunce, zbude bílý trpaslík, ty největší vybuchnou jako supernova.',
  sections: [
    { h: 'Jak se hvězdy rodí', p: [
      'Hvězdy vznikají v obřích oblacích plynu a prachu, kterým se říká mlhoviny. Hustší místa oblaku se vlastní gravitací smršťují a zahřívají. Když je v nitru dost horko, zažehne se jaderná fúze a hvězda se rozsvítí.',
      'Jednou z nejbližších takových hvězdných porodnic je Mlhovina v Orionu.' ] },
    { h: 'Většinu života hvězda slučuje vodík', p: [
      'Hvězda většinu svého života slučuje v jádru vodík na helium. Čím je hvězda hmotnější, tím rychleji palivo spotřebuje a tím kratší má život.' ] },
    { h: 'Jak hvězdy zanikají', p: [
      'Hvězda podobná Slunci se na konci života nafoukne do rudého obra. Potom odhodí své vnější vrstvy a zbude z ní malý hustý bílý trpaslík, který pomalu chladne.',
      'Mnohem hmotnější hvězdy končí výbuchem, supernovou. Po výbuchu zůstane neutronová hvězda nebo černá díra. Zbytkem takové supernovy je Krabí mlhovina. Výbuch hvězdy, ze které vznikla, lidé pozorovali v roce 1054.' ] },
    { h: 'Z hvězd jsme i my', p: [
      'Těžší prvky, třeba uhlík, kyslík nebo železo, vznikají uvnitř hvězd a při jejich zániku se dostávají do okolního vesmíru. Z takového materiálu pak vznikají nové hvězdy a planety.' ] },
    { h: 'Které hvězdy jsou nejčastější a svítí nejdéle', p: [
      'Nejčastější hvězdy v Mléčné dráze jsou červení trpaslíci. Tvoří asi 75 % všech jejích hvězd. Jsou to nejmenší a nejchladnější hvězdy, které slučují vodík, a mají jen zlomek velikosti a hmotnosti Slunce. Pouhým okem neuvidíš ani jednoho, protože svítí příliš slabě.',
      'Vědci odhadují, že někteří červení trpaslíci mohou svítit až asi 14 bilionů let. To je mnohem déle, než jak je vesmír starý. Bílý trpaslík, který zbude z hvězdy podobné Slunci, je obvykle velký asi jako Země. Jeho hmota je nesmírně hustá. Jedna čajová lžička by vážila víc než auto typu pick-up.' ] },
  ],
  steps: [
    { view: 'galaxie', run: a => a.tap('Mlhovina v Orionu'), text: 'Hvězdy se rodí v mlhovinách, oblacích plynu a prachu. Jednou z nejbližších hvězdných porodnic je Mlhovina v Orionu.' },
    { view: 'galaxie', run: a => a.tap('Tady je naše Slunce'), text: 'Většinu života hvězda slučuje vodík na helium. Slunce to dělá už asi 4,6 miliardy let. Na konci se nafoukne do rudého obra a zbude z něj bílý trpaslík.' },
    { view: 'galaxie', run: a => a.tap('Krabí mlhovina'), text: 'Mnohem hmotnější hvězdy končí výbuchem, supernovou. Krabí mlhovina je zbytek hvězdy, jejíž výbuch lidé pozorovali v roce 1054.' },
    { view: 'galaxie', keep: true, text: 'Uhlík, kyslík i železo vznikly uvnitř hvězd. Při jejich zániku se dostaly do vesmíru a staly se stavebním materiálem nových hvězd a planet.' },
  ],
  facts: [['Kde se hvězdy rodí', 'v mlhovinách z plynu a prachu'], ['Zdroj energie', 'jaderná fúze, vodík na helium'], ['Konec hvězdy jako Slunce', 'rudý obr, pak bílý trpaslík'], ['Konec hmotné hvězdy', 'supernova, pak neutronová hvězda nebo černá díra'], ['Krabí mlhovina', 'zbytek supernovy z roku 1054']],
  sources: [
    ['Stars (NASA)', 'https://science.nasa.gov/universe/stars/'],
    ['Sun: Facts (NASA)', 'https://science.nasa.gov/sun/facts/'],
    ['Hubble\'s Sharpest View of the Orion Nebula (NASA)', 'https://science.nasa.gov/asset/hubble/hubbles-sharpest-view-of-the-orion-nebula/'],
    ['Messier 1, The Crab Nebula (NASA)', 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/'],
    ['The Life Cycles of Stars (NASA Goddard, Imagine the Universe)', 'https://imagine.gsfc.nasa.gov/educators/lifecycles/LC_main3.html'],
    ['Star Types (NASA)', 'https://science.nasa.gov/universe/stars/types/'],
  ],
};
