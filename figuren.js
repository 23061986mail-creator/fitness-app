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
