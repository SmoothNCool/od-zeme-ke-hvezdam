// Místo: Polárka. Krok = { view, text, run, keep }.
export default {
  slug: 'polarka', published: '2026-11-30', updated: '2026-12-02', ico: '🧭', group: 'Noční obloha', thumb: 1, title: 'Polárka: jak ji najít a proč ukazuje sever',
  perex: 'Polárka je hvězda, která na obloze skoro nemění místo. Leží téměř přesně nad severním pólem Země, takže ukazuje sever. Není to nejjasnější hvězda oblohy, jak si lidé často myslí, ale dá se snadno najít podle Velkého vozu.',
  sections: [
    { h: 'Proč Polárka stojí na místě', p: [
      'Země se otáčí kolem své osy, a proto se nám zdá, že hvězdy během noci krouží po obloze. Osa Země míří na severu skoro přesně k Polárce. Polárka proto zůstává skoro na místě a ostatní hvězdy kolem ní zdánlivě krouží.',
      'Kdo se dívá k Polárce, dívá se na sever.' ] },
    { h: 'Jak Polárku najít', p: [
      'Najdi na obloze Velký vůz, skupinu jasných hvězd ve tvaru vozu s ojí. Dvě hvězdy na zadní straně vozu ukazují směrem k Polárce.',
      'Polárka je poslední hvězdou oje Malého vozu, který je součástí souhvězdí Malé medvědice.' ] },
    { h: 'Není nejjasnější a nebude polárkou navždy', p: [
      'Polárka není nejjasnější hvězdou noční oblohy. Tou je Sirius.',
      'Zemská osa se navíc velmi pomalu stáčí jako osa roztočené káči, jedno otočení jí trvá asi 26 000 let. Za tisíce let proto bude sever ukazovat jiná hvězda. Asi za 12 000 let to bude jasná Vega.' ] },
    { h: 'Polárka jsou ve skutečnosti tři hvězdy', p: [
      'Polárka vypadá jako jedna hvězda, ale je to soustava tří hvězd. Jednoho průvodce snadno ukáže i malý dalekohled. Druhý je tak blízko hlavní hvězdy, že ho poprvé vyfotografoval až Hubbleův vesmírný dalekohled. Soustava je od nás asi 430 světelných let daleko.',
      'Hlavní hvězda patří mezi cefeidy, tedy hvězdy, které pravidelně mění jasnost. Ze všech cefeid je k nám Polárka nejblíž. Podle změn jasnosti cefeid astronomové měří vzdálenosti galaxií. Na jižní polokouli žádná jasná hvězda jih neukazuje. Směr se tam hledá třeba podle souhvězdí Jižního kříže.' ] },
  ],
  steps: [
    { view: 'obloha', run: a => { a.night(); a.north(); }, text: 'Během noci hvězdy krouží po obloze. Jedna ale zůstává skoro na místě.' },
    { view: 'obloha', keep: true, run: a => { a.north(); a.tap('Polárka'); }, text: 'Je to Polárka. Leží téměř přesně nad severním pólem Země, a proto ukazuje sever.' },
    { view: 'obloha', keep: true, run: a => a.speed(3), text: 'Ostatní hvězdy kolem ní zdánlivě krouží, protože se Země otáčí kolem své osy.' },
    { view: 'obloha', run: a => { a.night(); a.north(); }, text: 'Polárku najdeš podle Velkého vozu. Dvě hvězdy na zadní straně vozu míří přímo k ní. Nejjasnější hvězdou oblohy ale není, tou je Sirius.' },
  ],
  facts: [['Co ukazuje', 'sever'], ['Souhvězdí', 'Malá medvědice'], ['Jak ji najít', 'podle dvou zadních hvězd Velkého vozu'], ['Nejjasnější hvězda noční oblohy', 'Sirius, ne Polárka'], ['Stáčení zemské osy', 'jedno otočení asi za 26 000 let']],
  sources: [
    ['What is the North Star and How Do You Find It? (NASA)', 'https://science.nasa.gov/solar-system/skywatching/night-sky-network/what-is-the-north-star-and-how-do-you-find-it/'],
    ['Skywatching FAQ (NASA)', 'https://science.nasa.gov/skywatching/faq/'],
    ['There\'s More to the North Star Than Meets the Eye (NASA)', 'https://science.nasa.gov/missions/hubble/theres-more-to-the-north-star-than-meets-the-eye/'],
  ],
};
