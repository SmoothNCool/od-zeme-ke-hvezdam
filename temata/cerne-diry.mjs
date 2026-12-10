// Místo: černé díry. Krok = { view, text, run, keep }.
export default {
  slug: 'cerne-diry', published: '2026-12-01', updated: '2026-12-04', ico: '🕳️', group: 'Galaxie', thumb: 2, title: 'Černé díry: jak vznikají a proč je nevidíme přímo',
  perex: 'Černá díra je obrovské množství hmoty stlačené do velmi malého prostoru. Její gravitace je tak silná, že z jejího blízkého okolí neunikne nic, ani světlo. Sama proto nesvítí a vědci ji poznají jen podle toho, co dělá se svým okolím.',
  sections: [
    { h: 'Co je černá díra', p: [
      'Černá díra je obrovské množství hmoty stlačené do velmi malého prostoru. Její hranici se říká horizont událostí. Není to pevný povrch. V jeho blízkosti je gravitace tak silná, že neunikne nic, ani světlo.',
      'Černá díra světlo nevyzařuje ani neodráží, dalekohledy ji tedy přímo nevidí. Kolem černých děr ale často krouží disk žhavého plynu, který svítí.' ] },
    { h: 'Jak černé díry vznikají z hmotných hvězd', p: [
      'Když hvězdě víc než osmkrát hmotnější než Slunce dojde palivo, její jádro se zhroutí a hvězda vybuchne jako supernova. Z jádra zbude neutronová hvězda, nebo černá díra. Černá díra vznikne, pokud měla hvězda asi dvacetkrát větší hmotnost než Slunce nebo víc.',
      'Krabí mlhovina je pozůstatek supernovy z roku 1054. V jejím středu zůstala neutronová hvězda, ne černá díra.' ] },
    { h: 'Obří černá díra uprostřed Mléčné dráhy a první snímky', p: [
      'Většina velkých galaxií má ve středu obří černou díru. Ta v Mléčné dráze se jmenuje Sagittarius A*, má hmotnost asi 4 miliony Sluncí a leží asi 26 000 až 27 000 světelných let od Země.',
      'První snímek černé díry zveřejnili vědci 10. dubna 2019. Ukazuje tmavý stín a jasný prstenec kolem černé díry v galaxii M87. Galaxie je 55 milionů světelných let daleko a její černá díra má hmotnost 6,5 miliardy Sluncí. Snímek Sagittaria A* následoval 12. května 2022. Oba pořídil Event Horizon Telescope, který propojil osm radioteleskopů po celé Zemi.' ] },
    { h: 'Černá díra není vesmírný vysavač', p: [
      'Černé díry okolní hmotu nenasávají. Z dostatečné dálky působí jejich gravitace stejně jako gravitace jiného tělesa se stejnou hmotností. Kdyby Slunce nahradila černá díra se stejnou hmotností, ve Sluneční soustavě by se hodně ochladilo, ale planety by zůstaly na svých drahách.',
      'Jinak je to těsně u černé díry. Hmotu, která se dostane příliš blízko, gravitace v jednom směru stlačuje a ve druhém natahuje. Hmota pak připomíná nudli. Vědci tomu opravdu říkají špagetifikace. Hmotná tělesa, která se pohybují se zrychlením, navíc rozvlní prostoročas. Těmto vlnám se říká gravitační vlny a některé z nich umějí vědci zachytit detektory.' ] },
  ],
  steps: [
    { view: 'galaxie', text: 'Tohle je model Mléčné dráhy. Vědci odhadují, že se v ní skrývá až 100 milionů černých děr. V modelu žádnou neuvidíš, černé díry nesvítí.' },
    { view: 'galaxie', run: a => a.tap('Krabí mlhovina'), text: 'Hmotná hvězda končí výbuchem supernovy. Po supernově v Krabí mlhovině zbyla neutronová hvězda. Z hvězd asi dvacetkrát hmotnějších než Slunce vznikne černá díra.' },
    { view: 'galaxie', run: a => a.tap('Střed galaxie'), text: 'Uprostřed Mléčné dráhy leží obří černá díra Sagittarius A*. Má hmotnost asi 4 miliony Sluncí a od Země je asi 26 000 až 27 000 světelných let.' },
    { view: 'galaxie', keep: true, text: 'Černá díra sama je úplně tmavá. Vědci o ní vědí díky hvězdám, které kolem středu galaxie obíhají, a díky svítícímu plynu v jejím okolí.' },
    { view: 'galaxie', keep: true, text: 'Na snímku z roku 2022, který najdeš v článku, je tmavý stín a kolem něj jasný prstenec. Střed galaxie v modelu je jen ilustrační, takhle podrobně ho nezobrazuje.' },
  ],
  facts: [['Vznik černé díry', 'z hvězd asi 20krát hmotnějších než Slunce a víc'], ['Sagittarius A*', 'asi 4 miliony hmotností Slunce'], ['Vzdálenost Sagittaria A*', 'asi 26 000 až 27 000 světelných let'], ['První snímek černé díry', 'M87*, 10. dubna 2019'], ['Snímek Sagittaria A*', '12. května 2022'], ['Černá díra v M87', '6,5 miliardy hmotností Slunce, 55 milionů světelných let']],
  sources: [
    ['Black Holes (NASA)', 'https://science.nasa.gov/universe/black-holes/'],
    ['Black Hole Types (NASA)', 'https://science.nasa.gov/universe/black-holes/types/'],
    ['Stars (NASA)', 'https://science.nasa.gov/universe/stars/'],
    ['Astronomers Capture First Image of a Black Hole (ESO)', 'https://www.eso.org/public/news/eso1907/'],
    ['Astronomers reveal first image of the black hole at the heart of our galaxy (ESO)', 'https://www.eso.org/public/news/eso2208-eht-mw/'],
    ['Messier 1, The Crab Nebula (NASA Hubble)', 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/'],
  ],
};
