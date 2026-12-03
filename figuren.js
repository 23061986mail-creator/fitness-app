/* Strichmännchen-Animationen (aus code/trainingsplan.html übernommen, Farben an die App angepasst – Bauschritt 3).
   Figuren.zeichne(svg, b) startet die Animation der Grundübung; Figuren.stopp() hält sie an. */
(() => {
const ANIM = {bank: 'bank', rowc: 'rowc', ohp: 'ohp', lat: 'lat', curl: 'curl', tri: 'tri', squat: 'squat', rdl: 'rdl', press: 'press', curlleg: 'curlleg',
  calf: 'calf', incline: 'incline', latn: 'lat', dbrow: 'dbrow', lateral: 'lateral', face: 'face', hammer: 'curl', fly: 'fly', hip: 'hip', bulg: 'bulg',
  ext: 'ext', curlseat: 'curlseat', calfseat: 'calfseat', crunch: 'crunch'};
const INK = '#e8eaec', SOFT = '#7c838b', ROT = '#3ddc84', LINIE = '#363b44';
const L = {th: 55, sh: 52, to: 70, ua: 38, fa: 34, ft: 16};
const rad = d => d * Math.PI / 180;
const dir = (a, l) => [Math.cos(rad(a)) * l, Math.sin(rad(a)) * l];
const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
function ik(a, b, l1, l2, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  let d = Math.hypot(dx, dy); const ux = dx / d, uy = dy / d;
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + .5), l1 + l2 - .5);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const j = [a[0] + ux * x - side * uy * h, a[1] + uy * x + side * ux * h];
  const k = Math.hypot(b[0] - j[0], b[1] - j[1]) || 1;
  return [j, [j[0] + (b[0] - j[0]) / k * l2, j[1] + (b[1] - j[1]) / k * l2]];
}
const P = {
  squat: {props: ['rack'], A: {hip: [150, 126], torso: -86, ankle: [152, 230], ks: -1, hand: 'back', es: -1}, B: {hip: [112, 178], torso: -52, ankle: [152, 230], ks: -1, hand: 'back', es: -1}, bar: 'back'},
  bank: {props: ['bench'], A: {hip: [165, 168], torso: 180, ankle: [222, 230], ks: -1, hand: [100, 98], es: 1}, B: {hip: [165, 168], torso: 180, ankle: [222, 230], ks: -1, hand: [114, 166], es: 1}, bar: 'hand'},
  rowc: {props: ['seat', 'plate'], A: {hip: [105, 198], torso: -72, ankle: [205, 200], ks: -1, hand: [195, 132], es: 1}, B: {hip: [105, 198], torso: -96, ankle: [205, 200], ks: -1, hand: [124, 150], es: 1}, cable: [285, 150]},
  ohp: {props: ['back', 'seat'], A: {hip: [140, 186], torso: -90, ankle: [204, 230], ks: -1, hand: [148, 118], es: 1}, B: {hip: [140, 186], torso: -90, ankle: [204, 230], ks: -1, hand: [146, 48], es: 1}, db: true},
  lat: {props: ['seat'], A: {hip: [150, 192], torso: -100, ankle: [204, 230], ks: -1, hand: [134, 58], es: 1}, B: {hip: [150, 192], torso: -104, ankle: [204, 230], ks: -1, hand: [146, 124], es: 1}, cableUp: true},
  curl: {A: {hip: [150, 124], torso: -90, ankle: [150, 230], ks: -1, hand: [151, 126], es: 1}, B: {hip: [150, 124], torso: -90, ankle: [150, 230], ks: -1, hand: [168, 64], es: 1}, db: true},
  tri: {A: {hip: [150, 124], torso: -82, ankle: [150, 230], ks: -1, hand: [184, 68], es: 1}, B: {hip: [150, 124], torso: -82, ankle: [150, 230], ks: -1, hand: [166, 126], es: 1}, cable: [215, 10]},
  rdl: {A: {hip: [150, 124], torso: -88, ankle: [152, 230], ks: -1, hand: [154, 126], es: 1}, B: {hip: [108, 135], torso: -18, ankle: [152, 230], ks: -1, hand: [172, 184], es: 1}, bar: 'hand'},
  press: {props: ['pressback', 'platform'], A: {hip: [100, 196], torso: -145, ankle: [180, 126], ks: -1, fa: -130, hand: [110, 192], es: 1}, B: {hip: [100, 196], torso: -145, ankle: [142, 158], ks: -1, fa: -130, hand: [110, 192], es: 1}},
  curlleg: {props: ['benchlong', 'pad'], A: {hip: [160, 172], torso: 180, ankle: [264, 174], ks: 1, fa: 90, hand: [64, 188], es: -1}, B: {hip: [160, 172], torso: 180, ankle: [193, 126], ks: 1, fa: -30, hand: [64, 188], es: -1}},
  calf: {props: ['step'], A: {hip: [151, 129], torso: -90, ankle: [151, 235], toe: [166, 230], ks: -1, hand: [153, 129], es: 1}, B: {hip: [156, 110], torso: -90, ankle: [156, 216], toe: [166, 230], ks: -1, hand: [158, 110], es: 1}},
  incline: {props: ['incline'], A: {hip: [168, 180], torso: 210, ankle: [224, 230], ks: -1, hand: [112, 76], es: 1}, B: {hip: [168, 180], torso: 210, ankle: [224, 230], ks: -1, hand: [122, 136], es: 1}, db: true},
  dbrow: {props: ['rowbench'], A: {hip: [110, 124], torso: -8, ankle: [102, 230], ks: -1, hand: [181, 186], es: 1, arm2: [205, 176]}, B: {hip: [110, 124], torso: -8, ankle: [102, 230], ks: -1, hand: [150, 142], es: 1, arm2: [205, 176]}, db: true},
  face: {A: {hip: [150, 124], torso: -90, ankle: [150, 230], ks: -1, hand: [218, 52], es: 1}, B: {hip: [150, 124], torso: -92, ankle: [150, 230], ks: -1, hand: [134, 28], es: -1}, cable: [280, 40]},
  hip: {props: ['hipbench'], A: {hip: [144, 212], torso: 207, ankle: [200, 228], ks: -1, hand: [144, 206], es: 1}, B: {hip: [145, 176], torso: 180, ankle: [200, 228], ks: -1, hand: [145, 170], es: -1}, bar: 'hand'},
  bulg: {props: ['lowbench'], A: {hip: [190, 121], torso: -85, ankle: [190, 228], ks: -1, hand: [195, 190], es: 1, leg2: [115, 192]}, B: {hip: [154, 170], torso: -76, ankle: [190, 228], ks: -1, hand: [170, 238], es: 1, leg2: [115, 192]}, db: true},
  ext: {props: ['seat', 'pad'], A: {hip: [140, 182], torso: -100, ankle: [195, 234], ks: -1, hand: [150, 196], es: 1}, B: {hip: [140, 182], torso: -100, ankle: [246, 180], ks: -1, fa: -90, hand: [150, 196], es: 1}},
  curlseat: {props: ['seat', 'pad', 'thighpad'], A: {hip: [140, 182], torso: -100, ankle: [246, 184], ks: -1, fa: -90, hand: [150, 196], es: 1}, B: {hip: [140, 182], torso: -100, ankle: [186, 232], ks: -1, hand: [150, 196], es: 1}},
  calfseat: {props: ['seat', 'step', 'thighpad'], A: {hip: [136, 170], torso: -90, ankle: [190, 236], toe: [205, 230], ks: -1, hand: [150, 182], es: 1}, B: {hip: [136, 170], torso: -90, ankle: [194, 216], toe: [205, 230], ks: -1, hand: [150, 182], es: 1}},
  crunch: {A: {knee: [170, 226], hip: [170, 171], torso: -80, ankle: [118, 228], hand: [178, 96], es: 1}, B: {knee: [170, 226], hip: [170, 171], torso: 12, ankle: [118, 228], hand: [234, 178], es: 1}, cable: [200, 8]}
};
const lerp = (a, b, t) => a + (b - a) * t;
const lp = (a, b, t) => Array.isArray(a) ? [lerp(a[0], b[0], t), lerp(a[1], b[1], t)] : (typeof a === 'number' ? lerp(a, b, t) : a);
function mix(A, B, t) { const o = {}; for (const k in A) o[k] = lp(A[k], B[k] ?? A[k], t); return o; }
const ln = (a, b, w, c) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c || INK}" stroke-width="${w}" stroke-linecap="round"/>`;
function figure(def, p) {
  const sh = add(p.hip, dir(p.torso, L.to)), head = add(p.hip, dir(p.torso, L.to + 17));
  let knee, ank;
  if (p.knee) { knee = p.knee; ank = p.ankle; } else { [knee, ank] = ik(p.hip, p.ankle, L.th, L.sh, p.ks); }
  const toe = p.toe || add(ank, dir(p.fa ?? 0, L.ft));
  const handT = p.hand === 'back' ? add(sh, [-6, 2]) : p.hand;
  const [elb, hand] = ik(sh, handT, L.ua, L.fa, p.es);
  const G = LINIE, pr = def.props || [];
  const rect = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${G}"/>`;
  let s = '';
  if (pr.includes('rack')) s += ln([200, 40], [200, 230], 4, G) + ln([192, 66], [214, 66], 4, G);
  if (pr.includes('bench')) s += rect(55, 176, 125, 8) + rect(70, 184, 6, 46) + rect(158, 184, 6, 46);
  if (pr.includes('benchlong')) s += rect(40, 180, 190, 8) + rect(60, 188, 6, 42) + rect(200, 188, 6, 42);
  if (pr.includes('seat')) s += rect(p.hip[0] - 34, p.hip[1] + 8, 60, 8) + rect(p.hip[0] - 7, p.hip[1] + 16, 8, 230 - p.hip[1] - 16);
  if (pr.includes('back')) s += ln([p.hip[0] - 14, p.hip[1] + 4], [p.hip[0] - 14, p.hip[1] - 84], 6, G);
  if (pr.includes('plate')) s += ln([218, 168], [218, 228], 6, G);
  if (pr.includes('pressback')) s += ln(add(p.hip, dir(35, 20)), add(p.hip, dir(-145, 95)), 7, G) + rect(p.hip[0] - 10, p.hip[1] + 8, 40, 30);
  if (pr.includes('platform')) s += ln(add(ank, dir(-130, 34)), add(ank, dir(50, 22)), 6, G) + ln(add(ank, dir(50, 18)), add(add(ank, dir(50, 18)), dir(50, 60)), 3, G);
  if (pr.includes('incline')) s += ln(add(p.hip, dir(30, 10)), add(p.hip, dir(210, 92)), 7, G) + rect(p.hip[0] - 20, p.hip[1] + 8, 52, 8) + rect(p.hip[0] - 2, p.hip[1] + 16, 8, 230 - p.hip[1] - 16);
  if (pr.includes('rowbench')) s += rect(150, 180, 110, 8) + rect(165, 188, 6, 42) + rect(240, 188, 6, 42);
  if (pr.includes('hipbench')) s += rect(28, 186, 58, 8) + rect(30, 194, 52, 36);
  if (pr.includes('lowbench')) s += rect(56, 196, 68, 8) + rect(62, 204, 6, 26) + rect(110, 204, 6, 26);
  if (pr.includes('step')) s += rect(Math.min(toe[0], 175) - 40, 231, 60, 12);
  if (pr.includes('thighpad')) s += rect(knee[0] - 30, knee[1] - 16, 34, 8);
  if (pr.includes('pad')) s += `<circle cx="${ank[0].toFixed(1)}" cy="${ank[1].toFixed(1)}" r="7" fill="${G}"/>`;
  s += ln([10, 231], [290, 231], 1.5, G);
  if (def.cable) s += ln(hand, def.cable, 1.5, SOFT);
  if (def.cableUp) s += ln(hand, [hand[0], 6], 1.5, SOFT);
  if (p.leg2) { const [k2, a2] = ik(p.hip, p.leg2, L.th, L.sh, 1); s += ln(p.hip, k2, 7, SOFT) + ln(k2, a2, 6, SOFT) + ln(a2, add(a2, [-14, -3]), 5, SOFT); }
  if (p.arm2) { const [e2, h2] = ik(sh, p.arm2, L.ua, L.fa, 1); s += ln(sh, e2, 6, SOFT) + ln(e2, h2, 5, SOFT); }
  s += ln(p.hip, knee, 8) + ln(knee, ank, 7) + ln(ank, toe, 6) + ln(p.hip, sh, 10);
  s += `<circle cx="${head[0].toFixed(1)}" cy="${head[1].toFixed(1)}" r="11" fill="${INK}"/>`;
  s += ln(sh, elb, 7) + ln(elb, hand, 6);
  if (def.bar === 'back') { const b = add(sh, [-6, 2]); s += `<circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="13" fill="none" stroke="${ROT}" stroke-width="5"/>`; }
  if (def.bar === 'hand') s += `<circle cx="${hand[0].toFixed(1)}" cy="${hand[1].toFixed(1)}" r="13" fill="none" stroke="${ROT}" stroke-width="5"/>`;
  if (def.db) s += `<rect x="${(hand[0] - 9).toFixed(1)}" y="${(hand[1] - 5).toFixed(1)}" width="18" height="10" rx="3" fill="${ROT}"/>`;
  if (def.cableUp) s += ln(add(hand, [-14, 0]), add(hand, [14, 0]), 4, ROT);
  if (def.cable) s += `<circle cx="${hand[0].toFixed(1)}" cy="${hand[1].toFixed(1)}" r="5" fill="${ROT}"/>`;
  return s;
}
function frontView(t, mode) {
  const cx = 150;
  let s = `<line x1="10" y1="231" x2="290" y2="231" stroke="${LINIE}" stroke-width="1.5"/>`;
  if (mode === 'lateral') {
    s += ln([cx, 70], [cx, 135], 12) + ln([cx - 20, 70], [cx + 20, 70], 8) + ln([cx - 12, 135], [cx + 12, 135], 8);
    s += ln([cx - 12, 135], [cx - 18, 230], 8) + ln([cx + 12, 135], [cx + 18, 230], 8) + `<circle cx="${cx}" cy="50" r="12" fill="${INK}"/>`;
    const hr = [lerp(178, 238, t), lerp(140, 80, t)];
    [1, -1].forEach(m => { const shp = [cx + 20 * m, 70], h = [cx + (hr[0] - cx) * m, hr[1]];
      const [e, hh] = ik(shp, h, L.ua, L.fa, m === 1 ? 1 : -1);
      s += ln(shp, e, 7) + ln(e, hh, 6) + `<rect x="${(hh[0] - 5).toFixed(1)}" y="${(hh[1] - 9).toFixed(1)}" width="10" height="18" rx="3" fill="${ROT}"/>`; });
    s += `<text x="20" y="24" font-size="13" fill="${SOFT}">Ansicht von vorn</text>`;
  } else {
    s = `<circle cx="${cx}" cy="150" r="16" fill="${INK}"/>` + ln([cx - 34, 150], [cx + 34, 150], 12);
    const a = lerp(0, -80, t);
    [1, -1].forEach(m => { const shp = [cx + 34 * m, 150];
      const e = add(shp, [Math.cos(rad(a)) * 46 * m, Math.sin(rad(a)) * 46]);
      const h = add(e, [Math.cos(rad(a - 22)) * 40 * m, Math.sin(rad(a - 22)) * 40]);
      s += ln(shp, e, 8) + ln(e, h, 7) + `<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="6" fill="${ROT}"/>`; });
    s += `<text x="20" y="24" font-size="13" fill="${SOFT}">Ansicht von oben</text>`;
  }
  return s;
}
function bild(key, t) {
  const e = (1 - Math.cos(t * Math.PI)) / 2;
  if (key === 'lateral' || key === 'fly') return frontView(e, key);
  const def = P[key]; return figure(def, mix(def.A, def.B, e));
}
let raf = 0, t0 = 0;
const ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function stopp() { cancelAnimationFrame(raf); raf = 0; }
function zeichne(svg, b) {
  stopp(); const key = ANIM[b]; if (!svg || !key) return false;
  if (ruhig) { svg.innerHTML = bild(key, 1); return true; }
  t0 = 0;
  const loop = ts => { if (!svg.isConnected) return stopp(); if (!t0) t0 = ts; const ph = ((ts - t0) / 3200) % 2; svg.innerHTML = bild(key, ph < 1 ? ph : 2 - ph); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop); return true;
}
window.Figuren = {ANIM, zeichne, stopp, hat: b => !!ANIM[b], bild};
})();

