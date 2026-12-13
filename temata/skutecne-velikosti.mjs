// Místo: skutečné velikosti planet. Krok = { view, text, run, keep }.
export default {
  slug: 'skutecne-velikosti', published: '2026-11-30', updated: '2026-12-13', ico: '⚖️', group: 'Slunce a planety', thumb: 1, title: 'Jak velké jsou planety doopravdy: srovnání velikostí',
  perex: 'V běžném modelu Sluneční soustavy jsou planety zvětšené, jinak by nebyly vidět. Když je postavíš vedle sebe ve správném poměru, ukáže se, jak malá je Země vedle Jupiteru a jak malý je Jupiter vedle Slunce.',
  sections: [
    { h: 'Kamenné planety', p: [
      'Nejmenší planetou je Merkur, na rovníku měří napříč 4 879 km. Mars má 6 792 km, tedy asi polovinu průměru Země. Venuše je se 12 104 km skoro stejně velká jako Země, která měří 12 756 km.' ] },
    { h: 'Obří planety', p: [
      'Největší planetou je Jupiter. Na rovníku měří 142 984 km, asi jedenáctkrát víc než Země. Saturn má 120 536 km, asi devětkrát víc než Země.',
      'Uran s 51 118 km a Neptun se 49 528 km jsou asi čtyřikrát širší než Země.' ] },
    { h: 'A vedle nich Slunce', p: [
      'Slunce je asi stodevětkrát širší než Země. Do jeho objemu by se vešlo zhruba 1,3 milionu Zemí.' ] },
    { h: 'Dva měsíce jsou větší než planeta Merkur', p: [
      'Největším měsícem Sluneční soustavy je Ganymed, který obíhá kolem Jupiteru. Napříč měří asi 5 260 km. Je tedy větší než planeta Merkur se svými 4 879 km a větší než trpasličí planeta Pluto.',
      'Druhý největší měsíc je Titan, který obíhá kolem Saturnu. Napříč měří asi 5 150 km a Ganymed je větší jen o 2 procenta. I Titan je větší než Merkur. Proti našemu Měsíci je skoro o polovinu širší. Vedle Slunce jsou ale malé i největší planety. Slunce je asi desetkrát širší než Jupiter.' ] },
  ],
  steps: [
    { view: 'soustava', text: 'V modelu jsou planety zvětšené, jinak by nebyly vidět. Jak velké jsou doopravdy jedna vedle druhé?' },
    { view: 'soustava', run: a => a.sizes(), text: 'Takhle vypadají ve správném poměru. Jupiter je asi jedenáctkrát širší než Země, Saturn asi devětkrát.' },
    { view: 'soustava', keep: true, text: 'Nejmenší je Merkur. Mars má asi poloviční průměr oproti Zemi a Venuše je skoro stejně velká jako Země.' },
    { view: 'soustava', keep: true, text: 'A Slunce? Je asi stodevětkrát širší než Země. Vešlo by se do něj zhruba 1,3 milionu Zemí.' },
    { view: 'soustava', run: a => a.sizes(), task: a => a.card('Země'), text: 'Teď ty: najdi mezi planetami Zemi a ťukni na ni.', done: 'To je ona. Vedle Jupiteru je Země malá jako hrášek vedle melounu.' },
  ],
  facts: [['Merkur', '4 879 km'], ['Venuše', '12 104 km'], ['Země', '12 756 km'], ['Mars', '6 792 km'], ['Jupiter', '142 984 km'], ['Saturn', '120 536 km'], ['Uran', '51 118 km'], ['Neptun', '49 528 km'], ['Slunce', 'asi 109krát širší než Země']],
  factsTitle: 'Průměr na rovníku',
  sources: [
    ['Planetary Fact Sheet (NASA NSSDC)', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/'],
    ['Planetary Fact Sheet Notes (NASA NSSDC)', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html'],
    ['Sun: Facts (NASA)', 'https://science.nasa.gov/sun/facts/'],
    ['Sun Fact Sheet (NASA NSSDC)', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html'],
    ['Ganymede: Facts (NASA)', 'https://science.nasa.gov/jupiter/jupiter-moons/ganymede/facts/'],
    ['Titan: Facts (NASA)', 'https://science.nasa.gov/saturn/moons/titan/facts/'],
  ],
};
