// Hvězdné pozadí a katalog souhvězdí. Soubory v js/ sdílejí jeden prostor jmen a načítají se v pořadí podle čísla.
/* ---------- hvězdné pozadí ---------- */
// obloha je v ekliptikální soustavě: rovina XZ, délka roste k −Z, takže sedí s polohami planet
const eqToScene = (raH, dec) => {
  const a = raH / 24 * TAU, d = rad(dec), e = rad(23.44), x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), z = Math.sin(d);
  return V(x, -y * Math.sin(e) + z * Math.cos(e), -(y * Math.cos(e) + z * Math.sin(e)));
};
console.assert(Math.abs(eqToScene(0, 90).y - Math.cos(rad(23.44))) < 1e-9 && eqToScene(0, 90).z < 0, 'eqToScene: pól');
// katalog: SKY.stars = [rektascenze°, deklinace°, jasnost], SKY.cons = [zkratka, česky, latinsky, [poloha popisku], čáry], SKY.named = [jméno, ra°, dec°]
const sky = new THREE.Group(); scene.add(sky);
// Mléčná dráha: panorama celé oblohy v galaktických souřadnicích, natočené podle skutečného pólu a středu Galaxie, takže sedí s katalogem hvězd
const milky = (() => {
  const gc = eqToScene(17.7611, -28.936), gp = eqToScene(12.8567, 27.128), t = tex('milky_way.jpg'); t.minFilter = THREE.LinearFilter;
  const m = new THREE.Mesh(new THREE.SphereGeometry(2450, 48, 24), new THREE.ShaderMaterial({
    uniforms: { map: { value: t }, gc: { value: gc }, gp: { value: gp }, gy: { value: gp.clone().cross(gc) }, k: { value: 1 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D map; uniform vec3 gc, gp, gy; uniform float k; varying vec3 d; void main(){ vec3 n = normalize(d); vec3 c = texture2D(map, vec2(.5 - atan(dot(n, gy), dot(n, gc)) / 6.2831853, .5 - asin(clamp(dot(n, gp), -1., 1.)) / 3.1415927)).rgb; gl_FragColor = vec4(c * (1.6 + 2.2 * c) * k, 1.); }',
    side: THREE.BackSide, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  m.renderOrder = -10; m.frustumCulled = false; sky.add(m); return m;
})();
const starTex = canvasTex((g, s) => { // hvězda má plné jádro a krátkou záři, aby nebyla jen mlhavá skvrna
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.14, 'rgba(255,255,255,.9)'); r.addColorStop(.3, 'rgba(255,255,255,.28)'); r.addColorStop(.6, 'rgba(255,255,255,.06)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, s, s);
}, 64);
const skyPos = (ra, dec) => eqToScene(ra / 15, dec).multiplyScalar(2400);
const starMats = [[1.5, 11], [3, 7], [4.2, 4.5], [9, 2.6]].map(([maxMag, size], i, a) => { // jasnější hvězda = větší tečka
  const flat = [];
  for (const [ra, dec, mag] of SKY.stars) if (mag < maxMag && mag >= (i ? a[i - 1][0] : -9)) { const q = skyPos(ra, dec); flat.push(q.x, q.y, q.z); }
  const m = new THREE.PointsMaterial({ color: 0xffffff, size, sizeAttenuation: false, map: starTex, transparent: true, depthWrite: false });
  m.userData.base = size; sky.add(points(flat, m)); return m;
});
const lineMat = new THREE.LineBasicMaterial({ color: 0x8fb0ff, transparent: true, opacity: .3 });
// čáry vybraného souhvězdí zvlášť a jasně, ostatní kolem něj zeslábnou
const CON_SEG = {}, conHi = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xeaf1ff, transparent: true })); conHi.visible = false; conHi.frustumCulled = false; sky.add(conHi);
{
  const seg = [];
  for (const c of SKY.cons) { const own = CON_SEG[c[0]] = []; for (const ln of c[4]) for (let i = 1; i < ln.length; i++) own.push(skyPos(...ln[i - 1]), skyPos(...ln[i])); seg.push(...own); }
  sky.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), lineMat));
}
const skyMark = q => { const o = new THREE.Object3D(); o.position.copy(q); sky.add(o); return o; };
const constMarks = SKY.cons.map(c => ({ id: c[0], cz: c[1], la: c[2], ra: c[3][0], dec: c[3][1], mark: skyMark(skyPos(...c[3])) }));
const starMarks = SKY.named.map(([name, ra, dec]) => ({ name, mark: skyMark(skyPos(ra, dec)) }));
// Slunce, Měsíc a planety na obloze (jen v pohledu Obloha)
const skyBodies = new THREE.Group(); sky.add(skyBodies);
const sunSky = glow(0xfff2b0, 330), moonSky = glow(0xe9edf5, 170); skyBodies.add(sunSky, moonSky);
const AU = [.387, .723, 1, 1.524, 5.203, 9.537]; // skutečné vzdálenosti od Slunce, podle nich vyjde směr, kde planetu na obloze hledat
const skyPlanets = [[0, 0xcfc5b8, 55], [1, 0xfff4d0, 110], [3, 0xff7a50, 65], [4, 0xffe2b0, 95], [5, 0xf1d9a0, 70]].map(([i, color, size]) => { const sp = glow(color, size); skyBodies.add(sp); return [i, sp]; });
const eclDir = lam => V(Math.cos(lam), 0, -Math.sin(lam)); // směr k bodu ekliptiky s délkou lam
// zenit nad středem Česka v daném okamžiku: místní hvězdný čas = Greenwichský + zeměpisná délka
const zenithAt = ms => eqToScene((18.697374558 + 24.06570982441908 * (ms - Date.UTC(2000, 0, 1, 12)) / 864e5 + HOME[1] / 15) % 24, HOME[0]);
const sunLamAt = ms => { const d = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5, M = rad(357.53 + .9856003 * d); return rad(280.46 + .9856474 * d + 1.915 * Math.sin(M) + .02 * Math.sin(2 * M)); }; // ekliptikální délka Slunce (Astronomical Almanac, přesnost setiny stupně), 90° o letním slunovratu
console.assert(Math.abs(Math.asin(zenithAt(Date.now()).dot(eqToScene(2.53, 89.26))) - rad(HOME[0])) < rad(1.5), 'Polárka má být nad obzorem tolik stupňů, kolik je zeměpisná šířka');
console.assert(Math.abs(Math.asin(zenithAt(Date.UTC(2026, 5, 21, 10, 58)).dot(eclDir(sunLamAt(Date.UTC(2026, 5, 21, 10, 58))))) - rad(90 - HOME[0] + 23.44)) < rad(2), 'výška Slunce v poledne o letním slunovratu');
