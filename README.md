# Od Země ke hvězdám

Interaktivní 3D atlas Země a vesmíru. Začal jako model pro pětiletého kluka, který se hodně ptá, jak funguje den a noc, Měsíc a planety. Dnes je to encyklopedie pro děti i dospělé: podrobná mapa světa, údaje o státech, články z Wikipedie, kvízy a živá data.

## Co umí

- **Témata**: katalog průvodců po jednotlivých jevech (ikona knihy vpravo, adresa `/temata/`). Téma má vlastní stránku s článkem, fakty a zdroji a průvodce, který krok za krokem provede 3D modelem napříč měřítky. První témata: prohlídka Sluneční soustavy a polární záře.
- **Úvod a prohlídka**: úvodní obrazovka a samočinná prohlídka s titulky, která proletí od Země přes Saturn a Mléčnou dráhu až ke kosmické pavučině galaxií a skončí pod noční oblohou. Adresa drží aktuální pohled (`#obloha`, `#mapa`, `#soustava`…), takže jde poslat odkaz na konkrétní místo.
- **Vzhled vesmíru**: pozadí je skutečné panorama Mléčné dráhy natočené podle souřadnic, Slunce má živý povrch a korónu, Saturn vrhá stín na prstence, galaxie ve vesmíru tvoří vlákna a kupy.
- **Země a Měsíc**: den a noc podle skutečného času, Měsíc s fázemi, zatmění Slunce a Měsíce, vesmírná stanice ve skutečné poloze. Roční období jsou vrstva přímo na Zemi: rovník, obratníky, polární kruhy a místo, kde je Slunce v nadhlavníku.
- **Vrstvy**: tlačítko ☰ zapíná a vypíná, co je vidět. Na mapě jména států, města, regiony, řeky, hory a moře, na Zemi oblačnost a roční období, na obloze čáry a jména souhvězdí, v soustavě dráhy.
- **Mapa světa**: zeměkoule s politickou a přírodní mapou (přírodní zblízka ze satelitních snímků Sentinel-2 se stínovaným reliéfem, přiblížení až na desítky metrů), 255 území z dat 1:10 milionů, hranice tisíců krajů a regionů, přes 25 000 měst, řeky, jezera, moře, zálivy, ostrovy, pohoří a vrcholy s výškou. Jmenovek je přes 30 000 a přibývají s přiblížením.
- **Encyklopedie**: karta státu s vlajkou, hlavním městem, počtem obyvatel a rozlohou včetně pořadí na světě, hustotou zalidnění, měnou, jazyky, nejvyšší horou, nadějí dožití, sousedy a srovnáním s Českem. Ke státům, městům, horám, řekám, planetám i souhvězdím se načítá úvod článku a obrázek z české Wikipedie.
- **Hledání**: lupa nebo klávesa `/` hledá ve 30 000 jménech (státy, města, hory, řeky, planety, měsíce, souhvězdí) a doletí na místo.
- **Tematické mapy**: státy obarvené podle počtu obyvatel, hustoty zalidnění, naděje dožití, indexu lidského rozvoje, strany, po které se jezdí, přístupu k moři a členství v EU a NATO.
- **Zeměpisný kvíz**: najdi stát na mapě, poznej stát podle tvaru, poznej vlajku, hlavní města. Celý svět nebo jeden světadíl, deset otázek na kolo.
- **Vrstvy mapy**: den a noc s rozsvícenými městy a místem, kde je Slunce v nadhlavníku, skutečná časová pásma s aktuálním časem, podnebné pásy, kde žijí lidé, mořské proudy, 1 209 sopek se Smithsonian GVP a poloha vesmírné stanice právě teď.
- **Hory ve 3D**: v panelu vrstev přepínač 3D terén zvedne terén z výškového modelu, nakloní kameru k obzoru a jde otáčet (klávesy Q a E).
- **Vesmír navíc**: Kuiperův pás, komety, které občas proletí kolem Slunce, padající hvězdy na noční obloze, sondy Voyager 1, Voyager 2 a New Horizons na cestě ze soustavy, časová osa dobývání vesmíru od Sputniku po Artemis II, exoplanety s údaji z archivu NASA.
- **Živá Země**: zemětřesení za posledních 30 dní z USGS a hranice tektonických desek. Rekordy Země, od Mount Everestu po Marianský příkop.
- **Vrstvy Země**: řez od jádra přes plášť a kůru po pět vrstev atmosféry, s hloubkami a výškami a kartou ke každé vrstvě.
- **Obloha jako venku**: silueta krajiny na obzoru, denní obloha s červánky při východu a západu, Měsíc se skutečnou fází a pás Mléčné dráhy.
- **Obloha**: hvězdná obloha nad Českem ve zvoleném čase, všech 88 souhvězdí s českými jmény, Slunce, Měsíc a planety. Přepínač Noc a Den, úkazy na vyžádání (Perseidy, Geminidy, Leonidy z radiantu, jasná kometa, polární záře, družice a vlaky Starlinku) a padající hvězdy.
- **Mléčná dráha a vesmír**: střed galaxie, mlhoviny a hvězdokupy na skutečných místech, kroužek známých exoplanet, Místní skupina galaxií zhruba v měřítku, dějiny vesmíru od Velkého třesku.
- **Sluneční soustava**: planety na skutečných místech, jejich měsíce, kometa, pás asteroidů, skutečné velikosti vedle sebe, hra „Najdi planetu“.
- U každého tělesa je krátké povídání a panel s fakty, povídání umí přečíst nahlas.
- Čas běží od skutečného času po „1 s = 1 rok“, datum a hodiny jsou pro Česko.

