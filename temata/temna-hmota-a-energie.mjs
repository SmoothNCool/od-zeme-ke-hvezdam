// Místo: temná hmota a temná energie. Krok = { view, text, run, keep }.
export default {
  slug: 'temna-hmota-a-energie', published: '2026-12-01', updated: '2026-12-13', ico: '🌑', group: 'Vesmír', thumb: 1, title: 'Temná hmota a temná energie: z čeho je vesmír',
  perex: 'Hvězdy, planety i lidé jsou z běžné hmoty a ta tvoří jen asi 5 % vesmíru. Asi 27 % připadá na temnou hmotu a asi 68 % na temnou energii. Ani jednu z nich nevidíme, poznáme je jen podle toho, co dělají s galaxiemi a s rozpínáním vesmíru.',
  sections: [
    { h: 'Z čeho se vesmír skládá', p: [
      'Všechno, co vidíš, tedy hvězdy, planety, plyn i prach, je běžná hmota. Podle odhadů vědců tvoří jen asi 5 % vesmíru. Asi 27 % je temná hmota a asi 68 % temná energie.',
      'Temná hmota nemá tmavou barvu. Říká se jí tak, protože světlo nevyzařuje, nepohlcuje ani neodráží. Dalekohledem ji proto vidět nejde.' ] },
    { h: 'Podle čeho o temné hmotě víme', p: [
      'V roce 1933 si astronom Fritz Zwicky všiml, že se galaxie v jedné kupě galaxií pohybují příliš rychle. Gravitace hmoty, kterou v kupě viděl, by na to nestačila. V 70. letech 20. století zjistila Vera Rubinová totéž u hvězd na okrajích spirálních galaxií. Na místě je muselo držet velké množství hmoty, která není vidět.',
      'Temná hmota se prozradí i jinak. Její gravitace ohýbá světlo vzdálených galaxií. Tomu jevu se říká gravitační čočka.' ] },
    { h: 'Temná energie a zrychlené rozpínání', p: [
      'Vědci dřív čekali, že gravitace bude rozpínání vesmíru postupně brzdit. V roce 1998 ale dva týmy astronomů pozorovaly vzdálené supernovy a zjistily opak. Rozpínání se zrychluje. Vedoucí týmů Adam Riess, Saul Perlmutter a Brian Schmidt za to v roce 2011 dostali Nobelovu cenu za fyziku.',
      'Příčině zrychlování se říká temná energie. Co to je, vědci nevědí. Nevědí ani, z čeho je temná hmota. Navrhli několik druhů částic, které by ji mohly tvořit, ale podle NASA se žádnou z nich nepodařilo potvrdit.' ] },
    { h: 'Srážka kup galaxií, která temnou hmotu prozradila', p: [
      'Asi 3,8 miliardy světelných let od Země se srazily dvě velké kupy galaxií. Vznikla z nich kupa, které se říká Střela. Vědci ji zkoumali v roce 2006. Horký plyn z běžné hmoty v ní zachytila rentgenová observatoř Chandra. Gravitační čočka ale ukázala, že většina hmoty kupy je rozložená jinak než tento plyn.',
      'Podle vědců je tou hmotou nejspíš temná hmota. NASA řadí Střelu mezi nejzřetelnější přímé doklady temné hmoty. Na temnou hmotu a temnou energii se zaměřuje i dalekohled Euclid Evropské kosmické agentury. Odstartoval 1. července 2023 a jeho úkolem je vytvořit trojrozměrnou mapu vesmíru.' ] },
  ],
  steps: [
    { view: 'vesmir', run: a => { a.kap('vesmir'); a.near(1.6); }, text: 'Tohle je dnešní vesmír. Všechno, co v něm svítí, je běžná hmota a ta tvoří jen asi 5 % vesmíru.' },
    { view: 'vesmir', keep: true, run: a => a.near(1.1), text: 'V téhle scéně jsou galaxie seřazené do kosmické pavučiny. Podle vědců uspořádává galaxie ve velkém měřítku temná hmota. Tvar pavučiny v modelu je ilustrační.' },
    { view: 'vesmir', keep: true, text: 'Temnou hmotu nevidíme. Hvězdy na okrajích spirálních galaxií se ale pohybují tak rychle, že je musí držet gravitace hmoty, která není vidět.' },
    { view: 'vesmir', keep: true, text: 'V roce 1998 astronomové zjistili, že se rozpínání vesmíru zrychluje. Příčině říkají temná energie a připadá na ni asi 68 % vesmíru.' },
    { view: 'vesmir', keep: true, text: 'Co je temná hmota a co temná energie, vědci nevědí.' },
  ],
  facts: [['Běžná hmota', 'asi 5 % vesmíru'], ['Temná hmota', 'asi 27 % vesmíru'], ['Temná energie', 'asi 68 % vesmíru'], ['První stopa temné hmoty', '1933, Fritz Zwicky'], ['Objev zrychleného rozpínání', '1998, pozorování supernov'], ['Nobelova cena za objev', '2011']],
  sources: [
    ['Dark Matter and Dark Energy (NASA)', 'https://science.nasa.gov/universe/dark-matter-dark-energy/'],
    ['Dark Matter (NASA)', 'https://science.nasa.gov/dark-matter/'],
    ['Dark Energy (NASA)', 'https://science.nasa.gov/dark-energy/'],
    ['Planck reveals an almost perfect Universe (ESA)', 'https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_reveals_an_almost_perfect_Universe'],
    ['Euclid (NASA)', 'https://science.nasa.gov/mission/euclid/'],
  ],
};
