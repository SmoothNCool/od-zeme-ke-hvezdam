// Příběh kapitoly 5, Měsíc. Krok = { view, text, run, keep }.
export default {
  slug: 'mesic', published: '2026-11-29', updated: '2026-12-03', ico: '🌙', group: 'Měsíc', kap: 6, thumb: 0, title: 'Měsíc: nejbližší soused Země',
  perex: 'Měsíc je jediná přirozená družice Země a jediné cizí těleso, na kterém stáli lidé. Je od nás průměrně 384 400 km daleko a k Zemi má obrácenou stále stejnou stranu.',
  sections: [
    { h: 'Jak je Měsíc daleko a jak je velký', p: [
      'Měsíc je od Země průměrně 384 400 km. Mezi obě tělesa by se vešlo asi třicet Zemí vedle sebe.',
      'Jeho poloměr je asi 1 740 km. Napříč tak měří méně než třetinu Země.' ] },
    { h: 'Proč vidíme stále stejnou stranu', p: [
      'Měsíc oběhne Zemi asi za 27 dní a za stejnou dobu se jednou otočí kolem své osy. Proto je k nám obrácený pořád stejnou stranou.' ] },
    { h: 'Jak Měsíc vznikl a kdo na něm byl', p: [
      'Měsíc nejspíš vznikl před zhruba 4,5 miliardy let. Do mladé Země tehdy narazilo těleso velké asi jako Mars a z vyvržených trosek se Měsíc poskládal.',
      'Po jeho povrchu chodilo dvanáct lidí. Všichni tam přistáli při letech Apollo v letech 1969 až 1972.' ] },
    { h: 'Proč je v moři příliv a odliv', p: [
      'Měsíc svou gravitací přitahuje celou Zemi i vodu v oceánech. Voda se proto vzdouvá na straně, která je k Měsíci nejblíž, a také na straně, která je od něj nejdál. Kde je voda vzdutá, tam je příliv. Většina pobřeží má každý den dva přílivy a dva odlivy. Od jednoho přílivu k dalšímu uběhne něco přes 12 hodin.',
      'Vodu přitahuje i Slunce. Jeho síla, která zvedá příliv, je ale o něco menší než polovina síly Měsíce. Při úplňku a při novu jsou Slunce, Měsíc a Země v jedné řadě a přílivy jsou mimořádně vysoké. Kolem první a poslední čtvrti jsou mírnější. Gravitace Měsíce nepatrně mění i tvar pevné Země a vědecké přístroje to dokážou změřit.' ] },
  ],
  steps: [
    { view: 'mesic', text: 'Měsíc je od Země průměrně 384 400 km. Vešlo by se mezi ně asi třicet Zemí vedle sebe. V modelu je kvůli přehlednosti blíž.' },
    { view: 'mesic', keep: true, still: true, run: a => a.speed(4), text: 'Zemi oběhne asi za 27 dní a za stejnou dobu se jednou otočí. Proto vidíme pořád stejnou stranu.' },
    { view: 'mesic', still: true, run: a => a.moon(), text: 'Nejspíš vznikl před 4,5 miliardy let, když do mladé Země narazilo těleso velké asi jako Mars.' },
    { view: 'mesic', keep: true, still: true, text: 'Po jeho povrchu chodilo dvanáct lidí, všichni při letech Apollo v letech 1969 až 1972.' },
  ],
  facts: [['Vzdálenost od Země', 'průměrně 384 400 km'], ['Poloměr', 'asi 1 740 km'], ['Oběh kolem Země', 'asi 27 dní'], ['Stáří', 'asi 4,5 miliardy let'], ['Lidé na povrchu', '12, v letech 1969 až 1972']],
  sources: [
    ['Moon: Facts (NASA)', 'https://science.nasa.gov/moon/facts/'],
    ['Moon Formation (NASA)', 'https://science.nasa.gov/moon/formation/'],
    ['Moonwalkers (NASA)', 'https://science.nasa.gov/moon/who-has-walked-on-the-moon/'],
    ['Moon Exploration (NASA)', 'https://science.nasa.gov/moon/exploration/'],
    ['Moon Fact Sheet (NASA NSSDC)', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html'],
    ['Tides (NASA)', 'https://science.nasa.gov/moon/tides/'],
  ],
};
