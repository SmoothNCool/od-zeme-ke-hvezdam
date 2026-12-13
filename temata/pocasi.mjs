// Článek kapitoly Počasí a podnebí. Texty jsou ověřené proti zdrojům (testy/snimky/pocasi/pocasi-overeno.json), při změně přepiš updated. Krok = { view, text, run, keep, task, done }.
export default {
  slug: "pocasi", published: '2026-12-14', updated: '2026-12-14', ico: '🌦️', group: 'Počasí a podnebí', kap: 2, thumb: 2, title: "Jak vzniká počasí: tlak, vítr, mraky, déšť a předpověď",
  perex: "Počasí vzniká tím, že Slunce ohřívá Zemi nerovnoměrně. Rozdíly teplot vytvářejí rozdíly tlaku a ty uvádějí vzduch do pohybu. Když vlhký vzduch stoupá a chladne, vznikají oblaky a déšť.",
  sections: [
    { h: "Slunce ohřívá Zemi nerovnoměrně a tím rozhýbe vzduch", p: [
      "Počasí je krátkodobý stav atmosféry, tedy to, jak je venku právě teď. Podnebí je průměr počasí za dlouhou dobu. Skoro všechno počasí se odehrává v troposféře, nejnižší vrstvě atmosféry. Na rovníku sahá do výšky 18 až 20 km, na 50. stupni zeměpisné šířky asi do 9 km a nad póly asi do 6 km.",
      "Země je koule, a proto Slunce ohřívá okolí rovníku víc než okolí pólů. Ve vyšších zeměpisných šířkách dopadají paprsky pod menším úhlem a stejné množství světla se rozloží na větší plochu. Atmosféra a oceán tento rozdíl neustále vyrovnávají.",
      "Nestejně se ohřívá také pevnina a moře. Do vody pronikají sluneční paprsky hluboko, v čisté tropické vodě až do 150 až 200 metrů, a teplo se rozloží do velkého objemu vody. Na pevnině zůstává teplo jen v tenké svrchní vrstvě půdy. Teplota nad pevninou se proto mezi dnem a nocí mění mnohem víc než nad mořem." ] },
    { h: "Tlak vzduchu: proč v tlakové níži často prší a ve výši bývá jasno", p: [
      "Molekuly vzduchu neustále narážejí do všeho kolem sebe a tím vytvářejí tlak. Za normální tlak u hladiny moře se považuje 1 013,25 hPa. S výškou molekul ubývá, a tlak proto klesá. Polovina všech molekul vzduchu je v nejnižších asi 5,6 km atmosféry.",
      "Teplý vzduch je řidší než studený, a proto stoupá. Studený vzduch je hustší a klesá. Změny hustoty vzduchu mění i tlak u země. Oblast, kde je tlak nižší než v okolí, se nazývá tlaková níže. Oblast, kde je tlak vyšší než v okolí, je tlaková výše.",
      "V tlakové níži se vzduch u země sbíhá ke středu. Nemá kam uhnout, a tak stoupá. Při výstupu se ochlazuje, vodní pára v něm kondenzuje a vznikají oblaky a srážky. V tlakové výši vzduch naopak klesá a ohřívá se. Oblaky se v něm vypařují, a proto ve výši bývá jasno." ] },
    { h: "Vítr vane z tlakové výše do níže a otáčení Země ho stáčí", p: [
      "Vítr je vzduch, který proudí z místa s vyšším tlakem do místa s nižším tlakem. Pohání ho rozdíl tlaku mezi tlakovou výší a níží. Na mapách se tlak kreslí pomocí čar, kterým se říká izobary. Obklopují tlakové výše a níže.",
      "Vítr ale nevane z výše do níže přímo. Země se otáčí a kvůli tomu na pohybující se vzduch působí Coriolisova síla. Na severní polokouli stáčí vítr doprava, na jižní doleva. Kolem tlakové níže se proto vzduch na severní polokouli točí proti směru hodinových ručiček a kolem tlakové výše po směru.",
      "U země vítr navíc brzdí tření o povrch. Tření způsobuje, že se vítr u níže sbíhá a u výše rozbíhá. Vzduch, který se sbíhá do níže, pak stoupá a tvoří oblaky." ] },
    { h: "Jak vzniká oblak a déšť a co přinášejí fronty", p: [
      "Ve vzduchu je vždy voda, mimo jiné jako vodní pára. Stoupající vzduch se dostává do nižšího tlaku, rozpíná se a ochlazuje. Dokud v něm nezačne vznikat oblak, chladne přibližně o 1 °C na každých 100 metrů výšky. Rosný bod je teplota, na kterou se vzduch musí ochladit, aby byl vodní párou nasycený. Když se vzduch ochladí na tuto teplotu, pára se začne srážet na kondenzačních jádrech, drobných částicích kouře, mořské soli nebo prachu. Jádro je asi stokrát menší než oblačná kapka. Kapka ho potřebuje, protože samotné molekuly vody jsou příliš malé na to, aby se spojily do kapky.",
      "Oblačné kapky jsou příliš malé a lehké, aby spadly na zem. Padají různou rychlostí, srážejí se a spojují do větších kapek. Když jsou kapky tak velké, že je vzduch neunese, padají jako déšť. V chladnějších oblacích, kde jsou vedle kapek i ledové krystalky, vznikají srážky ještě druhým způsobem.",
      "Vzduchová hmota je velké množství vzduchu s podobnou teplotou a vlhkostí. Kde se dvě vzduchové hmoty setkají, vzniká rozhraní zvané fronta. Na studené frontě nahrazuje studený vzduch teplý. Její rozhraní je strmé, vytlačuje vzduch prudce vzhůru a často přináší úzký pás přeháněk a bouřek. Teplá fronta má mírný sklon, vzduch po ní stoupá pozvolna a vzniká rozsáhlá vrstevnatá oblačnost se srážkami na velké ploše." ] },
    { h: "Jak vzniká předpověď počasí a proč je na více dní méně jistá", p: [
      "Předpověď začíná měřením. Pozemní stanice sledují počasí u země a družice pozorují Zemi z vesmíru. Hlavním zdrojem dat z vyšších vrstev jsou meteorologické balóny. Balón nese radiosondu, která při výstupu měří tlak, teplotu a vlhkost a může vystoupat do výšky přes 35 km. Na světě je asi 1 300 stanic, které takto měří, většinou dvakrát denně.",
      "Naměřená data vstupují do numerického modelu. Je to počítačový program, který z nich pomocí rovnic počítá budoucí teplotu, vítr a další veličiny. Americký model GFS počítá předpověď čtyřikrát denně v síti s krokem asi 13 km a až na 16 dní dopředu.",
      "Model nemá data z budoucnosti, a tak pracuje s odhady. Atmosféra se neustále mění, a proto jsou odhady tím méně spolehlivé, čím dál do budoucnosti sahají. Podle NOAA se předpověď na 5 dní vyplní zhruba v 90 % případů, na 7 dní asi v 80 % a na 10 dní jen asi v polovině případů. Přesnost přitom roste. Podle WMO je dnešní předpověď na 5 dní stejně přesná jako předpověď na 3 dny před 20 lety." ] },
    { h: "Co hledat ve 3D modelu počasí na zeměkouli", p: [
      "Model na zeměkouli ukazuje skutečná data z předpovědního modelu GFS americké NOAA. Zapni tlak a najdi značku N, tedy tlakovou níži. Pak přidej vítr. Proudící čárky obtáčejí níži na severní polokouli proti směru hodinových ručiček.",
      "Kolem značky V, tedy tlakové výše, se vítr na severní polokouli točí po směru hodinových ručiček. Zapni srážky a porovnej je s tlakem. Srážky bývají u tlakových níží, ve výších obvykle chybějí. Snímek Země z družice NASA ukáže, kde byly oblaky ve skutečnosti.",
      "Ve vrstvě teploty je vidět rozdíl mezi teplým rovníkem a studenými póly. Tento rozdíl pohání vítr i tlakové útvary, které ukazují ostatní vrstvy." ] },
  ],
  steps: [
    { view: 'mapa', run: a => a.wx('dnes', 'tep', 0, 0), text: 'Barvy ukazují teplotu vzduchu právě teď. Slunce ohřívá Zemi nerovnoměrně: u rovníku hodně, u pólů málo. Z těchto rozdílů vzniká počasí.' },
    { view: 'mapa', keep: true, run: a => a.wx('dnes', 'tep', 0, 1), text: 'Bílé čáry spojují místa se stejným tlakem vzduchu. N je tlaková níže, V tlaková výše.' },
    { view: 'mapa', keep: true, run: a => a.wx('dnes', 'tep', 1, 1), text: 'Čárky ukazují vítr. Otáčení Země ho stáčí, proto na severní polokouli obtáčí tlakovou níži proti směru hodinových ručiček.' },
    { view: 'mapa', keep: true, run: a => a.wx('dnes', 'tep', 1, 1), task: a => a.wxCard('Tlaková níže'), text: 'Teď ty: najdi na zeměkouli značku N a ťukni na ni. Zeměkoulí můžeš otáčet.', done: 'To je tlaková níže. Vzduch v ní stoupá a chladne, proto v ní vznikají oblaky a často prší.' },
    { view: 'mapa', run: a => a.wx('dnes', 'sraz', 0, 1), text: 'Tady právě prší nebo sněží. Srážky bývají u tlakových níží, ve výších obvykle chybějí.' },
    { view: 'mapa', keep: true, run: a => a.wx('dnes', 'foto', 0, 0), text: 'Skutečný snímek Země z družice ukazuje, kde oblaky opravdu byly.' },
    { view: 'mapa', keep: true, run: a => a.wx('dnes', 'tep', 1, 1), task: a => a.wxPlace(), text: 'Teď ty: ťukni kamkoli na Zemi a zjisti, jaké je tam právě počasí.', done: 'Karta ukazuje počasí v tom místě právě teď a předpověď na týden.' },
    { view: 'mapa', run: a => { a.wx('dnes', 'tep', 1, 1); a.speed(3); }, text: 'Předpověď počítá počítačový model z naměřených dat. Čas teď běží po hodinách a ukazuje, jak se má počasí vyvíjet v příštích dnech.' },
  ],
  facts: [["Normální tlak u hladiny moře", "1 013,25 hPa"], ["Výška troposféry", "asi 6 km nad póly, 18 až 20 km na rovníku"], ["Polovina molekul vzduchu", "v nejnižších asi 5,6 km"], ["Vítr kolem níže na severní polokouli", "proti směru hodinových ručiček"], ["Ochlazování stoupajícího vzduchu bez oblaků", "asi 1 °C na 100 m"], ["Výstup meteorologického balónu", "přes 35 km"], ["Spolehlivost předpovědi na 5 dní", "asi 90 %"], ["Model GFS", "4 výpočty denně, síť asi 13 km, až 16 dní dopředu"]],
  sources: [
    ["NOAA Ocean Service: What is the difference between weather and climate?", "https://oceanservice.noaa.gov/facts/weather_climate.html"],
    ["NOAA JetStream: Layers of the Atmosphere", "https://www.noaa.gov/jetstream/atmosphere/layers-of-atmosphere"],
    ["NASA Earth Observatory: Climate and Earth's Energy Budget", "https://science.nasa.gov/earth/earth-observatory/climate-and-earths-energy-budget"],
    ["NOAA JetStream: The Sea Breeze", "https://www.noaa.gov/jetstream/ocean/sea-breeze"],
    ["NOAA JetStream: Air Pressure", "https://www.noaa.gov/jetstream/atmosphere/air-pressure"],
    ["NOAA JetStream: Origin of Wind", "https://www.noaa.gov/jetstream/synoptic/origin-of-wind"],
    ["Met Office: Coriolis effect", "https://weather.metoffice.gov.uk/learn-about/weather/how-weather-works/coriolis-effect"],
    ["NOAA JetStream: How Clouds Form", "https://www.noaa.gov/jetstream/clouds/how-clouds-form"],
    ["NWS: Dew Point vs Humidity", "https://www.weather.gov/arx/why_dewpoint_vs_humidity"],
    ["NOAA JetStream: Precipitation", "https://www.noaa.gov/jetstream/atmosphere/precipitation"],
    ["NOAA JetStream: Air Masses", "https://www.noaa.gov/jetstream/synoptic/air-masses"],
    ["NOAA: 6 tools our meteorologists use to forecast the weather", "https://www.noaa.gov/stories/6-tools-our-meteorologists-use-to-forecast-weather"],
    ["NOAA JetStream: Radiosondes", "https://www.noaa.gov/jetstream/upperair/radiosondes"],
    ["NWS: About Models", "https://www.weather.gov/about/models"],
    ["NOAA NCEI: Global Forecast System (GFS)", "https://www.ncei.noaa.gov/products/weather-climate-models/global-forecast"],
    ["NOAA EMC: Global Forecast System (GFS)", "https://www.emc.ncep.noaa.gov/emc/pages/numerical_forecast_systems/gfs.php"],
    ["NOAA NESDIS: How Reliable Are Weather Forecasts?", "https://www.nesdis.noaa.gov/about/k-12-education/weather-forecasting/how-reliable-are-weather-forecasts"],
    ["WMO: Invest in Resilience as Climate Risks Intensify", "https://wmo.int/media/news/wmo-invest-resilience-climate-risks-intensify"],
  ],
};
