/* Rechenkern in der App (aus Schritt 1, code/rechenkern.html): feste Formeln, keine KI.
   Nimmt dein Profil und deine neueste Messung aus dem Gedächtnis und rechnet Tagesziel, Eiweiß, Körperfett.
   Dazu ein kleiner Rechner für einfache Rechnungen, die der Trainer im Gespräch braucht. */
(() => {
function factorFor(d) {
  if (d <= 0) return {f: 1.2, t: 'kaum Sport'};
  if (d <= 2) return {f: 1.375, t: '1–2 Tage Sport'};
  if (d <= 5) return {f: 1.55, t: '3–5 Tage Sport'};
  return {f: 1.725, t: '6–7 Tage Sport'};
}
function phaseFor(sex, kfa, goal) {
  const hi = sex === 'm' ? 20 : 30, lo = sex === 'm' ? 15 : 23;
  if (goal === 'schlank') return kfa > lo ? {p: -0.15, n: 'Fett reduzieren'} : {p: 0, n: 'Halten'};
  if (kfa > hi) return {p: -0.15, n: 'Erst Fett runter, dabei Muskeln aufbauen'};
  if (kfa >= lo) return {p: 0, n: 'Umbau: Muskeln rauf, Fett runter'};
  return {p: 0.10, n: 'Aufbau'};
}
const r1 = x => Math.round(x * 10) / 10;

// eintraege = alle Gedächtnis-Einträge (lebend). Ergebnis: Werte + Text mit Herkunft, oder null.
function berechne(eintraege) {
  const neu = (fach) => eintraege.filter(e => e.fach === fach && !e.geloescht).sort((a, b) => (b.data.datum || b.geaendert).localeCompare(a.data.datum || a.geaendert));
  const p = neu('profil')[0], ms = neu('messung');
  if (!p || !ms.length) return null;
  const pr = p.data, m = ms[0].data, wert = k => { const f = ms.find(x => x.data[k] !== null && x.data[k] !== undefined && x.data[k] !== ''); return f ? Number(f.data[k]) : NaN; };
  const v = {sex: pr.sex || 'm', age: Number(pr.alter), h: Number(pr.groesse), neck: Number(pr.hals), goal: pr.ziel || 'muskulös', days: Number(pr.tage), w: Number(m.w), bfm: Number(m.bf), waist: wert('waist')};
  if (!(v.w > 0 && v.h > 0 && v.age > 0)) return null;
  const bmrM = 10 * v.w + 6.25 * v.h - 5 * v.age + (v.sex === 'm' ? 5 : -161);
  const af = factorFor(isNaN(v.days) ? 4 : v.days);
  const kfaF = v.sex === 'm' && v.waist > v.neck ? 495 / (1.0324 - 0.19077 * Math.log10(v.waist - v.neck) + 0.15456 * Math.log10(v.h)) - 450 : NaN;
  const gemessen = !isNaN(v.bfm);
  const kfa = gemessen ? v.bfm : kfaF;
  if (isNaN(kfa)) return null;
  const ph = phaseFor(v.sex, kfa, v.goal);
  const pLow = Math.round(1.6 * v.w / 5) * 5, pHigh = Math.round(2.2 * v.w / 5) * 5;
  const mager = v.w * (1 - kfa / 100);
  const bmr = gemessen ? 370 + 21.6 * mager : bmrM;
  const tdee = bmr * af.f;
  const ziel = Math.round(tdee * (1 + ph.p) / 10) * 10;
  const w = {gewicht: v.w, messdatum: m.datum, kfa: r1(kfa), mager: r1(mager), grundumsatz: Math.round(bmr), tagesbedarf: Math.round(tdee), kcalZiel: ziel, eiweissVon: pLow, eiweissBis: pHigh, phase: ph.n};
  w.text = `Rechenkern (feste Formeln, Messung vom ${String(m.datum).split('-').reverse().join('.')}): Gewicht ${String(v.w).replace('.', ',')} kg, Körperfett ${String(w.kfa).replace('.', ',')} %${gemessen ? ' (gemessen)' : ' (Formel)'}, Magermasse ${String(w.mager).replace('.', ',')} kg. Grundumsatz ${w.grundumsatz} kcal, Tagesbedarf mit Training ${w.tagesbedarf} kcal, Tagesziel ${ziel} kcal. Eiweiß pro Tag ${pLow}–${pHigh} g (1,6–2,2 g je kg Körpergewicht). Phase: ${ph.n}.`;
  return w;
}

// Einfacher Rechner: nur Zahlen, + − × ÷ und Klammern. Gibt Zahl (auf 1 Nachkommastelle) oder null zurück.
function rechne(ausdruck) {
  const a = String(ausdruck || '').replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if (!/^[\d\s.+\-*/()]+$/.test(a) || a.length > 120) return null;
  try { const x = Function('"use strict";return (' + a + ')')(); return Number.isFinite(x) ? r1(x) : null; } catch (e) { return null; }
}

window.Rechenkern = {berechne, rechne};
})();