Živě běží na **https://vesmir.pages.dev**.

## Témata

Téma je modul `temata/<slug>.mjs` (titulek, perex, text, fakta, zdroje a kroky průvodce). Aplikace ho stáhne, až když ho někdo otevře. Stránky pro vyhledávače se z modulů generují:

```
node nastroje/stranky.mjs
```

Skript zapíše `temata/<slug>/index.html`, `temata/index.html`, `temata/seznam.json` a `sitemap.xml`. Spouští se po každé změně tématu nebo `index.html`, výstup se commituje. Test hlídá, že je aktuální. Každé téma musí mít zdroje a před vydáním projít nezávislým ověřením faktů.

## Nasazení

Cloudflare Pages, projekt `vesmir`, napojený přímo na tohle repo. Každý push do větve `main` se nasadí sám, ostatní větve dostanou náhledovou adresu. Nic se nesestavuje, nasazuje se obsah repa tak, jak je.

## Spuštění

Nic se nesestavuje. Prohlížeč ale stránku neotevře přímo ze souboru, potřebuje místní server:

```
python -m http.server 8000
```

a pak otevřít `http://localhost:8000`.

## Struktura

- `index.html`: kostra stránky, načítá vše ostatní.
- `css/app.css`: vzhled.
- `js/`: kód rozdělený podle témat (základ, hvězdy, Země, soustava, galaxie, mapa, průřez a obloha, aplikace, režimy, encyklopedie, kvíz, ovládání, vrstvy, smyčka). Soubory sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
- `data/sky.js`: katalog hvězd a souhvězdí, načítá se hned.
- `data/geo.json`: data mapy světa (4 MB), stahují se až při prvním otevření mapy nebo hledání. Spolu s nimi `data/staty.json` (údaje o státech).
- `data/desky.json`: hranice tektonických desek, stahují se se zemětřesením.
- `tex/`: textury a vlajky.
- `testy/test.mjs`: automatický test.
- `nastroje/`: skripty, kterými vznikla data mapy, států (`staty_encyklopedie.py`), desek (`desky.py`) sopek (`sopky.py`) a časových pásem (`pasma.py`).

