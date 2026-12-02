/* Fortschritt + Wochenbericht (Bauschritt 4, 02.12.2026) – nur Rechen-Regeln, speichert nichts, in Node testbar.
   Woche = ISO-Woche (Mo–So) nach Ortsdatum beim Start. Arbeitssätze: normal 1, Drop 0,5, Aufwärmen 0.
   Kraft-Wert = geschätztes Maximum (Epley); ab 15 Wdh. wird wie mit 15 gerechnet. Körpergewicht: meiste Wdh. */
(() => {
const W = typeof window !== 'undefined' ? window : globalThis;
const R = W.RegelnPlan, T = W.RegelnTraining;

/* ---------- Datum (nur Kalendertage, keine 24-h-Rechnung → Zeitumstellung egal) ---------- */
const p2 = n => String(n).padStart(2, '0');
const ortsTag = iso => { if (/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) return String(iso); const d = new Date(iso); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const tagNr = t => Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)) / 864e5;
const tagVon = n => { const d = new Date(n * 864e5); return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`; };
const wochentag = t => (new Date(tagNr(t) * 864e5).getUTCDay() + 6) % 7;   // Mo = 0 … So = 6
const plusTage = (t, n) => tagVon(tagNr(t) + n);
function isoWoche(t) {
  const mo = tagNr(t) - wochentag(t), jahr = new Date((mo + 3) * 864e5).getUTCFullYear();
  const j4 = Date.UTC(jahr, 0, 4) / 864e5, w1 = j4 - (new Date(j4 * 864e5).getUTCDay() + 6) % 7;
  const w = Math.floor((mo - w1) / 7) + 1;
  return {key: `${jahr}-W${p2(w)}`, jahr, woche: w, montag: tagVon(mo), sonntag: tagVon(mo + 6)};
}
const wocheKey = t => isoWoche(t).key;

/* ---------- Daten vereinheitlichen ---------- */
const gr = m => m === 'lat' ? 'ruecken' : m;
function einheitenNorm(roh) {
  return (roh || []).filter(e => e && (e.start || e.datum)).map(e => ({
    eid: e.eid, tag: e.ortTag || ortsTag(e.start || e.datum), start: e.start || e.datum, name: e.name || 'Training', tagIdx: e.tag,
    zaehlt: e.zaehlt !== false, erholung: !!e.erholung, schmerz: e.schmerz || [], rekorde: e.rekorde || [], studioName: e.studioName || '',
    saetze: Number(e.saetze) || 0, geplant: Number(e.geplant) || 0, pausen: e.pausen || {imZiel: 0, gesamt: 0},
    zeitWahl: e.zeitWahl || null, dauerIst: Number(e.dauerIst) || 0, dauerPlan: Number(e.dauerPlanGelernt || e.dauerPlan) || 0, bewegt: e.bewegt || 0
  })).sort((a, b) => String(a.start).localeCompare(String(b.start)));
}
// Sätze aus Schritt 3 (schluessel) und alte Trainer-Sätze (uebung) → eine Form. Sätze ohne gespeicherte Einheit (Training läuft noch) fehlen.
function saetzeNorm(saetze, einh) {
  const map = new Map((einh || []).map(e => [e.eid, e])), out = [];
  for (const s of saetze || []) {
    let b, vkey, key, eid, art, alt = false;
    if (s.schluessel) { b = s.uebung; vkey = s.variante; key = s.schluessel; eid = s.einheit; art = s.art || 'normal'; }
    else if (s.uebung && R.B[s.uebung]) { const v0 = R.B[s.uebung].v[0]; b = s.uebung; vkey = v0[0]; key = T.schluessel(b, vkey, v0[3], 'standard'); alt = true; eid = 'alt:' + ortsTag(s.datum); art = s.aufwaermen ? 'auf' : 'normal'; }
    else continue;
    if (!R.B[b]) continue;
    const e = map.get(eid); if (!e && !alt) continue;
    const wdh = Number(s.wdh) || 0; if (wdh <= 0) continue;
    const v = R.B[b].v.find(y => y[0] === vkey) || R.B[b].v[0];
    const ext = v[4] || {}, tagS = e ? e.tag : ortsTag(s.datum);
    out.push({b, vkey, key, eid, art, alt, zeit: s.zeit || null, woche: wocheKey(tagS), einseitig: ext.e !== undefined ? !!ext.e : !!R.B[b].einseitig, kg: Number(s.kg) || 0, wdh, nr: Number(s.nr ?? s.satz) || 0,
      kgArt: s.kgArt || T.kgArt(b, vkey), name: s.name || v[1], geraet: v[3], studio: key.includes('@') ? key.split('@')[1] : null,
      tag: tagS, zaehlt: e ? e.zaehlt : true, erholung: e ? e.erholung : false,
      schmerz: e ? e.schmerz.includes(key) : s.schmerz === 'ja', rekordTag: e ? e.rekorde.includes(s.name || v[1]) : false});
  }
  return out;
}

/* ---------- Kraft-Wert ---------- */
const r1 = n => Math.round(n * 10) / 10;
const kraft = (kg, wdh, art) => art === 'ohne' ? wdh : (kg > 0 && wdh > 0 ? kg * (1 + Math.min(wdh, 15) / 30) : 0);
// Ein Punkt pro Tag und Schlüssel: bester normaler Satz
function punkte(sn, key) {
  const m = new Map();
  for (const s of sn) { if (s.key !== key || s.art !== 'normal' || !s.zaehlt) continue;
    const v = kraft(s.kg, s.wdh, s.kgArt), p = m.get(s.tag);
    if (!p || v > p.v + 1e-9) m.set(s.tag, {tag: s.tag, n: tagNr(s.tag), v, satz: s, erholung: s.erholung, schmerz: s.schmerz || (p && p.schmerz), rekord: s.rekordTag || (p && p.rekord)});
    else { if (s.schmerz) p.schmerz = true; if (s.rekordTag) p.rekord = true; } }
  return [...m.values()].sort((a, b) => a.n - b.n);
}
const gueltig = l => l.filter(p => !p.erholung && !p.schmerz);
// Trend: bester Wert letzte 14 Tage gegen bester Wert vor 28–42 Tagen; sonst gegen den ältesten Wert (echte Dauer).
function trend(pk, heuteT, ohne) {
  const l = gueltig(pk), j = tagNr(heuteT); if (l.length < 2) return null;
  const neu = l.filter(p => j - p.n <= 14); if (!neu.length) return null;
  const jetzt = Math.max(...neu.map(p => p.v)), ersterNeu = Math.min(...neu.map(p => p.n));
  let basisL = l.filter(p => j - p.n >= 28 && j - p.n <= 42), tage, standard = !!basisL.length;
  if (basisL.length) tage = j - Math.min(...basisL.map(p => p.n));
  else {
    const vorher = l.filter(p => p.n < ersterNeu && j - p.n < 28);
    basisL = vorher.length ? [vorher[0]] : neu.length >= 2 && neu[neu.length - 1].n - neu[0].n >= 7 ? [neu[0]] : [];
    if (!basisL.length) { const alt = l.filter(p => p.n < ersterNeu); if (!alt.length) return null; basisL = [alt[alt.length - 1]]; }
    tage = j - basisL[0].n;
  }
  const basis = Math.max(...basisL.map(p => p.v)); if (!(basis > 0)) return null;
  // Pause: Lücke ≥ 10 Tage vor dem ersten neuen Punkt
  const davor = l.filter(p => p.n < ersterNeu), luecke = davor.length ? ersterNeu - davor[davor.length - 1].n : 0;
  const pct = jetzt / basis - 1, diff = jetzt - basis;
  const wert = ohne ? diff : pct, schwelle = ohne ? 0.5 : 0.02;
  const ton = wert >= schwelle ? 'plus' : wert <= -schwelle ? 'minus' : 'null';
  const pause = luecke >= 10 && ton === 'minus';
  const text = pause ? 'nach Pause – normal' : ton === 'null' ? '± 0' : ohne ? (diff > 0 ? '+' : '−') + Math.abs(Math.round(diff)) + ' Wdh.' : (pct > 0 ? '+' : '−') + Math.abs(Math.round(pct * 100)) + ' %';
  return {pct, diff, tage, standard, wochen: Math.max(1, Math.round(tage / 7)), ton: pause ? 'pause' : ton, text};
}

/* ---------- Übungen: Liste, Varianten, Bestleistungen ---------- */
function uebungen(sn, heuteT) {
  const proB = new Map();
  for (const s of sn) { if (!s.zaehlt || s.art === 'auf') continue;
    if (!proB.has(s.b)) proB.set(s.b, new Map());
    const m = proB.get(s.b); if (!m.has(s.key)) m.set(s.key, {key: s.key, b: s.b, vkey: s.vkey, name: s.name, kgArt: s.kgArt, geraet: s.geraet, studio: s.studio, letzter: s.tag});
    const k = m.get(s.key); if (s.tag >= k.letzter) { k.letzter = s.tag; k.name = s.name; } }
  const out = [], proKey = new Map(), j = tagNr(heuteT);
  for (const s of sn) { if (!proKey.has(s.key)) proKey.set(s.key, []); proKey.get(s.key).push(s); }
  for (const [b, m] of proB) {
    const varianten = [...m.values()].map(v => {
      const pk = punkte(proKey.get(v.key) || [], v.key); if (!pk.length) return null;
      const g = gueltig(pk), letzt = (g.length ? g : pk)[(g.length ? g : pk).length - 1];
      return {...v, punkte: pk, wert: letzt.v, besterSatz: letzt.satz, letzterTag: pk[pk.length - 1].tag, trend: trend(pk, heuteT, v.kgArt === 'ohne')};
    }).filter(Boolean).sort((a, b) => b.letzterTag.localeCompare(a.letzterTag));
    if (!varianten.length) continue;
    const neu = v => v.punkte.filter(p => j - p.n < 28).length;
    const haupt = varianten.slice().sort((a, c) => neu(c) - neu(a) || c.letzterTag.localeCompare(a.letzterTag))[0];
    out.push({b, name: haupt.name, letzter: varianten[0].letzterTag, varianten, haupt});
  }
  return out.sort((a, b) => b.letzter.localeCompare(a.letzter) || a.name.localeCompare(b.name));
}
function bestleistungen(sn, key) {
  const l = sn.filter(s => s.key === key && s.zaehlt && s.art !== 'auf' && !s.erholung && !s.schmerz); if (!l.length) return null;
  const n = l.filter(s => s.art === 'normal'), ohne = l[0].kgArt === 'ohne';
  const best = (arr, f) => arr.reduce((a, s) => !a || f(s) > f(a) + 1e-9 || (Math.abs(f(s) - f(a)) < 1e-9 && s.tag < a.tag) ? s : a, null);
  const kr = best(n, s => kraft(s.kg, s.wdh, s.kgArt));
  const schwer = ohne ? null : best(n, s => s.kg);
  const wdh = best(n, s => s.wdh * 1000 + s.kg);
  const proE = new Map(); for (const s of l) { const f = s.kgArt === 'jeHand' || s.einseitig ? 2 : 1;
    proE.set(s.eid, {tag: s.tag, v: (proE.get(s.eid)?.v || 0) + (ohne ? s.wdh : s.kg * s.wdh * f)}); }
  const vol = [...proE.values()].reduce((a, x) => !a || x.v > a.v ? x : a, null);
  return {ohne, kraft: kr && {v: kraft(kr.kg, kr.wdh, kr.kgArt), tag: kr.tag, satz: kr}, schwer: schwer && {kg: schwer.kg, tag: schwer.tag},
    wdh: wdh && {kg: wdh.kg, wdh: wdh.wdh, tag: wdh.tag}, volumen: vol && {v: vol.v, tag: vol.tag}};
}
// Letzte Trainings einer Variante: „65 × 9 · 8 · 8“
function letzteTrainings(sn, key, max = 5) {
  const proE = new Map();
  for (const s of sn) { if (s.key !== key || !s.zaehlt || s.art === 'auf') continue;
    if (!proE.has(s.eid)) proE.set(s.eid, {tag: s.tag, saetze: [], rekord: false, erholung: s.erholung});
    const x = proE.get(s.eid); x.saetze.push(s); if (s.rekordTag) x.rekord = true; }
  return [...proE.values()].sort((a, b) => b.tag.localeCompare(a.tag)).slice(0, max).map(x => {
    const l = x.saetze.sort((a, b) => (a.art === 'drop') - (b.art === 'drop') || a.nr - b.nr);
    return {tag: x.tag, rekord: x.rekord, erholung: x.erholung, saetze: l.map(s => ({kg: s.kg, wdh: s.wdh, drop: s.art === 'drop'})), ohne: l[0].kgArt === 'ohne'};
  });
}
function satzText(t, zahl = String) {
  if (t.ohne) return t.saetze.map(s => s.wdh).join(' · ') + ' Wdh.';
  const teile = []; let kg = null;
  for (const s of t.saetze) { if (kg === null || Math.abs(s.kg - kg) > 1e-9) { teile.push(`${zahl(s.kg)} × ${s.wdh}`); kg = s.kg; } else teile[teile.length - 1] += ` · ${s.wdh}`; }
  return teile.join(' · ');
}

/* ---------- Muskeln pro Woche ---------- */
const gewicht = art => art === 'normal' ? 1 : art === 'drop' ? 0.5 : 0;
function muskelnWoche(sn, wKey) {
  const v = {}; Object.keys(R.VOL).forEach(m => v[m] = 0);
  for (const s of sn) { if (!s.zaehlt || s.woche !== wKey) continue;
    const w = gewicht(s.art), x = R.B[s.b]; if (!w || !x) continue;
    if (v[gr(x.m)] !== undefined) v[gr(x.m)] += w;
    for (const m of x.s) if (v[gr(m)] !== undefined) v[gr(m)] += w / 2; }
  return v;
}
// Ziel aus dem Plan der Woche (alle Trainings in voller Länge): items = [[{b, saetze}]]
function zielAusPlan(tage) {
  const v = {}; Object.keys(R.VOL).forEach(m => v[m] = 0);
  for (const items of tage) for (const it of items) { const x = R.B[it.b]; if (!x || !it.saetze) continue;
    if (v[gr(x.m)] !== undefined) v[gr(x.m)] += it.saetze;
    for (const m of x.s) if (v[gr(m)] !== undefined) v[gr(m)] += it.saetze / 2; }
  return v;
}
function arbeitssaetze(sn, wKey) { return sn.filter(s => s.zaehlt && s.woche === wKey).reduce((a, s) => a + gewicht(s.art), 0); }

/* ---------- Kalender und Serie ---------- */
function proWoche(einh) { const m = new Map(); for (const e of einh) if (e.zaehlt) { const k = wocheKey(e.tag); m.set(k, (m.get(k) || 0) + 1); } return m; }
// Reisefreundlich: eine Woche zählt ab 2 Trainings (bei Ziel 1: ab 1). „voll“ = Wochenziel erreicht.
function serie(einh, heuteT, ziel, abgeschlossen) {
  ziel = Math.max(1, Number(ziel) || 4);
  const min = Math.min(2, ziel), pw = proWoche(einh);
  let mo = isoWoche(heuteT).montag, offen = false;
  if (!abgeschlossen && (pw.get(wocheKey(mo)) || 0) < min) { offen = true; mo = plusTage(mo, -7); }
  let wochen = 0, voll = 0;
  while ((pw.get(wocheKey(mo)) || 0) >= min) { wochen++; if (pw.get(wocheKey(mo)) >= ziel) voll++; mo = plusTage(mo, -7); }
  // längste Serie jemals (für Abzeichen)
  let laengste = 0;
  if (einh.length) { let lauf = 0; const ende = isoWoche(heuteT).montag;
    for (let m = isoWoche(einh[0].tag).montag; m <= ende; m = plusTage(m, 7)) { lauf = (pw.get(wocheKey(m)) || 0) >= min ? lauf + 1 : 0; laengste = Math.max(laengste, lauf); } }
  return {wochen, voll, offen, min, laengste};
}
// 5 Wochen; versatz 0 = die letzten 5 Wochen bis heute, 1 = 5 Wochen davor …
function kalender(einh, heuteT, versatz = 0) {
  const endMo = plusTage(isoWoche(heuteT).montag, -35 * versatz), startMo = plusTage(endMo, -28), wochen = [];
  const proTag = new Map(); for (const e of einh) { if (!proTag.has(e.tag)) proTag.set(e.tag, []); proTag.get(e.tag).push(e); }
  for (let w = 0; w < 5; w++) { const tage = [];
    for (let d = 0; d < 7; d++) { const t = plusTage(startMo, w * 7 + d), l = proTag.get(t) || [], z = l.filter(e => e.zaehlt);
      tage.push({tag: t, nr: +t.slice(8, 10), heute: t === heuteT, zukunft: t > heuteT, anzahl: z.length, erholung: z.length > 0 && z.every(e => e.erholung),
        rekord: z.some(e => e.rekorde.length), nichtGezaehlt: !z.length && l.length > 0}); }
    wochen.push(tage); }
  return {wochen, von: startMo, bis: plusTage(endMo, 6), aelter: !!einh.length && einh[0].tag < startMo};
}

/* ---------- Kraft gesamt und pro Muskel ----------
   Pro Übung: bester Wert der ersten 7 Tage gegen bester Wert der letzten 28 Tage (ab Tag 8; ohne Erholung/Schmerz).
   Nur Übungen mit Gewicht, mind. 3 Trainings und 7 Tagen Verlauf, je Übung höchstens ±50 %. Gesamt = Durchschnitt. */
function kraftIndex(sn, heuteT) {
  const j = tagNr(heuteT), proM = {}, alle = [], proKey = new Map(); let seit = null;
  for (const s of sn) { if (!proKey.has(s.key)) proKey.set(s.key, []); proKey.get(s.key).push(s); }
  for (const key of proKey.keys()) {
    const l = gueltig(punkte(proKey.get(key), key)); if (l.length < 3 || l[0].satz.kgArt === 'ohne') continue;   // Körpergewicht: Wdh. nicht in % mischen
    const a = l[0].n; if (l[l.length - 1].n - a < 7) continue;
    const start = Math.max(...l.filter(p => p.n - a < 7).map(p => p.v)), neu = l.filter(p => j - p.n < 28 && p.n - a >= 7);
    if (!neu.length || !(start > 0)) continue;
    const jetzt = Math.max(...neu.map(p => p.v));
    const c = Math.max(-0.5, Math.min(0.5, jetzt / start - 1));
    const m = gr(R.B[l[0].satz.b].m); alle.push(c); if (!seit || l[0].tag < seit) seit = l[0].tag;
    (proM[m] = proM[m] || []).push(c);
  }
  if (!alle.length) return null;
  const mittel = l => l.reduce((a, b) => a + b, 0) / l.length;
  const muskeln = {}; for (const m of Object.keys(proM)) muskeln[m] = {pct: mittel(proM[m]), n: proM[m].length};
  return {gesamt: mittel(alle), n: alle.length, seit, muskeln};
}

/* ---------- Abzeichen (wenige, sinnvolle) ---------- */
function abzeichen(einh, ser, ziel) {
  ziel = Math.max(1, Number(ziel) || 4);
  const z = einh.filter(e => e.zaehlt), n = z.length, rek = z.reduce((a, e) => a + e.rekorde.length, 0);
  const erh = z.filter(e => e.erholung).length;
  const tagBei = i => z[i - 1] ? z[i - 1].tag : null;
  const ersterRek = (z.find(e => e.rekorde.length) || {}).tag || null;
  return [
    {k: 'erstes', name: 'Erstes Training', hat: n >= 1, stand: `${Math.min(n, 1)} von 1`, tag: tagBei(1)},
    {k: 'zehn', name: '10 Trainings', hat: n >= 10, stand: `${Math.min(n, 10)} von 10`, tag: tagBei(10)},
    {k: 'rekord', name: 'Erster Rekord', hat: rek >= 1, stand: 'noch keiner', tag: ersterRek},
    {k: 'serie', name: '4 Wochen in Folge', hat: ser.laengste >= 4, stand: `${Math.min(ser.laengste, 4)} von 4 Wochen`, tag: null},
    {k: 'block', name: 'Erholung geschafft', hat: erh >= ziel, stand: erh ? `${erh} von ${ziel} Trainings` : 'kommt nach 5 Wochen', tag: erh >= ziel ? z.filter(e => e.erholung)[ziel - 1].tag : null}
  ];
}

/* ---------- Wochenbericht: 3 Zahlen, 1 Lob, 1 Änderung ----------
   ctx: {ziel, stillstand: [{b, name}], erholungIn: Trainings bis zur Erholungswoche (0 = keine Info), schwacherMuskel: Name, zahl: Formatierer} */
function berichtsWoche(einh, heuteT, ziel) {
  const akt = isoWoche(heuteT), cnt = (proWoche(einh).get(akt.key) || 0);
  if (wochentag(heuteT) === 6 && cnt >= ziel) return akt;
  return isoWoche(plusTage(akt.montag, -7));
}
function rekordeDerWoche(sn, w) {
  const inW = s => s.tag >= w.montag && s.tag <= w.sonntag, out = [];
  const ok = s => s.zaehlt && !s.erholung && !s.schmerz && s.art === 'normal';
  for (const key of [...new Set(sn.filter(s => inW(s) && ok(s) && s.rekordTag).map(s => s.key))]) {
    let best = null;
    for (const s of sn.filter(x => x.key === key && inW(x) && ok(x) && x.rekordTag)) {
      const vor = sn.filter(x => x.key === key && ok(x) && x.tag < s.tag); if (!vor.length) continue;
      const ohne = vor[0].kgArt === 'ohne';
      const art = T.rekord(vor, s, ohne); if (!art) continue;
      const alt = art === 'max' ? Math.max(...vor.map(a => T.e1rm(a.kg, a.wdh) || 0)) : art === 'wdh' ? Math.max(...vor.filter(a => ohne || Math.abs(a.kg - s.kg) < 0.01).map(a => a.wdh)) : Math.max(...vor.map(a => a.kg));
      const neu = art === 'max' ? T.e1rm(s.kg, s.wdh) : art === 'wdh' ? s.wdh : s.kg, plus = alt > 0 ? (neu / alt - 1) / (art === 'wdh' ? 3 : 1) : 0;
      if (!best || plus > best.plus) best = {s, art, plus, ohne};
    }
    if (best) out.push(best);
  }
  return out.sort((a, b) => b.plus - a.plus);
}
function wochenbericht(einh, sn, heuteT, ctx) {
  const ziel = Math.max(1, Number(ctx.ziel) || 4), zf = ctx.zahl || String;
  const w = berichtsWoche(einh, heuteT, ziel);
  if (!einh.length || einh[0].tag > w.sonntag) return null;                 // App erst seit dieser Woche → noch kein Bericht
  const l = einh.filter(e => e.zaehlt && e.tag >= w.montag && e.tag <= w.sonntag);
  const anzahl = l.length, saetze = Math.round(arbeitssaetze(sn, w.key)), rekorde = l.reduce((a, e) => a + e.rekorde.length, 0);
  const basis = {woche: w, zahlen: {anzahl, ziel, saetze, rekorde}};
  if (!anzahl) return {...basis, leer: true, titel: 'Neue Woche, neuer Start',
    lob: null, aenderung: {thema: 'ziel', text: 'Letzte Woche kein Training. Auf Reisen reicht ein 30-Min-Training im Hotel-Studio: unter Training dein Studio wählen und „30“ antippen.'}};
  const erholung = l.every(e => e.erholung);
  const pz = l.reduce((a, e) => ({imZiel: a.imZiel + (e.pausen.imZiel || 0), gesamt: a.gesamt + (e.pausen.gesamt || 0)}), {imZiel: 0, gesamt: 0});
  const pq = pz.gesamt ? pz.imZiel / pz.gesamt : null;
  const ser = serie(einh.filter(e => e.tag <= w.sonntag), w.sonntag, ziel, true);
  const ersteWoche = einh[0].tag > w.montag && !einh.some(e => e.tag < w.montag);
  // letzte Nicht-Erholungswoche davor mit Training
  let vorS = null; for (let mo = plusTage(w.montag, -7), i = 0; i < 12; i++, mo = plusTage(mo, -7)) {
    const ww = isoWoche(mo), le = einh.filter(e => e.zaehlt && e.tag >= ww.montag && e.tag <= ww.sonntag);
    if (le.length && !le.every(e => e.erholung)) { vorS = arbeitssaetze(sn, ww.key); break; } }
  // 1 Lob
  let lob = null;
  const rk = erholung ? [] : rekordeDerWoche(sn, w);
  if (erholung) lob = {thema: 'erholung', text: '<b>Erholung durchgezogen</b> – nächste Woche geht’s wieder hoch.'};
  else if (ersteWoche && !rk.length) lob = {thema: 'start', text: `<b>Guter Start:</b> ${anzahl} ${anzahl === 1 ? 'Training' : 'Trainings'} in deiner ersten Woche.`};
  else if (rk.length) { const {s, art, ohne} = rk[0], kgx = `${zf(s.kg)} kg${s.kgArt === 'jeHand' ? ' je Hand' : ''}`;
    const was = ohne ? `${s.wdh} Wdh. – so viele wie nie` : art === 'max' ? `${kgx} × ${s.wdh} – dein Kraft-Wert ist so hoch wie nie` : art === 'wdh' ? `${s.wdh} Wdh. mit ${kgx} – so viele wie nie` : `${kgx} – so schwer wie nie`;
    lob = {thema: 'rekord', b: s.b, text: `<b>Stark:</b> ${s.name} ${was}.`}; }
  else if (anzahl >= ziel) lob = {thema: 'ziel', text: `<b>Wochenziel geschafft:</b> ${anzahl} von ${ziel} Trainings.`};
  else if (ser.wochen >= 2 && anzahl >= ser.min) lob = {thema: 'serie', text: `<b>${ser.wochen} Wochen in Folge</b> trainiert – dranbleiben zahlt sich aus.`};
  else if (pq !== null && pz.gesamt >= 10 && pq >= 0.8) lob = {thema: 'pausen', text: `<b>Pausen im Griff:</b> ${Math.round(pq * 100)} % hatten die richtige Länge.`};
  else if (vorS !== null && arbeitssaetze(sn, w.key) > vorS) lob = {thema: 'saetze', text: `<b>Mehr geschafft:</b> ${saetze} Arbeitssätze, ${Math.round(arbeitssaetze(sn, w.key) - vorS)} mehr als in deiner letzten Trainingswoche.`};
  else lob = {thema: 'da', text: `<b>Du warst ${anzahl}-mal da</b> – jedes Training zählt.`};
  // 1 Änderung (nie dasselbe Thema / dieselbe Übung wie das Lob)
  const kand = [];
  if (ersteWoche) kand.push({thema: 'plan', text: `Plane ${ziel} feste Trainingstage ein, z. B. Mo · Mi · Fr · Sa – trag sie dir in den Kalender.`});
  else if (anzahl < ziel && !erholung) kand.push({thema: 'ziel', text: 'Wenig Zeit oder unterwegs? Lieber 30 Min (auch im Hotel-Studio) als ausfallen lassen.'});
  for (const st of ctx.stillstand || []) kand.push({thema: 'stillstand', b: st.b, text: `<b>${st.name}</b> kommt seit 3 Trainings nicht weiter. Im Training bietet dir die App „10 % leichter und neu aufbauen“ an – nimm das.`});
  if (pq !== null && pz.gesamt >= 10 && pq < 0.6) kand.push({thema: 'pausen', text: `Nur ${Math.round(pq * 100)} % deiner Pausen hatten die richtige Länge. Starte den nächsten Satz, wenn der Timer piept.`});
  const lang = l.filter(e => e.dauerPlan > 0 && e.dauerIst > e.dauerPlan * 1.15);
  if (lang.length >= 2) { const plus = Math.round(lang.reduce((a, e) => a + e.dauerIst - e.dauerPlan, 0) / lang.length);
    kand.push({thema: 'dauer', text: `Deine Trainings dauerten im Schnitt ${plus} Min länger als geplant. Wähl unter „Ich habe heute“ eine kürzere Zeit – die App streicht dann Zusatzübungen.`}); }
  const ist = l.reduce((a, e) => a + e.saetze, 0), soll = l.reduce((a, e) => a + e.geplant, 0);
  if (soll > 0 && ist < soll * 0.7) kand.push({thema: 'saetze', text: `Du hast ${ist} von ${soll} geplanten Sätzen deiner Trainings gemacht${ctx.schwacherMuskel ? ` – am meisten fehlte bei ${ctx.schwacherMuskel}` : ''}. Mach zuerst die Hauptübungen ganz.`});
  if (ctx.erholungIn > 0 && ctx.erholungIn <= ziel) kand.push({thema: 'erholung', text: `Nach ${ctx.erholungIn} weiteren Training${ctx.erholungIn > 1 ? 's' : ''} startet deine Erholungswoche – dann gleiche Gewichte, weniger Sätze.`});
  const aenderung = kand.find(k => k.thema !== lob.thema && !(lob.b && k.b === lob.b)) || {thema: 'weiter', text: 'Weiter so – gleicher Plan.'};
  return {...basis, leer: false, erholung, lob, aenderung, pausenQuote: pq};
}

const API = {ortsTag, tagNr, tagVon, wochentag, plusTage, isoWoche, wocheKey, einheitenNorm, saetzeNorm, kraft, punkte, trend, uebungen, bestleistungen,
  letzteTrainings, satzText, muskelnWoche, zielAusPlan, arbeitssaetze, proWoche, serie, kalender, kraftIndex, abzeichen, berichtsWoche, rekordeDerWoche, wochenbericht, r1};
W.RegelnFortschritt = API;
if (typeof module !== 'undefined') module.exports = API;
})();
