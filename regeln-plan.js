/* Plan-Generator (Bauschritt 2, 01.12.2026) – feste Coach-Regeln, keine KI.
   Enthält: 4-Tage-Plan Ober/Unter, Volumen pro Muskel, Zeit-Varianten (30/45/60/Voll) mit ehrlicher Dauer,
   6-Wochen-Block mit fester Erholungswoche, Pausen-/Urlaubsregeln, Studio-Geräte mit gleichwertigen Varianten.
   Alles sind reine Rechen-Funktionen: Eingabe = Verlauf + Einstellungen, Ausgabe = Plan. Nichts wird hier gespeichert. */
(() => {
const CUES = (window.Plan && window.Plan.EX) || {};

/* ---------- Geräte ---------- */
const GERAETE = [
  {k: 'lh', n: 'Langhantel mit Ablage', kurz: 'Langhantel'},
  {k: 'kh', n: 'Kurzhanteln', kurz: 'Kurzhanteln'},
  {k: 'kabel', n: 'Kabelzug', kurz: 'Kabelzug'},
  {k: 'masch', n: 'Maschinen', kurz: 'Maschinen'},
  {k: 'multi', n: 'Multipresse', kurz: 'Multipresse'},
  {k: 'bank', n: 'Verstellbare Bank', kurz: 'Bank'}
];
const ALLE_GERAETE = GERAETE.map(g => g.k);
const GERAET_NAME = {lh: 'Langhantel', kh: 'Kurzhantel', kabel: 'Kabelzug', masch: 'Maschine', multi: 'Multipresse', bank: 'Bank', kg: 'Körpergewicht'};
function geraeteText(liste) {
  const l = ALLE_GERAETE.filter(k => (liste || []).includes(k));
  if (l.length === ALLE_GERAETE.length) return 'alle Geräte';
  if (l.length === 0) return 'nur Körpergewicht';
  if (l.length === ALLE_GERAETE.length - 1) return 'alles außer ' + GERAETE.find(g => !l.includes(g.k)).kurz;
  return l.map(k => GERAETE.find(g => g.k === k).kurz).join(' · ');
}

/* ---------- Muskeln und Wochenziel ---------- */
const MUSKEL = {brust: 'Brust', ruecken: 'Rücken', lat: 'seitlicher Rücken', schulter: 'Schultern', seite: 'Schulter seitlich', hinten: 'hintere Schulter',
  bizeps: 'Bizeps', trizeps: 'Trizeps', quad: 'Oberschenkel vorne', ham: 'Oberschenkel hinten', po: 'Po', wade: 'Waden', bauch: 'Bauch'};
// Für das Wochenziel zählen diese Gruppen (seitlicher Rücken zählt zum Rücken).
const GRUPPE = {lat: 'ruecken'};
const ZAEHLT = ['brust', 'ruecken', 'seite', 'bizeps', 'trizeps', 'quad', 'ham', 'po', 'wade', 'bauch'];
const ZIEL_MIN = 10, ZIEL_MAX = 12;   // harte Sätze pro Muskel und Woche (Anfang 10–12)

/* ---------- Übungen (Bewegungen) mit Geräte-Varianten ----------
   art: haupt | zusatz · schwer: Pause 2,5–3 Min · einseitig: doppelte Arbeitszeit
   v: [Schlüssel, Name, benötigte Geräte, Gerät] in Wunsch-Reihenfolge. Die erste passende Variante wird genommen. */
const B = {
  bank: {art: 'haupt', schwer: true, reps: '6–10', m: 'brust', s: ['trizeps', 'schulter'], cue: 'bank', v: [
    ['lh', 'Bankdrücken', ['lh', 'bank'], 'lh'], ['multi', 'Bankdrücken Multipresse', ['multi', 'bank'], 'multi'], ['kh', 'Bankdrücken Kurzhantel', ['kh', 'bank'], 'kh'],
    ['masch', 'Brustpresse Maschine', ['masch'], 'masch'], ['kg', 'Liegestütze', [], 'kg']]},
  rowc: {art: 'haupt', reps: '8–12', m: 'ruecken', s: ['bizeps', 'hinten'], cue: 'rowc', v: [
    ['kabel', 'Rudern am Kabel', ['kabel'], 'kabel'], ['masch', 'Rudern an der Maschine', ['masch'], 'masch'], ['lh', 'Rudern vorgebeugt Langhantel', ['lh'], 'lh'],
    ['kh', 'Rudern vorgebeugt Kurzhantel', ['kh'], 'kh'], ['kg', 'Rudern am Tisch (Körpergewicht)', [], 'kg']]},
  ohp: {art: 'haupt', reps: '8–12', m: 'schulter', s: ['seite', 'trizeps'], cue: 'ohp', v: [
    ['kh', 'Schulterdrücken Kurzhantel', ['kh'], 'kh'], ['masch', 'Schulterdrücken Maschine', ['masch'], 'masch'], ['multi', 'Schulterdrücken Multipresse', ['multi'], 'multi'],
    ['lh', 'Schulterdrücken Langhantel', ['lh'], 'lh'], ['kg', 'Pike-Liegestütze', [], 'kg']]},
  lat: {art: 'haupt', reps: '8–12', m: 'lat', s: ['bizeps'], cue: 'lat', v: [
    ['kabel', 'Latzug', ['kabel'], 'kabel'], ['masch', 'Latzug Maschine', ['masch'], 'masch'], ['kg', 'Klimmzüge (mit Hilfe)', [], 'kg']]},
  curl: {art: 'zusatz', reps: '10–15', m: 'bizeps', s: [], cue: 'curl', v: [
    ['kh', 'Bizepscurls', ['kh'], 'kh'], ['kabel', 'Bizepscurls am Kabel', ['kabel'], 'kabel'], ['lh', 'Bizepscurls Langhantel', ['lh'], 'lh'],
    ['masch', 'Bizepsmaschine', ['masch'], 'masch'], ['kg', 'Klimmzüge Untergriff', [], 'kg']]},
  lateral: {art: 'zusatz', reps: '12–15', m: 'seite', s: [], cue: 'lateral', v: [
    ['kh', 'Seitheben', ['kh'], 'kh'], ['kabel', 'Seitheben am Kabel', ['kabel'], 'kabel'], ['masch', 'Seitheben Maschine', ['masch'], 'masch'], ['kg', 'Seitheben mit Wasserflaschen', [], 'kg']]},
  tri: {art: 'zusatz', reps: '10–15', m: 'trizeps', s: [], cue: 'tri', v: [
    ['kabel', 'Trizeps am Kabel', ['kabel'], 'kabel'], ['masch', 'Trizepsmaschine', ['masch'], 'masch'], ['kh', 'Trizeps Kurzhantel liegend', ['kh', 'bank'], 'kh'],
    ['lh', 'French Press Langhantel', ['lh', 'bank'], 'lh'], ['kg', 'Enge Liegestütze', [], 'kg']]},
  squat: {art: 'haupt', schwer: true, reps: '6–10', m: 'quad', s: ['po'], cue: 'squat', v: [
    ['lh', 'Kniebeuge', ['lh'], 'lh'], ['multi', 'Kniebeuge Multipresse', ['multi'], 'multi'], ['masch', 'Hackenschmidt Maschine', ['masch'], 'masch'],
    ['kh', 'Goblet-Kniebeuge Kurzhantel', ['kh'], 'kh'], ['kg', 'Kniebeuge Körpergewicht (langsam)', [], 'kg']]},
  rdl: {art: 'haupt', reps: '8–12', m: 'ham', s: ['po'], cue: 'rdl', v: [
    ['lh', 'Rumänisches Kreuzheben', ['lh'], 'lh'], ['kh', 'Rumänisches Kreuzheben Kurzhantel', ['kh'], 'kh'], ['multi', 'Rumänisches Kreuzheben Multipresse', ['multi'], 'multi'],
    ['kabel', 'Pull-Through am Kabel', ['kabel'], 'kabel'], ['kg', 'Einbeiniges Kreuzheben', [], 'kg']]},
  press: {art: 'zusatz', reps: '10–15', m: 'quad', s: ['po'], cue: 'press', v: [
    ['masch', 'Beinpresse', ['masch'], 'masch'], ['multi', 'Kniebeuge Multipresse', ['multi'], 'multi'], ['kh', 'Goblet-Kniebeuge Kurzhantel', ['kh'], 'kh'], ['kg', 'Ausfallschritte', [], 'kg']]},
  curlleg: {art: 'zusatz', reps: '10–15', m: 'ham', s: [], cue: 'curlleg', v: [
    ['masch', 'Beinbeuger liegend', ['masch'], 'masch'], ['kabel', 'Beinbeuger am Kabel', ['kabel'], 'kabel'], ['kh', 'Beinbeuger Kurzhantel liegend', ['kh', 'bank'], 'kh'], ['kg', 'Beinbeuger auf Socken (Gleiten)', [], 'kg']]},
  calf: {art: 'zusatz', reps: '10–15', m: 'wade', s: [], cue: 'calf', v: [
    ['masch', 'Wadenheben stehend', ['masch'], 'masch'], ['multi', 'Wadenheben Multipresse', ['multi'], 'multi'], ['kh', 'Wadenheben einbeinig Kurzhantel', ['kh'], 'kh'], ['kg', 'Wadenheben einbeinig', [], 'kg']]},
  beinheben: {art: 'zusatz', reps: '8–15', m: 'bauch', s: [], bauch: true, v: [['kg', 'Beinheben hängend', [], 'kg']],
    cues: ['An der Stange hängen, Schultern aktiv nach unten.', 'Knie (später gestreckte Beine) kontrolliert hoch, Becken einrollen.', 'Langsam runter, nicht schwingen. Steigern: Beine gestreckter.']},
  incline: {art: 'haupt', schwer: true, reps: '8–12', m: 'brust', s: ['schulter', 'trizeps'], cue: 'incline', v: [
    ['kh', 'Schrägbankdrücken Kurzhantel', ['kh', 'bank'], 'kh'], ['lh', 'Schrägbankdrücken Langhantel', ['lh', 'bank'], 'lh'], ['multi', 'Schrägbankdrücken Multipresse', ['multi', 'bank'], 'multi'],
    ['masch', 'Schrägbank-Presse Maschine', ['masch'], 'masch'], ['kg', 'Liegestütze Füße erhöht', [], 'kg']]},
  latn: {art: 'haupt', reps: '6–10', m: 'lat', s: ['bizeps'], cue: 'latn', v: [
    ['kabel', 'Latzug eng', ['kabel'], 'kabel'], ['masch', 'Latzug eng Maschine', ['masch'], 'masch'], ['kg', 'Klimmzüge eng (mit Hilfe)', [], 'kg']]},
  dbrow: {art: 'haupt', reps: '8–12', m: 'ruecken', s: ['bizeps', 'hinten'], einseitig: true, cue: 'dbrow', v: [
    ['kh', 'Kurzhantel-Rudern einarmig', ['kh', 'bank'], 'kh'], ['kabel', 'Rudern einarmig am Kabel', ['kabel'], 'kabel'], ['masch', 'Rudern einarmig Maschine', ['masch'], 'masch'],
    ['khb', 'Kurzhantel-Rudern einarmig (ohne Bank)', ['kh'], 'kh'], ['kg', 'Rudern am Tisch einarmig', [], 'kg']]},
  fly: {art: 'zusatz', reps: '10–15', m: 'brust', s: [], cue: 'fly', v: [
    ['masch', 'Butterfly', ['masch'], 'masch'], ['kabel', 'Butterfly am Kabel', ['kabel'], 'kabel'], ['kh', 'Fliegende Kurzhantel', ['kh', 'bank'], 'kh'], ['kg', 'Liegestütze breit', [], 'kg']]},
  face: {art: 'zusatz', reps: '12–15', m: 'hinten', s: [], cue: 'face', v: [
    ['kabel', 'Face Pulls', ['kabel'], 'kabel'], ['masch', 'Reverse Butterfly', ['masch'], 'masch'], ['kh', 'Vorgebeugtes Seitheben', ['kh'], 'kh'], ['kg', 'Y-T-Heben liegend', [], 'kg']]},
  hammer: {art: 'zusatz', reps: '10–15', m: 'bizeps', s: [], cue: 'hammer', v: [
    ['kh', 'Hammercurls', ['kh'], 'kh'], ['kabel', 'Hammercurls am Kabel (Seil)', ['kabel'], 'kabel'], ['kg', 'Klimmzüge Neutralgriff', [], 'kg']]},
  trio: {art: 'zusatz', reps: '10–15', m: 'trizeps', s: [], v: [
    ['kabel', 'Trizeps über Kopf', ['kabel'], 'kabel'], ['kh', 'Trizeps über Kopf Kurzhantel', ['kh'], 'kh'], ['masch', 'Trizepsmaschine', ['masch'], 'masch'], ['kg', 'Dips an der Bank', [], 'kg']],
    cues: ['Rücken zum Kabel, Seil hinter dem Kopf.', 'Ellbogen zeigen nach vorn und bleiben ruhig.', 'Arme nach vorn oben strecken, langsam zurück in die Dehnung.']},
  hip: {art: 'haupt', schwer: true, reps: '8–12', m: 'po', s: ['ham'], cue: 'hip', v: [
    ['lh', 'Hip Thrust', ['lh', 'bank'], 'lh'], ['multi', 'Hip Thrust Multipresse', ['multi', 'bank'], 'multi'], ['masch', 'Hip Thrust Maschine', ['masch'], 'masch'],
    ['kh', 'Hip Thrust Kurzhantel', ['kh', 'bank'], 'kh'], ['kg', 'Hip Thrust einbeinig', [], 'kg']]},
  bulg: {art: 'haupt', reps: '8–12 je Bein', m: 'quad', s: ['po'], einseitig: true, cue: 'bulg', v: [
    ['kh', 'Bulgarische Kniebeuge', ['kh', 'bank'], 'kh'], ['multi', 'Bulgarische Kniebeuge Multipresse', ['multi', 'bank'], 'multi'], ['khb', 'Ausfallschritte Kurzhantel', ['kh'], 'kh'],
    ['kgb', 'Bulgarische Kniebeuge Körpergewicht', ['bank'], 'kg'], ['kg', 'Ausfallschritte rückwärts', [], 'kg']]},
  ext: {art: 'zusatz', reps: '10–15', m: 'quad', s: [], cue: 'ext', v: [
    ['masch', 'Beinstrecker', ['masch'], 'masch'], ['kabel', 'Beinstrecker am Kabel', ['kabel'], 'kabel'], ['kg', 'Sissy-Kniebeuge', [], 'kg']]},
  curlseat: {art: 'zusatz', reps: '10–15', m: 'ham', s: [], cue: 'curlseat', v: [
    ['masch', 'Beinbeuger sitzend', ['masch'], 'masch'], ['kabel', 'Beinbeuger am Kabel', ['kabel'], 'kabel'], ['kh', 'Beinbeuger Kurzhantel liegend', ['kh', 'bank'], 'kh'], ['kg', 'Beinbeuger auf Socken (Gleiten)', [], 'kg']]},
  calfseat: {art: 'zusatz', reps: '12–15', m: 'wade', s: [], cue: 'calfseat', v: [
    ['masch', 'Wadenheben sitzend', ['masch'], 'masch'], ['kh', 'Wadenheben sitzend Kurzhantel', ['kh', 'bank'], 'kh'], ['kg', 'Wadenheben einbeinig', [], 'kg']]},
  crunch: {art: 'zusatz', reps: '10–15', m: 'bauch', s: [], bauch: true, cue: 'crunch', v: [
    ['kabel', 'Bauchpresse am Kabel', ['kabel'], 'kabel'], ['masch', 'Bauchmaschine', ['masch'], 'masch'], ['kg', 'Crunches am Boden', [], 'kg']]}
};

/* ---------- Der 4-Tage-Plan (Ober/Unter) ----------
   w = im Wechsel (Supersatz) mit der Nachbarübung gleicher Gruppe. Jeder Muskel 2× pro Woche. */
const TAGE = [
  {k: 'oa', n: 'Oberkörper A', ex: [['bank', 3], ['rowc', 3], ['ohp', 3], ['lat', 3], ['curl', 2, 'a'], ['lateral', 2, 'a'], ['tri', 2]]},
  {k: 'ua', n: 'Unterkörper A', ex: [['squat', 3], ['rdl', 3], ['press', 3], ['curlleg', 3], ['calf', 3], ['beinheben', 3]]},
  {k: 'ob', n: 'Oberkörper B', ex: [['incline', 3], ['latn', 3], ['dbrow', 2], ['fly', 3], ['lateral', 3], ['face', 2], ['hammer', 2, 'b'], ['trio', 2, 'b']]},
  {k: 'ub', n: 'Unterkörper B', ex: [['hip', 3], ['bulg', 3], ['ext', 3], ['curlseat', 3], ['calfseat', 3], ['crunch', 3]]}
];
const TAG_MUSKELN = ['Brust · Rücken · Schultern · Arme', 'Beine · Po · Bauch', 'Brust · Rücken · Schultern · Arme', 'Beine · Po · Bauch'];

/* ---------- Volumen pro Muskel und Woche (direkt = 1, mittrainiert = 0,5) ---------- */
const gr = m => GRUPPE[m] || m;
function wochenVolumen() {
  const v = {}; ZAEHLT.forEach(m => v[m] = 0);
  for (const t of TAGE) for (const [b, s] of t.ex) {
    const x = B[b]; if (v[gr(x.m)] !== undefined) v[gr(x.m)] += s;
    for (const m of x.s) if (v[gr(m)] !== undefined) v[gr(m)] += s / 2;
  }
  return v;
}
const VOL = wochenVolumen();
const vol = m => VOL[m] ?? 99; // nicht gezählte Muskeln (z. B. hintere Schulter) fallen bei Zeitmangel zuerst weg

/* Steigerung: +1 Satz pro Aufbau-Woche, nur bei Muskeln unter Ziel, nur auf Zusatzübungen, max. +3 je Muskel, max. +2 je Übung. */
function zusatzSaetze(stufe) {
  const extra = {}; // "tag:index" -> Sätze
  if (stufe <= 0) return extra;
  for (const m of ZAEHLT) {
    if (VOL[m] >= ZIEL_MIN) continue;
    let n = Math.min(stufe, 3, Math.floor(ZIEL_MAX - VOL[m])); if (n <= 0) continue;
    const orte = [];
    TAGE.forEach((t, ti) => t.ex.forEach(([b], i) => { if (B[b].art === 'zusatz' && gr(B[b].m) === m) orte.push(ti + ':' + i); }));
    if (!orte.length) continue;
    for (let k = 0; n > 0 && k < orte.length * 2; k++) { const o = orte[k % orte.length]; if ((extra[o] || 0) < 2) { extra[o] = (extra[o] || 0) + 1; n--; } }
  }
  return extra;
}

/* ---------- Geräte-Variante wählen ---------- */
function variante(b, geraete) {
  const g = new Set(geraete || ALLE_GERAETE);
  const v = B[b].v;
  const i = v.findIndex(x => x[2].every(k => g.has(k)));
  return i < 0 ? v.length - 1 : i;
}

/* ---------- Zeit (ehrliche Schätzung, Minuten) ---------- */
const ZEIT_STANDARD = {arbeit: 0.75, wechsel: 1}; // Schritt 3 lernt beides aus dem Verlauf (Median der letzten 5)
function pauseMin(it) { return it.kraeftigHaupt ? 3 : it.schwer ? 2.75 : it.art === 'haupt' ? 2 : it.bauch ? 1 : 1.25; }
function dauer(items, kurz, zeit) {
  const z = {...ZEIT_STANDARD, ...(zeit || {})};
  let t = kurz ? 5 : 10;          // allgemeines Aufwärmen + Dehnen (kurz: 3 + 2 Min)
  const bloecke = [];
  for (const i of items) { if (i.weg) continue; const l = bloecke[bloecke.length - 1];
    if (i.w && l && l[0].w === i.w) l.push(i); else bloecke.push([i]); }
  let erste = true;
  for (const bl of bloecke) {
    for (const i of bl) if (i.art === 'haupt' && i.geraet !== 'kg') { t += erste ? 4 : 1.5; erste = false; } // Aufwärmsätze
    const runden = Math.max(...bl.map(i => i.saetze));
    for (const i of bl) t += i.saetze * z.arbeit * (i.einseitig ? 2 : 1);
    t += (runden - 1) * Math.max(...bl.map(pauseMin));
    if (bl.length > 1) t += runden * (bl.length - 1) * 0.25;   // Wechsel innerhalb „im Wechsel“
  }
  t += Math.max(0, bloecke.length - 1) * z.wechsel;            // Gerätewechsel
  return t;
}

/* ---------- Eine Einheit bauen ----------
   opt: {stufe, erholung, ziel, geraete, zeit: '30'|'45'|'60'|'voll', doch: [Übungen], zeiten} */
const ZEITEN = {'30': 30, '45': 45, '60': 60, voll: Infinity};
function einheit(tagIdx, opt = {}) {
  const tag = TAGE[tagIdx], extra = opt.erholung ? {} : zusatzSaetze(opt.stufe || 0);
  const doch = new Set(opt.doch || []);
  const kraeftig = opt.ziel === 'kräftig';
  const items = tag.ex.map(([b, s, w], idx) => {
    const x = B[b], vi = variante(b, opt.geraete), v = x.v[vi];
    const ex = extra[tagIdx + ':' + idx] || 0;
    const saetze = opt.erholung ? Math.max(1, Math.round(s * 0.6)) : s + ex;
    const it = {b, idx, art: x.art, schwer: !!x.schwer, bauch: !!x.bauch, einseitig: !!x.einseitig, w: w || null,
      name: v[1], variante: v[0], geraet: v[3], statt: vi > 0 ? GERAET_NAME[x.v[0][3]] : null,
      muskel: MUSKEL[x.m], mk: gr(x.m), basis: opt.erholung ? saetze : s, extra: opt.erholung ? 0 : ex, saetze,
      reps: kraeftig && x.art === 'haupt' ? '4–6' : x.reps, kraeftigHaupt: kraeftig && x.art === 'haupt',
      cues: x.cues || (CUES[x.cue] && CUES[x.cue].cues) || [], doch: doch.has(b), weg: false};
    it.pause = pauseText(it);
    it.muehe = opt.erholung ? '3–4 Wdh. Reserve – nicht bis ans Limit' : x.art === 'haupt' ? '2–3 Wdh. Reserve' : '1–2 Wdh. Reserve';
    return it;
  });
  const zeit = opt.erholung ? 'voll' : (opt.zeit || 'voll'), grenze = ZEITEN[zeit] ?? Infinity, kurz = grenze <= 30;
  const passt = () => dauer(items, kurz, opt.zeiten) <= grenze + 0.5;
  const verlauf = {gestrichen: [], gekuerzt: [], gekoppelt: false};
  if (!passt()) {
    // 0. Zusatz-Sätze aus der Wochen-Steigerung zuerst (nur wenn Zeit da ist)
    for (const i of items.filter(i => i.extra > 0).sort((a, b) => vol(b.mk) - vol(a.mk))) while (i.extra > 0 && !passt()) { i.extra--; i.saetze--; }
    // 1. Zusatzübungen im Wechsel (Supersatz) koppeln
    if (!passt()) {
      let offen = null, n = 0;
      for (const i of items) { if (i.art !== 'zusatz' || i.w) { offen = null; continue; }
        if (offen) { offen.w = i.w = 'k' + (++n); offen = null; verlauf.gekoppelt = true; } else offen = i; }
    }
    // 2. Zusatzübungen streichen – zuerst die von Muskeln mit dem meisten Wochenvolumen (der schwächste Muskel bleibt)
    const zus = items.filter(i => i.art === 'zusatz' && !i.doch).sort((a, b) => (vol(b.mk) - vol(a.mk)) || (b.idx - a.idx));
    for (const z of zus) { if (passt()) break; z.weg = true; verlauf.gestrichen.push(z); }
    // 3. Hauptübungen je 1 Satz weniger (nie unter 2, nie ganz weg)
    for (const h of items.filter(i => i.art === 'haupt').reverse()) { if (passt()) break; if (h.saetze > 2) { h.saetze--; verlauf.gekuerzt.push(h); } }
    // 4. Restzeit wieder auffüllen: erst Sätze der Hauptübungen, dann gestrichene Zusatzübungen (wichtigste zuerst)
    for (const h of verlauf.gekuerzt.slice().reverse()) { h.saetze++; if (!passt()) h.saetze--; }
    for (const z of verlauf.gestrichen.slice().reverse()) { z.weg = false; if (!passt()) z.weg = true; }
    verlauf.gestrichen = verlauf.gestrichen.filter(z => z.weg);
  }
  // „Im Wechsel“ nur, wenn wirklich zwei Übungen der Gruppe übrig sind
  for (const i of items) if (i.w && items.filter(j => j.w === i.w && !j.weg).length < 2) i.w = i.weg ? i.w : null;
  for (const i of items) if (i.weg) i.w = null;
  const min = Math.round(dauer(items, kurz, opt.zeiten));
  const kurzVersion = items.some(i => i.weg || i.saetze < i.basis);
  return {tagIdx, k: tag.k, name: tag.n, muskeln: TAG_MUSKELN[tagIdx], items, dauer: min, zeit, kurzVersion, erholung: !!opt.erholung,
    angepasst: items.filter(i => i.statt).length};
}
function pauseText(it) { return it.kraeftigHaupt ? '3 Min' : it.schwer ? '2,5–3 Min' : it.art === 'haupt' ? '2 Min' : it.bauch ? '60 Sek' : '60–90 Sek'; }
// Dauer aller vier Zeit-Varianten für die Auswahl „Ich habe heute“
function zeitVarianten(tagIdx, opt) {
  const r = {}; for (const z of ['30', '45', '60', 'voll']) r[z] = einheit(tagIdx, {...opt, zeit: z}).dauer; return r;
}

/* ---------- Block-Logik (6 Wochen, Woche 6 = feste Erholungswoche) ----------
   Stand wird immer aus dem Verlauf berechnet, nie als Zähler gespeichert.
   einheiten: [{datum: ISO, tag: 0–3}] · resets: [{datum, grund}] (z. B. Ziel geändert) */
const TAG_MS = 864e5, WOCHEN = 6;
function blockStand(einheiten = [], resets = [], jetzt = Date.now(), opt = {}) {
  const T = opt.proWoche || 4;
  const liste = einheiten.filter(e => e && e.datum).map(e => ({t: Date.parse(e.datum), tag: e.tag})).filter(e => e.t <= jetzt).sort((a, b) => a.t - b.t);
  const rs = resets.map(r => Date.parse(r.datum)).filter(t => t <= jetzt).sort((a, b) => a - b);
  const neu = (start, nr, nachErholung, faktor, grund) => ({start, nr, nachErholung, faktor, grund, liste: [], erhStart: null});
  let block = null, letzte = null;
  const erholungFaellig = (bl, t) => bl.erhStart === null && (Math.floor(bl.liste.length / T) + 1 >= WOCHEN || t - bl.start >= (WOCHEN) * 7 * TAG_MS);
  const fertig = bl => bl.erhStart !== null && bl.liste.length - bl.erhStart >= T;
  const wechsel = t => { // Muss vor einem Training zum Zeitpunkt t ein neuer Block beginnen?
    if (!block) return neu(t, 1, false, 1, null);
    const reset = rs.filter(r => r > (letzte ?? block.start) && r <= t).pop();
    if (reset !== undefined) return neu(reset, block.nr + 1, false, 1, 'ziel');
    const pause = letzte !== null ? (t - letzte) / TAG_MS : 0;
    if (pause >= 10) return neu(t, block.nr + 1, false, pause > 21 ? 0.8 : 0.9, 'pause');
    if (fertig(block)) return neu(t, block.nr + 1, true, 1, 'block');
    return null;
  };
  for (const e of liste) {
    const n = wechsel(e.t); if (n) block = n;
    if (erholungFaellig(block, e.t)) block.erhStart = block.liste.length;
    block.liste.push(e); letzte = e.t;
  }
  // Stand für das nächste Training (jetzt)
  let pauseTage = letzte !== null ? Math.floor((jetzt - letzte) / TAG_MS) : 0;
  const n = wechsel(jetzt); if (n) block = n;
  if (!block) block = neu(jetzt, 1, false, 1, null);
  if (erholungFaellig(block, jetzt) || (opt.frueheErholung && block.erhStart === null && block.liste.length >= T)) block.erhStart = block.liste.length;
  const erholung = block.erhStart !== null;
  const nDone = block.liste.length;
  const wochenStart = erholung ? block.erhStart : Math.floor(nDone / T) * T;
  const woche = erholung ? WOCHEN : Math.floor(nDone / T) + 1;
  const erledigt = block.liste.slice(wochenStart).map(e => e.tag);
  const stufe = erholung ? 0 : Math.min(4, (woche - 1) + (block.nachErholung ? 1 : 0));
  return {block: block.nr, woche, erholung, trainingNr: erledigt.length + 1, proWoche: T, erledigt, stufe,
    gewichtFaktor: block.liste.length === 0 ? block.faktor : 1, grund: block.liste.length === 0 ? block.grund : null,
    pauseTage: block.grund === 'pause' && block.liste.length === 0 ? pauseTage : 0,
    blockStart: new Date(block.start).toISOString(), wochenFertig: Math.min(woche - 1, WOCHEN - 1)};
}

// Welche Einheit ist als Nächstes dran? (auch für Schritt 7: Tagesform / Ausdauer-Anordnung)
function naechsteEinheit(stand, stattTag) {
  const offen = [0, 1, 2, 3].filter(t => !stand.erledigt.includes(t));
  const liste = offen.length ? offen : [0, 1, 2, 3];
  const tag = stattTag !== undefined && stattTag !== null && liste.includes(stattTag) ? stattTag : liste[0];
  return {tag, danach: liste.filter(t => t !== tag)};
}

// Hinweis: überwiegend 30 Minuten gewählt (letzte 14 Tage) → 3 Tage Ganzkörper passt besser
function hinweisKurz(zeitLog = [], jetzt = Date.now()) {
  const l = zeitLog.filter(x => jetzt - Date.parse(x.d) <= 14 * TAG_MS);
  return l.length >= 4 && l.filter(x => x.z === '30').length / l.length >= 0.6;
}

const BEGRIFFE = {
  haupt: ['Hauptübung', 'Große Übung für mehrere Muskeln, z. B. Bankdrücken. Sie bringt am meisten und fällt bei wenig Zeit nie ganz weg.'],
  zusatz: ['Zusatzübung', 'Kleine Übung für einen Muskel, z. B. Bizepscurls. Bei wenig Zeit fällt sie zuerst weg.'],
  wechsel: ['Im Wechsel', 'Zwei Übungen abwechselnd: ein Satz A, ein Satz B, dann Pause. Spart Zeit, weil sich die Muskeln gegenseitig erholen.'],
  reserve: ['Wdh. Reserve', 'So viele saubere Wiederholungen wären noch drin, wenn du aufhörst. „2 Reserve“ heißt: hör auf, wenn noch 2 gingen.'],
  erholung: ['Erholungswoche', 'Jede 6. Woche: gleiche Gewichte, etwa 40 % weniger Sätze, nicht bis ans Limit. Gelenke, Sehnen und Kopf erholen sich – danach geht es stärker weiter. Sie ist fest eingeplant und lässt sich nicht verschieben.'],
  block: ['6-Wochen-Block', '5 Wochen Aufbau (jede Woche etwas mehr), dann 1 Erholungswoche. Eine Woche zählt, wenn du 4 Trainings gemacht hast – egal wie viele Kalendertage es dauert.']
};

window.RegelnPlan = {GERAETE, ALLE_GERAETE, GERAET_NAME, geraeteText, MUSKEL, VOL, ZIEL_MIN, ZIEL_MAX, B, TAGE, BEGRIFFE, WOCHEN,
  einheit, zeitVarianten, dauer, variante, blockStand, naechsteEinheit, hinweisKurz, wochenVolumen};
})();