## Testy

```
node testy/test.mjs
```

Spustí aplikaci v headless Chromu, projde všechny pohledy a režimy na počítači i v rozměru telefonu a hlídá chyby v konzoli. Nepotřebuje žádné balíčky, jen Node 22+ a Chrome (cesta jde změnit proměnnou `CHROME`). S přepínačem `--snimky` uloží obrázky do `testy/snimky/`.

## Ovládání

- Tažení otáčí, kolečko nebo dva prsty přibližují, pravé tlačítko myši nebo dva prsty posouvají.
- Přiblížení a oddálení na doraz přelétá mezi světy (Země, soustava, galaxie, vesmír).
- Klávesy `+` a `−` zoomují, `H` schová ovládání, `/` otevře hledání.
- Ozubené kolečko: datum a čas, volitelné výchozí místo (uloží se jen v prohlížeči), schování ovládání a zdroje.

## Zjednodušení

Údaje o státech pocházejí z otevřených databází a mohou být několik let staré, u naděje dožití a indexu lidského rozvoje je rok uveden. Vzdálenosti a velikosti ve vesmíru nejsou v měřítku (kromě režimu Skutečné velikosti). Planety obíhají po kružnicích podle střední polohy, takže poloha odpovídá skutečnosti jen přibližně. Povrchy Pluta a měsíců planet jsou kreslené, ne fotografické.

## Zdroje

- Textury planet, Měsíce, Slunce a mraků: [Solar System Scope](https://www.solarsystemscope.com/textures/), licence CC BY 4.0.
- Data zatmění 2027–2030: NASA, Fred Espenak, Eclipses 2021–2030.
- Hvězdy a čáry souhvězdí: [d3-celestial](https://github.com/ofrohn/d3-celestial), licence BSD-3-Clause.
- Hranice států, řeky a jezera: [Natural Earth](https://www.naturalearthdata.com/) přes world-atlas, volné dílo. Údaje o státech: [Wikidata](https://www.wikidata.org/), CC0. Vlajky: [Twemoji](https://github.com/twitter/twemoji), CC BY 4.0.
- Toky českých řek (Vltava, Morava, Ohře, Sázava, Berounka, Dyje): © přispěvatelé [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, staženo přes Overpass API skriptem `nastroje/cesko.py`. Přehrady Lipno, Orlík a Nové Mlýny: Natural Earth. Výšky českých vrcholů: Wikidata.
- Menší města: [GeoNames](https://www.geonames.org/), CC BY 4.0.
- Měny, jazyky, předvolby a domény států: [mledoze/countries](https://github.com/mledoze/countries), ODbL. Naděje dožití, index lidského rozvoje, nejvyšší hory a české názvy: Wikidata.
- Úvody článků a obrázky: [česká Wikipedie](https://cs.wikipedia.org/), CC BY-SA, načítají se za běhu a odkazují na celý článek.
- Satelitní snímky: [EOxCloudless](https://cloudless.eox.at) od EOX IT Services GmbH (obsahuje upravená data Copernicus Sentinel 2024), CC BY-NC-SA 4.0. Výškový model pro stínování: [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) z AWS Open Data. Obojí se stahuje za běhu.
- Časová pásma: Natural Earth `ne_10m_time_zones`, volné dílo.
- Sopky: [Smithsonian Institution, Global Volcanism Program](https://volcano.si.edu/), Volcanoes of the World. Poloha ISS: [wheretheiss.at](https://wheretheiss.at/), načítá se za běhu. Exoplanety: [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/), stav 27. 11. 2026.
- Zemětřesení: [USGS](https://earthquake.usgs.gov/), volné dílo, načítají se za běhu. Hranice desek: Peter Bird (2003), převod [Hugo Ahlenius](https://github.com/fraxen/tectonicplates), ODC-BY.
- 3D knihovna: [three.js](https://threejs.org/) r128, licence MIT.
