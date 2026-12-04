/* Ernährung (Bauschritt 6, 04.12.2026): nur Rechnen, speichert nichts.
   Ziele (Kalorien, Eiweiß, Wasser, Shakes), Tagesgrenze 4 Uhr, Gewichts-Trend mit eigener Steigung,
   wöchentlicher Check-in (anpassendes Kalorienziel), Essfenster. In Node getestet (test-ernaehrung.js). */
(() => {
const KCAL_KG = 7700;
const tagNr = t => Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)) / 864e5;
const tagVon = n => new Date(n * 864e5).toISOString().slice(0, 10);
const plusTage = (t, n) => tagVon(tagNr(t) + n);
const r10 = x => Math.round(x / 10) * 10;
// Tagesgrenze 4 Uhr: Essen um 0:30 zählt noch zum Vortag (Ortszeit des Geräts)
function ortTag(ms) { const d = new Date(ms - 4 * 3600e3); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }

const PHASE_NAME = {runter: 'Erst Fett runter, dabei Muskeln aufbauen', umbau: 'Umbau: Muskeln rauf, Fett runter', aufbau: 'Aufbau', halten: 'Halten'};
const TEMPO = {runter: -0.005, umbau: -0.0025, aufbau: 0.0015, halten: 0}; // Anteil Körpergewicht pro Woche
// Phase wie rechenkern.js, aber mit Abstand (kein Hin- und Herspringen bei 19,8/20,3 %)
function phase(sex, kf, ziel, vorher) {
  const hi = sex === 'w' ? 30 : 20, lo = sex === 'w' ? 23 : 15;
  if (!(kf > 0)) return vorher || 'umbau';
  if (ziel === 'definiert' || ziel === 'schlank') {
    if (vorher === 'runter') return kf < lo - 1 ? 'halten' : 'runter';
    if (vorher === 'halten') return kf > lo + 1 ? 'runter' : 'halten';
    return kf > lo ? 'runter' : 'halten';
  }
  if (vorher === 'runter') return kf < hi - 1 ? (kf >= lo ? 'umbau' : 'aufbau') : 'runter';
  if (vorher === 'umbau') { if (kf > hi + 1) return 'runter'; if (kf < lo - 1) return 'aufbau'; return 'umbau'; }
  if (vorher === 'aufbau') { if (kf > lo + 1) return kf > hi ? 'runter' : 'umbau'; return 'aufbau'; }
  return kf > hi ? 'runter' : kf >= lo ? 'umbau' : 'aufbau';
}
function faktor(tage) { tage = Number.isFinite(tage) ? tage : 4; return tage <= 0 ? 1.2 : tage <= 2 ? 1.375 : tage <= 5 ? 1.55 : 1.725; }

/* Grundwerte. p = {sex, alter, groesse, tage, minuten, ziel}, w = aktuelles (Trend-)Gewicht,
   mess = letzte echte Messung mit Körperfett {w, bf}. Magermasse bleibt fest, Körperfett wird fortgeschrieben. */
function grund(p, w, mess, phaseVorher) {
  const sex = p.sex === 'w' ? 'w' : 'm';
  const mager = mess && mess.bf > 0 && mess.w > 0 ? mess.w * (1 - mess.bf / 100) : NaN;
  const kf = Number.isFinite(mager) && w > mager ? (1 - mager / w) * 100 : NaN;
  const bmr = Number.isFinite(mager) ? 370 + 21.6 * mager : 10 * w + 6.25 * Number(p.groesse) - 5 * Number(p.alter) + (sex === 'm' ? 5 : -161);
  const verbrauch = bmr * faktor(Number(p.tage));
  const ph = phase(sex, kf, p.ziel, phaseVorher);
  return {sex, mager, kf, bmr: Math.round(bmr), verbrauch: Math.round(verbrauch), phase: ph, phaseName: PHASE_NAME[ph], tempoKcal: Math.round(w * TEMPO[ph] * KCAL_KG / 7)};
}
const untergrenze = g => Math.max(g.bmr, g.sex === 'w' ? 1200 : 1500);
function zielAus(verbrauch, g) { return Math.max(r10(verbrauch + g.tempoKcal), Math.ceil(untergrenze(g) / 10) * 10); }

