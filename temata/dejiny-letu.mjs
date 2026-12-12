// Místo: dějiny letů do vesmíru. Krok = { view, text, run, keep }.
export default {
  slug: 'dejiny-letu', published: '2026-11-30', updated: '2026-12-02', ico: '🚀', group: 'Vesmírná stanice', thumb: 0, title: 'Dějiny letů do vesmíru: od Sputniku po vesmírnou stanici',
  perex: 'Kosmický věk začal 4. října 1957, kdy Sovětský svaz vypustil první umělou družici Sputnik 1. V dubnu 1961 obletěl Zemi první člověk a o osm let později stáli lidé na Měsíci. Od listopadu 2000 žijí lidé ve vesmíru bez přestávky.',
  sections: [
    { h: 'První družice a první člověk', p: [
      'První umělou družicí Země byl sovětský Sputnik 1, vypuštěný 4. října 1957. Byla to kovová koule o průměru 58 cm a Zemi obletěla zhruba jednou za hodinu a půl.',
      'Prvním člověkem ve vesmíru se 12. dubna 1961 stal Jurij Gagarin. V lodi Vostok 1 jednou obletěl Zemi, celý let trval 108 minut.' ] },
    { h: 'Závod o Měsíc', p: [
      'Dne 20. července 1969 přistáli první lidé na Měsíci, Neil Armstrong a Buzz Aldrin z americké lodi Apollo 11. Do roku 1972 po Měsíci chodilo dvanáct astronautů.' ] },
    { h: 'Raketoplány a vesmírná stanice', p: [
      'V dubnu 1981 poprvé odstartoval americký raketoplán, první kosmická loď, která se dala použít opakovaně. Raketoplány létaly do roku 2011 a uskutečnily 135 misí.',
      'Stavba Mezinárodní vesmírné stanice začala v roce 1998. První stálá posádka na ni dorazila 2. listopadu 2000 a od té doby na ní lidé žijí bez přestávky.' ] },
    { h: 'Co přišlo hned po Sputniku', p: [
      'Sputnik 1 vážil jen 83,6 kg. Dne 3. listopadu 1957, měsíc po něm, vypustil Sovětský svaz Sputnik 2. Vážil 508,3 kg a na palubě měl psa jménem Lajka.',
      'Spojené státy vypustily svou první družici Explorer 1 dne 31. ledna 1958. Vážila 14 kg a objevila kolem Země pásy záření, kterým se říká Van Allenovy. Start Sputniku vedl taky přímo ke vzniku NASA. Americký Kongres schválil zákon o letectví a vesmíru v červenci 1958 a NASA začala pracovat 1. října 1958. Od startu Sputniku tehdy neuplynul ani rok.' ] },
  ],
  steps: [
    { view: 'zeme', run: a => a.near(.7), text: 'Kosmický věk začal 4. října 1957. Sovětský svaz tehdy vypustil první umělou družici, Sputnik 1.' },
    { view: 'zeme', keep: true, text: 'Prvním člověkem ve vesmíru byl 12. dubna 1961 Jurij Gagarin. Zemi obletěl jednou, let trval 108 minut.' },
    { view: 'mesic', text: 'Dne 20. července 1969 přistáli první lidé na Měsíci, Neil Armstrong a Buzz Aldrin z lodi Apollo 11.' },
    { view: 'zeme', run: a => a.iss(), text: 'Od 2. listopadu 2000 žijí lidé bez přestávky na Mezinárodní vesmírné stanici.' },
  ],
  facts: [['První družice', 'Sputnik 1, 4. října 1957'], ['První člověk ve vesmíru', 'Jurij Gagarin, 12. dubna 1961'], ['První lidé na Měsíci', '20. července 1969'], ['První start raketoplánu', 'duben 1981'], ['Misí raketoplánů', '135, do roku 2011'], ['Stálá posádka na ISS', 'od 2. listopadu 2000']],
  sources: [
    ['Dawn of the Space Age (NASA)', 'https://www.nasa.gov/history/dawn-of-the-space-age/'],
    ['30 September – 4 October (ESA)', 'https://www.esa.int/Science_Exploration/Space_Science/Integral/30_September_-_4_October'],
    ['Yuri Gagarin: First Human in Space (NASA)', 'https://science.nasa.gov/resource/yuri-gagarin-first-human-in-space/'],
    ['I see Earth – it is so beautiful (ESA)', 'https://www.esa.int/About_Us/50_years_of_ESA/50_years_of_humans_in_space/I_see_Earth_-_it_is_so_beautiful'],
    ['Moon Exploration (NASA)', 'https://science.nasa.gov/moon/exploration/'],
    ['40 Years Ago: Columbia Takes Flight! (NASA)', 'https://www.nasa.gov/history/40-years-ago-columbia-takes-flight/'],
    ['International Space Station (NASA)', 'https://www.nasa.gov/reference/international-space-station/'],
    ['Apollo 11 (NASA)', 'https://www.nasa.gov/mission/apollo-11/'],
    ['Space Shuttle (NASA)', 'https://www.nasa.gov/space-shuttle/'],
    ['International Space Station Facts and Figures (NASA)', 'https://www.nasa.gov/international-space-station/space-station-facts-and-figures/'],
  ],
};
