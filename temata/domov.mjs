// Příběh kapitoly 1, Domov. Krok = { view, text, run, keep }. thumb = číslo kroku, ze kterého se fotí náhled.
export default {
  slug: 'domov', published: '2026-11-29', updated: '2026-12-02', ico: '🌍', group: 'Domov', kap: 1, thumb: 0, title: 'Planeta Země: náš domov ve vesmíru',
  perex: 'Země je třetí planeta od Slunce a jediné místo ve vesmíru, o kterém víme, že na něm je život. Kolem své osy se otočí zhruba jednou za 24 hodin a Slunce oběhne za rok. Většinu jejího povrchu pokrývá oceán.',
  sections: [
    { h: 'Jak je Země velká a jak daleko je od Slunce', p: [
      'Země je pátá největší planeta Sluneční soustavy a největší z těch kamenných. Na rovníku měří napříč 12 756 km.',
      'Od Slunce je průměrně asi 150 milionů km daleko. Sluneční světlo tu vzdálenost uletí přibližně za 8 minut.' ] },
    { h: 'Proč se střídá den a noc a roční období', p: [
      'Země se otáčí kolem své osy. Na straně přivrácené ke Slunci je den, na odvrácené noc. Jedna otočka vůči Slunci trvá 24 hodin.',
      'Země oběhne Slunce za 365 a čtvrt dne. Její osa je přitom nakloněná o 23,4 stupně a míří pořád stejným směrem, proto se během roku střídají roční období.' ] },
    { h: 'Modrá planeta', p: [
      'Asi 71 % povrchu Země pokrývá oceán. Vzduch tvoří ze 78 % dusík a z 21 % kyslík.' ] },
    { h: 'Magnetické pole Země a Měsíc jako pomocník', p: [
      'Země má magnetické pole. Vzniká díky rychlému otáčení planety a roztavenému železu a niklu v jejím jádru. Díky němu střelka kompasu ukazuje k severu. Částice slunečního větru, které se v poli zachytí, se nad magnetickými póly srážejí s molekulami vzduchu. Ty se rozzáří a vznikne polární záře.',
      'Magnetické pole se umí i přepólovat. Podle záznamu v horninách se to stává průměrně asi jednou za 300 000 let, ale velmi nepravidelně. Pokud víme, životu na Zemi to neškodí. Zemi pomáhá také Měsíc. Tlumí kolísání zemské osy a podnebí se díky tomu po tisíce let mění méně.' ] },
  ],
  steps: [
    { view: 'zeme', still: true, run: a => a.dayside(), text: 'Tohle je domov. Země je třetí planeta od Slunce a jediné místo ve vesmíru, o kterém víme, že na něm je život.' },
    { view: 'zeme', keep: true, still: true, run: a => a.speed(3), text: 'Kolem své osy se otočí zhruba jednou za 24 hodin. Na straně přivrácené ke Slunci je den, na odvrácené svítí do noci města.' },
    { view: 'rok', run: a => a.speed(5), text: 'Země oběhne Slunce za 365 a čtvrt dne. Její osa je nakloněná o 23,4 stupně, a proto se střídají roční období.' },
    { view: 'mapa', text: 'Asi 71 % povrchu pokrývá oceán. Až průvodce skončí, ťukni si na mapě na kterýkoli stát, město, horu nebo moře.' },
  ],
  facts: [['Pořadí od Slunce', 'třetí planeta'], ['Průměr na rovníku', '12 756 km'], ['Vzdálenost od Slunce', 'průměrně asi 150 milionů km'], ['Oběh kolem Slunce', '365 a čtvrt dne'], ['Sklon osy', '23,4°'], ['Oceán', 'asi 71 % povrchu']],
  sources: [
    ['Facts About Earth (NASA)', 'https://science.nasa.gov/earth/facts/'],
    ['Earth Fact Sheet (NASA NSSDC)', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html'],
    ['How much water is in the ocean? (NOAA)', 'https://oceanservice.noaa.gov/facts/oceanwater.html'],
    ['Sun: Facts (NASA)', 'https://science.nasa.gov/sun/facts/'],
    ['What Causes the Seasons? (NASA Space Place)', 'https://spaceplace.nasa.gov/seasons/en/'],
  ],
};