function eiweiss(w, mager) {
  const roh = 1.8 * w, cap = Number.isFinite(mager) ? 2.4 * mager : Infinity;
  let v = Math.round(roh / 5) * 5; if (v > cap) v = Math.floor(cap / 5) * 5;
  return v;
}
function wasser(w, trainingsMin) { // ml, auf 250 gerundet
  const ml = 35 * Math.min(w, 100) + (trainingsMin > 0 ? 600 * trainingsMin / 60 : 0);
  return Math.round(ml / 250) * 250;
}
const shakes = eiweissZiel => eiweissZiel <= 130 ? 1 : 2;

/* Gewichts-Trend: Linie = geglätteter Wert (jeder Tag zählt 10 %, Start = Mittel der ersten 3 Gewichte),
   Steigung = Ausgleichsgerade über die letzten bis zu 28 Tage (ohne Verzögerung, in Node gegen Rauschen getestet).
   gew = [{ortTag, kg}], bis = letzter Tag, ab = Tag, ab dem die Steigung zählt (Start/Phasenwechsel + 7 Tage). */
function trend(gew, bis, ab) {
  const proTag = new Map();
  for (const g of [...gew].sort((a, b) => a.ortTag.localeCompare(b.ortTag))) if (g.kg > 0 && !proTag.has(g.ortTag) && (!bis || g.ortTag <= bis)) proTag.set(g.ortTag, g.kg);
  const tage = [...proTag.keys()]; if (!tage.length) return null;
  const erst = tage.slice(0, 3).map(t => proTag.get(t));
  let L = erst.reduce((s, x) => s + x, 0) / erst.length;
  const n0 = tagNr(tage[0]), ende = bis ? tagNr(bis) : tagNr(tage[tage.length - 1]), verlauf = [];
  for (let n = n0; n <= ende; n++) { const t = tagVon(n);
    if (proTag.has(t) && tage.indexOf(t) > 2) L = 0.1 * proTag.get(t) + 0.9 * L;
    verlauf.push({ortTag: t, wert: L, roh: proTag.get(t) ?? null}); }
  const von = Math.max(ab ? tagNr(ab) : n0, ende - 27);
  const pts = tage.filter(t => tagNr(t) >= von && tagNr(t) <= ende).map(t => [tagNr(t), proTag.get(t)]);
  let steigung = null;
  if (pts.length >= 5 && pts[pts.length - 1][0] - pts[0][0] >= 10) {
    const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    let z = 0, nn = 0; for (const [x, y] of pts) { z += (x - mx) * (y - my); nn += (x - mx) ** 2; }
    steigung = nn > 0 ? z / nn : null;
  }
  return {wert: L, steigung, proWoche: steigung === null ? null : steigung * 7, tage: tage.length, punkte: pts.length, verlauf};
}

/* Check-in. o = {heute, start (erster Tag mit Daten / Phasenwechsel), essen: Map ortTag → kcal (nur Tage mit Einträgen),
   gew, zielAlt, verbrauchAlt, g (grund), nichtWerten, nurEiweiss, ab (Phasenwechsel), aus: Set ortTag (nicht werten)} */
