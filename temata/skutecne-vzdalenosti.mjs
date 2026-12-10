// Místo: skutečné vzdálenosti. Krok = { view, text, run, keep }.
export default {
  slug: 'skutecne-vzdalenosti', published: '2026-12-01', updated: '2026-12-02', ico: '📏', group: 'Slunce a planety', thumb: 3, title: 'Skutečné vzdálenosti: proč modely Sluneční soustavy nejsou v měřítku',
  perex: 'Planety jsou od sebe mnohem dál, než ukazují běžné obrázky a modely. Vnitřní planety obíhají blízko Slunce, vnější jsou od sebe velmi daleko. Kdyby model ukázal vzdálenosti i velikosti ve stejném měřítku, planety by v něm nebyly vidět.',
  sections: [
    { h: 'Astronomická jednotka místo kilometrů', p: [
      'Vzdálenosti ve Sluneční soustavě jsou tak velké, že se v kilometrech špatně představují. Astronomové proto používají astronomickou jednotku, zkráceně au. Je to vzdálenost Země od Slunce, tedy asi 150 milionů km.',
      'Světlu trvá cesta ze Slunce k Zemi asi 8 minut.' ] },
    { h: 'Vnitřní planety u Slunce, vnější daleko od sebe', p: [
      'Čtyři vnitřní planety, Merkur, Venuše, Země a Mars, obíhají blízko Slunce. Nejvzdálenější z nich, Mars, je od Slunce 1,5 au.',
      'Vnější planety jsou mnohem dál. Jupiter obíhá 5,2 au od Slunce, Saturn 9,5 au a Neptun 30 au, tedy asi 4,5 miliardy km. Světlo ze Slunce letí k Jupiteru 43 minut a k Neptunu 4 hodiny. U dráhy Neptunu začíná Kuiperův pás. Jeho hlavní část končí asi 50 au od Slunce.' ] },
    { h: 'Proč modely nejsou v měřítku', p: [
      'Slunce má průměr asi 1,4 milionu km a je asi stokrát širší než Země. Země od něj přitom obíhá asi 150 milionů km daleko. Planety jsou proti vzdálenostem mezi nimi nepatrné.',
      'Model, který by ukázal vzdálenosti i velikosti ve stejném měřítku, by byl skoro prázdný a planety by v něm nebyly vidět. Běžné modely proto planety zvětšují a kreslí je blízko sebe.' ] },
    { h: 'Jak dlouho letí světlo k Měsíci a ke hvězdám', p: [
      'Velké vzdálenosti si můžeš představit podle toho, jak dlouho je letí světlo. Světlo uletí asi 300 000 km za sekundu. Cestu ze Země na Měsíc a zpátky zvládne asi za 3 sekundy. Ze Slunce k Merkuru letí asi 3 minuty. Za hodinu uletí asi miliardu km, tedy asi jedenapůlkrát dál, než je Jupiter od Slunce.',
      'Vzdálenosti ke hvězdám se udávají ve světelných rocích. Světelný rok je vzdálenost, kterou světlo uletí za rok, a odpovídá asi 63 000 au. Nejbližší hvězda, červený trpaslík Proxima Centauri, je asi 4,2 světelného roku daleko. To je asi 265 000 au. Neptun přitom obíhá jen 30 au od Slunce.' ] },
  ],
  steps: [
    { view: 'soustava', run: a => a.kap('slunce-a-planety'), text: 'Tohle je běžný model Sluneční soustavy. Planety jsou zvětšené a blízko sebe, vzdálenosti ani velikosti tu nejsou v měřítku.' },
    { view: 'soustava', keep: true, run: a => a.tap('Země'), text: 'Země obíhá asi 150 milionů km od Slunce. Téhle vzdálenosti se říká astronomická jednotka, zkráceně au. Světlo ji uletí asi za 8 minut.' },
    { view: 'soustava', run: a => { a.kap('okraj-soustavy'); a.near(2.1); }, text: 'Tady jsou vzdálenosti od Slunce ve správném měřítku. Slunce a planety jsou ale zvětšené, jinak by nebyly vidět.' },
    { view: 'soustava', keep: true, run: a => a.near(.28), text: 'Vnitřní planety jsou natěsnané u Slunce, Mars obíhá jen 1,5 au daleko. Jupiter je 5,2 au od Slunce a Saturn 9,5 au.' },
    { view: 'soustava', keep: true, run: a => a.tap('Neptun'), text: 'Neptun obíhá 30 au od Slunce, tedy asi 4,5 miliardy km. Světlo ze Slunce k němu letí 4 hodiny.' },
  ],
  facts: [['1 au', 'vzdálenost Země od Slunce, asi 150 milionů km'], ['Světlo ze Slunce k Zemi', 'asi 8 minut'], ['Mars', '1,5 au'], ['Jupiter', '5,2 au'], ['Neptun', '30 au, asi 4,5 miliardy km'], ['Světlo ze Slunce k Neptunu', '4 hodiny']],
  sources: [
    ['Earth: Facts (NASA)', 'https://science.nasa.gov/earth/facts/'],
    ['Sun: Facts (NASA)', 'https://science.nasa.gov/sun/facts/'],
    ['Mars: Facts (NASA)', 'https://science.nasa.gov/mars/facts/'],
    ['Jupiter: Facts (NASA)', 'https://science.nasa.gov/jupiter/jupiter-facts/'],
    ['Saturn: Facts (NASA)', 'https://science.nasa.gov/saturn/facts/'],
    ['Neptune: Facts (NASA)', 'https://science.nasa.gov/neptune/neptune-facts/'],
    ['Kuiper Belt: Facts (NASA)', 'https://science.nasa.gov/solar-system/kuiper-belt/facts/'],
    ['Basics of Space Flight: The Solar System (NASA)', 'https://science.nasa.gov/learn/basics-of-space-flight/chapter1-1/'],
  ],
};
