/* Trainings-Regeln (Bauschritt 3, 01.12.2026): Doppel-Progression, Aufwärmen, Scheiben, Rekorde, Schätzungen.
   Nur Rechen-Regeln, speichert nichts (in Node testbar). Braucht window.RegelnPlan (regeln-plan.js). */
(() => {
const W = typeof window !== 'undefined' ? window : globalThis;
const R = W.RegelnPlan;

/* ---------- Grundbegriffe ---------- */
const BEINE = ['squat', 'rdl', 'hip'];                       // Langhantel-Beine: große Stufen
const GEFUEHRT = ['masch', 'kabel', 'multi'];                 // Gewichte hängen am Studio
// Kurzhantel-Varianten, bei denen nur EINE Hantel benutzt wird
const EINE_HANTEL = new Set(['Goblet-Kniebeuge Kurzhantel', 'Trizeps über Kopf Kurzhantel', 'Überzüge Kurzhantel', 'Kurzhantel-Rudern einarmig',
  'Kurzhantel-Rudern einarmig (Hand am Knie)', 'Wadenheben einbeinig Kurzhantel', 'Beinbeuger Kurzhantel liegend', 'Hip Thrust Kurzhantel',
  'Po-Brücke Kurzhantel', 'Wadenheben sitzend Kurzhantel']);
const HANTELN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12.5, 15, 17.5, 20, 22.5, 25, 27.5, 30, 32.5, 35, 37.5, 40, 42.5, 45, 47.5, 50];
const STANGE = 20, PLATTEN = [25, 20, 15, 10, 5, 2.5, 1.25];

function variante(b, vkey) { const x = R.B[b]; if (!x) return null; const i = Math.max(0, x.v.findIndex(v => v[0] === vkey)); return {x, v: x.v[i], vi: i}; }
// Wie ist die Gewichtszahl gemeint? gesamt · jeHand · eine (1 Hantel) · ohne (Körpergewicht)
function kgArt(b, vkey) {
  const r = variante(b, vkey); if (!r) return 'gesamt';
  const g = r.v[3];
  if (g === 'kg') return 'ohne';
  if (g === 'kh') return EINE_HANTEL.has(r.v[1]) ? 'eine' : 'jeHand';
  return 'gesamt';
}
const KG_TEXT = {gesamt: 'kg', jeHand: 'kg je Hand', eine: 'kg (1 Hantel)', ohne: ''};
const schluessel = (b, vkey, geraet, studio) => `${b}:${vkey}` + (GEFUEHRT.includes(geraet) ? '@' + (studio || 'standard') : '');
function bereich(reps) { const m = String(reps).match(/(\d+)\s*[–-]\s*(\d+)/); if (m) return [Number(m[1]), Number(m[2])]; const n = parseInt(reps, 10) || 10; return [n, n]; }
const runde = (n, s) => Math.round(n / s) * s;
const r2 = n => Math.round(n * 100) / 100;

/* ---------- Gewichtsstufen ---------- */
// Stufe für + / − (studioStufe = gelernte kleinste Stufe einer Maschine)
function stufe(b, geraet, kg, studioStufe) {
  if (geraet === 'lh' || geraet === 'multi') return BEINE.includes(b) && kg < 60 ? 5 : 2.5;
  if (geraet === 'masch' || geraet === 'kabel') return studioStufe || 2.5;
  return 1; // Kurzhantel: über Liste
}
function hoch(b, geraet, kg, studioStufe, hanteln = HANTELN) {
  if (geraet === 'kh') return hanteln.find(h => h > kg + 0.01) ?? kg + 2.5;
  return r2(kg + stufe(b, geraet, kg, studioStufe));
}
function runter(b, geraet, kg, studioStufe, hanteln = HANTELN) {
  if (geraet === 'kh') { const l = hanteln.filter(h => h < kg - 0.01); return l.length ? l[l.length - 1] : Math.max(0, kg - 1); }
  return Math.max(0, r2(kg - stufe(b, geraet, kg, studioStufe)));
}
// Auf ladbares Gewicht abrunden
function abrunden(geraet, kg, studioStufe, hanteln = HANTELN) {
  if (geraet === 'kh') { const l = hanteln.filter(h => h <= kg + 0.01); return l.length ? l[l.length - 1] : hanteln[0]; }
  const s = geraet === 'lh' || geraet === 'multi' ? 2.5 : (studioStufe || 2.5);
  return Math.max(0, r2(Math.floor(kg / s + 1e-9) * s));
}
// Kleinste Stufe einer Maschine aus dem Verlauf lernen (Abstand verschiedener Gewichte)
function lerneStufe(gewichte) {
  const u = [...new Set(gewichte.filter(k => k > 0).map(k => r2(k)))].sort((a, b) => a - b);
  let d = Infinity; for (let i = 1; i < u.length; i++) d = Math.min(d, r2(u[i] - u[i - 1]));
  return Number.isFinite(d) && d >= 1 && d <= 10 ? d : null;
}

/* ---------- Kraft-Schätzung ---------- */
const e1rm = (kg, wdh) => (kg > 0 && wdh > 0 && wdh <= 12) ? kg * (1 + wdh / 30) : null;
const wdhBei = (max, kg) => kg > 0 ? Math.floor(30 * (max / kg - 1)) : 0;

/* ---------- Fortschritt zwischen zwei Einheiten ---------- */
function besterSatz(saetze) { return saetze.slice().sort((a, b) => (b.kg - a.kg) || (b.wdh - a.wdh))[0]; }
function fortschritt(alt, neu) {
  if (!alt || !neu || !alt.saetze.length || !neu.saetze.length) return false;
  const a = besterSatz(alt.saetze), n = besterSatz(neu.saetze);
  if (n.kg > a.kg + 0.01) return true;
  if (Math.abs(n.kg - a.kg) < 0.01 && n.wdh > a.wdh) return true;
  // gleiches Gewicht: Satz für Satz mehr Wiederholungen
  const gleich = alt.saetze.every(s => Math.abs(s.kg - a.kg) < 0.01) && neu.saetze.every(s => Math.abs(s.kg - a.kg) < 0.01);
  if (gleich) { const k = Math.min(alt.saetze.length, neu.saetze.length); let pa = 0, pn = 0;
    for (let i = 0; i < k; i++) { pa += alt.saetze[i].wdh; pn += neu.saetze[i].wdh; } return pn > pa; }
  return false;
}
// Stillstand: die letzten 3 Einheiten jeweils ohne Fortschritt (nach einer Senkung wird neu gezählt)
function stillstand(liste) {
  const l = liste.filter(s => !s.erholung && !s.schmerz);
  if (l.length < 4) return false;
  for (let i = l.length - 3; i < l.length; i++) {
    const a = besterSatz(l[i - 1].saetze), n = besterSatz(l[i].saetze);
    if (n.kg < a.kg * 0.95) return false;            // Senkung → Zählung beginnt neu
    if (fortschritt(l[i - 1], l[i])) return false;
  }
  return true;
}

/* ---------- Vorschlag für heute (Doppel-Progression) ----------
   hist: Einheiten dieser Übung, älteste zuerst: [{saetze:[{kg,wdh}], muehe:'leicht'|'passend'|'limit'|null, erholung, schmerz}]
   (nur gezählte, vollständige Übungen; normale Arbeitssätze)
   o: {b, geraet, reps, saetze, erholung, faktor, keineSteigerung, studioStufe, hanteln, schaetzung:{kg, text}} */
function vorschlag(hist, o) {
  const [lo, hi] = bereich(o.reps), n = o.saetze || 3, art = o.kgArt || 'gesamt';
  const ohneGewicht = art === 'ohne';
  const liste = (hist || []).filter(h => h.saetze && h.saetze.length);
  const mid = Math.round((lo + hi) / 2);
  const res = (kg, wdh, richtung, grund, extra = {}) => ({kg: ohneGewicht ? 0 : kg, wdh: Array.isArray(wdh) ? wdh : Array(n).fill(wdh), richtung, grund, ...extra});
  if (!liste.length) {
    if (ohneGewicht) return res(0, mid, 'neu', `Erstes Mal: so viele saubere Wiederholungen, bis nur noch 1–2 gingen (Ziel ${lo}–${hi}).`);
    if (o.schaetzung) return res(o.schaetzung.kg, mid, 'neu', `≈ geschätzt aus ${o.schaetzung.text}. Im 1. Satz anpassen.`, {geschaetzt: true});
    const start = o.geraet === 'lh' ? STANGE : o.geraet === 'kh' ? (o.art === 'haupt' ? 10 : 6) : o.geraet === 'kabel' ? 15 : 20;
    return res(start, mid, 'neu', `Erstes Mal. Nimm ein Gewicht, mit dem ca. ${mid} saubere Wiederholungen gehen. Nach dem 1. Satz passt die App die nächsten an.`, {erstes: true});
  }
  const basisL = liste.filter(h => !h.erholung);
  const basis = (basisL.length ? basisL : liste)[(basisL.length ? basisL : liste).length - 1];
  const satz = basis.saetze;
  // Arbeitsgewicht = Gewicht der meisten Sätze (bei Gleichstand das zuletzt benutzte)
  const zaehl = new Map(); satz.forEach(s => zaehl.set(s.kg, (zaehl.get(s.kg) || 0) + 1));
  const kg = [...zaehl.entries()].reduce((a, b) => b[1] >= a[1] ? b : a)[0];
  const letzteWdh = i => (satz[Math.min(i, satz.length - 1)] || satz[0]).wdh;
  const proSatz = (f, max = ohneGewicht ? hi + 5 : hi) => Array.from({length: n}, (_, i) => Math.max(1, Math.min(f(i), max)));
  const ab = v => abrunden(o.geraet, v, o.studioStufe, o.hanteln);
  // 1) Höchstens EINE Senkung pro Einheit: Pause → Schmerz → Stillstand → zweimal unten
  if (o.faktor && o.faktor < 1 && !ohneGewicht) return res(ab(kg * o.faktor), proSatz(() => mid), 'runter', `Nach der Pause ${Math.round((1 - o.faktor) * 100)} % leichter – wieder reinkommen.`);
  const letzte = liste[liste.length - 1];
  if (letzte.schmerz || o.schmerzZuletzt) return res(ohneGewicht ? 0 : ab(kg * 0.85), proSatz(() => lo), 'runter', 'Letztes Mal tat es weh: heute etwas leichter, nur schmerzfrei.', {schonen: true});
  if (o.erholung) return res(kg, proSatz(i => Math.min(letzteWdh(i), mid)), 'gleich', 'Erholungswoche: gleiches Gewicht, nicht bis ans Limit.');
  const valid = basisL.filter(h => !h.schmerz);
  if (stillstand(valid)) {
    return res(kg, proSatz(i => letzteWdh(i)), 'gleich', 'Seit 3 Trainings kein Fortschritt.', {stillstand: true, leichter: ohneGewicht ? 0 : ab(kg * 0.9)});
  }
  const unten = h => { const vor = valid[valid.indexOf(h) - 1];
    const sprung = vor && besterSatz(h.saetze).kg > besterSatz(vor.saetze).kg * 1.1; // nach großem Sprung 2 Wdh. Toleranz
    return h.saetze.some(s => s.wdh < lo - (sprung ? 2 : 0)); };
  const v2 = valid.slice(-2);
  if (!ohneGewicht && v2.length === 2 && v2.every(unten) && Math.abs(besterSatz(v2[0].saetze).kg - kg) < 0.01)
    return res(ab(kg * 0.9), proSatz(() => mid), 'runter', 'Zweimal unter dem Ziel: 10 % leichter und neu aufbauen.');
  if (o.keineSteigerung) return res(kg, proSatz(i => letzteWdh(i)), 'gleich', 'Erholung heute schlecht: kein Steigern.');
  const m = basis.muehe;
  const allTop = satz.length >= Math.min(n, 2) && satz.every(s => s.wdh >= hi);
  if (ohneGewicht) {
    if (allTop) return res(0, proSatz(() => hi), 'gleich', `Oberes Ende geschafft: mach jede Wiederholung langsamer (3 Sek. runter).`, {langsamer: true});
    return res(0, proSatz(i => letzteWdh(i) + (m === 'leicht' ? 2 : m === 'limit' ? 0 : 1)), 'gleich', 'Ziel: mehr Wiederholungen.');
  }
  if (!m) return res(kg, proSatz(i => letzteWdh(i)), 'gleich', 'Letztes Mal ohne Angabe, wie schwer es war: gleiches Gewicht.');
  if (satz.some(s => s.wdh < lo)) return res(kg, proSatz(() => lo), 'gleich', 'Letztes Mal unter dem Ziel: gleiches Gewicht.');
  if (allTop && m !== 'limit') {
    const neu = hoch(o.b, o.geraet, kg, o.studioStufe, o.hanteln);
    const gross = kg > 0 && (neu - kg) / kg > 0.10;
    if (gross && !satz.every(s => s.wdh >= hi + 2)) return res(kg, proSatz(() => hi + 2, hi + 2), 'gleich', `Nächste Stufe (${String(neu).replace('.', ',')} kg) ist ein großer Sprung: erst ${hi + 2} Wiederholungen schaffen.`, {gross: true, wdhMax: hi + 2});
    const best = Math.max(...satz.map(s => e1rm(s.kg, Math.min(s.wdh, 12)) || 0));
    const ziel = Math.max(lo, Math.min(hi, wdhBei(best, neu)));
    return res(neu, proSatz(() => ziel), 'hoch', 'Letztes Mal alle Sätze oben geschafft.');
  }
  if (m === 'limit') return res(kg, proSatz(i => letzteWdh(i)), 'gleich', 'Letztes Mal am Limit: gleiches Gewicht, festigen.');
  return res(kg, proSatz(i => letzteWdh(i) + (m === 'leicht' ? 2 : 1)), 'gleich', 'Gleiches Gewicht, Ziel: mehr Wiederholungen.');
}

/* ---------- Anpassung im Training nach einem Satz ---------- */
function imTraining(wdh, reps) {
  const [lo, hi] = bereich(reps);
  if (wdh >= hi + 3) return 'hoch';
  if (wdh < lo) return 'runter';
  return null;
}

/* ---------- Startgewicht aus einer verwandten Variante schätzen ---------- */
const FAKTOR = {gesamt: {gesamt: 0.85, jeHand: 0.4, eine: 0.45}, jeHand: {gesamt: 2.1, jeHand: 0.9, eine: 1.1}, eine: {gesamt: 1.9, jeHand: 0.85, eine: 0.9}};
// andere: [{kgArt, name, max (bestes e1rm), gleicheVariante (andere Maschine)}]
function schaetzung(andere, ziel) {
  if (ziel.kgArt === 'ohne') return null;
  const l = andere.filter(a => a.max > 0 && a.kgArt !== 'ohne');
  if (!l.length) return null;
  const a = l.find(x => x.gleicheVariante) || l.sort((x, y) => y.max - x.max)[0];
  const f = a.gleicheVariante ? 0.9 : (FAKTOR[a.kgArt] || {})[ziel.kgArt] || 0.8;
  const [lo, hi] = bereich(ziel.reps), mid = Math.round((lo + hi) / 2);
  const kg = abrunden(ziel.geraet, a.max * f / (1 + mid / 30), ziel.studioStufe, ziel.hanteln);
  return kg > 0 ? {kg, text: a.gleicheVariante ? `${a.name} (anderes Studio)` : a.name} : null;
}

/* ---------- Aufwärmsätze ---------- */
// o: {geraet, kg, erste (erste Hauptübung des Tages), warm (Muskel schon trainiert), studioStufe, hanteln}
function aufwaermen(o) {
  const kg = o.kg; if (!(kg > 0)) return [];
  if (o.geraet === 'lh' || o.geraet === 'multi') {
    const st = o.geraet === 'lh' ? (o.stange || STANGE) : 0;
    const r = p => Math.floor(kg * p / 2.5) * 2.5;
    let l;
    if (kg < 30) l = st ? [[st, 10]] : [[r(0.6), 8]];
    else if (o.erste || !o.warm) l = o.erste ? [[st || r(0.4), 10], [r(0.7), 4], [r(0.85), 2]] : [[r(0.6), 6], [r(0.8), 3]];
    else l = [[r(0.75), 4]];
    const out = []; for (const [k, w] of l) if (k < kg - 0.01 && k > 0 && !out.some(x => Math.abs(x.kg - k) < 0.01)) out.push({kg: k, wdh: w, leer: !!st && Math.abs(k - st) < 0.01});
    return out;
  }
  if (o.warm && !o.erste) return [];
  const k = abrunden(o.geraet, kg * 0.6, o.studioStufe, o.hanteln);
  return k > 0 && k < kg - 0.01 ? [{kg: k, wdh: 8}] : [];
}

/* ---------- Scheiben-Rechner (Langhantel) ---------- */
function scheiben(kg, stange = STANGE, platten = PLATTEN) {
  if (!(kg > stange)) return kg === stange ? [] : null;
  let rest = r2((kg - stange) / 2); const out = [];
  for (const p of platten) while (rest >= p - 1e-9) { out.push(p); rest = r2(rest - p); }
  return rest > 0.01 ? null : out;
}

/* ---------- Rekorde ---------- */
// alt: frühere normale Arbeitssätze dieser Übung (ohne Erholungswoche). Erste Einheit = kein Rekord.
function rekord(alt, s, ohneGewicht) {
  if (!alt || !alt.length || !(s.wdh > 0)) return null;
  if (ohneGewicht) return s.wdh > Math.max(...alt.map(a => a.wdh)) ? 'wdh' : null;
  const e = e1rm(s.kg, s.wdh), best = Math.max(0, ...alt.map(a => e1rm(a.kg, a.wdh) || 0));
  if (e && best > 0 && e > best + 0.01) return 'max';
  const gleich = alt.filter(a => Math.abs(a.kg - s.kg) < 0.01);
  if (gleich.length && s.wdh > Math.max(...gleich.map(a => a.wdh))) return 'wdh';
  if (s.kg > Math.max(...alt.map(a => a.kg)) + 0.01 && !e) return 'kg';
  return null;
}
const rekordWert = s => (e1rm(s.kg, s.wdh) || 0) * 1000 + s.kg + s.wdh / 100;

/* ---------- Pausen ---------- */
function pauseSek(text) {
  const t = String(text).replace(',', '.'); const n = (t.match(/[\d.]+/g) || ['2']).map(Number);
  const m = n.length > 1 ? (n[0] + n[1]) / 2 : n[0];
  return Math.round(/Sek/.test(t) ? m : m * 60);
}
// Pausen-Treue: im Ziel = −25 % bis +30 % der Ziel-Pause
const pauseImZiel = (ist, soll) => ist >= soll * 0.75 && ist <= soll * 1.3;
function pausenTreue(pausen) { const l = pausen.filter(p => p.ist > 0 && p.soll > 0); return {imZiel: l.filter(p => pauseImZiel(p.ist, p.soll)).length, gesamt: l.length}; }

/* ---------- Zeit lernen: ein Faktor für Arbeits- und Wechselzeit ----------
   einheiten: [{dauerIst, dauerPlan, dauerFix}] (Minuten). k = (ist − fix) ÷ (plan − fix), Median der letzten 5. */
// Schritt 5: Aufwärm-Sekunden (vorlaufSek) zählen nicht zur gemessenen Trainingsdauer – sonst würde Überspringen den Faktor verfälschen
function zeitFaktor(einheiten) {
  einheiten = einheiten.map(e => e.vorlaufSek ? {...e, dauerIst: e.dauerIst - e.vorlaufSek / 60} : e);
  const l = einheiten.filter(e => e.dauerIst >= 15 && e.dauerPlan > e.dauerFix + 3 && e.dauerIst <= e.dauerPlan * 2 && (!e.geplant || e.saetze >= e.geplant * 0.8)).slice(-5).map(e => (e.dauerIst - e.dauerFix) / (e.dauerPlan - e.dauerFix)).sort((a, b) => a - b);
  if (!l.length) return 1;
  const m = l.length % 2 ? l[(l.length - 1) / 2] : (l[l.length / 2 - 1] + l[l.length / 2]) / 2;
  return Math.min(1.5, Math.max(0.7, m));
}

/* ---------- „Tut weh“: schonendere, geführte Variante ---------- */
function schonend(b, vkey, geraete) {
  const g = new Set(geraete || R.ALLE_GERAETE), x = R.B[b]; if (!x) return null;
  for (const typ of ['masch', 'multi', 'kabel']) {
    const v = x.v.find(v => v[3] === typ && v[0] !== vkey && v[2].every(k => g.has(k)));
    if (v) return {b, vkey: v[0], name: v[1], faktor: 0.6};
  }
  return null;
}
// Andere Übungen für denselben Muskel (nicht heute schon im Plan)
function gleicherMuskel(b, heute, geraete, max = 2) {
  const x = R.B[b]; if (!x) return [];
  return Object.keys(R.B).filter(k => k !== b && R.B[k].m === x.m && !heute.includes(k)).slice(0, 6).map(k => {
    const vi = R.variante(k, geraete); const v = R.B[k].v[vi]; return {b: k, vkey: v[0], name: v[1], geraet: v[3]};
  }).filter((v, i, a) => a.findIndex(y => y.name === v.name) === i).slice(0, max);
}
// Hinweise passend zur Variante (wie Schritt 2: lieber keine als falsche)
function hinweise(b, vkey) {
  const r = variante(b, vkey); if (!r) return [];
  const ext = r.v[4] || {};
  const P = W.Plan && W.Plan.EX || {};
  return ext.c || (r.vi === 0 ? (r.x.cues || (P[r.x.cue] && P[r.x.cue].cues) || []) : []);
}

W.RegelnTraining = {HANTELN, STANGE, PLATTEN, BEINE, GEFUEHRT, KG_TEXT, kgArt, schluessel, bereich, stufe, hoch, runter, abrunden, lerneStufe,
  e1rm, besterSatz, fortschritt, stillstand, vorschlag, imTraining, schaetzung, aufwaermen, scheiben, rekord, rekordWert,
  pauseSek, pauseImZiel, pausenTreue, zeitFaktor, schonend, gleicherMuskel, hinweise, variante};
})();