function checkin(o) {
  const tageSeit = tagNr(o.heute) - tagNr(o.start);
  if (o.nurEiweiss) return {status: 'ruht'};
  if (o.nichtWerten) return {status: 'nichtGewertet'};
  const aus = o.aus || new Set();
  if (tageSeit < 21) return {status: 'sammeln', tag: Math.max(1, tageSeit + 1), von: 21};
  const bis = plusTage(o.heute, -1), von = plusTage(o.heute, -14);
  // Ein Tag zählt nur, wenn ungefähr vollständig eingetragen (mind. 50 % des Ziels) – Teil-Tage würden das Ziel fälschlich senken
  const mindest = Math.max(800, 0.5 * o.zielAlt);
  const tageMitEssen = []; for (let n = tagNr(von); n <= tagNr(bis); n++) { const t = tagVon(n), k = o.essen.get(t); if (k >= mindest && !aus.has(t)) tageMitEssen.push(k); }
  const gew = o.gew.filter(x => !aus.has(x.ortTag));
  const gewFenster = new Set(gew.filter(x => x.ortTag >= von && x.ortTag <= bis).map(x => x.ortTag));
  if (tageMitEssen.length < 11 || gewFenster.size < 5) return {status: 'luecken', essenTage: tageMitEssen.length, gewTage: gewFenster.size};
  const tr = trend(gew, bis, plusTage(o.ab && o.ab > o.start ? o.ab : o.start, 7));
  if (!tr || tr.steigung === null) return {status: 'luecken', essenTage: tageMitEssen.length, gewTage: gewFenster.size};
  const schnitt = tageMitEssen.reduce((s, x) => s + x, 0) / tageMitEssen.length;
  const neu = schnitt - tr.steigung * KCAL_KG;
  const verbrauch = Math.round((2 * (o.verbrauchAlt || o.g.verbrauch) + neu) / 3);
  let ziel = r10(verbrauch + o.g.tempoKcal);
  ziel = Math.min(o.zielAlt + 150, Math.max(o.zielAlt - 150, ziel));     // erst ±150 …
  ziel = Math.max(ziel, Math.ceil(untergrenze(o.g) / 10) * 10);           // … dann Untergrenzen
  const diff = ziel - o.zielAlt;
  const basis = {schnitt: Math.round(schnitt), proWoche: tr.proWoche, verbrauch, neuRoh: Math.round(neu)};
  if (Math.abs(diff) < 50) return {status: 'bleibt', ziel: o.zielAlt, diff: 0, ...basis};
  return {status: 'neu', ziel, diff, ...basis};
}
// Ein Satz Einordnung für die Check-in-Karte (Klartext)
function checkinText(c, g) {
  if (c.status !== 'neu' && c.status !== 'bleibt') return '';
  const soll = g.tempoKcal * 7 / KCAL_KG, ist = c.proWoche;
  let lob = 'Läuft nach Plan 👍';
  if (soll < 0 && ist > soll / 3) lob = 'Gewicht geht langsamer runter als geplant';
  else if (soll < 0 && ist < soll * 1.6) lob = 'Gewicht geht schneller runter als geplant';
  else if (soll > 0 && ist < soll / 3) lob = 'Gewicht steigt langsamer als geplant';
  else if (soll > 0 && ist > soll * 2) lob = 'Gewicht steigt schneller als geplant';
  const grundT = c.status === 'bleibt' ? 'Dein Ziel passt – es bleibt.' : c.diff > 0 ? 'Du verbrauchst etwas mehr als gedacht.' : 'Du verbrauchst etwas weniger als gedacht.';
  return {lob, grund: grundT};
}

/* Essfenster {von:'12:00', bis:'20:00'} – auch über Mitternacht. min = Minuten seit 0 Uhr. */
const minVon = s => { const [h, m] = String(s).split(':').map(Number); return (h * 60 + (m || 0)) % 1440; };
function essfenster(f, min) {
  if (!f || !f.von || !f.bis) return null;
  const a = minVon(f.von), b = minVon(f.bis), offen = a <= b ? min >= a && min < b : min >= a || min < b;
  return {offen, text: offen ? `Essfenster offen bis ${f.bis} Uhr` : `Essfenster ab ${f.von} Uhr`};
}

function summe(eintraege) {
  const s = {kcal: 0, eiweiss: 0, kh: 0, fett: 0};
  for (const e of eintraege) for (const k of Object.keys(s)) s[k] += Number(e[k]) || 0;
  for (const k of Object.keys(s)) s[k] = Math.round(s[k]);
  return s;
}
// Mahlzeit nach Uhrzeit
function mahlzeitVon(ms) { const h = new Date(ms).getHours() + new Date(ms).getMinutes() / 60; // ohne Lücken; Snack nur nachts (selbst wählbar)
  return h >= 4 && h < 11 ? 'frueh' : h >= 11 && h < 16.5 ? 'mittag' : h >= 16.5 && h < 23 ? 'abend' : 'snack'; }
const MAHLZEIT_NAME = {frueh: 'Frühstück', mittag: 'Mittag', abend: 'Abend', snack: 'Snack'};

const api = {KCAL_KG, PHASE_NAME, TEMPO, MAHLZEIT_NAME, tagNr, tagVon, plusTage, ortTag, phase, grund, zielAus, untergrenze, eiweiss, wasser, shakes, trend, checkin, checkinText, essfenster, summe, mahlzeitVon};
if (typeof module !== 'undefined') module.exports = api; else window.Ernaehrung = api;
})();