/* ========== Bauschritt 5: Strichmännchen für Aufwärmen, Dehnen, Beweglichkeit ==========
   Freie Gelenk-Punkte (Seitenansicht, Blick nach rechts; „vorn“ = Ansicht von vorn). Boden y = 231.
   Teile: h Kopf, s Schulter (s1/s2 bei Ansicht von vorn), m Rückenmitte (für runden Rücken), p Hüfte (p1/p2),
   Bein 1 (k1 a1 t1) vorne/hell, Bein 2 (k2 a2 t2) hinten/grau, Arm 1 (e1 w1), Arm 2 (e2 w2); aw = Winkel beider Arme.
   g = grün markierte (gedehnte) Teile: b1 b2 a1 a2 r. Zweite Seite = gespiegelt. */
(() => {
const INK = '#e8eaec', SOFT = '#7c838b', GRUEN = '#3ddc84', LINIE = '#363b44', HOLZ = '#4a505a';
const ST = {h: [150, 39], s: [150, 58], p: [150, 126], k1: [153, 178], a1: [153, 229], t1: [169, 231], k2: [147, 178], a2: [147, 229], t2: [163, 231],
  e1: [153, 94], w1: [155, 126], e2: [147, 94], w2: [145, 126]};
const V = {h: [150, 39], s: [150, 58], s1: [128, 62], s2: [172, 62], p: [150, 126], p1: [140, 128], p2: [160, 128], k1: [138, 178], a1: [137, 229], t1: [127, 231],
  k2: [162, 178], a2: [163, 229], t2: [173, 231], e1: [124, 96], w1: [124, 128], e2: [176, 96], w2: [176, 128]};
const M = (b, o) => ({...b, ...o});
const POSE = {
  kniehoch: {bew: [ST, M(ST, {k1: [186, 116], a1: [190, 168], t1: [206, 168], e1: [140, 92], w1: [134, 122], e2: [166, 90], w2: [184, 76]})]},
  armkreis: {props: [['kreis']], bew: [M(ST, {aw: -75}), M(ST, {aw: 250})]},
  wandarme: {vorn: true, props: [], bew: [M(V, {e1: [100, 60], w1: [102, 26], e2: [200, 60], w2: [198, 26]}), M(V, {e1: [112, 24], w1: [128, -8], e2: [188, 24], w2: [172, -8]})]},
  wandlieg: {props: [['wand', 232]], bew: [
    {h: [167, 64], s: [158, 80], p: [128, 140], k1: [118, 185], a1: [108, 229], t1: [124, 231], k2: [114, 185], a2: [104, 229], t2: [120, 231], e1: [195, 82], w1: [231, 84], e2: [193, 85], w2: [230, 88]},
    {h: [173, 60], s: [164, 76], p: [130, 138], k1: [118, 185], a1: [108, 229], t1: [124, 231], k2: [114, 185], a2: [104, 229], t2: [120, 231], e1: [198, 80], w1: [231, 84], e2: [196, 83], w2: [230, 88]}]},
  katzekuh: {bew: [
    {h: [216, 182], s: [200, 162], m: [155, 132], p: [110, 172], k1: [112, 226], a1: [62, 229], t1: [50, 229], k2: [106, 226], a2: [56, 229], t2: [44, 229], e1: [201, 196], w1: [202, 229], e2: [197, 196], w2: [196, 229]},
    {h: [222, 142], s: [200, 160], m: [155, 182], p: [110, 170], k1: [112, 226], a1: [62, 229], t1: [50, 229], k2: [106, 226], a2: [56, 229], t2: [44, 229], e1: [201, 196], w1: [202, 229], e2: [197, 196], w2: [196, 229]}]},
  brustkorb: {props: [['stuhl', 214, 168]], bew: [
    {h: [196, 134], s: [178, 144], m: [150, 156], p: [122, 174], k1: [126, 226], a1: [74, 229], t1: [62, 229], k2: [120, 226], a2: [68, 229], t2: [56, 229], e1: [222, 164], w1: [196, 126], e2: [218, 166], w2: [192, 128], g: []},
    {h: [194, 172], s: [176, 178], m: [140, 196], p: [100, 196], k1: [126, 226], a1: [74, 229], t1: [62, 229], k2: [120, 226], a2: [68, 229], t2: [56, 229], e1: [222, 164], w1: [196, 156], e2: [218, 166], w2: [192, 158], g: ['r']}]},
  beinschwung: {props: [['wand', 214]], bew: [
    M(ST, {k1: [186, 166], a1: [212, 210], t1: [226, 204], e1: [182, 92], w1: [212, 96], g: ['b1']}),
    M(ST, {k1: [132, 174], a1: [108, 218], t1: [96, 224], e1: [182, 92], w1: [212, 96], g: ['b1']})]},
  hueftbeuge: {bew: [M(ST, {e1: [166, 100], w1: [158, 124], e2: [162, 98], w2: [154, 122]}),
    {h: [195, 84], s: [180, 96], p: [120, 134], k1: [146, 180], a1: [152, 229], t1: [168, 231], k2: [142, 180], a2: [148, 229], t2: [164, 231], e1: [160, 120], w1: [126, 130], e2: [156, 122], w2: [122, 132], g: ['b1']}]},
  kniewand: {props: [['wand', 234]], bew: [
    {h: [182, 47], s: [180, 64], p: [172, 130], k1: [198, 178], a1: [206, 229], t1: [222, 231], k2: [150, 180], a2: [126, 226], t2: [138, 231], e1: [206, 86], w1: [233, 96], e2: [202, 88], w2: [232, 100]},
    {h: [196, 55], s: [192, 72], p: [186, 140], k1: [224, 180], a1: [206, 229], t1: [222, 231], k2: [156, 182], a2: [126, 226], t2: [138, 231], e1: [212, 90], w1: [233, 96], e2: [210, 92], w2: [232, 100], g: ['b1']}]},
  ausfallarm: {bew: [
    {h: [152, 58], s: [151, 76], p: [148, 144], k1: [192, 180], a1: [208, 229], t1: [224, 231], k2: [116, 190], a2: [76, 220], t2: [90, 231], e1: [158, 112], w1: [164, 142], e2: [146, 112], w2: [144, 142]},
    {h: [148, 80], s: [149, 98], p: [146, 170], k1: [198, 180], a1: [208, 229], t1: [224, 231], k2: [114, 216], a2: [64, 220], t2: [78, 231], e1: [160, 132], w1: [168, 160], e2: [150, 60], w2: [150, 26], g: ['b2', 'a2']}]},
  kniebeuge: {bew: [M(ST, {e1: [188, 62], w1: [220, 62], e2: [186, 64], w2: [218, 64]}),
    {h: [168, 96], s: [158, 112], p: [114, 176], k1: [164, 182], a1: [154, 229], t1: [170, 231], k2: [160, 184], a2: [150, 229], t2: [166, 231], e1: [194, 112], w1: [226, 112], e2: [192, 114], w2: [224, 114]}]},
  pobruecke: {bew: [
    {h: [62, 220], s: [82, 222], p: [148, 224], k1: [182, 180], a1: [204, 229], t1: [218, 229], k2: [178, 182], a2: [198, 229], t2: [212, 229], e1: [114, 226], w1: [146, 228], e2: [112, 228], w2: [144, 230]},
    {h: [62, 220], s: [82, 222], p: [150, 188], k1: [196, 174], a1: [204, 229], t1: [218, 229], k2: [192, 176], a2: [198, 229], t2: [212, 229], e1: [114, 226], w1: [146, 228], e2: [112, 228], w2: [144, 230], g: ['r']}]},
  brusttuer: {props: [['tuer', 104]], halt: M(ST, {h: [156, 40], s: [154, 59], e1: [116, 62], w1: [110, 28], g: ['a1']})},
  trizeps: {vorn: true, halt: M(V, {e1: [128, 28], w1: [150, 52], e2: [158, 32], w2: [132, 26], g: ['a1']})},
  armquer: {vorn: true, halt: M(V, {e1: [154, 74], w1: [190, 74], e2: [174, 96], w2: [160, 76], g: ['a1']})},
  ruecklang: {halt: {h: [180, 210], s: [162, 198], m: [128, 192], p: [96, 204], k1: [134, 226], a1: [78, 229], t1: [66, 229], k2: [128, 226], a2: [72, 229], t2: [60, 229], e1: [198, 212], w1: [232, 222], e2: [196, 214], w2: [230, 225], g: ['r']}},
  obervorne: {props: [['wand', 214]], halt: M(ST, {k1: [150, 180], a1: [118, 140], t1: [108, 126], e1: [182, 92], w1: [212, 96], e2: [134, 98], w2: [118, 138], g: ['b1']})},
  wade: {props: [['wand', 234]], halt: {h: [196, 58], s: [190, 76], p: [160, 134], k1: [198, 180], a1: [200, 229], t1: [216, 231], k2: [128, 180], a2: [98, 226], t2: [112, 231], e1: [210, 80], w1: [233, 84], e2: [208, 82], w2: [232, 88], g: ['b2']}},
  beinstuhl: {props: [['stuhl', 212, 176]], halt: {h: [204, 74], s: [190, 86], p: [140, 130], k1: [188, 150], a1: [236, 168], t1: [244, 154], k2: [142, 180], a2: [142, 229], t2: [158, 231], e1: [196, 116], w1: [196, 146], e2: [192, 118], w2: [192, 148], g: ['b1']}},
  hueftvorne: {props: [['tuch', 98, 226]], halt: {h: [150, 92], s: [148, 110], p: [142, 178], k1: [196, 182], a1: [204, 229], t1: [220, 231], k2: [104, 222], a2: [54, 226], t2: [42, 229], e1: [154, 144], w1: [150, 174], e2: [140, 144], w2: [134, 172], g: ['b2']}},
  poschulter: {halt: {h: [64, 218], s: [86, 220], p: [150, 222], k1: [126, 168], a1: [176, 164], t1: [190, 158], k2: [200, 224], a2: [250, 226], t2: [258, 214], e1: [100, 186], w1: [122, 166], e2: [104, 190], w2: [130, 172], g: ['b1']}},
  beinliegend: {props: [['band']], halt: {h: [64, 218], s: [86, 220], p: [146, 222], k1: [178, 182], a1: [204, 134], t1: [214, 122], k2: [196, 224], a2: [246, 226], t2: [254, 214], e1: [118, 196], w1: [150, 176], e2: [120, 198], w2: [152, 178], g: ['b1']}},
  hocke: {props: [['tuer', 226]], halt: {h: [172, 126], s: [162, 142], p: [132, 204], k1: [180, 184], a1: [152, 229], t1: [168, 231], k2: [176, 186], a2: [148, 229], t2: [164, 231], e1: [196, 140], w1: [224, 134], e2: [194, 142], w2: [222, 138]}},
  halbhocke: {props: [['tuer', 226]], halt: {h: [168, 72], s: [160, 88], p: [126, 150], k1: [164, 184], a1: [154, 229], t1: [170, 231], k2: [160, 186], a2: [150, 229], t2: [166, 231], e1: [194, 98], w1: [224, 100], e2: [192, 100], w2: [222, 104]}}
};
const r1 = v => v.toFixed(1);
const li = (a, b, w, c) => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const mix = (A, B, t) => { const o = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[k] ?? B[k], b = B[k] ?? a; if (k === 'g') { o.g = [...new Set([...(A.g || []), ...(B.g || [])])]; continue; } o[k] = Array.isArray(a) && typeof a[0] === 'number' ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] : typeof a === 'number' ? a + (b - a) * t : a; } return o; };
const dirP = (s, w, l) => [s[0] + Math.cos(w * Math.PI / 180) * l, s[1] + Math.sin(w * Math.PI / 180) * l];
function zeichnePose(def, p) {
  const g = p.g || [], farbe = (teil, std) => g.includes(teil) ? GRUEN : std;
  let s = '';
  for (const pr of def.props || []) {
    if (pr[0] === 'wand') s += `<rect x="${pr[1]}" y="0" width="10" height="231" fill="${LINIE}"/>`;
    if (pr[0] === 'tuer') s += `<rect x="${pr[1] - 4}" y="0" width="8" height="231" fill="${HOLZ}"/>`;
    if (pr[0] === 'stuhl') s += `<rect x="${pr[1]}" y="${pr[2]}" width="52" height="8" rx="3" fill="${HOLZ}"/><rect x="${pr[1] + 4}" y="${pr[2] + 8}" width="6" height="${223 - pr[2]}" fill="${HOLZ}"/><rect x="${pr[1] + 42}" y="${pr[2] + 8}" width="6" height="${223 - pr[2]}" fill="${HOLZ}"/><rect x="${pr[1] + 44}" y="${pr[2] - 56}" width="6" height="56" fill="${HOLZ}"/>`;
    if (pr[0] === 'kreis') s += `<circle cx="150" cy="58" r="80" fill="none" stroke="${GRUEN}" stroke-width="2" stroke-dasharray="6 8" opacity=".55"/><path d="M222 24 l8 -14 l6 16" fill="none" stroke="${GRUEN}" stroke-width="2.5" opacity=".8"/>`;
    if (pr[0] === 'tuch') s += `<rect x="${pr[1] - 16}" y="${pr[2]}" width="34" height="6" rx="3" fill="${HOLZ}"/>`;
  }
  s += li([10, 232], [290, 232], 1.5, LINIE);
  let e1 = p.e1, w1 = p.w1, e2 = p.e2, w2 = p.w2;
  if (typeof p.aw === 'number') { e1 = dirP(p.s, p.aw, 38); w1 = dirP(p.s, p.aw, 72); e2 = dirP(p.s, p.aw + 10, 38); w2 = dirP(p.s, p.aw + 10, 72); }
  const hinten = def.vorn ? INK : SOFT;
  const sA2 = p.s2 || p.s, sA1 = p.s1 || p.s, pB1 = p.p1 || p.p, pB2 = p.p2 || p.p;
  // hinten: Bein 2, Arm 2
  s += li(pB2, p.k2, 8, farbe('b2', hinten)) + li(p.k2, p.a2, 7, farbe('b2', hinten)) + li(p.a2, p.t2, 6, farbe('b2', hinten));
  s += li(sA2, e2, 7, farbe('a2', hinten)) + li(e2, w2, 6, farbe('a2', hinten));
  if (def.props && def.props.some(x => x[0] === 'band')) s += li(w1, p.t1, 2.5, GRUEN);
  // Rumpf (gerade oder rund), Kopf
  const rc = farbe('r', INK);
  if (def.vorn) s += li(p.s1, p.s2, 9, INK) + li(p.p1, p.p2, 9, INK) + li(p.s, p.p, 12, rc);
  else if (p.m) { const c = [2 * p.m[0] - (p.p[0] + p.s[0]) / 2, 2 * p.m[1] - (p.p[1] + p.s[1]) / 2]; s += `<path d="M${r1(p.p[0])} ${r1(p.p[1])} Q${r1(c[0])} ${r1(c[1])} ${r1(p.s[0])} ${r1(p.s[1])}" stroke="${rc}" stroke-width="11" fill="none" stroke-linecap="round"/>`; }
  else s += li(p.p, p.s, 11, rc);
  s += li(p.s, p.h, 6, INK) + `<circle cx="${r1(p.h[0])}" cy="${r1(p.h[1])}" r="12" fill="${INK}"/>`;
  // vorne: Bein 1, Arm 1
  s += li(pB1, p.k1, 8, farbe('b1', INK)) + li(p.k1, p.a1, 7, farbe('b1', INK)) + li(p.a1, p.t1, 6, farbe('b1', INK));
  s += li(sA1, e1, 7, farbe('a1', INK)) + li(e1, w1, 6, farbe('a1', INK));
  return s;
}
function mobBild(key, t, spiegel, halten) {
  let def = POSE[key]; if (!def) return '';
  if (halten && def.bew) def = {...def, bew: null, halt: def.bew[1]}; // Bewegungs-Übung als Halte-Übung: Endhaltung
  let p;
  if (def.bew) { const e = (1 - Math.cos(t * Math.PI)) / 2; p = mix(def.bew[0], def.bew[1], e); }
  else { const a = Math.sin(t * Math.PI) * 2.5; p = {...def.halt, h: [def.halt.h[0], def.halt.h[1] - a], s: [def.halt.s[0], def.halt.s[1] - a * 0.6]}; } // ruhiges Atmen
  const inhalt = zeichnePose(def, p);
  return spiegel ? `<g transform="translate(300 0) scale(-1 1)">${inhalt}</g>` : inhalt;
}
let raf2 = 0;
const ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function mobStopp() { cancelAnimationFrame(raf2); raf2 = 0; }
// Zeichnet in ein <svg viewBox="0 -40 300 280">. Ohne Bewegung (Einstellung „Bewegung reduzieren“): Endhaltung.
function mobZeichne(svg, key, spiegel, halten) {
  mobStopp(); if (!svg || !POSE[key]) return false;
  const bew = POSE[key].bew && !halten;
  if (ruhig) { svg.innerHTML = mobBild(key, bew ? 1 : 0, spiegel, halten); return true; }
  let t0 = 0; const dauer = bew ? 1600 : 2600;
  const loop = ts => { if (!svg.isConnected) return mobStopp(); if (!t0) t0 = ts; const ph = ((ts - t0) / dauer) % 2; svg.innerHTML = mobBild(key, ph < 1 ? ph : 2 - ph, spiegel, halten); raf2 = requestAnimationFrame(loop); };
  raf2 = requestAnimationFrame(loop); return true;
}
window.Figuren = {...(window.Figuren || {}), mobBild, mobZeichne, mobStopp, hatMob: k => !!POSE[k], MOB_POSEN: Object.keys(POSE)};
})();
