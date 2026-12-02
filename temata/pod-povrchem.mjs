// Příběh kapitoly 2, Pod povrchem a nad hlavou. Krok = { view, text, run, keep }.
export default {
  slug: 'pod-povrchem', ico: '🌋', group: 'Pod povrchem a nad hlavou', kap: 2, thumb: 1, title: 'Nitro Země a vrstvy atmosféry: řez od jádra do vesmíru',
  perex: 'Pod nohama máme tenkou kůru, pod ní horký plášť a uprostřed jádro ze železa a niklu. Nad hlavou je pět vrstev atmosféry, od troposféry s počasím až po exosféru, která plynule přechází do vesmíru.',
  sections: [
    { h: 'Z čeho se skládá nitro Země', p: [
      'Země má čtyři hlavní vrstvy. Uprostřed je vnitřní jádro, pevná koule ze železa a niklu o poloměru asi 1 221 km. Teplota v něm dosahuje až 5 400 °C.',
      'Kolem něj je vnější jádro, asi 2 300 km silná vrstva tekutého železa a niklu. Nad ním leží plášť, silný asi 2 900 km. Je to nejmohutnější vrstva, horká a vazká hornina.',
      'Na povrchu je kůra. Pod pevninou je silná průměrně asi 30 km, pod oceány jen asi 5 km.' ] },
    { h: 'Pět vrstev atmosféry', p: [
      'Nejníž je troposféra, sahá průměrně do výšky asi 12 km a odehrává se v ní skoro všechno počasí. Nad ní je stratosféra do výšky asi 50 km s ozonovou vrstvou, která pohlcuje ultrafialové záření ze Slunce.',
      'V mezosféře, do výšky asi 85 km, shoří většina meteorů. V termosféře, do výšky asi 600 km, svítí polární záře a obíhá tu Mezinárodní vesmírná stanice. Nejvýš je exosféra, která postupně přechází do vesmíru.',
      'Hranice vrstev nejsou ostré a zdroje je uvádějí mírně odlišně.' ] },
    { h: 'Jak víme, co je uvnitř Země', p: [
      'Střed Země leží asi 6 400 km pod našima nohama. Nitro Země známe jen z nepřímých důkazů. Vědci zkoumají horniny a minerály, seismické vlny, teplo proudící z nitra, zemskou tíži a magnetické pole. Zemi také porovnávají s jinými planetami, s meteority, se Sluncem a s dalšími hvězdami.',
      'Hodně prozradily seismické vlny. Dva jejich druhy se chovají odlišně. Vlny, kterým se říká P, procházejí pevnou i tekutou látkou. Vlny, kterým se říká S, tekutinou neprojdou. Právě pozorováním seismických vln vědci zjistili, že vnější jádro Země je tekuté.' ] },
  ],
  steps: [
    { view: 'rez', text: 'Tohle je řez Zemí od středu až na okraj atmosféry. Výseč není v měřítku, kůra a vzduch by jinak nebyly vidět.' },
    { view: 'rez', run: a => a.tap('Vnitřní jádro\npoloměr asi 1 221 km'), text: 'Uprostřed je pevné jádro ze železa a niklu. Je v něm až 5 400 °C.' },
    { view: 'rez', run: a => a.tap('Plášť\nasi 2 900 km silný'), text: 'Nejvíc místa zabírá plášť, silný asi 2 900 km. Je to horká a vazká hornina.' },
    { view: 'rez', run: a => a.cut(), text: 'Kůra, po které chodíme, je proti tomu tenká slupka. Pod oceány má jen asi 5 km, pod pevninou průměrně 30 km.' },
    { view: 'rez', run: a => a.tap('Troposféra\n0 až 12 km'), text: 'Nad hlavou máme vzduch. V nejnižší vrstvě, troposféře, se odehrává skoro všechno počasí.' },
    { view: 'rez', run: a => a.tap('Termosféra\n85 až 600 km'), text: 'Vysoko v termosféře svítí polární záře a obíhá tu Mezinárodní vesmírná stanice.' },
  ],
  facts: [['Vnitřní jádro', 'pevné, poloměr asi 1 221 km'], ['Teplota v jádru', 'až 5 400 °C'], ['Vnější jádro', 'tekuté, asi 2 300 km silné'], ['Plášť', 'asi 2 900 km silný'], ['Kůra', 'asi 5 km pod oceány, průměrně 30 km pod pevninou'], ['Vrstvy atmosféry', 'troposféra, stratosféra, mezosféra, termosféra, exosféra']],
  sources: [
    ['Facts About Earth (NASA)', 'https://science.nasa.gov/earth/facts/'],
    ['Earth\'s Atmosphere: A Multi-layered Cake (NASA)', 'https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/'],
    ['Layers of the Atmosphere (NOAA)', 'https://www.noaa.gov/jetstream/atmosphere/layers-of-atmosphere'],
    ['The Interior of the Earth (USGS, přehled publikace)', 'https://www.usgs.gov/publications/interior-earth'],
    ['P-wave and S-wave paths through the earth (USGS)', 'https://www.usgs.gov/media/images/p-wave-and-s-wave-paths-through-earth'],
  ],
};
