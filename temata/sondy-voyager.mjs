// Místo: sondy Voyager. Krok = { view, text, run, keep }.
export default {
  slug: 'sondy-voyager', published: '2026-11-30', updated: '2026-12-02', ico: '📡', group: 'Slunce a planety', thumb: 1, title: 'Sondy Voyager: nejvzdálenější lidské výtvory',
  perex: 'Dvě sondy Voyager odstartovaly v roce 1977 k obřím planetám. Dnes jsou obě v mezihvězdném prostoru a Voyager 1 je nejvzdálenějším předmětem, jaký kdy lidé vyrobili.',
  sections: [
    { h: 'Cesta k obřím planetám', p: [
      'Voyager 2 odstartoval 20. srpna 1977, Voyager 1 o šestnáct dní později, 5. září 1977. Voyager 1 letěl rychlejší dráhou, a proto k Jupiteru dorazil dřív.',
      'Obě sondy prozkoumaly Jupiter a Saturn. Voyager 2 pak pokračoval k Uranu, kolem kterého proletěl v roce 1986, a k Neptunu, kam dorazil v roce 1989. Dodnes je jedinou sondou, která tyto dvě planety navštívila.' ] },
    { h: 'Za hranicí slunečního větru', p: [
      'Voyager 1 v srpnu 2012 opustil heliosféru, bublinu, kterou kolem Slunce vytváří sluneční vítr, a jako první lidský výtvor vstoupil do mezihvězdného prostoru. Voyager 2 ho následoval v listopadu 2018.',
      'Sluneční soustavu jako celek ale sondy neopustily. K vnitřnímu okraji Oortova oblaku doletí Voyager 1 asi za 300 let.' ] },
    { h: 'Zlatá deska', p: [
      'Každá ze sond nese pozlacenou měděnou desku se zvuky a obrázky ze Země. Jsou na ní pozdravy v 55 jazycích, hudba různých kultur a zvuky přírody. Je to vzkaz pro případ, že by sondu jednou někdo našel.' ] },
    { h: 'Počítač slabší než mobil a cesta k dalším hvězdám', p: [
      'Počítače sond Voyager zvládnou asi 8 000 instrukcí za sekundu. Chytrý telefon z roku 2013 jich zvládl přes 14 miliard. Elektřinu sondám dodávají generátory, které mění teplo z rozpadu plutonia na proud. Každý rok dají o 4 watty méně. Tým proto musel přístroje a topení na sondách jedno po druhém vypínat.',
      'Voyager 1 se každý rok vzdálí od Slunce asi o 3,5násobek vzdálenosti Země od Slunce. Dne 14. února 1990 otočil kamery zpátky ke Slunci a pořídil první „portrét“ Sluneční soustavy zvenčí. V roce 40 272 proletí 1,7 světelného roku od nenápadné hvězdy v souhvězdí Malého medvěda.' ] },
  ],
  steps: [
    { view: 'soustava', run: a => a.tap('Voyager 1'), text: 'Sondy Voyager 1 a 2 odstartovaly v roce 1977. V modelu stojí hned za Kuiperovým pásem, ve skutečnosti jsou mnohem dál.' },
    { view: 'soustava', run: a => a.tap('Voyager 2'), text: 'Obě prozkoumaly Jupiter a Saturn. Voyager 2 je dodnes jedinou sondou, která navštívila Uran a Neptun.' },
    { view: 'soustava', keep: true, text: 'Voyager 1 v srpnu 2012 opustil bublinu slunečního větru a vstoupil do mezihvězdného prostoru. Voyager 2 ho následoval v listopadu 2018.' },
    { view: 'soustava', keep: true, text: 'Každá nese zlatou desku se zvuky a obrázky ze Země, vzkaz pro případného nálezce.' },
  ],
  facts: [['Start Voyageru 2', '20. srpna 1977'], ['Start Voyageru 1', '5. září 1977'], ['Voyager 2 u Uranu', '1986'], ['Voyager 2 u Neptunu', '1989'], ['Voyager 1 v mezihvězdném prostoru', 'od srpna 2012'], ['Voyager 2 v mezihvězdném prostoru', 'od listopadu 2018'], ['Zlatá deska', 'pozdravy v 55 jazycích']],
  sources: [
    ['Voyager 1 (NASA)', 'https://science.nasa.gov/mission/voyager/voyager-1/'],
    ['Voyager 2 (NASA)', 'https://science.nasa.gov/mission/voyager/voyager-2/'],
    ['Voyager: Interstellar Mission (NASA)', 'https://science.nasa.gov/mission/voyager/interstellar-mission/'],
    ['Voyager: Frequently Asked Questions (NASA)', 'https://science.nasa.gov/mission/voyager/frequently-asked-questions/'],
    ['Golden Record Overview (NASA)', 'https://science.nasa.gov/mission/voyager/voyager-golden-record-overview/'],
    ['Voyager Fact Sheet (NASA)', 'https://science.nasa.gov/mission/voyager/fact-sheet/'],
  ],
};
